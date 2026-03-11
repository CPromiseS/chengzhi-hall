// ========== 初始化场景、相机、渲染器 ==========
const canvasContainer = document.getElementById("canvas-container");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xaaccff); // 与CSS背景一致

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.set(8, 10, 18);
camera.lookAt(0, 2, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true; // 开启阴影
renderer.shadowMap.type = THREE.PCFSoftShadowMap; // 柔和阴影
canvasContainer.appendChild(renderer.domElement);

// 轨道控制器
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.target.set(0, 2, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxPolarAngle = Math.PI / 2; // 限制角度，避免看到地底

// ========== 光照系统 ==========
// 环境光
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

// 主光源（太阳），初始位置随意，后续由滑块控制
const sunLight = new THREE.DirectionalLight(0xfff5d1, 1.5);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 1024;
sunLight.shadow.mapSize.height = 1024;
const d = 15;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 30;
scene.add(sunLight);

// 辅助地面网格（可选，用于参考）
const gridHelper = new THREE.GridHelper(20, 20, 0x888888, 0x444444);
gridHelper.position.y = 0;
scene.add(gridHelper);

// ========== 全局变量 ==========
const skywell = new THREE.Group(); // 整个天井建筑组
scene.add(skywell);

let walls = []; // 存储墙的Mesh，用于光线遮挡检测
let roofPieces = []; // 存储屋顶片，同样用于遮挡检测
let gridPoints = []; // 地面采样点（用于日照分析）
let rainParticles = null; // 雨水粒子系统
let rainGeometry, rainPositions;

// 季节对应的参数（影响光照颜色、降水强度等）
const seasonNames = ["春", "夏", "秋", "冬"];
const seasonColors = [0xffeedd, 0xffaa66, 0xccaa88, 0xaaccff]; // 环境光色调
const rainIntensity = [0.3, 0.8, 0.4, 0.1]; // 季节降水概率/强度因子

// 当前状态
let currentSeason = 0; // 0春 1夏 2秋 3冬
let currentHour = 12;
let currentRotation = 0;
let currentAspect = 1.0;

// ========== 构建天井模型 ==========
function rebuildSkywell(aspect = 1.0) {
  // 清空原有建筑
  while (skywell.children.length > 0) {
    skywell.remove(skywell.children[0]);
  }
  walls = [];
  roofPieces = [];

  // 基础尺寸：深度固定为 10，宽度根据 aspect 调整
  const depth = 10;
  const width = depth * aspect;
  const wallHeight = 6;
  const wallThick = 0.5;
  const roofOverhang = 1.2; // 屋檐挑出

  // 地面（青石板效果）
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x7a8c8d,
    roughness: 0.7,
    metalness: 0.1,
  });
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 2, depth + 2),
    groundMat,
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  skywell.add(ground);

  // 中心天井水池（青石围边，中间水）
  const poolMat = new THREE.MeshStandardMaterial({
    color: 0x335577,
    emissive: 0x112233,
    transparent: true,
    opacity: 0.8,
  });
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32), poolMat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.02;
  pool.receiveShadow = true;
  skywell.add(pool);

  // 围墙材质（白墙黛瓦）
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xeeeeee,
    roughness: 0.6,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x333333,
    roughness: 0.8,
    emissive: 0x111111,
  });

  // 四面墙（带门洞或窗户效果，这里简化为完整墙，但为了采样准确，墙体需遮挡光线）
  const wallPositions = [
    {
      x: 0,
      z: depth / 2 + wallThick / 2,
      w: width,
      h: wallHeight,
      d: wallThick,
    }, // 后
    {
      x: 0,
      z: -depth / 2 - wallThick / 2,
      w: width,
      h: wallHeight,
      d: wallThick,
    }, // 前
    {
      x: width / 2 + wallThick / 2,
      z: 0,
      w: wallThick,
      h: wallHeight,
      d: depth,
    }, // 右
    {
      x: -width / 2 - wallThick / 2,
      z: 0,
      w: wallThick,
      h: wallHeight,
      d: depth,
    }, // 左
  ];

  wallPositions.forEach((pos) => {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(pos.w, pos.h, pos.d),
      wallMat,
    );
    wall.position.set(pos.x, pos.h / 2, pos.z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    skywell.add(wall);
    walls.push(wall);
  });

  // 屋顶（四面坡，简化为倾斜的平板）
  const roofLength = depth + roofOverhang * 2;
  const roofWidth = width + roofOverhang * 2;
  const roofSlope = 0.4; // 斜率

  // 前坡（倾斜）
  const roofFront = new THREE.Mesh(
    new THREE.BoxGeometry(roofWidth, 0.2, roofLength / 2),
    roofMat,
  );
  roofFront.position.set(0, wallHeight + 0.5, depth / 4 + roofOverhang / 2);
  roofFront.rotation.x = -Math.PI / 6; // 倾斜
  roofFront.castShadow = true;
  roofFront.receiveShadow = true;
  skywell.add(roofFront);
  roofPieces.push(roofFront);

  // 后坡
  const roofBack = new THREE.Mesh(
    new THREE.BoxGeometry(roofWidth, 0.2, roofLength / 2),
    roofMat,
  );
  roofBack.position.set(0, wallHeight + 0.5, -depth / 4 - roofOverhang / 2);
  roofBack.rotation.x = Math.PI / 6;
  roofBack.castShadow = true;
  roofBack.receiveShadow = true;
  skywell.add(roofBack);
  roofPieces.push(roofBack);

  // 左坡
  const roofLeft = new THREE.Mesh(
    new THREE.BoxGeometry(roofLength / 2, 0.2, roofWidth),
    roofMat,
  );
  roofLeft.position.set(-width / 4 - roofOverhang / 2, wallHeight + 0.5, 0);
  roofLeft.rotation.z = Math.PI / 6;
  roofLeft.castShadow = true;
  roofLeft.receiveShadow = true;
  skywell.add(roofLeft);
  roofPieces.push(roofLeft);

  // 右坡
  const roofRight = new THREE.Mesh(
    new THREE.BoxGeometry(roofLength / 2, 0.2, roofWidth),
    roofMat,
  );
  roofRight.position.set(width / 4 + roofOverhang / 2, wallHeight + 0.5, 0);
  roofRight.rotation.z = -Math.PI / 6;
  roofRight.castShadow = true;
  roofRight.receiveShadow = true;
  skywell.add(roofRight);
  roofPieces.push(roofRight);
}

