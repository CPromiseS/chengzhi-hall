// ========== 承志堂 · 完整交互逻辑 ==========
// 添加状态保存功能，支持从子页面返回时恢复弹窗状态
// 适配背景图宽度100%、高度自适应，标记点跟随背景

const pageMarkers = {
    1: [
        // 第一页：只有图片，无标记点
    ],
    2: [
        // 第二页：简介页面，无标记点
    ],
    3: [
        // 第三页：布局页面，无标记点
    ],
    4: [
        // 第四页：标记点页面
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
        { id: "yunyou", name: "云游", left: "5%", top: "85%", icon: "../pic/图标/云游.png", className: "large-marker", url: "../html/穿越云游.html" }
    ]
};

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
            { text: "美人靠", url: "#meirenkao", left: "30%", top: "45%", image: "../pic//标记/美人靠.jpg", popupText: "美人靠：徽派建筑中的特色构件，又称'美人座'或'飞来椅'。通常设置在天井四周或走廊外侧，栏杆向外倾斜，便于倚靠观赏。美人靠造型优美，雕工精细，是徽派建筑中兼具实用与装饰功能的经典设计。" },
            { text: "四喜登梅", url: "../html/华容道.html", left: "70%", top: "60%" }
        ]
    },
    waiyuan: {
        image: "../pic/标记/外院.jpg",
        text: "外院：承志堂的外院空间，彰显徽派建筑的气派。",
        subMarkers: [
            { text: "马头墙", url: "../html/马头墙.html", left: "25%", top: "35%" },
            { text: "八字门", url: "#bazimen", left: "65%", top: "55%", popupText: "八字门：徽派建筑中常见的门楼形式，因门框呈八字形向外敞开而得名。八字门造型庄重，寓意'开门纳福'，是徽派建筑中彰显主人身份地位的重要标志。" }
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
            { text: "瓷像", url: "#cixiang", left: "40%", top: "35%", image: "../pic/标记/瓷像.jpg", popupText: "瓷像：后厅中陈列的精美瓷器摆件，多为明清时期的官窑精品，体现了主人的文化品位和财富实力。" },
            { text: "柱础", url: "#zhuchu", left: "65%", top: "60%", image: "../pic/标记/柱础.jpg", popupText: "柱础：又称柱顶石，是支撑木柱的基石。徽派建筑的柱础多采用青石或花岗岩雕刻而成，造型古朴，雕工精细，既实用又美观。" }
        ]
    },
    paishange: {
        image: "../pic/标记/排山阁.jpg",
        text: "排山阁：当时吸食鸦片的主要场所，现为历史警示展区。",
        subMarkers: [],
        hasFunButton: true
    },
    wangdinggui: {
        text: `
            <div style="text-align:left; padding:10px;">
                <h3 style="color:#b47c48; margin-bottom:15px; font-size:1.4rem;">汪定贵 · 徽商巨贾</h3>
                
                <p style="line-height:1.8; margin-bottom:12px; font-size:1rem;">
                    <strong>汪定贵</strong>（1804-1875），字静斋，安徽黟县宏村人。清代著名徽商，承志堂建造者。早年家境贫寒，赴江西景德镇经营瓷器生意，凭借诚信经营和敏锐商业眼光，逐步积累财富。后转营盐业、典当业，生意遍布江南各地，成为当地首富。
                </p>
                
                <p style="line-height:1.8; margin-bottom:12px; font-size:1rem;">
                    <strong>承志堂兴建：</strong>咸丰五年（1855年），汪定贵耗资白银60万两，在家乡宏村修建承志堂。整座建筑占地约2100平方米，建筑面积超过3000平方米，拥有厅堂、厢房、回廊及花园共60余间。建筑采用“前堂后寝”的经典布局，融合徽派建筑精华，被誉为“民间故宫”。
                </p>
                
                <p style="line-height:1.8; margin-bottom:12px; font-size:1rem;">
                    <strong>商业成就：</strong>汪定贵在盐业和典当业取得巨大成功，其商业网络覆盖安徽、江西、江苏、浙江等地。他注重诚信经营，与各地商贾建立良好关系，生意兴隆。同时，他积极投身公益事业，捐资助学、修桥铺路，造福乡里。
                </p>
                
                <p style="line-height:1.8; margin-bottom:12px; font-size:1rem;">
                    <strong>社会地位：</strong>汪定贵通过捐资获得二品顶戴，成为朝廷命官，实现“以商入仕，以仕护商”的徽商理想。这一身份既提升了其社会地位，也为商业发展提供了政治保护。尽管身居高位，他始终心系故土，将大部分财富用于家乡建设。
                </p>
                
                <p style="line-height:1.8; margin-bottom:12px; font-size:1rem;">
                    <strong>建筑艺术：</strong>承志堂内部装饰极为精美，尤以“三雕”艺术著称——木雕、砖雕、石雕。前厅横梁上的“唐肃宗宴官图”、后厅的“百子闹元宵”等木雕作品，人物神态惟妙惟肖，层次分明，堪称清代徽雕的巅峰之作。全宅木雕构件多达1400余件，每一处都凝聚着古代匠人的智慧与心血。
                </p>
                
                <p style="line-height:1.8; margin-bottom:12px; font-size:1rem;">
                    <strong>历史意义：</strong>承志堂不仅是汪定贵个人财富的象征，更是徽商文化和徽派建筑的杰出代表。1988年，承志堂被列为全国重点文物保护单位，如今已成为研究徽州社会经济与建筑文化的珍贵标本。汪定贵的故事，也成为了徽商精神的生动写照。
                </p>
                
                <p style="line-height:1.6; font-style:italic; border-top:1px dashed #cbb27e; padding-top:12px; margin-top:15px; color:#8b6f4c;">
                    “以商入仕，以仕护商” —— 汪定贵捐资得二品顶戴，却始终心系故土，将徽商精神融入宅院每一处雕刻。
                </p>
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

// 页面切换变量
let currentPage = 1;
const totalPages = 4;
const modalOverlay = document.getElementById('modalOverlay');
const modalContentDiv = document.getElementById('modalContent');
const modalCloseBtn = document.getElementById('modalCloseBtn');
const cameraVideo = document.getElementById('cameraVideo');
const photoCanvas = document.getElementById('photoCanvas');

// 页面位置保存和恢复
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

function updatePagePosition() {
    const pageSections = document.querySelectorAll('.page-section');
    pageSections.forEach((section, index) => {
        const pageIndex = index + 1;
        if (pageIndex === currentPage) {
            section.style.transform = 'translateY(0)';
        } else if (pageIndex < currentPage) {
            section.style.transform = 'translateY(-100vh)';
        } else {
            section.style.transform = 'translateY(100vh)';
        }
    });
}

function goToPage(page) {
    if (page >= 1 && page <= totalPages) {
        currentPage = page;
        updatePagePosition();
    }
}

function initMarkers() {
    // 为每个页面渲染标记点
    for (let page = 1; page <= totalPages; page++) {
        const pageMarkersEl = document.querySelector(`.page-markers[data-page="${page}"]`);
        if (pageMarkersEl) {
            pageMarkersEl.innerHTML = '';
            const markers = pageMarkers[page] || [];
            markers.forEach(marker => {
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
                        if (marker.url === '#') {
                            // 特殊处理：简介和布局按钮跳转到对应页面
                            if (marker.id === 'jianjie') {
                                goToPage(2);
                            } else if (marker.id === 'buju') {
                                goToPage(3);
                            }
                        } else {
                            saveCurrentPage();  // 保存当前页面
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

function openModal(type) {
    const config = popupConfig[type];
    if (!config) return;

    saveModalState(type);
    saveCurrentPage();  // 保存当前页面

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
        restoreCurrentPage();  // 恢复页面位置
    }, 300);
}

function showMarkerPopup(marker, image, text) {
    if (!image && !text) return;
    
    const existingPopup = document.querySelector('.marker-popup');
    if (existingPopup) {
        existingPopup.remove();
    }
    
    const popup = document.createElement('div');
    popup.className = 'marker-popup';
    
    let content = '';
    if (image) {
        content += `<img src="${image}" alt="图片">`;
    }
    if (text) {
        content += `<div class="marker-popup-text">${text}</div>`;
    }
    
    content += `<button class="marker-popup-close">&times;</button>`;
    
    popup.innerHTML = content;
    
    const markerRect = marker.getBoundingClientRect();
    const modalImageContainer = document.querySelector('.modal-image-container');
    
    if (modalImageContainer) {
        modalImageContainer.appendChild(popup);
        
        let left = markerRect.left - modalImageContainer.getBoundingClientRect().left;
        let top = markerRect.top - modalImageContainer.getBoundingClientRect().top;
        
        if (left + 300 > modalImageContainer.offsetWidth) {
            left = left - 300;
        } else {
            left = left + 40;
        }
        
        if (top + 200 > modalImageContainer.offsetHeight) {
            top = top - 200;
        } else {
            top = top - 50;
        }
        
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

    const html = `
        ${imageHtml}
        <div class="modal-text">${config.text}</div>
        ${funButtonHtml}
    `;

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
            saveCurrentPage();  // 保存当前页面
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

function initPages() {
    updatePagePosition();
    
    // 确保页面始终有滚动条空间，防止滚动条消失导致页面晃动
    document.body.style.overflowY = 'scroll';
    
    // 监听鼠标滚轮
    let isScrolling = false;
    let scrollTimeout = null;
    
    document.addEventListener('wheel', (e) => {
        if (isScrolling) {
            e.preventDefault();
            return;
        }
        
        const delta = e.deltaY;
        const scrollDirection = delta > 0 ? 1 : -1;
        
        // 清除之前的超时
        if (scrollTimeout) {
            clearTimeout(scrollTimeout);
        }
        
        // 设置新的超时，延迟执行页面切换
        scrollTimeout = setTimeout(() => {
            isScrolling = true;
            
            if (scrollDirection > 0) {
                goToPage(currentPage + 1);
            } else {
                goToPage(currentPage - 1);
            }
            
            setTimeout(() => {
                isScrolling = false;
            }, 600);
        }, 50);
        
        e.preventDefault();
    }, { passive: false });
    
    // 监听键盘
    document.addEventListener('keydown', (e) => {
        if (isScrolling) return;
        
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            isScrolling = true;
            goToPage(currentPage - 1);
            setTimeout(() => {
                isScrolling = false;
            }, 600);
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            isScrolling = true;
            goToPage(currentPage + 1);
            setTimeout(() => {
                isScrolling = false;
            }, 600);
        }
    });
}

function onPageLoad() {
    initMarkers();
    initPages();
    
    // 恢复保存的页面位置
    restoreCurrentPage();
    
    // 检查是否从子页面返回，恢复弹窗状态
    const restored = checkReturnFromChild();
    if (!restored) {
        restoreModalState();
    }
}

// 初始化
onPageLoad();

console.log('承志堂 · 四页布局已初始化，支持鼠标滚轮和键盘上下箭头切换页面');