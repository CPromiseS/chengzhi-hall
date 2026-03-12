// script.js - 为马头墙手风琴增加额外趣味交互
(function() {
    // 页面加载完成后的问候
    console.log("🏯 五态马头墙 · 青砖小瓦马头墙, 回廊挂落花格窗。");

    // 获取所有卡片
    const cards = document.querySelectorAll('.card');
    const wallTypes = ['鹊尾式', '坐吻式', '印斗式', '笏板式', '茶担式'];

    // 为每张卡片绑定一个点击事件: 轻点可显示更详细的信息 (趣味补充)
    cards.forEach((card, idx) => {
        // 设置自定义属性，便于未来拓展
        card.setAttribute('aria-label', `详细介绍${wallTypes[idx]}马头墙`);

        // 点击时在浏览器上显示一个小提示
        card.addEventListener('click', (e) => {
            const type = wallTypes[idx] || '马头墙';
            const oldTip = document.querySelector('.temp-tip');
            if(oldTip) oldTip.remove();

            const tip = document.createElement('div');
            tip.className = 'temp-tip';
            tip.textContent = `❖ 你轻抚了「${type}」`;
            tip.style.cssText = `
                position: fixed;
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: #2b3b2acc;
                color: #ecd7b4;
                padding: 8px 24px;
                border-radius: 40px;
                font-size: 1rem;
                letter-spacing: 2px;
                backdrop-filter: blur(10px);
                border: 1px solid #b6a177;
                box-shadow: 0 8px 18px black;
                z-index: 999;
                transition: opacity 0.5s;
                pointer-events: none;
            `;
            document.body.appendChild(tip);
            setTimeout(() => {
                tip.style.opacity = '0';
                setTimeout(() => tip.remove(), 500);
            }, 1200);
        });

        // 悬停时记录当前类型
        card.addEventListener('mouseenter', () => {
            window.__currentWall = wallTypes[idx];
        });
    });

    // 添加键盘隐式趣味：用左右方向键模拟“推拉”
    window.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            const expandedCard = document.querySelector('.card:hover');
            if (!expandedCard) {
                const firstCard = cards[0];
                firstCard.style.transform = 'translateX(8px)';
                setTimeout(() => firstCard.style.transform = '', 200);
            } else {
                expandedCard.style.transform = 'translateY(-10px) scale(1.03) translateX(5px)';
                setTimeout(() => {
                    expandedCard.style.transform = '';
                }, 200);
            }
        }
    });

    // 随机为某张卡片增加一个数据属性，纯粹装饰
    const randomIdx = Math.floor(Math.random() * cards.length);
    cards[randomIdx].setAttribute('data-dynasty', '明清遗韵');
})();