// ========== 创建日照分析网格点 ==========
function createSunlightGrid() {
  // 清除旧的网格点
  gridPoints.forEach((p) => scene.remove(p));
  gridPoints = [];

  const gridMat = new THREE.MeshStandardMaterial({
    color: 0xffaa00,
    emissive: 0x442200,
  });
  const spacing = 0.8;
  // 在天井内部区域采样，范围比墙内略小
  for (let x = -4; x <= 4; x += spacing) {
    for (let z = -4; z <= 4; z += spacing) {
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8), gridMat);
      sphere.position.set(x, 0.1, z);
      sphere.castShadow = false;
      sphere.receiveShadow = false;
      gridPoints.push(sphere);
      scene.add(sphere);
    }
  }
}

// ========== 更新太阳位置和网格点颜色（基于时刻和季节） ==========
function updateSunPosition(hour, season) {
  // 简化太阳高度角模型：正午12点最高，早晚在地平线
  // 纬度假设为北纬30°（徽州地区）
  const latitude = (30 * Math.PI) / 180;
  // 季节影响太阳赤纬：春秋分0°，夏至+23.5°，冬至-23.5°
  let declination = 0;
  if (season === 0)
    declination = 0; // 春分
  else if (season === 1)
    declination = 23.5; // 夏至
  else if (season === 2)
    declination = 0; // 秋分
  else if (season === 3) declination = -23.5; // 冬至
  const declRad = (declination * Math.PI) / 180;

  // 时角：正午为0，每小时15°，上午负，下午正
  const hourAngle = ((hour - 12) * 15 * Math.PI) / 180;

  // 计算太阳高度角 (elevation)
  const sinElev =
    Math.sin(latitude) * Math.sin(declRad) +
    Math.cos(latitude) * Math.cos(declRad) * Math.cos(hourAngle);
  const elevation = Math.asin(Math.max(-1, Math.min(1, sinElev)));

  // 计算太阳方位角 (azimuth) 从北顺时针
  let azimuth;
  if (Math.cos(elevation) < 1e-6) {
    azimuth = 0; // 太阳在天顶，方位任意
  } else {
    const cosAz =
      (Math.sin(declRad) - Math.sin(latitude) * sinElev) /
      (Math.cos(latitude) * Math.cos(elevation));
    const sinAz =
      (Math.cos(declRad) * Math.sin(hourAngle)) / Math.cos(elevation);
    azimuth = Math.atan2(sinAz, cosAz);
  }

  // 将方位角转换为Three.js坐标系：Three.js中Y轴向上，X右，Z向里（北？通常摄像机看向-Z为北，这里设定初始建筑朝向使+Z为北，需要验证）
  // 简单起见，我们让建筑旋转由滑块控制，太阳方向相对于世界固定？更合理的是太阳相对于世界固定，建筑旋转影响阴影。
  // 但这里为了简化，让太阳方向随建筑旋转？不，我们保持太阳在世界空间，建筑旋转时阴影会自然变化。
  // 设定世界坐标系：+X东，+Z北（这样方位角从北顺时针）
  const sunDir = new THREE.Vector3(
    Math.sin(azimuth) * Math.cos(elevation),
    Math.sin(elevation),
    Math.cos(azimuth) * Math.cos(elevation),
  ).normalize();

  // 太阳光位置设置在足够远的地方，方向指向原点
  sunLight.position.copy(sunDir.clone().multiplyScalar(30));
  sunLight.target.position.set(0, 0, 0);
  scene.add(sunLight.target);

  // 根据季节调整光源颜色/强度
  if (season === 1)
    sunLight.color.setHex(0xffdd99); // 夏偏白
  else if (season === 3)
    sunLight.color.setHex(0xffccaa); // 冬偏暖
  else sunLight.color.setHex(0xfff5d1);

  // 环境光也随季节微调
  ambientLight.color.setHex(seasonColors[season]);

  // 更新网格点颜色：被遮挡的变暗，未遮挡的亮黄
  updateGridIllumination();
}

