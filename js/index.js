// ========== 承志堂 · 完整交互逻辑 ==========
// 添加状态保存功能，支持从子页面返回时恢复弹窗状态
// 适配背景图宽度100%、高度自适应，标记点跟随背景

const markersData = [
    { id: "fotang", name: "佛堂", left: "37%", top: "81%", icon: "../pic/图标/佛.png" },
    { id: "yutang", name: "鱼塘", left: "33%", top: "86%", icon: "../pic/图标/鱼塘.png" },
    { id: "waiyuan", name: "外院", left: "52%", top: "90%", icon: "../pic/图标/外院.png" },
    { id: "tianjing", name: "天井", left: "51%", top: "73.5%", icon: "../pic/图标/天井.png" },
    { id: "yimen", name: "仪门", left: "46%", top: "77%", icon: "../pic/图标/仪门.png" },
    { id: "shufang", name: "书房", left: "66%", top: "85%", icon: "../pic/图标/书房.png" },
    { id: "tunyunxuan", name: "吞云轩", left: "57%", top: "63%", icon: "../pic/图标/毒品.png" },
    { id: "zhengtang", name: "正厅", left: "47%", top: "67%", icon: "../pic/图标/正厅.png" },
    { id: "houting", name: "后厅", left: "47%", top: "55%", icon: "../pic/图标/后厅.png" },
    { id: "paishange", name: "排山阁", left: "59%", top: "56%", icon: "../pic/图标/麻将.png" },
    { id: "wangdinggui", name: "汪定贵", left: "91%", top: "77%", icon: "../pic/图标/汪.png" },
    { id: "jianjie", name: "简介", left: "5%", top: "60%", icon: "../pic/图标/简介.png", className: "large-marker", url: "https://example.com/jianjie" },
    { id: "yunyou", name: "云游", left: "5%", top: "85%", icon: "../pic/图标/云游.png", className: "large-marker", url: "../html/穿越云游.html" },
    { id: "buju", name: "布局", left: "5%", top: "93%", icon: "../pic/图标/布局.png", className: "large-marker", url: "https://example.com/buju" }
];

