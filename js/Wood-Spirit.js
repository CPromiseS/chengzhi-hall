/**
 * 木构之骨 - 中国传统建筑结构可视化系统
 * 穿斗式结构搭建游戏
 */

// 建筑结构类
class WoodenStructure {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.container = null;

    this.currentStep = 0;
    this.placedComponents = {
      column: 0,
      beam: 0,
      lintel: 0,
      purlin: 0,
    };

    this.totalSteps = [
      {
        id: 1,
        title: "放置四角立柱",
        description: "将立柱放置在四个角落位置",
        target: { column: 4 },
      },
      {
        id: 2,
        title: "放置中央立柱",
        description: "在中心位置放置支撑柱",
        target: { column: 5 },
      },
      {
        id: 3,
        title: "安装底层穿枋",
        description: "连接立柱底部的穿枋",
        target: { lintel: 2 },
      },
      {
        id: 4,
        title: "安装二层穿枋",
        description: "连接立柱中部的穿枋",
        target: { lintel: 4 },
      },
      {
        id: 5,
        title: "放置大梁",
        description: "架设主要承重梁",
        target: { beam: 3 },
      },
      {
        id: 6,
        title: "安装檩条",
        description: "放置屋顶的檩条",
        target: { purlin: 5 },
      },
      {
        id: 7,
        title: "安装斜撑",
        description: "增加结构稳定性的斜撑",
        target: {},
      },
      {
        id: 8,
        title: "完成结构",
        description: "恭喜！穿斗式结构搭建完成",
        target: {},
      },
    ];

