// ========== 承志堂 · 完整交互逻辑 ==========
// 新增：简介页右侧 3D 模型（可旋转）
// 使用全局THREE对象，通过CDN引入

// ---------- 原有配置数据（保持不变）----------
const pageMarkers = {
    1: [],
    2: [
        { id: "shuju", name: "数据", left: "98%", top: "10%", icon: "../pic/图标/数据.png", className: "large-marker", url: "../html/数据.html" }
    ],
   
    4: [
       
        { id: "fotang", name: "佛堂", left: "37%", top: "63%", icon: "../pic/图标/佛.png" },
        { id: "yutang", name: "鱼塘", left: "33%", top: "65%", icon: "../pic/图标/鱼塘.png" },
        { id: "waiyuan", name: "外院", left: "52%", top: "85%", icon: "../pic/图标/外院.png" },
        { id: "tianjing", name: "天井", left: "52%", top: "44.5%", icon: "../pic/图标/天井.png" },
        { id: "yimen", name: "仪门", left: "47%", top: "54%", icon: "../pic/图标/仪门.png" },
        { id: "shufang", name: "书房", left: "64%", top: "68%", icon: "../pic/图标/书房.png" },
        { id: "tunyunxuan", name: "吞云轩", left: "57%", top: "28%", icon: "../pic/图标/毒品.png" },
        { id: "zhengtang", name: "正厅", left: "46%", top: "37%", icon: "../pic/图标/正厅.png" },
        { id: "houting", name: "后厅", left: "46%", top: "13%", icon: "../pic/图标/后厅.png" },
        { id: "paishange", name: "排山阁", left: "59%", top: "14%", icon: "../pic/图标/麻将.png" },
        { id: "wangdinggui", name: "汪定贵", left: "90%", top: "30%", icon: "../pic/图标/汪.png" },
        { id: "yunyou", name: "云游", left: "5%", top: "85%", icon: "../pic/图标/云游.png", className: "large-marker", url: "../html/穿越云游.html" }
    ]
};

