// script.js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// --- 初始化场景、相机、渲染器 ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1e26); // 深灰蓝底色
// 添加一点雾效，增加景深感
scene.fog = new THREE.Fog(0x1a1e26, 10, 35);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(5, 4, 10);
camera.lookAt(0, 1.5, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true; // 开启阴影，增加真实感
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

// --- 灯光系统 (丰富美观) ---
// 环境光
const ambientLight = new THREE.AmbientLight(0x404060);
scene.add(ambientLight);

// 主光源 - 产生阴影的平行光 (模拟太阳)
const sunLight = new THREE.DirectionalLight(0xffeedd, 1.2);
sunLight.position.set(5, 12, 8);
sunLight.castShadow = true;
sunLight.receiveShadow = true;
sunLight.shadow.mapSize.width = 1024;
sunLight.shadow.mapSize.height = 1024;
const d = 15;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 30;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

// 辅助背光
const backLight = new THREE.DirectionalLight(0xccddff, 0.6);
backLight.position.set(-5, 3, -8);
scene.add(backLight);

// 暖色补光
const fillLight = new THREE.PointLight(0xffaa66, 0.5);
fillLight.position.set(2, 3, 5);
scene.add(fillLight);

// 添加一些点光源点缀橱窗区域（虽然不直接照模型，但增加氛围）
const showcaseLight = new THREE.PointLight(0xc99e6b, 0.8);
showcaseLight.position.set(-2, 4, 8);
scene.add(showcaseLight);

// --- 展台与地面 ---
// 一个漂亮的磨砂展台 (圆柱)
const platformMat = new THREE.MeshStandardMaterial({ 
    color: 0x5a4c3e, 
    roughness: 0.4, 
    metalness: 0.1,
    emissive: 0x221a12
});
const platformGeo = new THREE.CylinderGeometry(3.2, 3.2, 0.4, 64);
const platform = new THREE.Mesh(platformGeo, platformMat);
platform.position.set(0, 0, 0);
platform.receiveShadow = true;
platform.castShadow = true;
scene.add(platform);

// 平台上面的光滑石板
const slabMat = new THREE.MeshStandardMaterial({ color: 0x7a6a5a, roughness: 0.3, metalness: 0.05 });
const slabGeo = new THREE.CylinderGeometry(2.8, 2.8, 0.2, 64);
const slab = new THREE.Mesh(slabGeo, slabMat);
slab.position.set(0, 0.3, 0);
slab.receiveShadow = true;
slab.castShadow = true;
scene.add(slab);

// 地面网格 (装饰)
const gridHelper = new THREE.GridHelper(20, 20, 0xb89b7b, 0x4a3f35);
gridHelper.position.y = -0.01;
scene.add(gridHelper);

// 添加一些飘浮的粒子，增加氛围
const particleGeo = new THREE.BufferGeometry();
const particleCount = 400;
const posArray = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount * 3; i += 3) {
    posArray[i] = (Math.random() - 0.5) * 40;
    posArray[i+1] = (Math.random() * 8) + 2;
    posArray[i+2] = (Math.random() - 0.5) * 30;
}
particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
const particleMat = new THREE.PointsMaterial({ color: 0xdac09a, size: 0.08, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending });
const particles = new THREE.Points(particleGeo, particleMat);
scene.add(particles);

// --- 核心: 加载五种马头墙模型 (从外部文件) ---
const loader = new GLTFLoader();
// 存储加载好的模型
const loadedModels = [null, null, null, null, null];
// 模型文件路径数组
const modelFiles = [
    'models/鹊尾.glb',   // 鹊尾式
    'models/印斗.glb',   // 印斗式
    '../module/坐吻.glb',   // 坐吻式
    'models/朝笏.glb',   // 朝笏式
    'models/五行.glb'    // 五行式
];

// 当前展示的模型
let currentModelIndex = 0;
const mainModelGroup = new THREE.Group();
scene.add(mainModelGroup);
mainModelGroup.position.set(0, 1.2, 0); // 悬浮于展台