function updateGridIllumination() {
  // 使用光线投射检测每个点是否被墙或屋顶遮挡
  const raycaster = new THREE.Raycaster();
  const sunDir = sunLight.position.clone().normalize(); // 光线方向从点指向太阳？其实是反的，应该是从点向光源方向发射射线检测遮挡
  // 正确的射线方向是从点指向光源位置
  const lightPos = sunLight.position.clone();

  gridPoints.forEach((point) => {
    const direction = lightPos.clone().sub(point.position).normalize();
    raycaster.set(point.position, direction);
    // 检测与墙和屋顶的交点
    const obstacles = walls.concat(roofPieces);
    const intersects = raycaster.intersectObjects(obstacles);
    // 如果有交点且交点距离小于到光源的距离，说明被遮挡
    if (intersects.length > 0) {
      const distToLight = point.position.distanceTo(lightPos);
      const firstIntersect = intersects[0];
      if (firstIntersect.distance < distToLight - 0.1) {
        point.material.color.setHex(0x444444); // 阴影中灰色
      } else {
        point.material.color.setHex(0xffaa00); // 阳光下橙色
      }
    } else {
      point.material.color.setHex(0xffaa00);
    }
  });

  // 计算日照覆盖率（用于反馈面板）
  const total = gridPoints.length;
  const lit = gridPoints.filter(
    (p) => p.material.color.getHex() === 0xffaa00,
  ).length;
  const coverage = total > 0 ? ((lit / total) * 100).toFixed(1) : 0;
  document.getElementById("sunlight-coverage").innerText = coverage + "%";

  // 通风效率简单模拟：夏季且上午/下午为“良好”，冬季为“差”，春秋为“中等”
  let vent = "中等";
  if (currentSeason === 1 && currentHour > 8 && currentHour < 18) vent = "良好";
  else if (currentSeason === 3) vent = "差";
  else if (currentSeason === 0 || currentSeason === 2) vent = "中等";
  document.getElementById("ventilation-efficiency").innerText = vent;
}

