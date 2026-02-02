// ==================== 全局变量和配置 ====================
let scene, camera, renderer;
let raycaster;
let blocks = []; // 所有方块的数组
let groundBlocks = []; // 地面方块的数组

// 玩家状态
const player = {
  position: new THREE.Vector3(0, 1.6, 10),
  velocity: new THREE.Vector3(0, 0, 0),
  speed: 0.1,
  isLocked: false,
  isGrounded: true,
  jumpForce: 0.18,
  gravity: 0.015,
  isCrouching: false,
  normalHeight: 1.6,
  crouchHeight: 1.0,
};

// 键盘输入状态
const keys = {
  w: false,
  a: false,
  s: false,
  d: false,
  space: false,
  ctrl: false,
};

// 方块类型定义 - 徽派建筑专用
const BLOCK_TYPES = [
  { id: "white_wall", name: "白墙", color: 0xf8f5f2, size: [1, 1, 1] },
  { id: "grey_tile", name: "青瓦", color: 0x4a5568, size: [1, 0.2, 1] },
  { id: "wood_dark", name: "木柱", color: 0x8b4513, size: [1, 1, 1] },
  { id: "brick_red", name: "砖墙", color: 0xa0522d, size: [1, 1, 1] },
  { id: "stone_grey", name: "石基", color: 0x718096, size: [1, 1, 1] },
  { id: "window_frame", name: "窗框", color: 0x2d3748, size: [1, 1, 0.1] },
];

let selectedBlockIndex = 0; // 当前选中的方块索引

// ==================== 初始化函数 ====================
function init() {
  // 创建场景
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb); // 天空蓝
  scene.fog = new THREE.Fog(0x87ceeb, 20, 100);

  // 创建相机 - 第一人称视角
  camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000,
  );
  camera.position.copy(player.position);
  camera.rotation.set(0, 0, 0, "YXZ"); // 1. 重置所有旋转角度
  camera.lookAt(0, player.position.y, 0); // 2. 看向正前方（世界中心）

  // 创建渲染器
  const canvas = document.getElementById("gameCanvas");
  renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // 创建光源
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(50, 100, 50);
  directionalLight.castShadow = true;
  directionalLight.shadow.mapSize.width = 2048;
  directionalLight.shadow.mapSize.height = 2048;
  scene.add(directionalLight);

  // 创建射线检测器
  raycaster = new THREE.Raycaster();

  // 创建地面和初始地形
  createGround();
  createInitialTerrain();

  // 初始化物品栏
  initInventory();

  // 设置事件监听
  setupEventListeners();

  // 请求指针锁定
  canvas.addEventListener("click", requestPointerLock);

  // 开始动画循环
  animate();
}

// ==================== 地形创建 ====================
function createGround() {
  const groundSize = 20;
  const blockSize = 1;

  // 创建统一的灰色石基地面
  for (let x = -groundSize / 2; x < groundSize / 2; x++) {
    for (let z = -groundSize / 2; z < groundSize / 2; z++) {
      const geometry = new THREE.BoxGeometry(blockSize, 0.5, blockSize);
      const material = new THREE.MeshLambertMaterial({ color: 0x718096 }); // 石灰色
      const block = new THREE.Mesh(geometry, material);

      block.position.set(x * blockSize, -0.25, z * blockSize);
      block.receiveShadow = true;
      block.userData = { type: "ground", color: 0x718096 };

      scene.add(block);
      groundBlocks.push(block);
      blocks.push(block);
    }
  }
}

function createInitialTerrain() {
  // 创建一些初始的测试方块
  const testBlocks = [
    { x: 0, y: 0, z: 0, type: 0 },
    { x: 1, y: 0, z: 0, type: 1 },
    { x: 2, y: 0, z: 0, type: 2 },
    { x: 0, y: 0, z: 1, type: 3 },
    { x: 1, y: 1, z: 0, type: 4 },
  ];

  testBlocks.forEach((blockData) => {
    const type = BLOCK_TYPES[blockData.type];
    const geometry = new THREE.BoxGeometry(...type.size);
    const material = new THREE.MeshLambertMaterial({ color: type.color });
    const block = new THREE.Mesh(geometry, material);

    block.position.set(blockData.x, blockData.y, blockData.z);
    block.castShadow = true;
    block.receiveShadow = true;
    block.userData = {
      type: "placed",
      blockType: blockData.type,
      color: type.color,
    };

    scene.add(block);
    blocks.push(block);
  });
}