const popupConfig = {
    fotang: {
        image: "../pic/标记/佛堂.jpg",
        text: "佛堂：主人长年在外经商，母亲会为儿子祈福，祈愿平安顺遂。",
        subMarkers: []
    },
    yutang: {
        image: "../pic/标记/鱼塘.jpg",
        text: "鱼塘：连接村里水源，古人通过观察鱼的死活判断是否有人下毒，是重要的安全预警系统。",
        subMarkers: [
            { text: "美人靠", url: "#meirenkao", left: "40%", top: "60%", image: "../pic//标记/美人靠.jpg", popupText: "美人靠：徽派建筑中的特色构件，又称'美人座'或'飞来椅'。通常设置在天井四周或走廊外侧，栏杆向外倾斜，便于倚靠观赏。美人靠造型优美，雕工精细，是徽派建筑中兼具实用与装饰功能的经典设计。" },
            { text: "四喜登梅", url: "../html/华容道.html", left: "80%", top: "40%" }
        ]
    },
    waiyuan: {
        image: "../pic/标记/外院.jpg",
        text: "外院：承志堂的外院空间，彰显徽派建筑的气派。",
        subMarkers: [
            { text: "马头墙", url: "../html/马头墙.html", left: "28%", top: "15%" },
            { text: "八字门", url: "#bazimen", left: "75%", top: "50%", popupText: "八字门：徽派建筑中常见的门楼形式，因门框呈八字形向外敞开而得名。八字门造型庄重，寓意'开门纳福'，是徽派建筑中彰显主人身份地位的重要标志。" }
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
            { text: "楹联", url: "../html/楹联.html", left: "55%", top: "50%" }
        ]
    },
    tunyunxuan: {
        image: "../pic/标记/吞云轩.jpg",
        text: "吞云轩：吸鸦片之所，天花板绘制精美，抬头即看花。",
        subMarkers: [
            { text: "抬头看花", url: "../html/涂色游戏.html", left: "70%", top: "15%" }
        ]
    },
    zhengtang: {
        image: "../pic/标记/正厅.jpg",
        text: "正厅：家族议事、婚丧嫁娶的重要场所。",
        subMarkers: [
            { text: "东瓶西镜", url: "../html/摆放.html", left: "44%", top: "48%" },
            { text: "木雕", url: "../html/找茬游戏.html", left: "55%", top: "18%" }
        ]
    },
    houting: {
        image: "../pic/标记/后厅.jpg",
        text: "后厅：长辈起居及接待内亲的场所。",
        subMarkers: [
            { text: "瓷像", url: "#cixiang", left: "70%", top: "55%", image: "../pic/标记/瓷像.jpg", popupText: "瓷像：福星手捧如意寓意“天官赐福”，禄星身着官服象征“加官进禄”，寿星高额长须代表“长寿安康”。三星齐聚，共同寄托了家族福寿双全、绵延昌盛的美好祝愿。" },
            { text: "柱础", url: "#zhuchu", left: "17%", top: "85%", image: "../pic/标记/柱础.jpg", popupText: "柱础：古人认为“础”是柱子的根基，将“寿”字刻在柱础上，不仅祝愿在此居住的长辈老人“根基稳固”、健康长寿，也象征着整个家族基业像生了根的柱子一样，屹立不倒，福寿绵长。。" }
        ]
    },
    paishange: {
        image: "../pic/标记/排山阁.jpg",
        text: "排山阁：专门用来打麻将的娱乐场所",
        subMarkers: [
            { text: "麻将", url: "../html/麻将.html", left: "20%", top: "80%" }
        ]
    },
    wangdinggui: {
        text: `
            <div style="text-align:left; padding:10px;">
                <h3 style="color:#b47c48; margin-bottom:15px; font-size:1.4rem;">汪定贵 · 徽商巨贾</h3>
                <p style="line-height:1.8; margin-bottom:12px; font-size:1rem;"><strong>汪定贵</strong>（1804-1875），字静斋，安徽黟县宏村人。清代著名徽商，承志堂建造者。早年家境贫寒，赴江西景德镇经营瓷器生意，凭借诚信经营和敏锐商业眼光，逐步积累财富。后转营盐业、典当业，生意遍布江南各地，成为<strong class="intro-highlight">当地首富</strong>。</p>
                <p style="line-height:1.8; margin-bottom:12px; font-size:1rem;"><strong>商业成就：</strong>汪定贵在<strong class="intro-highlight">盐业和典当业</strong>取得巨大成功，其商业网络覆盖安徽、江西、江苏、浙江等地。他注重诚信经营，与各地商贾建立良好关系，生意兴隆。同时，他积极投身<strong class="intro-highlight">公益事业，捐资助学、修桥铺路，造福乡里。</strong></p>
                <p style="line-height:1.8; margin-bottom:12px; font-size:1rem;"><strong>社会地位：</strong>汪定贵通过捐资获得二品顶戴，成为朝廷命官，实现<strong class="intro-highlight">“以商入仕，以仕护商”</strong>的徽商理想。这一身份既提升了其社会地位，也为商业发展提供了政治保护。尽管身居高位，他始终<strong class="intro-highlight">心系故土，将大部分财富用于家乡建设。</strong></p>
            </div>
        `,
        subMarkers: []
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
    }
};

const quizQuestions = [
    { question: "如果你是文臣，你将从哪个门进入？", options: ["左门", "右门", "中门"], correct: "左门", feedback: "✅ 答对！古代文臣走左门。" },
    { question: "如果你是武将，你将从哪个门进入？", options: ["左门", "右门", "中门"], correct: "右门", feedback: "✅ 答对！武将走右门。" },
    { question: "如果你是地位极高的人（如皇帝），你将从哪个门进入？", options: ["左门", "右门", "中门"], correct: "中门", feedback: "✅ 答对！中门为至尊之门。", videoKnowledge: "知识点：仪门是古代建筑中体现礼仪等级的重要标志，左文右武，中门仅供帝王或重要贵宾通行，体现了严格的封建礼制。" }
];

// ---------- 全局变量 ----------
let quizStep = 0;
let currentQuizData = null;
let currentPage = 1;
const totalPages = 4;
const modalOverlay = document.getElementById('modalOverlay');
const modalContentDiv = document.getElementById('modalContent');
const modalCloseBtn = document.getElementById('modalCloseBtn');
const cameraVideo = document.getElementById('cameraVideo');
const photoCanvas = document.getElementById('photoCanvas');

