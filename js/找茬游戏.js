// script.js

document.addEventListener('DOMContentLoaded', () => {
    // ================= 可配置区域 =================
    // 物品点击区域坐标 (基于原始图片尺寸 3312x1266)
    const taskZones = [
        { id: 'boiling', name: '烧水侍者', x: 3132, y: 748, radius: 70, detailImg: '../pic/找茬游戏/烧水侍者.png' },
        { id: 'earpick', name: '掏耳者', x: 382, y: 695, radius: 65, detailImg: '../pic/找茬游戏/掏耳者.png' },
        { id: 'fan', name: '扇子', x: 1889, y: 632, radius: 50, detailImg: '../pic/找茬游戏/扇子.png' },
        { id: 'birdcage', name: '鸟笼', x: 408, y: 529, radius: 60, detailImg: '../pic/找茬游戏/鸟笼.png' },
        { id: 'qin', name: '抚琴者', x: 775, y: 708, radius: 70, detailImg: '../pic/找茬游戏/抚琴者.png' },
        { id: 'chess', name: '棋盘', x: 1643, y: 695, radius: 55, detailImg: '../pic/找茬游戏/棋盘.png' },
        { id: 'jar', name: '被搬运的罐子', x: 1227, y: 578, radius: 58, detailImg: '../pic/找茬游戏/被搬运的罐子.png' }
    ];

    const baseWidth = 3312;
    const baseHeight = 1266;

    // =============== DOM 元素 ===============
    const img = document.getElementById('woodcarvingImg');
    const canvas = document.getElementById('overlayCanvas');
    const ctx = canvas.getContext('2d');
    const taskList = document.getElementById('taskList');
    const taskCountSpan = document.getElementById('taskCount');
    const unlockCard = document.getElementById('unlockCard');
    const rewardBtn = document.getElementById('rewardLink');
    const detailPopup = document.getElementById('detailPopup');
    const detailImage = document.getElementById('detailImage');
    const detailCaption = document.getElementById('detailCaption');
    const closePopup = document.getElementById('closePopup');

    // 状态管理
    let foundTasks = new Set();
    let imgNaturalWidth = baseWidth;    
    let imgNaturalHeight = baseHeight;
    let displayWidth, displayHeight;    
    let scaleX, scaleY;
    
    let currentHoverZone = null;
    let isMouseOnPopup = false;

    // =============== 初始化画布尺寸 & 高亮绘制 ===============
    function resizeCanvas() {
        if (!img.complete) return;
        const rect = img.getBoundingClientRect();
        displayWidth = rect.width;
        displayHeight = rect.height;
        canvas.width = displayWidth;
        canvas.height = displayHeight;
        scaleX = displayWidth / imgNaturalWidth;
        scaleY = displayHeight / imgNaturalHeight;
        drawHighlights();
    }

    // 绘制高亮圆圈
    function drawHighlights() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (!scaleX) return;

        foundTasks.forEach(taskId => {
            const zone = taskZones.find(z => z.id === taskId);
            if (!zone) return;
            const canvasX = zone.x * scaleX;
            const canvasY = zone.y * scaleY;
            const canvasRadius = zone.radius * Math.min(scaleX, scaleY);

            // 半透明金色填充
            ctx.beginPath();
            ctx.arc(canvasX, canvasY, canvasRadius + 4, 0, 2 * Math.PI);
            ctx.fillStyle = 'rgba(255, 215, 0, 0.25)';
            ctx.fill();
            
            // 外圈描边
            ctx.strokeStyle = '#c9a03d';
            ctx.lineWidth = 4;
            ctx.stroke();

            // 内圈描边
            ctx.beginPath();
            ctx.arc(canvasX, canvasY, canvasRadius - 2, 0, 2 * Math.PI);
            ctx.strokeStyle = '#fff3b0';
            ctx.lineWidth = 2.5;
            ctx.stroke();
        });
    }

    // =============== 任务清单更新 ===============
    function updateTaskList() {
        const allItems = document.querySelectorAll('.task-list li');
        allItems.forEach(li => {
            const taskId = li.dataset.task;
            if (foundTasks.has(taskId)) {
                li.classList.add('completed');
                // 将文字用span包裹来实现只划掉文字
                if (!li.querySelector('.task-text')) {
                    const text = li.innerHTML;
                    li.innerHTML = `<span class="task-text">${text}</span>`;
                }
            } else {
                li.classList.remove('completed');
                // 移除span包裹，恢复原样
                const textSpan = li.querySelector('.task-text');
                if (textSpan) {
                    li.innerHTML = textSpan.innerHTML;
                }
            }
        });
        taskCountSpan.innerText = `${foundTasks.size}/${taskZones.length}`;

        // 全部找到后激活底部按钮
        if (foundTasks.size === taskZones.length) {
            rewardBtn.classList.add('active');
            unlockCard.classList.remove('hidden');
        } else {
            rewardBtn.classList.remove('active');
            unlockCard.classList.add('hidden');
        }
    }

    // =============== 显示特写弹窗 ===============
    function showDetail(zone) {
        if (!zone) return;
        
        detailImage.src = zone.detailImg;
        detailCaption.innerText = zone.name + ' · 局部特写';
        
        // 获取鼠标位置（从canvas的mousemove事件获取）
        const lastMouseEvent = window.lastMouseEvent || { clientX: 0, clientY: 0 };
        const wrapperRect = document.getElementById('imageWrapper').getBoundingClientRect();
        
        // 计算弹窗位置
        let popupLeft = lastMouseEvent.clientX - wrapperRect.left + 20;
        let popupTop = lastMouseEvent.clientY - wrapperRect.top - 150;
        
        // 确保弹窗不超出边界
        const popupWidth = 280;
        const popupHeight = 300;
        if (popupLeft + popupWidth > wrapperRect.width) {
            popupLeft = lastMouseEvent.clientX - wrapperRect.left - popupWidth - 20;
        }
        if (popupTop < 0) {
            popupTop = lastMouseEvent.clientY - wrapperRect.top + 20;
        }
        if (popupTop + popupHeight > wrapperRect.height) {
            popupTop = wrapperRect.height - popupHeight - 10;
        }
        
        detailPopup.style.left = popupLeft + 'px';
        detailPopup.style.top = popupTop + 'px';
        detailPopup.style.display = 'block';
        currentHoverZone = zone;
    }

    function hideDetail() {
        if (!isMouseOnPopup) {
            detailPopup.style.display = 'none';
            currentHoverZone = null;
        }
    }

    // =============== 检查鼠标在哪个高亮区域 ===============
    function getZoneFromMouse(e) {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const originalX = mouseX / scaleX;
        const originalY = mouseY / scaleY;

        for (let zone of taskZones) {
            if (!foundTasks.has(zone.id)) continue;
            
            const dx = originalX - zone.x;
            const dy = originalY - zone.y;
            const distance = Math.sqrt(dx*dx + dy*dy);
            if (distance <= zone.radius) {
                return zone;
            }
        }
        return null;
    }

    // =============== 处理鼠标移动 ===============
    function handleMouseMove(e) {
        // 保存鼠标位置供弹窗使用
        window.lastMouseEvent = e;
        
        const hoverZone = getZoneFromMouse(e);
        
        if (hoverZone) {
            // 如果悬停在高亮区域
            if (currentHoverZone !== hoverZone) {
                // 移动到新的高亮区域，显示新特写
                showDetail(hoverZone);
            }
        } else {
            // 不在高亮区域
            if (!isMouseOnPopup) {
                // 如果鼠标也不在弹窗上，关闭弹窗
                hideDetail();
            }
        }
    }

    // =============== 处理点击 ===============
    function handleCanvasClick(e) {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const originalX = mouseX / scaleX;
        const originalY = mouseY / scaleY;

        let clickedZone = null;
        for (let zone of taskZones) {
            if (foundTasks.has(zone.id)) continue;
            const dx = originalX - zone.x;
            const dy = originalY - zone.y;
            const distance = Math.sqrt(dx*dx + dy*dy);
            if (distance <= zone.radius) {
                clickedZone = zone;
                break;
            }
        }

        if (clickedZone) {
            foundTasks.add(clickedZone.id);
            drawHighlights();
            updateTaskList();
            showDetail(clickedZone);
        }
    }

    // =============== 事件绑定 ===============
    function bindEvents() {
        canvas.addEventListener('click', handleCanvasClick);
        canvas.addEventListener('mousemove', handleMouseMove);
        canvas.addEventListener('mouseleave', () => {
            if (!isMouseOnPopup) {
                hideDetail();
            }
        });

        closePopup.addEventListener('click', (e) => {
            e.stopPropagation();
            hideDetail();
        });

        // 弹窗鼠标事件
        detailPopup.addEventListener('mouseenter', () => {
            isMouseOnPopup = true;
        });

        detailPopup.addEventListener('mouseleave', (e) => {
            isMouseOnPopup = false;
            // 检查鼠标当前是否在高亮区域
            const hoverZone = getZoneFromMouse(e);
            if (!hoverZone) {
                hideDetail();
            }
        });

        img.addEventListener('load', () => {
            if (img.naturalWidth) {
                imgNaturalWidth = img.naturalWidth;
                imgNaturalHeight = img.naturalHeight;
            }
            resizeCanvas();
        });

        window.addEventListener('resize', () => {
            resizeCanvas();
        });

        // 底部奖励按钮跳转
        rewardBtn.addEventListener('click', (e) => {
            if (!rewardBtn.classList.contains('active')) {
                e.preventDefault();
                alert('请先集齐全部7件宝物！');
                return;
            }
            if (rewardBtn.getAttribute('href') === '#') {
                e.preventDefault();
                alert('🔗 超链接接口预留：请将 script.js 中的 rewardLink.href 替换为真实“徽州三雕”网页地址');
            }
        });
    }

    // =============== 初始化 ===============
    if (img.complete) {
        imgNaturalWidth = img.naturalWidth || baseWidth;
        imgNaturalHeight = img.naturalHeight || baseHeight;
        resizeCanvas();
    } else {
        img.addEventListener('load', () => {
            imgNaturalWidth = img.naturalWidth || baseWidth;
            imgNaturalHeight = img.naturalHeight || baseHeight;
            resizeCanvas();
        });
    }
    bindEvents();
    updateTaskList();

    console.log('✅ 找茬游戏已启动');
});