// ==================== 物品栏系统 ====================
function initInventory() {
  const slotsContainer = document.querySelector(".inventory-slots");
  const selectedNameElement = document.getElementById("selectedBlockName");

  // 清空现有的插槽
  slotsContainer.innerHTML = "";

  // 为每种方块类型创建物品栏插槽
  BLOCK_TYPES.forEach((blockType, index) => {
    const slot = document.createElement("div");
    slot.className = `inventory-slot ${index === selectedBlockIndex ? "selected" : ""}`;
    slot.dataset.index = index;

    slot.innerHTML = `
            <div class="block-preview" style="background-color: #${blockType.color.toString(16).padStart(6, "0")};"></div>
            <div class="block-name">${blockType.name}</div>
            <div class="slot-number">${index + 1}</div>
        `;

    // 点击选择方块
    slot.addEventListener("click", () => {
      selectBlock(index);
    });

    slotsContainer.appendChild(slot);
  });

  // 更新当前选中方块的显示
  selectedNameElement.textContent = BLOCK_TYPES[selectedBlockIndex].name;
}

function selectBlock(index) {
  selectedBlockIndex = index;

  // 更新物品栏UI
  document.querySelectorAll(".inventory-slot").forEach((slot, i) => {
    if (i === index) {
      slot.classList.add("selected");
    } else {
      slot.classList.remove("selected");
    }
  });

  // 更新显示的方块名称
  document.getElementById("selectedBlockName").textContent =
    BLOCK_TYPES[index].name;

  console.log(`选中方块: ${BLOCK_TYPES[index].name}`);
}

// ==================== 事件监听器 ====================
function setupEventListeners() {
  // 键盘事件
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("keyup", onKeyUp);

  // 鼠标事件
  document.addEventListener("mousedown", onMouseDown);
  document.addEventListener("contextmenu", (e) => e.preventDefault());

  // 指针锁定事件
  document.addEventListener("pointerlockchange", onPointerLockChange);

  // 窗口大小调整
  window.addEventListener("resize", onWindowResize);

  // 数字键快速选择方块
  document.addEventListener("keydown", (e) => {
    const keyNum = parseInt(e.key);
    if (
      !isNaN(keyNum) &&
      keyNum >= 1 &&
      keyNum <= 6 &&
      keyNum <= BLOCK_TYPES.length
    ) {
      selectBlock(keyNum - 1);
    }
  });
}

function onKeyDown(event) {
  switch (event.code) {
    case "KeyW":
      keys.w = true;
      break;
    case "KeyA":
      keys.a = true;
      break;
    case "KeyS":
      keys.s = true;
      break;
    case "KeyD":
      keys.d = true;
      break;
    case "Space":
      if (!keys.space && player.isGrounded) {
        player.velocity.y = player.jumpForce;
        player.isGrounded = false;
      }
      keys.space = true;
      break;
    case "ControlLeft":
    case "ControlRight":
      keys.ctrl = true;
      player.isCrouching = true;
      player.position.y = player.crouchHeight;
      break;
  }
}

function onKeyUp(event) {
  switch (event.code) {
    case "KeyW":
      keys.w = false;
      break;
    case "KeyA":
      keys.a = false;
      break;
    case "KeyS":
      keys.s = false;
      break;
    case "KeyD":
      keys.d = false;
      break;
    case "Space":
      keys.space = false;
      break;
    case "ControlLeft":
    case "ControlRight":
      keys.ctrl = false;
      player.isCrouching = false;
      player.position.y = player.normalHeight;
      break;
  }
}

function onMouseDown(event) {
  if (!player.isLocked) {
    requestPointerLock();
    return;
  }

  // 设置射线从相机中心发出（第一人称）
  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);

  // 检测相交的方块（排除地面方块）
  const intersects = raycaster.intersectObjects(
    blocks.filter((b) => b.userData.type !== "ground"),
  );

  if (intersects.length > 0) {
    const intersectedBlock = intersects[0].object;
    const intersectionPoint = intersects[0].point;
    const intersectionNormal = intersects[0].face.normal;

    if (event.button === 0) {
      // 左键 - 破坏方块
      removeBlock(intersectedBlock);
    } else if (event.button === 2) {
      // 右键 - 放置方块
      placeBlock(intersectionPoint, intersectionNormal);
    }
  }
}

// ==================== 方块操作 ====================
function placeBlock(intersectionPoint, normal) {
  const blockType = BLOCK_TYPES[selectedBlockIndex];
  const blockSize = 1;

  // 计算新的方块位置（在点击面的相邻位置）
  // 修正：确保新方块对齐到网格
  const newPosition = intersectionPoint
    .clone()
    .add(normal.multiplyScalar(blockSize * 0.501)); // 稍微超过半个方块

  // 对齐到整数网格
  newPosition.x = Math.round(newPosition.x);
  newPosition.y = Math.round(newPosition.y);
  newPosition.z = Math.round(newPosition.z);

  // 检查位置是否已被占用
  const existingBlock = blocks.find(
    (block) =>
      Math.abs(block.position.x - newPosition.x) < 0.1 &&
      Math.abs(block.position.y - newPosition.y) < 0.1 &&
      Math.abs(block.position.z - newPosition.z) < 0.1,
  );

  if (!existingBlock) {
    const geometry = new THREE.BoxGeometry(...blockType.size);
    const material = new THREE.MeshLambertMaterial({ color: blockType.color });
    const block = new THREE.Mesh(geometry, material);

    block.position.copy(newPosition);
    block.castShadow = true;
    block.receiveShadow = true;
    block.userData = {
      type: "placed",
      blockType: selectedBlockIndex,
      color: blockType.color,
    };

    scene.add(block);
    blocks.push(block);

    console.log(
      `放置方块: ${blockType.name} 在位置 ${newPosition.x}, ${newPosition.y}, ${newPosition.z}`,
    );
  }
}