// ---------- 页面切换相关函数 ----------
function saveCurrentPage() {
    localStorage.setItem('chengzhi_current_page', currentPage);
}

function restoreCurrentPage() {
    const savedPage = localStorage.getItem('chengzhi_current_page');
    if (savedPage) {
        const page = parseInt(savedPage);
        if (page >= 1 && page <= totalPages) {
            currentPage = page;
            updatePagePosition();
        }
        localStorage.removeItem('chengzhi_current_page');
    }
}

function updatePagePosition() {
    const pageSections = document.querySelectorAll('.page-section');
    pageSections.forEach((section, index) => {
        const pageIndex = index + 1;
        if (pageIndex === currentPage) {
            section.style.transform = 'translateY(0)';
            const markersEl = section.querySelector('.page-markers');
            if (markersEl) markersEl.style.display = 'block';
        } else if (pageIndex < currentPage) {
            section.style.transform = 'translateY(-100vh)';
            const markersEl = section.querySelector('.page-markers');
            if (markersEl) markersEl.style.display = 'none';
        } else {
            section.style.transform = 'translateY(100vh)';
            const markersEl = section.querySelector('.page-markers');
            if (markersEl) markersEl.style.display = 'none';
        }
    });
}

function goToPage(page) {
    if (page >= 1 && page <= totalPages) {
        currentPage = page;
        updatePagePosition();
    }
}

function initPages() {
    updatePagePosition();
    // 禁用body滚动，让map-container处理滚动
    document.body.style.overflowY = 'hidden';
    
    let isScrolling = false;
    const mapContainer = document.getElementById('mapContainer');
    
    // 监听鼠标滚轮事件
    document.addEventListener('wheel', function(e) {
        if (isScrolling) return;
        
        e.preventDefault();
        isScrolling = true;
        
        if (e.deltaY > 0) {
            goToPage(currentPage + 1);
        } else {
            goToPage(currentPage - 1);
        }
        
        setTimeout(function() {
            isScrolling = false;
        }, 600);
    }, { passive: false });
    
    document.addEventListener('keydown', (e) => {
        if (isScrolling) return;
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            isScrolling = true;
            goToPage(currentPage - 1);
            setTimeout(() => { isScrolling = false; }, 600);
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            isScrolling = true;
            goToPage(currentPage + 1);
            setTimeout(() => { isScrolling = false; }, 600);
        }
    });

    // 添加触摸事件处理
    let touchStartY = 0;
    let touchEndY = 0;
    let touchTimeout = null;

    document.addEventListener('touchstart', (e) => {
        if (isScrolling) {
            e.preventDefault();
            return;
        }
        touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
        if (isScrolling) {
            e.preventDefault();
            return;
        }
        touchEndY = e.changedTouches[0].screenY;
    }, { passive: false });

    document.addEventListener('touchend', (e) => {
        if (isScrolling) {
            e.preventDefault();
            return;
        }
        
        const diff = touchEndY - touchStartY;
        console.log('滑动距离:', diff, '当前页:', currentPage);
        
        if (Math.abs(diff) > 50) { // 滑动距离阈值
            isScrolling = true;
            
            if (diff > 0) {
                // 手指从屏幕上方滑到下方（向下滑动），回到上一页
                console.log('向下滑动，去上一页:', currentPage - 1);
                goToPage(currentPage - 1);
            } else {
                // 手指从屏幕下方滑到上方（向上滑动），前往下一页
                console.log('向上滑动，去下一页:', currentPage + 1);
                goToPage(currentPage + 1);
            }
            
            // 设置防抖动时间
            setTimeout(() => {
                isScrolling = false;
            }, 700);
        }
    }, { passive: true });
}

