// ==================== 游戏配置 ====================
// 🔧 请将下面的图片URL替换为您自己的石雕原图（高清图效果最佳）
const ORIGIN_IMAGE_URL = '../pic/四喜登梅/四喜登梅.jpg';  // 示例图片，可更换为您的石雕图

// 拼图尺寸 3x3
const SIZE = 3;
let tiles = [];           // 一维数组存储每个格子当前的碎片编号 (0~8，8代表空格)
let isVictory = false;
let currentImageUrl = ORIGIN_IMAGE_URL;

const puzzleGrid = document.getElementById('puzzleGrid');
const fullImageDiv = document.getElementById('fullImage');
const victoryBadge = document.getElementById('victoryBadge');
const infoArea = document.getElementById('infoArea');
const shuffleBtn = document.getElementById('shuffleBtn');

// 初始化完整原图背景
fullImageDiv.style.backgroundImage = `url('${ORIGIN_IMAGE_URL}')`;
fullImageDiv.style.backgroundSize = 'cover';
fullImageDiv.style.backgroundPosition = 'center';

// 帮助函数：根据碎片编号获取该碎片在整张图中的 background-position
// 碎片编号 0~8 对应行列 (row = Math.floor(idx/3), col = idx%3)
function getBgPositionByTileIndex(idx) {
    const row = Math.floor(idx / SIZE);
    const col = idx % SIZE;
    // 背景图被分割成 3x3，每个格子占 33.333%，背景定位以百分比计算
    const xPercent = (col / (SIZE - 1)) * 100;
    const yPercent = (row / (SIZE - 1)) * 100;
    return `${xPercent}% ${yPercent}%`;
}

// 渲染拼图网格
function renderGrid() {
    puzzleGrid.innerHTML = '';
    for (let i = 0; i < SIZE * SIZE; i++) {
        const cell = document.createElement('div');
        cell.classList.add('grid-cell');
        const tileValue = tiles[i];
        // 判断是否为空格 (编号8代表空格)
        if (tileValue === SIZE * SIZE - 1) {  // 8
            cell.classList.add('empty');
            // 空格不需要背景图
            cell.style.backgroundImage = 'none';
        } else {
            // 设置背景图为原图，并根据当前碎片编号显示对应区域
            cell.style.backgroundImage = `url('${currentImageUrl}')`;
            cell.style.backgroundSize = '300% 300%';
            cell.style.backgroundPosition = getBgPositionByTileIndex(tileValue);
        }
        cell.addEventListener('click', (function(index) {
            return function() { onCellClick(index); };
        })(i));
        puzzleGrid.appendChild(cell);
    }
}

// 检查胜利条件：所有非空格位置的碎片编号必须等于它所在的索引位置
function checkVictory() {
    for (let i = 0; i < SIZE * SIZE; i++) {
        if (tiles[i] !== i) {
            return false;
        }
    }
    return true;
}

// 胜利后的处理：显示完整原图，右侧更新介绍，禁用滑动交互（通过标志）
function victory() {
    if (isVictory) return;
    isVictory = true;
    // 隐藏拼图网格，显示完整原图
    puzzleGrid.style.opacity = '0';
    puzzleGrid.style.pointerEvents = 'none';
    fullImageDiv.style.opacity = '1';
    victoryBadge.innerHTML = '🏆 拼图完成 · 石雕焕彩 🏆';
    victoryBadge.style.background = '#c2a15b';
    victoryBadge.style.color = '#2c2418';

    // 更新右侧介绍为四喜登梅石雕详细内容
    infoArea.innerHTML = `
        <div class="info-card">
            <div class="info-icon">🪨</div>
            <h2>承志堂 · 四喜登梅</h2>
            <div class="detail-text">
                <p><strong>“四喜登梅”石雕</strong> 坐落于宏村承志堂前厅，为徽州三雕之极品。图案以喜鹊登梅为主题，四只喜鹊姿态各异，寓“四喜临门，喜上眉梢”。</p>
                <p>匠人以细腻的圆雕、透雕技法，将梅花枝干苍劲、喜鹊灵动的瞬间凝固于青石之上，寄托了古代徽商对家族昌盛、科甲连登的殷切期盼。</p>
                <div class="quote">“石上梅开五福，檐前鹊报三元” —— 徽州匠语</div>
                <p>整幅作品层次丰富，空间感极强，是晚清徽派石雕艺术的巅峰之作。如今您亲手将碎片归位，仿佛重现当年工匠巧夺天工之妙。</p>
                <p style="margin-top: 12px; text-align:center;">🎉 恭喜解锁完整石雕神韵 🎉</p>
            </div>
            <div class="ornament-line"></div>
            <div class="hint-text">⭐ 点击下方按钮可重新挑战 ⭐</div>
        </div>
    `;
}

