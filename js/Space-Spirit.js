// ========== 初始化场景、相机、渲染器 ==========
const canvasContainer = document.getElementById("canvas-container");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xaaccff); // 淡蓝天空
scene.fog = new THREE.Fog(0xaaccff, 20, 60); // 添加雾效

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
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap; // 柔和阴影
renderer.outputEncoding = THREE.sRGBEncoding; // 色彩空间优化（Three.js r137+ 可能已变更，此处保留不影响）
canvasContainer.appendChild(renderer.domElement);

// 轨道控制器
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.target.set(0, 2, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxPolarAngle = Math.PI / 2;

// ========== 光照系统 ==========
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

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
sunLight.shadow.bias = -0.0005; // 减少阴影偏移瑕疵
scene.add(sunLight);
scene.add(sunLight.target); // 只添加一次
sunLight.target.position.set(0, 0, 0);

// 辅助地面网格（可选，保留作为参考，但调低透明度）
const gridHelper = new THREE.GridHelper(20, 20, 0x888888, 0x444444);
gridHelper.position.y = 0;
gridHelper.material.opacity = 0.2;
gridHelper.material.transparent = true;
scene.add(gridHelper);

// ========== 全局变量 ==========
const skywell = new THREE.Group();
scene.add(skywell);

let walls = []; // 存储墙的Mesh（用于遮挡）
let roofPieces = []; // 存储屋顶Mesh（用于遮挡）
let gridPoints = []; // 日照采样点（作为skywell子物体）
let rainParticles = null;

const seasonNames = ["春", "夏", "秋", "冬"];
const seasonColors = [0xffeedd, 0xffaa66, 0xccaa88, 0xaaccff]; // 环境光色调
const rainIntensity = [0.3, 0.8, 0.4, 0.1];

let currentSeason = 0;
let currentHour = 12;
let currentRotation = 0;
let currentAspect = 1.0;

// ========== 纹理生成函数（程序化，避免外部图片）==========
function createWallTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#f0f0f0";
  ctx.fillRect(0, 0, 256, 256);
  // 添加细微的杂点
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = `rgba(100,100,100,${Math.random() * 0.1})`;
    ctx.fillRect(
      Math.floor(Math.random() * 256),
      Math.floor(Math.random() * 256),
      2,
      2,
    );
  }
  // 模拟砖缝线条（非常淡）
  ctx.strokeStyle = "#c0c0c0";
  ctx.lineWidth = 1;
  for (let i = 0; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.strokeStyle = "#c0c0c0";
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 1);
  return texture;
}

function createRoofTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#2a2a2a";
  ctx.fillRect(0, 0, 256, 256);
  // 绘制瓦楞
  ctx.strokeStyle = "#4a4a4a";
  ctx.lineWidth = 4;
  for (let i = 8; i < 256; i += 16) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i - 8);
    ctx.strokeStyle = "#3a3a3a";
    ctx.stroke();
  }
  // 高光线
  ctx.strokeStyle = "#6a6a6a";
  ctx.lineWidth = 1;
  for (let i = 8; i < 256; i += 16) {
    ctx.beginPath();
    ctx.moveTo(0, i + 4);
    ctx.lineTo(256, i - 4);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 1);
  return texture;
}

function createGroundTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#8a9a8a";
  ctx.fillRect(0, 0, 512, 512);
  // 绘制石板接缝
  ctx.strokeStyle = "#6a7a6a";
  ctx.lineWidth = 4;
  const step = 64;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  // 随机斑点
  for (let j = 0; j < 200; j++) {
    ctx.fillStyle = `rgba(70,70,70,${Math.random() * 0.3})`;
    ctx.fillRect(
      Math.floor(Math.random() * 512),
      Math.floor(Math.random() * 512),
      8,
      8,
    );
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

const wallTexture = createWallTexture();
const roofTexture = createRoofTexture();
const groundTexture = createGroundTexture();

// ========== 构建天井模型（增强细节）==========
function rebuildSkywell(aspect = 1.0) {
  while (skywell.children.length > 0) {
    skywell.remove(skywell.children[0]);
  }
  walls = [];
  roofPieces = [];

  const depth = 10;
  const width = depth * aspect;
  const wallHeight = 6;
  const wallThick = 0.5;
  const roofOverhang = 1.2;

  // ----- 地面（青石板）-----
  const groundMat = new THREE.MeshStandardMaterial({
    map: groundTexture,
    roughness: 0.8,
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

  // ----- 天井中央水景（青石水缸）-----
  const poolBaseMat = new THREE.MeshStandardMaterial({
    color: 0x557788,
    roughness: 0.4,
  });
  const poolBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.0, 2.2, 0.3, 32),
    poolBaseMat,
  );
  poolBase.position.set(0, 0.15, 0);
  poolBase.castShadow = true;
  poolBase.receiveShadow = true;
  skywell.add(poolBase);

  const poolWaterMat = new THREE.MeshStandardMaterial({
    color: 0x226688,
    emissive: 0x112233,
    transparent: true,
    opacity: 0.7,
  });
  const poolWater = new THREE.Mesh(
    new THREE.CylinderGeometry(1.8, 1.8, 0.1, 32),
    poolWaterMat,
  );
  poolWater.position.set(0, 0.3, 0);
  poolWater.receiveShadow = true;
  skywell.add(poolWater);

  // 石制地漏（装饰）
  const drainMat = new THREE.MeshStandardMaterial({ color: 0x666666 });
  const drain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.4, 0.1, 8),
    drainMat,
  );
  drain.position.set(0, 0.35, 1.2);
  drain.castShadow = true;
  skywell.add(drain);

  // ----- 围墙材质（带纹理）-----
  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTexture,
    roughness: 0.7,
  });

  // 四面墙（主墙体）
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

  // ----- 马头墙（阶梯状山墙）仅前后墙添加-----
  const stepHeight = 1.2;
  const stepWidth = 1.5;
  const numSteps = 3;
  // 后墙马头 (z正)
  for (let i = 0; i < numSteps; i++) {
    const stepBlock = new THREE.Mesh(
      new THREE.BoxGeometry(
        stepWidth * (numSteps - i),
        stepHeight,
        wallThick * 1.5,
      ),
      wallMat,
    );
    stepBlock.position.set(
      -width / 2 + stepWidth / 2 + i * stepWidth * 0.8,
      wallHeight + stepHeight / 2 + i * stepHeight * 0.8,
      depth / 2 + wallThick / 2,
    );
    stepBlock.castShadow = true;
    stepBlock.receiveShadow = true;
    skywell.add(stepBlock);
    walls.push(stepBlock); // 加入遮挡计算

    // 右侧对称
    const stepBlockR = stepBlock.clone();
    stepBlockR.position.x = width / 2 - stepWidth / 2 - i * stepWidth * 0.8;
    skywell.add(stepBlockR);
    walls.push(stepBlockR);
  }
  // 前墙马头类似 (z负)
  for (let i = 0; i < numSteps; i++) {
    const stepBlock = new THREE.Mesh(
      new THREE.BoxGeometry(
        stepWidth * (numSteps - i),
        stepHeight,
        wallThick * 1.5,
      ),
      wallMat,
    );
    stepBlock.position.set(
      -width / 2 + stepWidth / 2 + i * stepWidth * 0.8,
      wallHeight + stepHeight / 2 + i * stepHeight * 0.8,
      -depth / 2 - wallThick / 2,
    );
    stepBlock.castShadow = true;
    stepBlock.receiveShadow = true;
    skywell.add(stepBlock);
    walls.push(stepBlock);

    const stepBlockR = stepBlock.clone();
    stepBlockR.position.x = width / 2 - stepWidth / 2 - i * stepWidth * 0.8;
    skywell.add(stepBlockR);
    walls.push(stepBlockR);
  }

  // ----- 木柱（圆柱）-----
  const pillarMat = new THREE.MeshStandardMaterial({
    color: 0x8b5a2b,
    roughness: 0.5,
  });
  const pillarPositions = [
    [-width / 2 + 0.8, 0, -depth / 2 + 0.8],
    [width / 2 - 0.8, 0, -depth / 2 + 0.8],
    [-width / 2 + 0.8, 0, depth / 2 - 0.8],
    [width / 2 - 0.8, 0, depth / 2 - 0.8],
    [-width / 2 + 0.8, 0, 0],
    [width / 2 - 0.8, 0, 0],
  ];
  pillarPositions.forEach((pos) => {
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.3, wallHeight, 12),
      pillarMat,
    );
    pillar.position.set(pos[0], wallHeight / 2, pos[2]);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    skywell.add(pillar);
    // 柱子不加入walls遮挡数组（可选，但一般不会完全遮挡光线，为简化不加）
  });

  // ----- 屋顶（带瓦片纹理和屋脊）-----
  const roofMat = new THREE.MeshStandardMaterial({
    map: roofTexture,
    roughness: 0.9,
    emissive: 0x111111,
  });
  const roofLength = depth + roofOverhang * 2;
  const roofWidth = width + roofOverhang * 2;
  const roofSlope = 0.4;

  // 前坡
  const roofFront = new THREE.Mesh(
    new THREE.BoxGeometry(roofWidth, 0.2, roofLength / 2),
    roofMat,
  );
  roofFront.position.set(0, wallHeight + 0.5, depth / 4 + roofOverhang / 2);
  roofFront.rotation.x = -Math.PI / 6;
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

  // 屋脊装饰（简单长条）
  const ridgeMat = new THREE.MeshStandardMaterial({ color: 0xaaaaaa });
  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.3, roofLength),
    ridgeMat,
  );
  ridge.position.set(0, wallHeight + 0.8, 0);
  ridge.castShadow = true;
  skywell.add(ridge);

  // 重新生成日照网格点（作为skywell子物体）
  createSunlightGrid(width, depth);
}