// ---------- 标记点初始化 ----------
function initMarkers() {
    for (let page = 1; page <= totalPages; page++) {
        const pageMarkersEl = document.querySelector(`.page-markers[data-page="${page}"]`);
        if (pageMarkersEl) {
            pageMarkersEl.innerHTML = '';
            const markers = pageMarkers[page] || [];
            markers.forEach(marker => {
                const markerEl = document.createElement('div');
                markerEl.className = 'map-marker';
                if (marker.id === 'wangdinggui') markerEl.classList.add('wang-marker');
                if (marker.className) markerEl.classList.add(marker.className);
                markerEl.style.left = marker.left;
                markerEl.style.top = marker.top;
                if (marker.icon) markerEl.style.backgroundImage = `url('${marker.icon}')`;
                markerEl.setAttribute('data-id', marker.id);
                markerEl.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (marker.url) {
                        if (marker.url === '#') {
                            if (marker.id === 'jianjie') goToPage(2);
                            else if (marker.id === 'buju') goToPage(3);
                        } else {
                            saveCurrentPage();
                            localStorage.setItem('chengzhi_scroll_top', window.pageYOffset || document.documentElement.scrollTop);
                            window.location.href = marker.url;
                        }
                    } else {
                        openModal(marker.id);
                    }
                });
                pageMarkersEl.appendChild(markerEl);
            });
        }
    }
}

// ---------- 弹窗相关 ----------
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
    if (urlParams.get('return') === 'true') {
        // 恢复页面位置
        restoreCurrentPage();
        // 恢复弹窗状态
        return restoreModalState();
    }
    return false;
}

function openModal(type) {
    const config = popupConfig[type];
    if (!config) return;
    saveModalState(type);
    saveCurrentPage();
    
    const modalContainer = document.querySelector('.modal-container');
    if (type === 'wangdinggui') {
        modalContainer.classList.add('wang-modal');
        modalContainer.classList.remove('normal-modal');
    } else {
        modalContainer.classList.remove('wang-modal');
        modalContainer.classList.add('normal-modal');
    }
    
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
        restoreCurrentPage();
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
                     data-tooltip="${marker.text}"
                     data-image="${marker.image || ''}"
                     data-popup-text="${marker.popupText || ''}"></div>
            `;
        });
    }
    let funButtonHtml = '';
    if (config.hasFunButton && type === 'paishange') {
        funButtonHtml = `<button class="fun-button" id="funPhotoBtn"> 趣味合影 · 穿越时光</button>`;
    }
    let imageHtml = '';
    if (config.image) {
        imageHtml = `
            <div class="modal-image-container">
                <img class="modal-image" src="${config.image}" alt="${type}实景" onerror="this.src='https://picsum.photos/id/104/1000/700';">
                ${imageMarkersHtml}
            </div>
        `;
    }
    const html = `${imageHtml}<div class="modal-text">${config.text}</div>${funButtonHtml}`;
    modalContentDiv.innerHTML = html;
    
    document.querySelectorAll('.image-marker').forEach(el => {
        el.addEventListener('click', (e) => {
            e.stopPropagation();
            const url = el.getAttribute('data-url');
            const image = el.getAttribute('data-image');
            const popupText = el.getAttribute('data-popup-text');
            if (url && url.startsWith('#')) {
                showMarkerPopup(el, image, popupText);
            } else if (url && url !== '#') {
                saveCurrentPage();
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
                <video class="modal-video" controls autoplay>
                    <source src="../video/汪.mp4" type="video/mp4">
                    您的浏览器不支持视频播放。
                </video>
            </div>
            <div class="modal-text"> 恭喜您完成仪门礼仪考验！<br><br>${quizQuestions[2].videoKnowledge}</div>
            <div class="quiz-option" id="closeQuizBtn" style="background:#b47c48; color:#fff; margin-top:10px;">关闭窗口</div>
        `;
        modalContentDiv.innerHTML = finalHtml;
        document.getElementById('closeQuizBtn')?.addEventListener('click', closeModal);
        return;
    }
    const q = quizQuestions[quizStep];
    let optionsHtml = '';
    q.options.forEach(opt => {
        let buttonStyle = '';
        if (opt === '右门') {
            buttonStyle = 'left: 14%; top: 65%;';
        } else if (opt === '中门') {
            buttonStyle = 'left: 51.5%; top: 65%; transform: translateX(-50%);';
        } else if (opt === '左门') {
            buttonStyle = 'left: 70%; top: 65%;';
        }
        optionsHtml += `<div class="door-button" data-option="${opt}" style="${buttonStyle}">${opt}</div>`;
    });
    const html = `
        <div class="modal-image-container">
            <img class="modal-image" src="${currentQuizData.config.image}" alt="仪门">
            ${optionsHtml}
        </div>
        <div class="modal-text" style="font-size: 1.2rem; font-weight: bold;"> ${q.question}</div>
        <div class="quiz-feedback" id="quizFeedback"></div>
    `;
    modalContentDiv.innerHTML = html;
    document.querySelectorAll('.door-button').forEach(opt => {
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

function showMarkerPopup(marker, image, text) {
    if (!image && !text) return;
    const existingPopup = document.querySelector('.marker-popup');
    if (existingPopup) existingPopup.remove();
    const popup = document.createElement('div');
    popup.className = 'marker-popup';
    let content = '';
    if (image) content += `<img src="${image}" alt="图片">`;
    if (text) content += `<div class="marker-popup-text">${text}</div>`;
    content += `<button class="marker-popup-close">&times;</button>`;
    popup.innerHTML = content;
    const markerRect = marker.getBoundingClientRect();
    const modalImageContainer = document.querySelector('.modal-image-container');
    if (modalImageContainer) {
        modalImageContainer.appendChild(popup);
        let left = markerRect.left - modalImageContainer.getBoundingClientRect().left;
        let top = markerRect.top - modalImageContainer.getBoundingClientRect().top;
        if (left + 300 > modalImageContainer.offsetWidth) left = left - 300;
        else left = left + 40;
        if (top + 200 > modalImageContainer.offsetHeight) top = top - 200;
        else top = top - 50;
        popup.style.left = left + 'px';
        popup.style.top = top + 'px';
    }
    const closeBtn = popup.querySelector('.marker-popup-close');
    closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        popup.remove();
    });
    document.addEventListener('click', function closePopup(e) {
        if (!popup.contains(e.target) && !marker.contains(e.target)) {
            popup.remove();
            document.removeEventListener('click', closePopup);
        }
    });
}

modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
});
modalCloseBtn.addEventListener('click', closeModal);

// ---------- 新增：3D 模型初始化（带尺寸等待和 fallback）----------
function init3DModel() {
    console.log('开始初始化3D模型');
    const container = document.getElementById('model-container');
    if (!container) {
        console.error('未找到模型容器 #model-container');
        return;
    }
    console.log('找到模型容器，尺寸:', container.clientWidth, 'x', container.clientHeight);

    function startWhenVisible() {
        const width = container.clientWidth;
        const height = container.clientHeight;
        console.log('容器尺寸:', width, 'x', height);
        if (width === 0 || height === 0) {
            console.log('容器尺寸为0，等待中...');
            setTimeout(startWhenVisible, 100);
            return;
        }
        startThree(width, height);
    }

    function startThree(width, height) {
        console.log('开始创建Three.js场景');
        console.log('THREE对象:', THREE);
        console.log('THREE.Scene:', THREE.Scene);
        console.log('THREE.PerspectiveCamera:', THREE.PerspectiveCamera);
        console.log('THREE.WebGLRenderer:', THREE.WebGLRenderer);
        
        const scene = new THREE.Scene();
        scene.background = null; // 透明背景
        console.log('创建场景成功');

        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
        camera.position.set(0, 1, 3);
        camera.lookAt(0, 0.5, 0);
        console.log('创建相机成功');

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(width, height);
        container.appendChild(renderer.domElement);
        console.log('创建渲染器成功，已添加到容器');

        // 不使用OrbitControls，使用简单的旋转动画

        // 光源
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        scene.add(ambientLight);
        const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
        dirLight.position.set(2, 5, 3);
        scene.add(dirLight);
        const topLight = new THREE.DirectionalLight(0xffffff, 1.6);
        topLight.position.set(0, 8, 0);
        scene.add(topLight);
        const backLight = new THREE.DirectionalLight(0xccaa88, 0.6);
        backLight.position.set(-2, 1, -3);
        scene.add(backLight);

        // 可选：网格地面（调整透明度，几乎不可见，仅用于参考空间）
        const gridHelper = new THREE.GridHelper(5, 20, 0xccaa88, 0xddbb99);
        gridHelper.position.y = -0.8;
        gridHelper.material.transparent = true;
        gridHelper.material.opacity = 0.05;   // 更透明，减少存在感
        scene.add(gridHelper);

        // 创建一个简单的立方体测试Three.js是否正常工作
        let model = null;
        const geometry = new THREE.BoxGeometry(1, 1, 1);
        const material = new THREE.MeshStandardMaterial({ color: 0xb47c48 });
        model = new THREE.Mesh(geometry, material);
        model.position.y = 0.5;
        scene.add(model);
        console.log('已添加立方体到场景');
        
        // 尝试使用THREE.GLTFLoader
        if (THREE.GLTFLoader) {
            console.log('找到THREE.GLTFLoader');
            const loader = new THREE.GLTFLoader();
            const modelUrl = '../module/承志堂.glb';
            console.log('开始加载模型:', modelUrl);
            
            loader.load(modelUrl,
                (gltf) => {
                    console.log('模型加载成功:', gltf);
                    // 移除立方体
                    scene.remove(model);
                    // 添加真实模型
                    model = gltf.scene;
                    // 自动缩放模型
                    const box = new THREE.Box3().setFromObject(model);
                    const center = box.getCenter(new THREE.Vector3());
                    const size = box.getSize(new THREE.Vector3());
                    console.log('模型尺寸:', size.x, size.y, size.z);
                    const maxDim = Math.max(size.x, size.y, size.z);
                    const scale = 2.5 / maxDim;
                    model.scale.set(scale, scale, scale);
                    model.position.set(-center.x * scale, -center.y * scale + 5, -center.z * scale);
                    scene.add(model);
                    console.log('真实模型已添加到场景');
                },
                (progress) => {
                    console.log('模型加载进度:', (progress.loaded / progress.total * 100).toFixed(2) + '%');
                },
                (error) => {
                    console.error('模型加载失败:', error);
                    console.log('继续显示立方体');
                }
            );
        } else {
            console.log('THREE.GLTFLoader未定义，暂时只显示立方体');
        }

        let time = 0;
        let isMouseDown = false;
        let mouseX = 0;
        let mouseY = 0;
        let rotationSpeed = 0;
        
        // 添加鼠标事件监听
        container.addEventListener('mousedown', (e) => {
            isMouseDown = true;
            mouseX = e.clientX;
        });
        
        container.addEventListener('mousemove', (e) => {
            if (isMouseDown) {
                const deltaX = e.clientX - mouseX;
                rotationSpeed = deltaX * 0.01;
                mouseX = e.clientX;
            }
        });
        
        container.addEventListener('mouseup', () => {
            isMouseDown = false;
            rotationSpeed = 0;
        });
        
        container.addEventListener('mouseleave', () => {
            isMouseDown = false;
            rotationSpeed = 0;
        });
        
        function animate() {
            requestAnimationFrame(animate);
            time += 0.02;
            
            if (model) {
                model.position.y = Math.sin(time) * 0.05; // 保持上下浮动
                
                // 如果鼠标正在拖动，根据鼠标移动旋转模型
                if (isMouseDown) {
                    model.rotation.y += rotationSpeed;
                }
            }
            
            renderer.render(scene, camera);
        }
        animate();

        window.addEventListener('resize', () => {
            const newWidth = container.clientWidth;
            const newHeight = container.clientHeight;
            camera.aspect = newWidth / newHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(newWidth, newHeight);
        });
    }

    startWhenVisible();
}

// ---------- 页面加载入口 ----------
function onPageLoad() {
    initMarkers();
    initPages();            // 先初始化页面
    
    // 检查是否从其他页面返回
    const restored = checkReturnFromChild();
    
    if (!restored) {
        // 如果不是从其他页面返回，恢复页面位置
        restoreCurrentPage();
        restoreModalState();
    }
    
    init3DModel();          // 初始化3D模型
}

onPageLoad();
console.log('承志堂 · 四页布局已初始化，支持鼠标滚轮和键盘上下箭头切换页面');