const popupConfig = {
    fotang: {
        image: "../pic/标记/佛堂.jpg",
        text: "佛堂：主人长年在外经商，母亲会在此为儿子祈福，祈愿平安顺遂。",
        subMarkers: []
    },
    yutang: {
        image: "../pic/标记/鱼塘.jpg",
        text: "鱼塘：连接村里水源，古人通过观察鱼的死活判断是否有人下毒，是重要的安全预警系统。",
        subMarkers: [
            { text: "美人靠", url: "https://example.com/meirenkao", left: "30%", top: "45%" },
            { text: "四喜登梅", url: "../html/华容道.html", left: "70%", top: "60%" }
        ]
    },
    waiyuan: {
        image: "../pic/标记/外院.jpg",
        text: "外院：承志堂的外院空间，彰显徽派建筑的气派。",
        subMarkers: [
            { text: "马头墙", url: "../html/马头墙.html", left: "25%", top: "35%" },
            { text: "八面门", url: "https://example.com/bamianmen", left: "65%", top: "55%" }
        ]
    },
    tianjing: {
        image: "../pic/标记/天井.jpg",
        text: "天井：四水归堂，寓意财气不外流，采光通风之妙。",
        subMarkers: [
            { text: "天井探秘", url: "../html/天井.html", left: "50%", top: "50%" }
        ]
    },
    yimen: {
        image: "../pic/标记/仪门.jpg",
        text: "仪门：古代礼仪之门，彰显身份等级。",
        subMarkers: [],
        isQuiz: true
    },
    shufang: {
        image: "../pic/标记/书房.jpg",
        text: "书房：主人读书习字、会友论道之所，书香门第的象征。",
        subMarkers: [
            { text: "楹联", url: "../html/楹联.html", left: "55%", top: "40%" }
        ]
    },
    tunyunxuan: {
        image: "../pic/标记/吞云轩.jpg",
        text: "吞云轩：吸鸦片之所，天花板雕刻精美，警示后人远离毒品。",
        subMarkers: [
            { text: "天花藻井", url: "../html/涂色游戏.html", left: "50%", top: "30%" }
        ]
    },
    zhengtang: {
        image: "../pic/标记/正厅.jpg",
        text: "正厅：家族议事、婚丧嫁娶的重要场所。",
        subMarkers: [
            { text: "东瓶西镜", url: "../html/摆放.html", left: "35%", top: "55%" },
            { text: "木雕", url: "../html/找茬游戏.html", left: "70%", top: "45%" }
        ]
    },
    houting: {
        image: "../pic/标记/后厅.jpg",
        text: "后厅：家族内眷活动区域。",
        subMarkers: [
            { text: "瓷像", url: "https://example.com/cixiang", left: "40%", top: "35%" },
            { text: "柱础", url: "https://example.com/zhuchu", left: "65%", top: "60%" }
        ]
    },
    paishange: {
        image: "../pic/标记/排山阁.jpg",
        text: "排山阁：当时吸食鸦片的主要场所，现为历史警示展区。",
        subMarkers: [],
        hasFunButton: true
    },
    wangdinggui: {
        image: "https://picsum.photos/id/104/1000/700?grayscale&seed=wangdinggui", // 可替换为实际画像
        text: `
            <div style="text-align:center;">
                <h3 style="color:#b47c48; margin-bottom:12px;">汪定贵 · 徽商巨贾</h3>
                <p style="line-height:1.6; margin-bottom:12px;">
                    汪定贵（1804-1875），字静斋，安徽黟县人。清代著名徽商，承志堂建造者。 
                    早年赴江西景德镇经营瓷器，后转营盐业、典当，富甲一方。 
                    咸丰五年（1855年）耗资白银60万两，在家乡宏村修建承志堂，被誉为“民间故宫”。
                </p>
                <p style="line-height:1.6; font-style:italic; border-top:1px dashed #cbb27e; padding-top:10px;">
                    “以商入仕，以仕护商” —— 汪定贵捐资得二品顶戴，却始终心系故土，将徽商精神融入宅院每一处雕刻。
                </p>
            </div>
        `,
        subMarkers: []   // 无子标记点，如需要可添加（如"盐业传奇"、"捐资事迹"等）
    },
    jianjie: {
        image: "../pic/标记/简介.jpg",
        text: "简介：承志堂是徽派建筑的杰出代表，展现了徽商的辉煌历史。",
        subMarkers: []
    },
    yunyou: {
        image: "../pic/标记/云游.jpg",
        text: "云游：通过全景漫游技术，沉浸式体验承志堂的建筑之美。",
        subMarkers: []
    },
    buju: {
        image: "../pic/标记/布局.jpg",
        text: "布局：承志堂采用典型的徽派建筑布局，九天井、三进院落。",
        subMarkers: []
    },
};

const quizQuestions = [
    { question: "如果你是文臣，你将从哪个门进入？", options: ["左门", "右门", "中门"], correct: "左门", feedback: "✅ 答对！古代文臣走左门。" },
    { question: "如果你是武将，你将从哪个门进入？", options: ["左门", "右门", "中门"], correct: "右门", feedback: "✅ 答对！武将走右门。" },
    { question: "如果你是地位极高的人（如皇帝），你将从哪个门进入？", options: ["左门", "右门", "中门"], correct: "中门", feedback: "✅ 答对！中门为至尊之门。\n\n 知识点：仪门是古代建筑中体现礼仪等级的重要标志，左文右武，中门仅供帝王或重要贵宾通行，体现了严格的封建礼制。" }
];

let quizStep = 0;
let currentQuizData = null;

const markersLayer = document.getElementById('markersLayer');
const modalOverlay = document.getElementById('modalOverlay');
const modalContentDiv = document.getElementById('modalContent');
const modalCloseBtn = document.getElementById('modalCloseBtn');
const cameraVideo = document.getElementById('cameraVideo');
const photoCanvas = document.getElementById('photoCanvas');