function removeBlock(block) {
  const index = blocks.indexOf(block);
  if (index > -1) {
    blocks.splice(index, 1);
    scene.remove(block);

    // 释放资源
    if (block.geometry) block.geometry.dispose();
    if (block.material) block.material.dispose();

    console.log("方块已移除");
  }
}

// ==================== 玩家移动和物理 ====================
function updatePlayerMovement() {
  if (!player.isLocked) return;

  const forward = new THREE.Vector3(0, 0, -1);
  const right = new THREE.Vector3(1, 0, 0);

  // 应用相机当前的旋转到方向向量上
  forward.applyQuaternion(camera.quaternion);
  right.applyQuaternion(camera.quaternion);

  // 将Y轴分量归零，确保移动仅在水平面
  forward.y = 0;
  right.y = 0;
  forward.normalize();
  right.normalize();

  // 根据按键输入计算移动向量
  const moveVector = new THREE.Vector3();
  if (keys.w) moveVector.add(forward);
  if (keys.s) moveVector.sub(forward);
  if (keys.a) moveVector.sub(right);
  if (keys.d) moveVector.add(right);

  // 应用移动
  if (moveVector.length() > 0) {
    moveVector.normalize().multiplyScalar(player.speed);
    player.position.add(moveVector);
  }

  // 应用重力
  if (!player.isGrounded) {
    player.velocity.y -= player.gravity;
    player.position.y += player.velocity.y;
    // 检查是否落地
    if (player.position.y <= player.normalHeight) {
      player.position.y = player.normalHeight;
      player.velocity.y = 0;
      player.isGrounded = true;
    }
  }

  // 限制移动范围
  const bounds = 25;
  player.position.x = Math.max(-bounds, Math.min(bounds, player.position.x));
  player.position.z = Math.max(-bounds, Math.min(bounds, player.position.z));
}

// ==================== 指针锁定 ====================
function requestPointerLock() {
  const canvas = document.getElementById("gameCanvas");
  canvas.requestPointerLock =
    canvas.requestPointerLock ||
    canvas.mozRequestPointerLock ||
    canvas.webkitRequestPointerLock;
  if (canvas.requestPointerLock) {
    canvas.requestPointerLock();
    canvas.focus();
  }
}

function onPointerLockChange() {
  const canvas = document.getElementById("gameCanvas");
  player.isLocked =
    document.pointerLockElement === canvas ||
    document.mozPointerLockElement === canvas ||
    document.webkitPointerLockElement === canvas;

  const prompt = document.getElementById("lockPrompt");
  const hint = document.getElementById("mouseHint");

  if (player.isLocked) {
    prompt.classList.add("hidden");
    hint.textContent = "鼠标已锁定 - 移动鼠标控制视角";
  } else {
    prompt.classList.remove("hidden");
    hint.textContent = "点击画面开始游戏";
  }
}

// ==================== 窗口调整 ====================
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// ==================== 鼠标视角控制 ====================
const MOUSE_SENSITIVITY = 0.002; // 鼠标灵敏度，可调节

document.addEventListener("mousemove", (event) => {
  if (!player.isLocked) return;

  const movementX =
    event.movementX || event.mozMovementX || event.webkitMovementX || 0;
  const movementY =
    event.movementY || event.mozMovementY || event.webkitMovementY || 0;

  // 1. 左右旋转 (绕世界Y轴)
  camera.rotation.y -= movementX * MOUSE_SENSITIVITY;

  // 2. 上下旋转 (绕相机自身的X轴)
  camera.rotation.x -= movementY * MOUSE_SENSITIVITY;

  // 3. 限制上下视角，防止翻转 (约正负85度)
  camera.rotation.x = Math.max(
    -Math.PI / 2.1,
    Math.min(Math.PI / 2.1, camera.rotation.x),
  );
});

// ==================== 动画循环 ====================
function animate() {
  requestAnimationFrame(animate);

  // 1. 更新玩家移动（下一步会修正这个函数）
  updatePlayerMovement();

  // 2. 【核心】相机位置永远跟随玩家位置
  camera.position.copy(player.position);

  // 3. 渲染
  renderer.render(scene, camera);
}

// ==================== 启动应用 ====================
// 等待页面加载完成后初始化
window.addEventListener("DOMContentLoaded", () => {
  console.log("徽派建筑搭建器 正在启动...");
  init();
});

// 导出全局变量供调试
window.app = {
  scene,
  camera,
  renderer,
  player,
  blocks,
  BLOCK_TYPES,
  selectBlock,
  removeBlock,
  placeBlock,
};
