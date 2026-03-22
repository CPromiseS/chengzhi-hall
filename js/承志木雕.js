// script.js - 徽派牛腿八景照片墙 (固定位置，仅悬停效果)

(function() {
    console.log(' 徽州牛腿 · 八景照片墙');

    const wall = document.getElementById('photoWall');
    const items = Array.from(document.querySelectorAll('.wall-item'));
    const cultureCard = document.querySelector('.culture-card');
    
    // 初始化：给每个元素设置基础样式，确保可见
    items.forEach((item) => {
        // 确保所有元素可见
        item.style.opacity = '1';
        item.style.visibility = 'visible';
    });

    // 监听悬停事件 - 为每个照片项添加交互
    items.forEach((item) => {
        // 鼠标悬停：文化卡片微光
        item.addEventListener('mouseenter', () => {
            cultureCard.style.transition = 'box-shadow 0.3s';
            cultureCard.style.boxShadow = '0 25px 40px -10px #b79a6b, inset 0 0 0 1px #eedbba';
        });

        // 鼠标离开：恢复原样
        item.addEventListener('mouseleave', () => {
            cultureCard.style.boxShadow = '0 25px 40px -15px #0a100a, inset 0 0 0 1px #e9d2ae30';
        });

        // 点击显示详细提示
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            
            const titleElem = item.querySelector('.item-caption h3');
            const descElem = item.querySelector('.item-caption p');
            const title = titleElem ? titleElem.innerText : '牛腿构件';
            const desc = descElem ? descElem.innerText : '徽派木雕精品';

            // 移除旧提示
            const oldTip = document.querySelector('.niu-tip');
            if (oldTip) oldTip.remove();

            // 创建新提示
            const tip = document.createElement('div');
            tip.className = 'niu-tip';
            tip.innerHTML = `<strong>${title}</strong><br>${desc}`;
            tip.style.cssText = `
                position: fixed;
                bottom: 30px;
                left: 50%;
                transform: translateX(-50%);
                background: #493f35e6;
                color: #f7e5c2;
                padding: 12px 32px;
                border-radius: 50px;
                font-size: 1rem;
                backdrop-filter: blur(10px);
                border: 1px solid #564d3dff;
                box-shadow: 0 10px 30px black;
                z-index: 1000;
                letter-spacing: 1px;
                text-align: center;
                transition: opacity 0.4s;
                pointer-events: none;
                font-family: 'Segoe UI', 'Noto Serif SC', serif;
            `;
            document.body.appendChild(tip);

            // 2秒后淡出移除
            setTimeout(() => {
                tip.style.opacity = '0';
                setTimeout(() => tip.remove(), 400);
            }, 2000);
        });
    });

    // 窗口大小改变时，确保布局自适应
    window.addEventListener('resize', () => {
        // 无需特殊处理，grid自动适应
    });

    // 预加载完成
    window.addEventListener('load', () => {
        console.log('八景牛腿照片墙加载完成，共 ' + items.length + ' 张图片');
        
        // 小技巧：让照片墙稍微调整，确保所有图片完美显示
        setTimeout(() => {
            // 可以添加微调逻辑
        }, 100);
    });
})();