function saveModalState(modalType) {
    if (modalType) {
        localStorage.setItem('chengzhi_modal_type', modalType);
        localStorage.setItem('chengzhi_modal_timestamp', Date.now());
    } else {
        localStorage.removeItem('chengzhi_modal_type');
    }
}

function restoreModalState() {
    const savedType = localStorage.getItem('chengzhi_modal_type');
    if (savedType && popupConfig[savedType]) {
        setTimeout(() => {
            openModal(savedType);
            localStorage.removeItem('chengzhi_modal_type');
        }, 300);
        return true;
    }
    return false;
}

function checkReturnFromChild() {
    const urlParams = new URLSearchParams(window.location.search);
    const isReturn = urlParams.get('return');
    if (isReturn === 'true') {
        return restoreModalState();
    }
    return false;
}

function initMarkers() {
    markersLayer.innerHTML = '';
    markersData.forEach(marker => {
        const markerEl = document.createElement('div');
        markerEl.className = 'map-marker';
        if (marker.id === 'wangdinggui') {
            markerEl.classList.add('wang-marker');
        }
        if (marker.className) {
            markerEl.classList.add(marker.className);
        }
        markerEl.style.left = marker.left;
        markerEl.style.top = marker.top;
        if (marker.icon) {
            markerEl.style.backgroundImage = `url('${marker.icon}')`;
        }
        markerEl.setAttribute('data-id', marker.id);
        markerEl.addEventListener('click', (e) => {
            e.stopPropagation();
            if (marker.url) {
                // 保存当前滚动位置
                localStorage.setItem('chengzhi_scroll_top', window.pageYOffset || document.documentElement.scrollTop);
                window.location.href = marker.url;
            } else {
                openModal(marker.id);
            }
        });
        markersLayer.appendChild(markerEl);
    });
}

function openModal(type) {
    const config = popupConfig[type];
    if (!config) return;

    saveModalState(type);

    if (type === 'yimen') {
        quizStep = 0;
        currentQuizData = { type, config };
        renderQuiz();
    } else {
        renderNormalPopup(config, type);
    }
    modalOverlay.classList.add('active');
}

function closeModal() {
    modalOverlay.classList.remove('active');
    saveModalState(null);
    setTimeout(() => {
        modalContentDiv.innerHTML = '';
    }, 300);
}

function renderNormalPopup(config, type) {
    let imageMarkersHtml = '';
    if (config.subMarkers && config.subMarkers.length > 0) {
        config.subMarkers.forEach(marker => {
            imageMarkersHtml += `
                <div class="image-marker" 
                     style="left: ${marker.left}; top: ${marker.top};"
                     data-url="${marker.url}"
                     data-tooltip="${marker.text}"></div>
            `;
        });
    }

    let funButtonHtml = '';
    if (config.hasFunButton && type === 'paishange') {
        funButtonHtml = `<button class="fun-button" id="funPhotoBtn"> 趣味合影 · 穿越时光</button>`;
    }

    const html = `
        <div class="modal-image-container">
            <img class="modal-image" src="${config.image}" alt="${type}实景" onerror="this.src='https://picsum.photos/id/104/1000/700';">
            ${imageMarkersHtml}
        </div>
        <div class="modal-text">${config.text}</div>
        ${funButtonHtml}
    `;

    modalContentDiv.innerHTML = html;

    document.querySelectorAll('.image-marker').forEach(el => {
    el.addEventListener('click', (e) => {
        e.stopPropagation();
        const url = el.getAttribute('data-url');
        if (url && url !== '#') {
            // 保存当前滚动位置
            localStorage.setItem('chengzhi_scroll_top', window.pageYOffset);
            window.location.href = url;
        }
    });
});

    if (config.hasFunButton && type === 'paishange') {
        const funBtn = document.getElementById('funPhotoBtn');
        if (funBtn) funBtn.addEventListener('click', startCameraAndPhoto);
    }
}

