(function() {
    // 预设牌库 (牌名、签文、图片路径)
    const tiles = [
        { name: "發", message: "徽商之道，财自道生，今日宜洽谈，利见贵人。", image: "../pic/麻将/发.jpg" },
        { name: "白板", message: "清白传家，守正出奇，行商有道，心安理得。", image: "../pic/麻将/白.jpg" },
        { name: "一筒", message: "一轮明月照徽州，万事圆满，阖家安康。", image: "../pic/麻将/一.jpg" },
        { name: "红中", message: "高中及第，百事顺遂，鸿运当头，步步高升。", image: "../pic/麻将/中.jpg" },
        { name: "九万", message: "九万里风鹏正举，商路亨通，富贵绵长。", image: "../pic/麻将/九.jpg" },
        { name: "五条", message: "五路财神齐相聚，条条大路通徽州，广纳四方财。", image: "../pic/麻将/五.jpg" },
        { name: "东风", message: "东风已至，扬帆起航，出门遇贵人，诸事吉昌。", image: "../pic/麻将/东.png" },
        { name: "西风", message: "西窗剪烛话家常，归乡团圆，和和美美。", image: "../pic/麻将/西.png" }
    ];

    // DOM 元素
    const drawBtn = document.getElementById('drawBtn');
    const flipper = document.getElementById('flipper');
    const tileFront = document.getElementById('tileFront');
    const tileBack = document.getElementById('tileBack');
    const fortuneText = document.getElementById('fortuneText');
    
    let isAnimating = false;      // 防止连点
    let isFlipped = false;        // 记录当前是否已翻转（正面展示）
    let currentTile = null;       // 当前显示的牌（正面内容）

    // 更新正面内容
    function updateFrontContent(tile) {
        const frontDiv = tileFront;
        const tileImage = frontDiv.querySelector('.tile-image');
        
        tileImage.src = tile.image;
        tileImage.alt = tile.name;
    }

    // 更新签文（带淡入效果）
    function updateFortuneText(tile) {
        fortuneText.style.opacity = '0';
        setTimeout(() => {
            fortuneText.innerHTML = `<span style="font-weight: 600;">「${tile.name}」</span><br>${tile.message}`;
            fortuneText.style.opacity = '1';
        }, 200);
    }

    // 随机抽牌
    function drawRandomTile() {
        const randomIndex = Math.floor(Math.random() * tiles.length);
        return tiles[randomIndex];
    }

    // 重置状态（抽牌前保证背面朝上）
    function resetToBack() {
        if (flipper.classList.contains('flipped')) {
            flipper.classList.remove('flipped');
        }
        isFlipped = false;
        // 清空签文为提示语
        fortuneText.style.opacity = '0';
        setTimeout(() => {
            fortuneText.innerHTML = `<span class="hint-light">轻触下方按钮，翻转牌面，卜算今日运势</span>`;
            fortuneText.style.opacity = '1';
        }, 150);
    }

    // 执行抽牌：翻转并显示结果
    function performDraw() {
        if (isAnimating) return;
        isAnimating = true;
        
        // 如果当前已是正面，先翻回背面（重置视觉效果）
        if (isFlipped) {
            flipper.classList.remove('flipped');
            isFlipped = false;
            // 延迟后抽新牌再翻转
            setTimeout(() => {
                drawAndFlip();
            }, 300);
        } else {
            drawAndFlip();
        }
        
        function drawAndFlip() {
            // 随机抽取新牌
            const newTile = drawRandomTile();
            currentTile = newTile;
            // 更新正面内容
            updateFrontContent(newTile);
            // 翻转显示正面
            flipper.classList.add('flipped');
            isFlipped = true;
            // 更新签文
            updateFortuneText(newTile);
            
            // 动画结束解锁
            setTimeout(() => {
                isAnimating = false;
            }, 600);
        }
    }

    // 按钮点击处理
    function handleDraw() {
        if (isAnimating) return;
        // 添加按钮微动效
        drawBtn.style.transform = 'scale(0.97)';
        setTimeout(() => { drawBtn.style.transform = ''; }, 150);
        
        performDraw();
    }

    // 初始化：确保背面朝上，签文为提示
    function init() {
        resetToBack();
        // 设置一个默认正面内容（占位，但不会显示）
        updateFrontContent(tiles[0]);
        // 绑定事件
        drawBtn.addEventListener('click', handleDraw);
    }
    
    init();
})();