// ========== 雨水粒子系统 ==========
function createRain(season) {
  if (rainParticles) scene.remove(rainParticles);

  const intensity = rainIntensity[season] || 0.3;
  if (intensity === 0) return;

  const count = Math.floor(800 * intensity);
  rainGeometry = new THREE.BufferGeometry();
  rainPositions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    // 随机在屋顶上方区域内生成
    rainPositions[i * 3] = (Math.random() - 0.5) * 15;
    rainPositions[i * 3 + 1] = Math.random() * 12 + 4; // 高度范围
    rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 15;
  }
  rainGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(rainPositions, 3),
  );

  const rainMat = new THREE.PointsMaterial({
    color: 0x88ccff,
    size: 0.15,
    transparent: true,
    opacity: 0.6 * intensity,
    blending: THREE.AdditiveBlending,
  });
  rainParticles = new THREE.Points(rainGeometry, rainMat);
  scene.add(rainParticles);
}

function updateRain() {
  if (!rainParticles) return;
  const positions = rainParticles.geometry.attributes.position.array;
  const count = positions.length / 3;
  for (let i = 0; i < count; i++) {
    positions[i * 3 + 1] -= 0.1; // 下落速度
    if (positions[i * 3 + 1] < 0) {
      // 重置到屋顶上方
      positions[i * 3] = (Math.random() - 0.5) * 15;
      positions[i * 3 + 1] = Math.random() * 12 + 4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 15;
    }
  }
  rainParticles.geometry.attributes.position.needsUpdate = true;
}

// ========== 滑块事件绑定 ==========
function initControls() {
  const aspectSlider = document.getElementById("aspectRatio");
  const rotationSlider = document.getElementById("rotation");
  const seasonSlider = document.getElementById("season");
  const hourSlider = document.getElementById("hourOfDay");

  aspectSlider.addEventListener("input", (e) => {
    currentAspect = parseFloat(e.target.value);
    document.getElementById("aspectRatio-value").innerText =
      currentAspect.toFixed(1);
    rebuildSkywell(currentAspect);
    updateSunPosition(currentHour, currentSeason); // 重建后重新计算遮挡
  });

  rotationSlider.addEventListener("input", (e) => {
    currentRotation = parseInt(e.target.value);
    document.getElementById("rotation-value").innerText = currentRotation + "°";
    skywell.rotation.y = (currentRotation * Math.PI) / 180;
    // 建筑旋转后，重新计算网格点遮挡
    updateSunPosition(currentHour, currentSeason);
  });

  seasonSlider.addEventListener("input", (e) => {
    currentSeason = parseInt(e.target.value);
    document.getElementById("season-value").innerText =
      seasonNames[currentSeason];
    createRain(currentSeason);
    updateSunPosition(currentHour, currentSeason);
  });

  hourSlider.addEventListener("input", (e) => {
    currentHour = parseInt(e.target.value);
    document.getElementById("hourOfDay-value").innerText = currentHour;
    updateSunPosition(currentHour, currentSeason);
  });

  // 初始调用
  rebuildSkywell(currentAspect);
  createSunlightGrid();
  createRain(currentSeason);
  updateSunPosition(currentHour, currentSeason);
}

// ========== 窗口自适应 ==========
window.addEventListener("resize", onWindowResize, false);
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// ========== 动画循环 ==========
function animate() {
  requestAnimationFrame(animate);
  controls.update(); // 用于阻尼效果
  updateRain();
  renderer.render(scene, camera);
}

// 启动一切
initControls();
animate();