// ========== 创建日照分析网格点（美观的圆环）==========
function createSunlightGrid(width, depth) {
  // 移除旧网格点
  gridPoints.forEach((p) => p.parent?.remove(p));
  gridPoints = [];

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xffaa00,
    emissive: 0x442200,
    transparent: true,
    opacity: 0.8,
  });

  const spacing = 0.9;
  const xMin = -width / 2 + 1.2;
  const xMax = width / 2 - 1.2;
  const zMin = -depth / 2 + 1.2;
  const zMax = depth / 2 - 1.2;

  for (let x = xMin; x <= xMax; x += spacing) {
    for (let z = zMin; z <= zMax; z += spacing) {
      // 使用扁平圆环，视觉效果更佳
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.15, 0.03, 8, 20),
        ringMat,
      );
      ring.rotation.x = Math.PI / 2; // 平躺
      ring.position.set(x, 0.15, z);
      ring.castShadow = false;
      ring.receiveShadow = false;
      skywell.add(ring);
      gridPoints.push(ring);
    }
  }
}

// ========== 更新太阳位置和网格点颜色 ==========
function updateSunPosition(hour, season) {
  const latitude = (30 * Math.PI) / 180;
  let declination = 0;
  if (season === 0) declination = 0;
  else if (season === 1) declination = 23.5;
  else if (season === 2) declination = 0;
  else if (season === 3) declination = -23.5;
  const declRad = (declination * Math.PI) / 180;

  const hourAngle = ((hour - 12) * 15 * Math.PI) / 180;

  const sinElev =
    Math.sin(latitude) * Math.sin(declRad) +
    Math.cos(latitude) * Math.cos(declRad) * Math.cos(hourAngle);
  const elevation = Math.asin(Math.max(-1, Math.min(1, sinElev)));

  let azimuth;
  if (Math.cos(elevation) < 1e-6) {
    azimuth = 0;
  } else {
    const cosAz =
      (Math.sin(declRad) - Math.sin(latitude) * sinElev) /
      (Math.cos(latitude) * Math.cos(elevation));
    const sinAz =
      (Math.cos(declRad) * Math.sin(hourAngle)) / Math.cos(elevation);
    azimuth = Math.atan2(sinAz, cosAz);
  }

  // 坐标系：+X东，+Z北
  const sunDir = new THREE.Vector3(
    Math.sin(azimuth) * Math.cos(elevation),
    Math.sin(elevation),
    Math.cos(azimuth) * Math.cos(elevation),
  ).normalize();

  sunLight.position.copy(sunDir.clone().multiplyScalar(30));
  sunLight.target.position.set(0, 0, 0); // 确保target在世界原点

  if (season === 1) sunLight.color.setHex(0xffdd99);
  else if (season === 3) sunLight.color.setHex(0xffccaa);
  else sunLight.color.setHex(0xfff5d1);

  ambientLight.color.setHex(seasonColors[season]);

  updateGridIllumination();
}