// 加载所有模型
modelFiles.forEach((file, index) => {
    loader.load(
        file,
        (gltf) => {
            const model = gltf.scene;
            
            // 调整模型大小和位置
            model.scale.set(0.8, 0.8, 0.8); // 根据实际模型大小调整
            model.position.set(0, 0, 0);
            model.rotation.y = 0; // 如果需要调整方向
            
            // 启用阴影
            model.traverse((node) => {
                if (node.isMesh) {
                    node.castShadow = true;
                    node.receiveShadow = true;
                }
            });
            
            loadedModels[index] = model;
            console.log(`模型 ${index} 加载成功:`, file);
            
            // 如果是第一个模型（鹊尾式），立即显示
            if (index === 0) {
                mainModelGroup.clear();
                mainModelGroup.add(model.clone());
                
                // 重新添加灯光
                const newLight = new THREE.PointLight(0xccaa88, 0.8);
                newLight.position.set(0, 0.8, 0);
                mainModelGroup.add(newLight);
            }
        },
        (xhr) => {
            console.log(`模型 ${index} 加载进度: ${(xhr.loaded / xhr.total * 100)}%`);
        },
        (error) => {
            console.error(`模型 ${index} 加载失败:`, error);
            // 加载失败时创建备用几何体
            loadedModels[index] = createFallbackModel(index);
            
            // 如果是第一个模型且加载失败，显示备用模型
            if (index === 0) {
                mainModelGroup.clear();
                mainModelGroup.add(loadedModels[index].clone());
                
                const newLight = new THREE.PointLight(0xccaa88, 0.8);
                newLight.position.set(0, 0.8, 0);
                mainModelGroup.add(newLight);
            }
        }
    );
});

// 备用几何体（当模型文件不存在时使用）
function createFallbackModel(typeIndex) {
    const group = new THREE.Group();
    const baseColor = 0xe5d7c1;
    const darkColor = 0x6a5e4f;
    
    // 基础墙体
    const wallGeo = new THREE.BoxGeometry(1.6, 3.2, 0.5);
    const wallMat = new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.7 });
    const wall = new THREE.Mesh(wallGeo, wallMat);
    wall.position.set(0, 1.6, 0);
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);
    
    // 根据类型添加不同的标识
    if (typeIndex === 0) { // 鹊尾式
        const tailMat = new THREE.MeshStandardMaterial({ color: darkColor });
        const tail1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 0.3), tailMat);
        tail1.position.set(-0.8, 3.4, 0);
        tail1.rotation.z = -0.2;
        tail1.castShadow = true;
        group.add(tail1);
        
        const tail2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 0.3), tailMat);
        tail2.position.set(0.8, 3.4, 0);
        tail2.rotation.z = 0.2;
        tail2.castShadow = true;
        group.add(tail2);
    } else if (typeIndex === 1) { // 印斗式
        const斗Mat = new THREE.MeshStandardMaterial({ color: 0x8a7a6a });
        const center斗 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.5), 斗Mat);
        center斗.position.set(0, 3.5, 0.1);
        center斗.castShadow = true;
        group.add(center斗);
    } else if (typeIndex === 2) { // 坐吻式
        const吻Mat = new THREE.MeshStandardMaterial({ color: 0xbc9e7a });
        const吻兽 = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.8, 8), 吻Mat);
        吻兽.position.set(0, 3.7, 0.1);
        吻兽.castShadow = true;
        group.add(吻兽);
    } else if (typeIndex === 3) { // 朝笏式
        const笏Mat = new THREE.MeshStandardMaterial({ color: 0x9f8b76 });
        const笏板 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.2, 0.4), 笏Mat);
        笏板.position.set(0, 3.4, 0.2);
        笏板.castShadow = true;
        group.add(笏板);
    } else { // 五行式
        const五行Mat = new THREE.MeshStandardMaterial({ color: 0xc8aa7a });
        for (let i = 0; i < 5; i++) {
            const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10), 五行Mat);
            sphere.position.set(-1.0 + i * 0.5, 3.5, 0.15);
            sphere.castShadow = true;
            group.add(sphere);
        }
    }
    
    return group;
}