    this.dragging = false;
    this.draggedObject = null;
    this.dragOffset = new THREE.Vector3();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    // 目标放置位置（标记点）
    this.targetPositions = [];
  }

  // 初始化Three.js场景
  init(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) {
      console.error("找不到容器元素:", containerId);
      return;
    }

    // 创建渲染器
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(
      this.container.clientWidth,
      this.container.clientHeight,
    );
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // 创建场景
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf8f5f0);
    this.scene.fog = new THREE.Fog(0xf8f5f0, 10, 50);

    // 创建相机
    const aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
    this.camera.position.set(15, 10, 15);
    this.camera.lookAt(0, 2, 0);

    // 创建控制器
    this.controls = new THREE.OrbitControls(
      this.camera,
      this.renderer.domElement,
    );
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.maxPolarAngle = Math.PI / 2;
    this.controls.minDistance = 5;
    this.controls.maxDistance = 50;

    // 设置光照
    this.setupLighting();

    // 创建地面和网格
    this.createGround();

    // 创建目标放置点
    this.createTargetPositions();

    // 设置事件监听
    this.setupEventListeners();

    // 初始化UI
    this.initUI();

    // 开始动画循环
    this.animate();

    // 显示第一步引导
    this.updateStepGuide();
  }

  // 设置光照
  setupLighting() {
    // 环境光
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    // 方向光（模拟太阳）
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(20, 30, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.left = -20;
    directionalLight.shadow.camera.right = 20;
    directionalLight.shadow.camera.top = 20;
    directionalLight.shadow.camera.bottom = -20;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    this.scene.add(directionalLight);

    // 辅助光
    const hemisphereLight = new THREE.HemisphereLight(0xfff8e1, 0x87ceeb, 0.3);
    this.scene.add(hemisphereLight);
  }

  // 创建地面
  createGround() {
    // 地面网格
    const gridHelper = new THREE.GridHelper(30, 30, 0xe6dcc3, 0xd4c9ac);
    gridHelper.position.y = -0.01;
    this.scene.add(gridHelper);

    // 地面平面
    const groundGeometry = new THREE.PlaneGeometry(30, 30);
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0xf0e9d9,
      roughness: 0.8,
      metalness: 0.2,
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);
  }

  // 创建目标放置点
  createTargetPositions() {
    // 穿斗式结构的典型位置
    const positions = [
      // 四角立柱位置
      { x: -3, z: -3, type: "column", step: 1 },
      { x: 3, z: -3, type: "column", step: 1 },
      { x: -3, z: 3, type: "column", step: 1 },
      { x: 3, z: 3, type: "column", step: 1 },
      // 中央立柱位置
      { x: 0, z: 0, type: "column", step: 2 },
      // 底层穿枋位置
      { x: -3, z: 0, type: "lintel", step: 3, rotation: { y: Math.PI / 2 } },
      { x: 3, z: 0, type: "lintel", step: 3, rotation: { y: Math.PI / 2 } },
      // 二层穿枋位置
      {
        x: -3,
        z: 0,
        type: "lintel",
        step: 4,
        rotation: { y: Math.PI / 2 },
        height: 2,
      },
      {
        x: 3,
        z: 0,
        type: "lintel",
        step: 4,
        rotation: { y: Math.PI / 2 },
        height: 2,
      },
      { x: 0, z: -3, type: "lintel", step: 4, height: 2 },
      { x: 0, z: 3, type: "lintel", step: 4, height: 2 },
      // 大梁位置
      { x: -3, z: 0, type: "beam", step: 5, height: 3 },
      { x: 3, z: 0, type: "beam", step: 5, height: 3 },
      { x: 0, z: 0, type: "beam", step: 5, height: 3 },
      // 檩条位置
      {
        x: -3,
        z: -3,
        type: "purlin",
        step: 6,
        height: 4,
        rotation: { y: Math.PI / 2 },
      },
      {
        x: 3,
        z: -3,
        type: "purlin",
        step: 6,
        height: 4,
        rotation: { y: Math.PI / 2 },
      },
      {
        x: -3,
        z: 3,
        type: "purlin",
        step: 6,
        height: 4,
        rotation: { y: Math.PI / 2 },
      },
      {
        x: 3,
        z: 3,
        type: "purlin",
        step: 6,
        height: 4,
        rotation: { y: Math.PI / 2 },
      },
      {
        x: 0,
        z: 0,
        type: "purlin",
        step: 6,
        height: 4,
        rotation: { y: Math.PI / 2 },
      },
    ];

    positions.forEach((pos, index) => {
      // 创建目标点标记
      const geometry = new THREE.CylinderGeometry(0.1, 0.1, 0.02, 16);
      const material = new THREE.MeshBasicMaterial({
        color: 0x1e90ff,
        transparent: true,
        opacity: 0.6,
      });
      const marker = new THREE.Mesh(geometry, material);
      marker.position.set(pos.x, 0.01, pos.z);
      marker.userData = { ...pos, index };

      // 初始时隐藏，在对应步骤显示
      marker.visible = this.currentStep >= pos.step - 1;

      this.scene.add(marker);
      this.targetPositions.push(marker);
    });
  }

  // 创建建筑构件
  createComponent(type, position = null) {
    let mesh;
    let height = 3;

    switch (type) {
      case "column":
        // 立柱：上细下粗的圆柱
        const columnGeometry = new THREE.CylinderGeometry(
          0.15,
          0.25,
          height,
          12,
        );
        const columnMaterial = new THREE.MeshStandardMaterial({
          color: 0x8b4513,
          roughness: 0.7,
          metalness: 0.1,
        });
        mesh = new THREE.Mesh(columnGeometry, columnMaterial);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { type: "column", placed: false };
        break;

      case "beam":
        // 大梁：矩形梁
        const beamGeometry = new THREE.BoxGeometry(6, 0.3, 0.4);
        const beamMaterial = new THREE.MeshStandardMaterial({
          color: 0xa0522d,
          roughness: 0.6,
          metalness: 0.2,
        });
        mesh = new THREE.Mesh(beamGeometry, beamMaterial);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        height = 3;
        mesh.userData = { type: "beam", placed: false };
        break;

      case "lintel":
        // 穿枋：连接柱子的横木
        const lintelGeometry = new THREE.BoxGeometry(0.3, 0.2, 6);
        const lintelMaterial = new THREE.MeshStandardMaterial({
          color: 0xb8860b,
          roughness: 0.5,
          metalness: 0.3,
        });
        mesh = new THREE.Mesh(lintelGeometry, lintelMaterial);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        height = 1;
        mesh.userData = { type: "lintel", placed: false };
        break;

      case "purlin":
        // 檩条：支撑屋顶的圆木
        const purlinGeometry = new THREE.CylinderGeometry(0.12, 0.12, 3, 10);
        const purlinMaterial = new THREE.MeshStandardMaterial({
          color: 0xd2691e,
          roughness: 0.8,
          metalness: 0.1,
        });
        mesh = new THREE.Mesh(purlinGeometry, purlinMaterial);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        height = 4;
        mesh.userData = { type: "purlin", placed: false };
        break;

      default:
        console.error("未知的构件类型:", type);
        return null;
    }

    // 设置位置
    if (position) {
      mesh.position.copy(position);
    } else {
      // 默认位置在视图前方
      mesh.position.set(0, height / 2, -8);
    }

    mesh.userData.height = height;
    this.scene.add(mesh);

    // 添加到场景并返回
    return mesh;
  }

  // 检查放置位置
  checkPlacement(mesh) {
    const type = mesh.userData.type;

    // 找到最近的同类型目标点
    const validTargets = this.targetPositions.filter(
      (target) =>
        target.userData.type === type &&
        target.userData.step === this.currentStep + 1,
    );

    if (validTargets.length === 0) return null;

    let nearestTarget = null;
    let minDistance = Infinity;

    validTargets.forEach((target) => {
      // 只考虑未使用的目标点
      if (target.userData.used) return;

      const distance = mesh.position.distanceTo(target.position);
      if (distance < minDistance) {
        minDistance = distance;
        nearestTarget = target;
      }
    });

    // 如果距离小于1单位，认为是有效放置
    if (nearestTarget && minDistance < 1.5) {
      return nearestTarget;
    }

    return null;
  }

  // 放置构件到目标位置
  placeComponent(mesh, target) {
    // 吸附到目标位置
    mesh.position.copy(target.position);
    mesh.position.y = target.userData.height || mesh.userData.height / 2;

    // 应用旋转
    if (target.userData.rotation) {
      mesh.rotation.y = target.userData.rotation.y || 0;
    }

    // 标记为已放置
    mesh.userData.placed = true;
    target.userData.used = true;
    target.visible = false;

    // 更新计数
    this.placedComponents[mesh.userData.type]++;

    // 检查步骤是否完成
    this.checkStepCompletion();

    // 显示知识点
    this.showKnowledge(mesh.userData.type);

    return true;
  }

  // 检查步骤完成情况
  checkStepCompletion() {
    const currentStepData = this.totalSteps[this.currentStep];
    if (!currentStepData.target) return;

    let allCompleted = true;

    Object.entries(currentStepData.target).forEach(([type, required]) => {
      if (this.placedComponents[type] < required) {
        allCompleted = false;
      }
    });

    if (allCompleted) {
      // 步骤完成，可以进入下一步
      document.getElementById("next-step").disabled = false;

      // 高亮显示下一步按钮
      setTimeout(() => {
        const nextBtn = document.getElementById("next-step");
        nextBtn.style.animation = "pulse 1s infinite";
        setTimeout(() => (nextBtn.style.animation = ""), 3000);
      }, 500);
    }

    // 更新UI计数
    this.updateComponentCounts();
  }

  // 进入下一步
  nextStep() {
    if (this.currentStep < this.totalSteps.length - 1) {
      this.currentStep++;

      // 更新步骤引导
      this.updateStepGuide();

      // 显示下一步的目标点
      this.updateTargetMarkers();

      // 禁用下一步按钮，直到完成当前步骤
      document.getElementById("next-step").disabled = true;

      // 更新步骤列表高亮
      this.updateStepsList();

      // 如果这是最后一步，显示完成信息
      if (this.currentStep === this.totalSteps.length - 1) {
        this.showCompletion();
      }

      return true;
    }
    return false;
  }

  // 上一步
  prevStep() {
    if (this.currentStep > 0) {
      this.currentStep--;
      this.updateStepGuide();
      this.updateTargetMarkers();
      this.updateStepsList();
      return true;
    }
    return false;
  }

  // 更新步骤引导
  updateStepGuide() {
    const stepData = this.totalSteps[this.currentStep];

    document.getElementById("step-title").textContent =
      `步骤${stepData.id}：${stepData.title}`;
    document.getElementById("step-description").textContent =
      stepData.description;

    // 更新进度
    const progress = ((this.currentStep + 1) / this.totalSteps.length) * 100;
    document.querySelector(".current-step").textContent =
      `步骤 ${stepData.id}/${this.totalSteps.length}`;
    document.querySelector(".progress-fill").style.width = `${progress}%`;
  }

  // 更新目标标记显示
  updateTargetMarkers() {
    this.targetPositions.forEach((marker) => {
      // 显示当前步骤及之前步骤的标记
      marker.visible =
        marker.userData.step === this.currentStep + 1 && !marker.userData.used;
    });
  }

  // 更新步骤列表
  updateStepsList() {
    const stepsList = document.getElementById("steps-list");
    const items = stepsList.querySelectorAll("li");

    items.forEach((item, index) => {
      item.classList.remove("active", "completed");

      if (index === this.currentStep) {
        item.classList.add("active");
      } else if (index < this.currentStep) {
        item.classList.add("completed");
      }
    });
  }

  // 更新构件计数
  updateComponentCounts() {
    const stepData = this.totalSteps[this.currentStep];

    ["column", "beam", "lintel", "purlin"].forEach((type) => {
      const element = document.getElementById(`${type}-count`);
      if (element) {
        const required = stepData.target?.[type] || 0;
        const placed = this.placedComponents[type] || 0;
        element.textContent = required > 0 ? `${placed}/${required}` : placed;
      }
    });
  }

  // 显示知识点
  showKnowledge(type) {
    const knowledge = {
      column: {
        title: "立柱的作用",
        content:
          "立柱是穿斗式结构的核心承重构件，通常选用杉木或楠木。立柱下端埋入石础，防止木柱受潮。",
      },
      beam: {
        title: "大梁的智慧",
        content:
          "大梁（也称为柁梁）是主要水平承重构件，常选用粗壮的原木。梁头雕刻常体现主人的身份地位。",
      },
      lintel: {
        title: "穿枋的连接",
        content:
          "穿枋横向连接立柱，形成稳定的框架结构。其独特的榫卯连接方式实现了'墙倒屋不塌'的抗震效果。",
      },
      purlin: {
        title: "檩条的支撑",
        content:
          "檩条沿屋顶方向架设，承载椽子与瓦片。檩条与柱头以'斗拱'或'插拱'相连，体现力学与美学的结合。",
      },
    };

    if (knowledge[type]) {
      const card = document.getElementById("knowledge-card");
      const title = document.getElementById("knowledge-title");
      const content = document.getElementById("knowledge-content");

      title.textContent = knowledge[type].title;
      content.textContent = knowledge[type].content;

      card.classList.remove("hidden");

      // 3秒后自动隐藏
      setTimeout(() => {
        if (!card.classList.contains("hidden")) {
          card.classList.add("hidden");
        }
      }, 5000);
    }
  }

  // 显示完成信息
  showCompletion() {
    const card = document.getElementById("knowledge-card");
    const title = document.getElementById("knowledge-title");
    const content = document.getElementById("knowledge-content");

    title.textContent = "恭喜！穿斗式结构搭建完成";
    content.textContent =
      "您已成功搭建完整的穿斗式木结构。这种结构以立柱承重、穿枋连接，具有优秀的抗震性能，体现了中国传统建筑的智慧。";

    card.classList.remove("hidden");

    // 播放完成音效（可以后续添加）
    console.log("结构搭建完成！");
  }

  // 设置事件监听
  setupEventListeners() {
    // 鼠标事件
    this.renderer.domElement.addEventListener(
      "pointerdown",
      this.onPointerDown.bind(this),
    );
    this.renderer.domElement.addEventListener(
      "pointermove",
      this.onPointerMove.bind(this),
    );
    this.renderer.domElement.addEventListener(
      "pointerup",
      this.onPointerUp.bind(this),
    );

    // 窗口大小调整
    window.addEventListener("resize", this.onWindowResize.bind(this));

    // 构件拖拽事件
    this.setupComponentDrag();
  }

  // 初始化UI事件
  initUI() {
    // 下一步按钮
    document.getElementById("next-step").addEventListener("click", () => {
      if (this.nextStep()) {
        this.updateStepGuide();
      }
    });

    // 上一步按钮
    document.getElementById("prev-step").addEventListener("click", () => {
      if (this.prevStep()) {
        this.updateStepGuide();
      }
    });

    // 自动放置按钮
    document.getElementById("auto-place").addEventListener("click", () => {
      this.autoPlaceCurrentStep();
    });

    // 关闭知识点卡片
    document.getElementById("close-knowledge").addEventListener("click", () => {
      document.getElementById("knowledge-card").classList.add("hidden");
    });

    // 构件拖拽事件
    this.setupComponentDrag();
  }

  // 设置构件拖拽
  setupComponentDrag() {
    const componentItems = document.querySelectorAll(".component-item");

    componentItems.forEach((item) => {
      // 开始拖拽
      item.addEventListener("dragstart", (e) => {
        const type = e.target.dataset.type;
        e.dataTransfer.setData("text/plain", type);
        e.target.classList.add("dragging");
      });

      // 结束拖拽
      item.addEventListener("dragend", (e) => {
        e.target.classList.remove("dragging");
      });
    });

    // 在3D视图区域放置
    this.renderer.domElement.addEventListener("dragover", (e) => {
      e.preventDefault();
    });

    this.renderer.domElement.addEventListener("drop", (e) => {
      e.preventDefault();
      const type = e.dataTransfer.getData("text/plain");
      if (type) {
        this.addComponentByType(type);
      }
    });
  }

  // 根据类型添加构件
  addComponentByType(type) {
    // 检查当前步骤是否需要这个构件
    const stepData = this.totalSteps[this.currentStep];
    if (!stepData.target || !stepData.target[type]) {
      alert(`当前步骤不需要放置${this.getComponentName(type)}`);
      return;
    }

    // 检查是否已经放置足够
    if (this.placedComponents[type] >= stepData.target[type]) {
      alert(`当前步骤的${this.getComponentName(type)}已经放置完成`);
      return;
    }

    // 创建构件
    const component = this.createComponent(type);
    if (component) {
      // 设置为可拖拽
      component.userData.draggable = true;
    }
  }

  // 获取构件中文名
  getComponentName(type) {
    const names = {
      column: "立柱",
      beam: "大梁",
      lintel: "穿枋",
      purlin: "檩条",
    };
    return names[type] || type;
  }

  // 自动放置当前步骤的构件
  autoPlaceCurrentStep() {
    const stepData = this.totalSteps[this.currentStep];

    if (!stepData.target) return;

    Object.entries(stepData.target).forEach(([type, required]) => {
      const placed = this.placedComponents[type] || 0;
      const needToPlace = required - placed;

      for (let i = 0; i < needToPlace; i++) {
        // 找到未使用的目标点
        const target = this.targetPositions.find(
          (t) =>
            t.userData.type === type &&
            t.userData.step === this.currentStep + 1 &&
            !t.userData.used,
        );

        if (target) {
          const component = this.createComponent(type, target.position.clone());
          if (component) {
            this.placeComponent(component, target);
          }
        }
      }
    });
  }

  // 鼠标按下事件
  onPointerDown(event) {
    if (event.button !== 0) return; // 只响应左键

    // 计算鼠标在归一化设备坐标中的位置
    const rect = this.renderer.domElement.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    // 创建射线
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(x, y), this.camera);

    // 检测与可拖拽对象的交点
    const draggableObjects = [];
    this.scene.traverse((object) => {
      if (
        object.userData &&
        object.userData.draggable &&
        !object.userData.placed
      ) {
        draggableObjects.push(object);
      }
    });

    const intersects = raycaster.intersectObjects(draggableObjects);

    if (intersects.length > 0) {
      this.dragging = true;
      this.draggedObject = intersects[0].object;

      // 计算偏移量
      const intersectPoint = new THREE.Vector3();
      raycaster.ray.intersectPlane(this.groundPlane, intersectPoint);
      this.dragOffset.copy(intersectPoint).sub(this.draggedObject.position);

      // 视觉反馈
      this.draggedObject.material.emissive.setHex(0x333333);
    }
  }

  // 鼠标移动事件
  onPointerMove(event) {
    if (!this.dragging || !this.draggedObject) return;

    // 计算鼠标位置
    const rect = this.renderer.domElement.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    // 计算射线与地面的交点
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(x, y), this.camera);

    const intersectPoint = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(this.groundPlane, intersectPoint)) {
      // 应用偏移量
      const newPosition = intersectPoint.clone().sub(this.dragOffset);
      newPosition.y = this.draggedObject.userData.height / 2;
      this.draggedObject.position.copy(newPosition);
    }
  }

  // 鼠标释放事件
  onPointerUp(event) {
    if (this.dragging && this.draggedObject) {
      // 检查是否可以放置
      const target = this.checkPlacement(this.draggedObject);
      if (target) {
        this.placeComponent(this.draggedObject, target);
      }

      // 重置视觉反馈
      this.draggedObject.material.emissive.setHex(0x000000);

      this.dragging = false;
      this.draggedObject = null;
    }
  }

  // 窗口大小调整
  onWindowResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
  }

  // 动画循环
  animate() {
    requestAnimationFrame(this.animate.bind(this));

    // 更新控制器
    if (this.controls) {
      this.controls.update();
    }

    // 渲染场景
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }

    // 更新目标标记的闪烁效果
    const time = Date.now() * 0.001;
    this.targetPositions.forEach((marker) => {
      if (marker.visible) {
        marker.material.opacity = 0.4 + 0.3 * Math.sin(time * 3);
      }
    });
  }
}

// 初始化应用
window.addEventListener("DOMContentLoaded", () => {
  const app = new WoodenStructure();
  app.init("viewer");

  // 暴露给控制台调试
  window.WoodenStructureApp = app;

  console.log("木构之骨 - 中国传统建筑结构可视化系统已启动");
});