function updateGridIllumination() {
  const raycaster = new THREE.Raycaster();
  const lightPos = sunLight.position.clone();

  gridPoints.forEach((point) => {
    const direction = lightPos.clone().sub(point.position).normalize();
    raycaster.set(point.position, direction);
    const obstacles = walls.concat(roofPieces);
    const intersects = raycaster.intersectObjects(obstacles);

    if (intersects.length > 0) {
      const distToLight = point.position.distanceTo(lightPos);
      const firstIntersect = intersects[0];
      if (firstIntersect.distance < distToLight - 0.1) {
        point.material.color.setHex(0x444444); // 阴影中灰色
        point.material.emissive.setHex(0x111111);
      } else {
        point.material.color.setHex(0xffaa00); // 阳光下橙色
        point.material.emissive.setHex(0x442200);
      }
    } else {
      point.material.color.setHex(0xffaa00);
      point.material.emissive.setHex(0x442200);
    }
  });

  // 计算日照覆盖率
  const total = gridPoints.length;
  const lit = gridPoints.filter(
    (p) => p.material.color.getHex() === 0xffaa00,
  ).length;
  const coverage = total > 0 ? ((lit / total) * 100).toFixed(1) : 0;
  document.getElementById("sunlight-coverage").innerText = coverage + "%";

  // 简单通风模拟
  let vent = "中等";
  if (currentSeason === 1 && currentHour > 8 && currentHour < 18) vent = "良好";
  else if (currentSeason === 3) vent = "差";
  else if (currentSeason === 0 || currentSeason === 2) vent = "中等";
  document.getElementById("ventilation-efficiency").innerText = vent;
}

// ========== 雨水粒子系统（带纹理，更自然）==========
function createRain(season) {
  if (rainParticles) scene.remove(rainParticles);

  const intensity = rainIntensity[season] || 0.3;
  if (intensity === 0) return;

  const count = Math.floor(1200 * intensity);
  const rainGeometry = new THREE.BufferGeometry();
  const rainPositions = new Float32Array(count * 3);
  const rainSpeeds = new Float32Array(count); // 存储下落速度偏移

  for (let i = 0; i < count; i++) {
    rainPositions[i * 3] = (Math.random() - 0.5) * 25;
    rainPositions[i * 3 + 1] = Math.random() * 15 + 5;
    rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 25;
    rainSpeeds[i] = 0.05 + Math.random() * 0.05;
  }
  rainGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(rainPositions, 3),
  );
  rainGeometry.setAttribute("speed", new THREE.BufferAttribute(rainSpeeds, 1)); // 自定义属性，动画中使用

  // 创建雨滴纹理（细长条）
  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#aaccff";
  ctx.fillRect(0, 0, 16, 16);
  ctx.clearRect(0, 0, 16, 16);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(7, 2, 2, 12);
  const rainMap = new THREE.CanvasTexture(canvas);

  const rainMat = new THREE.PointsMaterial({
    color: 0x88aaff,
    map: rainMap,
    size: 0.25,
    transparent: true,
    opacity: 0.7 * intensity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  rainParticles = new THREE.Points(rainGeometry, rainMat);
  scene.add(rainParticles);
}

function updateRain() {
  if (!rainParticles) return;
  const positions = rainParticles.geometry.attributes.position.array;
  const speeds = rainParticles.geometry.attributes.speed?.array || null; // 向后兼容
  const count = positions.length / 3;

  for (let i = 0; i < count; i++) {
    // 下落，并轻微水平摆动模拟风
    positions[i * 3 + 1] -= 0.12 + (speeds ? speeds[i] * 0.5 : 0.05);
    positions[i * 3] += Math.sin(Date.now() * 0.002 + i) * 0.002; // 微风摆动

    if (positions[i * 3 + 1] < 0) {
      positions[i * 3] = (Math.random() - 0.5) * 25;
      positions[i * 3 + 1] = Math.random() * 15 + 5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 25;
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
    updateSunPosition(currentHour, currentSeason);
  });

  rotationSlider.addEventListener("input", (e) => {
    currentRotation = parseInt(e.target.value);
    document.getElementById("rotation-value").innerText = currentRotation + "°";
    skywell.rotation.y = (currentRotation * Math.PI) / 180;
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

  rebuildSkywell(currentAspect);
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
  controls.update();
  updateRain();
  renderer.render(scene, camera);
}

initControls();
animate();