function renderQuiz() {
    if (quizStep >= quizQuestions.length) {
        const finalHtml = `
            <div class="modal-image-container">
                <img class="modal-image" src="${currentQuizData.config.image}" alt="仪门">
            </div>
            <div class="modal-text"> 恭喜您完成仪门礼仪考验！<br><br>${quizQuestions[2].feedback}</div>
            <div class="quiz-option" id="closeQuizBtn" style="background:#b47c48; color:#fff; margin-top:10px;">关闭窗口</div>
        `;
        modalContentDiv.innerHTML = finalHtml;
        document.getElementById('closeQuizBtn')?.addEventListener('click', closeModal);
        return;
    }

    const q = quizQuestions[quizStep];
    let optionsHtml = '';
    q.options.forEach(opt => {
        optionsHtml += `<div class="quiz-option" data-option="${opt}">${opt}</div>`;
    });

    const html = `
        <div class="modal-image-container">
            <img class="modal-image" src="${currentQuizData.config.image}" alt="仪门">
        </div>
        <div class="modal-text" style="font-size: 1.2rem; font-weight: bold;"> ${q.question}</div>
        <div class="quiz-feedback" id="quizFeedback"></div>
        <div class="sub-markers-area" style="justify-content:center; gap:15px;">${optionsHtml}</div>
    `;

    modalContentDiv.innerHTML = html;

    document.querySelectorAll('.quiz-option').forEach(opt => {
        opt.addEventListener('click', (e) => {
            const selected = opt.getAttribute('data-option');
            const feedbackDiv = document.getElementById('quizFeedback');
            if (selected === q.correct) {
                feedbackDiv.innerHTML = `<span style="color: #2c6e2c;">${q.feedback}</span>`;
                quizStep++;
                setTimeout(() => renderQuiz(), 1500);
            } else {
                feedbackDiv.innerHTML = `<span style="color: #b84c3c;">❌ 答错了！“${selected}”不正确，请再试试。</span>`;
            }
        });
    });
}

async function startCameraAndPhoto() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        cameraVideo.srcObject = stream;
        cameraVideo.style.position = 'fixed';
        cameraVideo.style.top = '10%';
        cameraVideo.style.left = '10%';
        cameraVideo.style.width = '80%';
        cameraVideo.style.height = 'auto';
        cameraVideo.style.zIndex = '2000';
        cameraVideo.style.border = '4px solid #c6a16e';
        cameraVideo.style.borderRadius = '20px';
        cameraVideo.style.boxShadow = '0 20px 40px rgba(0,0,0,0.5)';
        cameraVideo.play();

        const takePhoto = confirm('📸 点击确定拍摄趣味合影（排山阁主题），照片将添加水墨滤镜并保存');
        if (takePhoto) {
            const ctx = photoCanvas.getContext('2d');
            photoCanvas.width = cameraVideo.videoWidth;
            photoCanvas.height = cameraVideo.videoHeight;
            ctx.drawImage(cameraVideo, 0, 0, photoCanvas.width, photoCanvas.height);
            ctx.fillStyle = 'rgba(180, 140, 100, 0.25)';
            ctx.fillRect(0, 0, photoCanvas.width, photoCanvas.height);
            ctx.font = `bold ${photoCanvas.width * 0.05}px 'Noto Serif SC'`;
            ctx.fillStyle = '#8b5a2b';
            ctx.fillText('我在承志堂·排山阁', 20, photoCanvas.height - 30);

            const photoDataUrl = photoCanvas.toDataURL('image/png');
            const downloadLink = document.createElement('a');
            downloadLink.download = '承志堂_趣味合影.png';
            downloadLink.href = photoDataUrl;
            downloadLink.click();
            alert('合影已保存！');
        }
        stream.getTracks().forEach(track => track.stop());
        cameraVideo.style.top = '-1000px';
    } catch (err) {
        alert('无法访问摄像头，请检查权限。\n' + err.message);
    }
}

modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
});
modalCloseBtn.addEventListener('click', closeModal);

const routeMapImg = document.getElementById('routeMapBg');