// 重置胜利状态（重新开始）
function resetVictoryUI() {
    isVictory = false;
    puzzleGrid.style.opacity = '1';
    puzzleGrid.style.pointerEvents = 'auto';
    fullImageDiv.style.opacity = '0';
    victoryBadge.innerHTML = '✨ 拼图未完成 ✨';
    victoryBadge.style.background = 'rgba(44, 34, 28, 0.7)';
    victoryBadge.style.color = '#f7e9c3';
    // 重置右侧介绍为默认等待界面
    infoArea.innerHTML = `
        <div class="info-card waiting-card">
            <div class="info-icon">🏮</div>
            <h2>四喜登梅 · 华容道</h2>
            <p class="waiting-text">移动图块，将散落的石雕碎片归位<br>完成拼图后，右侧将呈现<br><strong>「承志堂四喜登梅石雕」</strong>的完整介绍</p>
            <div class="ornament-line"></div>
            <div class="hint-text">🎯 点击与空格相邻的图块即可滑动</div>
        </div>
    `;
}

// 移动逻辑：点击非空格子，如果与空格相邻则交换
function tryMove(clickedIdx) {
    const emptyIdx = tiles.indexOf(SIZE * SIZE - 1);  // 空格索引(值为8)
    const clickedRow = Math.floor(clickedIdx / SIZE);
    const clickedCol = clickedIdx % SIZE;
    const emptyRow = Math.floor(emptyIdx / SIZE);
    const emptyCol = emptyIdx % SIZE;

    const isAdjacent = (Math.abs(clickedRow - emptyRow) + Math.abs(clickedCol - emptyCol)) === 1;
    if (!isAdjacent) return false;

    // 交换
    [tiles[clickedIdx], tiles[emptyIdx]] = [tiles[emptyIdx], tiles[clickedIdx]];
    renderGrid();

    if (checkVictory()) {
        victory();
    }
    return true;
}

// 点击单元格
function onCellClick(index) {
    if (isVictory) return;
    const tileVal = tiles[index];
    // 点击空格无效
    if (tileVal === SIZE * SIZE - 1) return;
    tryMove(index);
}

