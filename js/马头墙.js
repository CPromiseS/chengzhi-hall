// script.js

document.addEventListener('DOMContentLoaded', function() {
    // ---------- 第三部分：叠数滑动器（渐变切换图片 + 信息更新）----------
    const slider = document.getElementById('levelSlider');
    const mainImg = document.getElementById('wallImage');
    const nextImg = document.getElementById('wallImageNext');
    const levelName = document.getElementById('levelName');
    const levelTitle = document.getElementById('levelTitle');
    const levelDescription = document.getElementById('levelDescription');
    const levelEtiquette = document.getElementById('levelEtiquette');
    const featureTags = document.getElementById('featureTags');

    // 图片配置 - 竖版2:3比例图片（可替换为自己的图片地址）
    const imageUrls = {
        1: '../pic/马头墙/南屏.jpg', // 一叠
        2: '../pic/马头墙/唐模.jpg', // 二叠
        3: '../pic/马头墙/西递.jpg', // 三叠
        4: '../pic/马头墙/宏村.jpg',  // 四叠
        5: '../pic/马头墙/棠樾.jpg'  // 五叠
    };

    // 各叠数对应的完整信息
    const levelData = {
        1: {
            name: '一叠式',
            title: '微民小筑 · 遮风挡雨',
            desc: '单层马头墙，多见于山村屋舍。仅以墙垛高出屋顶，象征性防火，朴素至极。墙体多为夯土或碎砖，几乎无装饰。',
            etiquette: '封建礼制：贫民、棚户、山野村居',
        },
        2: {
            name: '二叠式',
            title: '温饱之家 · 双喜临门',
            desc: '两层阶梯，开始讲究对称。常见于殷实农户或小镇店铺。屋檐起翘，略带装饰，开始使用小青瓦叠脊。',
            etiquette: '封建礼制：平民中稍有资产者、小商户',
        },
        3: {
            name: '三叠式',
            title: '寻常人家 · 安居乐业',
            desc: '三叠马头墙，多为普通民居所用。阶梯层层而上，既有防火防风之实用，又寄寓“步步登高”之愿。青瓦勾勒，素朴亲切。',
            etiquette: '封建礼制：平民商贾、中等人家常用',
        },
        4: {
            name: '四叠式',
            title: '乡绅府邸 · 气派初显',
            desc: '四叠开始突破常规，显示屋主财力。每层墀头多有雕饰，檐角轻盈，已具“五岳”雏形。常配有鳌鱼、卷草装饰。',
            etiquette: '封建礼制：富商、乡绅、举人宅邸',
        },
        5: {
            name: '五叠式',
            title: '五岳朝天 · 宗祠威仪',
            desc: '五叠马头墙称“五岳朝天”，气势恢宏。多为宗祠、官宅所有，阶梯跌宕，砖雕繁复，是等级与财富的极致展现。',
            etiquette: '封建礼制：宗祠、官宦、诰封府邸',
        }
    };

    // 预加载图片
    function preloadImage(src) {
        const img = new Image();
        img.src = src;
    }

    // 更新图片（带渐变溶解效果）- 更缓慢明显
    function updateImageWithTransition(level) {
        const newSrc = imageUrls[level];
        if (!newSrc) return;

        // 预加载
        preloadImage(newSrc);

        // 设置下一张图片的src
        nextImg.src = newSrc;
        
        // 设置更长的过渡时间，使用缓动函数让动画更平滑
        mainImg.style.transition = 'opacity 1.5s cubic-bezier(0.4, 0, 0.2, 1)';
        nextImg.style.transition = 'opacity 1.5s cubic-bezier(0.4, 0, 0.2, 1)';
        
        // 渐变溶解：新图渐显，当前图渐隐
        nextImg.style.opacity = '1';
        mainImg.style.opacity = '0';

        // 1500ms后切换完成，交换图片并重置透明度
        setTimeout(() => {
            // 交换图片
            mainImg.src = newSrc;
            
            // 临时移除过渡，避免闪烁
            mainImg.style.transition = 'none';
            nextImg.style.transition = 'none';
            
            // 重置透明度
            mainImg.style.opacity = '1';
            nextImg.style.opacity = '0';
            
            // 恢复过渡效果，供下次使用
            setTimeout(() => {
                mainImg.style.transition = 'opacity 1.5s cubic-bezier(0.4, 0, 0.2, 1)';
                nextImg.style.transition = 'opacity 1.5s cubic-bezier(0.4, 0, 0.2, 1)';
            }, 50);
        }, 1500);
    }

    // 更新文本信息和特征标签
    function updateInfo(level) {
        const data = levelData[level];
        if (!data) return;
        
        levelName.textContent = data.name;
        levelTitle.textContent = data.title;
        levelDescription.textContent = data.desc;
        levelEtiquette.innerHTML = `<span>${data.etiquette}</span>`;
        
        // 更新特征标签
        featureTags.innerHTML = '';
        data.tags.forEach(tag => {
            const span = document.createElement('span');
            span.className = 'tag';
            span.textContent = tag;
            featureTags.appendChild(span);
        });
    }

    // 滑块事件
    slider.addEventListener('input', function(e) {
        const val = parseInt(e.target.value, 10);
        updateImageWithTransition(val);
        updateInfo(val);
    });

    // 移动端触摸事件
    slider.addEventListener('touchmove', function(e) {
        const val = parseInt(e.target.value, 10);
        updateImageWithTransition(val);
        updateInfo(val);
    });

    slider.value = 1;
    // 初始化第三部分为三叠
    updateImageWithTransition(1);
    updateInfo(1);
    // ---------- 第四部分：手风琴额外交互 ----------
    const cards = document.querySelectorAll('.card');
    const wallTypes = ['鹊尾式', '印斗式', '朝笏式', '坐吻式', '无座式'];

    cards.forEach((card, idx) => {
        card.setAttribute('aria-label', `详细介绍${wallTypes[idx]}马头墙`);

        // 点击提示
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
                z-index: 9999;
                transition: opacity 0.5s;
                pointer-events: none;
            `;
            document.body.appendChild(tip);
            setTimeout(() => {
                tip.style.opacity = '0';
                setTimeout(() => tip.remove(), 500);
            }, 1200);
        });
    });

    // 阻止鼠标滚轮过快滚动（可选平滑体验）
    const scrollContainer = document.querySelector('.scroll-container');
    scrollContainer.addEventListener('wheel', (e) => {
        // 不做阻止，保持自然滚动捕捉
    }, { passive: true });

    console.log("🏯 马头墙科普全屏翻页版已加载");
});