// 为了让模型看起来悬浮，在底部加一个光点
const pointLightUnder = new THREE.PointLight(0xccaa88, 0.8);
pointLightUnder.position.set(0, 0.8, 0);
mainModelGroup.add(pointLightUnder);

// 在场景右后侧放置五个微缩模型作为呼应
const miniGallery = new THREE.Group();
const miniPositions = [ -3, 4.5, -2, 4.5, -1, 4.5, 0, 4.5, 1, 4.5 ]; // x, z 对
for (let i = 0; i < 5; i++) {
    // 等待模型加载完成后添加微缩版本，暂时用备用几何体
    const mini = createFallbackModel(i);
    mini.scale.set(0.4, 0.4, 0.4);
    mini.position.set(miniPositions[i*2], 1.2, miniPositions[i*2+1]);
    mini.castShadow = true;
    mini.receiveShadow = true;
    miniGallery.add(mini);
}
scene.add(miniGallery);

// 当真实模型加载完成后，替换微缩模型
modelFiles.forEach((file, index) => {
    loader.load(
        file,
        (gltf) => {
            const model = gltf.scene;
            model.scale.set(0.4, 0.4, 0.4);
            model.position.set(miniPositions[index*2], 1.2, miniPositions[index*2+1]);
            model.traverse((node) => {
                if (node.isMesh) {
                    node.castShadow = true;
                    node.receiveShadow = true;
                }
            });
            
            // 替换对应的微缩模型
            const oldMini = miniGallery.children[index];
            if (oldMini) {
                miniGallery.remove(oldMini);
                miniGallery.add(model);
            }
        },
        undefined,
        (error) => {
            console.log(`微缩模型 ${index} 加载失败，保留备用几何体`);
        }
    );
});

// --- 控制器 (支持鼠标和触摸) ---
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.5;
controls.enableZoom = true;
controls.enablePan = false; // 限制平移，聚焦展台
controls.maxPolarAngle = Math.PI / 2.2; // 限制角度
controls.minDistance = 4;
controls.maxDistance = 20;
controls.target.set(0, 1.5, 0);

// --- 交互：橱窗点击切换模型 ---
const items = document.querySelectorAll('.showcase-item');
const selectedNameSpan = document.getElementById('selectedName');
const names = ['鹊尾式', '印斗式', '坐吻式', '朝笏式', '五行式'];

items.forEach((item, idx) => {
    item.addEventListener('click', () => {
        // 更新active样式
        items.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        selectedNameSpan.textContent = names[idx];
        
        // 切换主模型
        mainModelGroup.clear();
        
        if (loadedModels[idx]) {
            // 使用加载好的模型
            const newModel = loadedModels[idx].clone();
            mainModelGroup.add(newModel);
        } else {
            // 如果还没加载完，先显示备用模型
            const fallback = createFallbackModel(idx);
            mainModelGroup.add(fallback);
        }
        
        // 重新添加灯光
        const newLight = new THREE.PointLight(0xccaa88, 0.8);
        newLight.position.set(0, 0.8, 0);
        mainModelGroup.add(newLight);
        
        currentModelIndex = idx;
    });
});
// 默认激活第一个
items[0].classList.add('active');

// 移动端菜单控制
const menuToggle = document.getElementById('menuToggle');
const infoPanel = document.getElementById('infoPanel');
if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        infoPanel.classList.toggle('mobile-visible');
    });
}

// --- 动画循环 ---
function animate() {
    requestAnimationFrame(animate);
    
    controls.update(); // 自动旋转启用
    
    // 让粒子缓慢移动
    particles.rotation.y += 0.0002;
    
    // 让miniGallery微微旋转
    miniGallery.rotation.y += 0.001;
    
    renderer.render(scene, camera);
}
animate();

// --- 窗口自适应 ---
window.addEventListener('resize', onWindowResize, false);
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}