// 洗牌 (随机移动N步，保证可解，且空格最终在右上角)
function shuffleTiles() {
    // 重置为目标状态
    for (let i = 0; i < SIZE * SIZE; i++) {
        tiles[i] = i;
    }
    // 随机移动 200~300 步
    const steps = 220 + Math.floor(Math.random() * 150);
    let lastMove = -1;
    for (let step = 0; step < steps; step++) {
        const emptyIdx = tiles.indexOf(SIZE * SIZE - 1);
        const emptyRow = Math.floor(emptyIdx / SIZE);
        const emptyCol = emptyIdx % SIZE;
        const neighbors = [];
        // 上
        if (emptyRow > 0) neighbors.push(emptyIdx - SIZE);
        // 下
        if (emptyRow < SIZE - 1) neighbors.push(emptyIdx + SIZE);
        // 左
        if (emptyCol > 0) neighbors.push(emptyIdx - 1);
        // 右
        if (emptyCol < SIZE - 1) neighbors.push(emptyIdx + 1);
        // 避免来回无意义震荡（可选简单处理）
        const validNeighbors = neighbors.filter(n => n !== lastMove);
        if (validNeighbors.length === 0) {
            // 若只有上一步可选则全量
            const moveTo = neighbors[Math.floor(Math.random() * neighbors.length)];
            [tiles[emptyIdx], tiles[moveTo]] = [tiles[moveTo], tiles[emptyIdx]];
            lastMove = emptyIdx;
        } else {
            const moveTo = validNeighbors[Math.floor(Math.random() * validNeighbors.length)];
            [tiles[emptyIdx], tiles[moveTo]] = [tiles[moveTo], tiles[emptyIdx]];
            lastMove = emptyIdx;
        }
    }
    // 确保空格位置最终在右上角（索引2）
    const currentEmpty = tiles.indexOf(SIZE * SIZE - 1);
    const targetEmptyIdx = 2;  // 右上角 (0,2) -> 索引2
    if (currentEmpty !== targetEmptyIdx) {
        // 通过简单交换将空格移到目标位，但不破坏可解性 (采用BFS小步调整)
        // 为了防止复杂度，手动交换相邻直到空格到达右上角，由于可解性已被随机步保证，最终一定能归位到目标空格样式
        // 但题目要求初始右上角是空格，所以强制调整空格到索引2
        let emptyPos = currentEmpty;
        while (emptyPos !== targetEmptyIdx) {
            const er = Math.floor(emptyPos / SIZE);
            const ec = emptyPos % SIZE;
            const tr = Math.floor(targetEmptyIdx / SIZE);
            const tc = targetEmptyIdx % SIZE;
            let next = emptyPos;
            if (er < tr) next = emptyPos + SIZE;      // 向下移动
            else if (er > tr) next = emptyPos - SIZE; // 向上
            else if (ec < tc) next = emptyPos + 1;    // 向右
            else if (ec > tc) next = emptyPos - 1;    // 向左
            if (next >= 0 && next < SIZE*SIZE) {
                [tiles[emptyPos], tiles[next]] = [tiles[next], tiles[emptyPos]];
                emptyPos = next;
            } else break;
        }
    }
    // 二次保障空格在索引2
    if (tiles[targetEmptyIdx] !== SIZE*SIZE - 1) {
        // 强制交换（极小概率）
        const curEmpty = tiles.indexOf(SIZE*SIZE -1);
        [tiles[targetEmptyIdx], tiles[curEmpty]] = [tiles[curEmpty], tiles[targetEmptyIdx]];
    }
    renderGrid();
}

// 重置并洗牌 (供按钮调用)
function resetAndShuffle() {
    if (isVictory) {
        resetVictoryUI();
    }
    shuffleTiles();
    // 确保胜利状态重置
    if (isVictory) {
        isVictory = false;
        puzzleGrid.style.opacity = '1';
        puzzleGrid.style.pointerEvents = 'auto';
        fullImageDiv.style.opacity = '0';
        victoryBadge.innerHTML = '✨ 拼图未完成 ✨';
    }
}

// 初始化游戏
function initGame() {
    tiles = new Array(SIZE * SIZE).fill(0).map((_, idx) => idx);
    // 先设定为有序状态，再洗牌（保证右上角是空格）
    shuffleTiles();
    renderGrid();
    // 确保胜利状态重置
    isVictory = false;
    puzzleGrid.style.opacity = '1';
    puzzleGrid.style.pointerEvents = 'auto';
    fullImageDiv.style.opacity = '0';
    victoryBadge.innerHTML = '✨ 拼图未完成 ✨';
    // 右侧等待界面已经存在，无需改动
}

shuffleBtn.addEventListener('click', () => {
    resetAndShuffle();
});

// 启动
initGame();