function onPageLoad() {
    initMarkers();
    
    // 恢复保存的滚动位置（从子页面返回时）
    const savedScrollTop = localStorage.getItem('chengzhi_scroll_top');
    const hasScrollPosition = savedScrollTop !== null;
    if (hasScrollPosition) {
        // 等待一下确保图片完全加载后滚动
        setTimeout(() => {
            window.scrollTo({
                top: parseInt(savedScrollTop),
                behavior: 'auto'  // 立即跳转，不用平滑避免与弹窗动画冲突
            });
        }, 50);
        localStorage.removeItem('chengzhi_scroll_top');
    }
    
    // 检查是否从子页面返回，恢复弹窗状态
    const restored = checkReturnFromChild();
    // 如果没有从子页面返回，但有保存的滚动位置，也尝试恢复弹窗状态
    if (!restored && !hasScrollPosition) {
        restoreModalState();
    }
}

if (routeMapImg.complete) {
    onPageLoad();
} else {
    routeMapImg.addEventListener('load', onPageLoad);
}

console.log('承志堂 · 水墨画卷已展开，背景宽度100%，仅竖向滚动，标记点跟随背景');

// 在原有代码之后添加
(function() {
    let isScrolling = false;          // 滚动动画中避免重复触发
    let scrollTimeout = null;
    let viewportHeight = window.innerHeight;
    let totalHeight = 0;               // 背景图实际高度
    let totalScreens = 0;              // 总屏数（视口高度为单位）
    let currentScreen = 0;             // 当前屏索引（从0开始）

    // 获取背景图实际高度（通过 .map-container 的高度）
    function updateDimensions() {
        const mapContainer = document.querySelector('.map-container');
        if (!mapContainer) return;
        totalHeight = mapContainer.scrollHeight;
        viewportHeight = window.innerHeight;
        totalScreens = Math.ceil(totalHeight / viewportHeight);
        // 计算当前屏幕索引
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        currentScreen = Math.round(scrollTop / viewportHeight);
        currentScreen = Math.min(Math.max(0, currentScreen), totalScreens - 1);
    }

    // 滚动到指定屏
    function scrollToScreen(screenIndex) {
        if (screenIndex < 0) screenIndex = 0;
        if (screenIndex >= totalScreens) screenIndex = totalScreens - 1;
        if (screenIndex === currentScreen) return;

        const targetScrollTop = screenIndex * viewportHeight;
        currentScreen = screenIndex;
        isScrolling = true;
        window.scrollTo({
            top: targetScrollTop,
            behavior: 'smooth'
        });
        // 动画结束后解锁
        setTimeout(() => {
            isScrolling = false;
        }, 500);
    }

    // 滚轮事件
    function onWheel(e) {
        if (isScrolling) return;
        const delta = e.deltaY > 0 ? 1 : -1;
        const newScreen = currentScreen + delta;
        if (newScreen >= 0 && newScreen < totalScreens) {
            e.preventDefault();
            scrollToScreen(newScreen);
        }
    }

    // 键盘事件
    function onKeyDown(e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            e.preventDefault();
            scrollToScreen(currentScreen + 1);
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            e.preventDefault();
            scrollToScreen(currentScreen - 1);
        }
    }

    // 滚动监听（用于同步当前屏索引）
    function onScroll() {
        if (isScrolling) return;
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const newScreen = Math.round(scrollTop / viewportHeight);
        if (newScreen !== currentScreen && newScreen >= 0 && newScreen < totalScreens) {
            currentScreen = newScreen;
        }
    }

    // 窗口大小改变时重新计算
    function onResize() {
        updateDimensions();
        // 重新定位到当前屏，避免错位
        scrollToScreen(currentScreen);
    }

    // 初始化滚动控制（在背景图加载完成后调用）
    function initFullPageScroll() {
        updateDimensions();
        window.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('scroll', onScroll);
        window.addEventListener('resize', onResize);
        // 确保首次滚动位置正确（如果当前不在屏边界）
        if (window.pageYOffset % viewportHeight !== 0) {
            scrollToScreen(Math.round(window.pageYOffset / viewportHeight));
        }
    }

    // 等待背景图加载完成后启动
    const routeMapImg = document.getElementById('routeMapBg');
    if (routeMapImg.complete) {
        initFullPageScroll();
    } else {
        routeMapImg.addEventListener('load', initFullPageScroll);
    }
})();