// script.js
// 承志堂楹联数据集 (根据真实资料整理)
const couplets = [
    { // 1
        id: 0,
        location: "前堂",
        upper: "敦孝悌此乐何极",
        lower: "嚼诗书其味无穷",
        blanks: [
            { position: "upper", index: 1, correct: "孝", slotId: "u0_1" },
            { position: "lower", index: 1, correct: "诗", slotId: "l0_1" }
        ],
        candidates: ["孝", "诗", "悌", "书", "乐"],
        explanation: "推崇孝悌之道，其中的快乐是没有边际的；细细品读诗书，其中的滋味是无穷无尽的。强调以孝悌为立身之本，以读书为精神乐趣。"
    },
    { // 2
        id: 1,
        location: "前堂",
        upper: "淡泊明志",
        lower: "清白传家",
        blanks: [
            { position: "upper", index: 0, correct: "淡", slotId: "u1_0" },
            { position: "lower", index: 1, correct: "白", slotId: "l1_1" }
        ],
        candidates: ["淡", "白", "泊", "清", "志"],
        explanation: "不追求名利才能使志趣高洁；清清白白做人，并将这种品德传给子孙后代。体现了主人超脱物欲、注重名声的追求。"
    },
    { // 3
        id: 2,
        location: "前堂",
        upper: "几百年人家无非积善",
        lower: "第一等好事只是读书",
        blanks: [
            { position: "upper", index: 8, correct: "善", slotId: "u2_10" },
            { position: "lower", index: 8, correct: "书", slotId: "l2_8" }
        ],
        candidates: ["积", "读", "善", "书", "行"],
        explanation: "能让家族延续几百年不衰的，靠的不过是积累善行；人世间第一等的好事，只有读书。这是徽州人重教崇文、劝人行善的核心价值观。"
    },
    { // 4
        id: 3,
        location: "前堂",
        upper: "惜衣惜食非为惜财缘惜福",
        lower: "求名求利但须求己莫求人",
        blanks: [
            { position: "upper", index: 10, correct: "福", slotId: "u3_10" },
            { position: "lower", index: 10, correct: "人", slotId: "l3_10" }
        ],
        candidates: ["福", "己", "财", "人", "求"],
        explanation: "珍惜衣食并非吝啬钱财，而是珍惜来之不易的福分；追求名利要靠自己努力，而不是依赖他人。教导后人勤俭自立。"
    },
    { // 5
        id: 4,
        location: "前堂",
        upper: "快乐每从辛苦得",
        lower: "便宜多自吃亏来",
        blanks: [
            { position: "upper", index: 6, correct: "得", slotId: "u4_6" },
            { position: "lower", index: 6, correct: "来", slotId: "l4_6" }
        ],
        candidates: ["辛", "亏", "苦", "来", "得"],
        explanation: "快乐往往是从辛苦付出中获得的；想占便宜，往往要先学会吃亏。这副联中，“辛”字多一横，“快”字少一折，寓意多一份辛苦，少一份享乐，吃亏是福。"
    },
    { // 6
        id: 5,
        location: "前堂",
        upper: "读书好营商好效好便好",
        lower: "创业难守成难知难不难",
        blanks: [
            { position: "upper", index: 6, correct: "效", slotId: "u5_6" },
            { position: "lower", index: 6, correct: "知", slotId: "l5_6" }
        ],
        candidates: ["效", "知", "好", "难", "成"],
        explanation: "读书也好，经商也好，只要效果好就是好的；创业艰难，守业也难，但明白难处并努力去做，难事也就不难了。体现了徽商务实变通的心态。"
    },
    { // 7
        id: 6,
        location: "后堂",
        upper: "世事让三分天宽地阔",
        lower: "心田存一点子种孙耕",
        blanks: [
            { position: "upper", index: 3, correct: "三", slotId: "u6_3" },
            { position: "lower", index: 3, correct: "一", slotId: "l6_3" }
        ],
        candidates: ["三", "一", "让", "存", "分"],
        explanation: "遇事能忍让三分，前路便会天宽地阔；在心中留存一点善念，留给子孙后代去耕耘传承。体现了豁达、谦让和重视善德遗后的思想。"
    },
    { // 8
        id: 7,
        location: "后堂",
        upper: "善为至宝一生用",
        lower: "心作良田百世耕",
        blanks: [
            { position: "upper", index: 0, correct: "善", slotId: "u7_0" },
            { position: "lower", index: 1, correct: "作", slotId: "l7_1" }
        ],
        candidates: ["善", "良", "作", "田", "心"],
        explanation: "善良是最宝贵的财富，足以让人受用一生；心田是最好的田地，值得子孙后代世代耕耘。将“善”视为传家之宝。"
    },
    { // 9
        id: 8,
        location: "后堂",
        upper: "传家有道唯存厚",
        lower: "处世无奇但率真",
        blanks: [
            { position: "upper", index: 6, correct: "厚", slotId: "u8_6" },
            { position: "lower", index: 6, correct: "真", slotId: "l8_6" }
        ],
        candidates: ["厚", "真", "存", "率", "道"],
        explanation: "传承家业的方法，唯有存积厚德；为人处世没什么奇招，只需真诚坦率。强调厚道和真诚是持家处世的根本。"
    },
    { // 10
        id: 9,
        location: "书房",
        upper: "二字箴言惟勤惟俭",
        lower: "两条正路曰读曰耕",
        blanks: [
            { position: "upper", index: 5, correct: "勤", slotId: "u9_5" },
            { position: "lower", index: 5, correct: "读", slotId: "l9_5" }
        ],
        candidates: ["勤", "读", "俭", "耕", "惟"],
        explanation: "最重要的两个字是“勤”与“俭”；最正确的两条道路是“读书”与“耕田”。这是典型的传统农耕社会对子弟的训诫。"
    },
    { // 11
        id: 10,
        location: "鱼塘厅",
        upper: "世事洞明皆学问",
        lower: "人情练达即文章",
        blanks: [
            { position: "upper", index: 4, correct: "皆", slotId: "u10_4" },
            { position: "lower", index: 4, correct: "即", slotId: "l10_4" }
        ],
        candidates: ["明", "皆", "洞", "练", "即"],
        explanation: "把世间的事情看明白了，处处都是学问；把人情世故摸透了，处处都是文章。鼓励子弟在社会实践中学习成长。"
    }
];

let currentIndex = 0;
let currentCouplet = null;
let blanksState = [];
let activeCard = null;
let audioCtx = null;

// 记录每副楹联的简介是否已经显示过
let explanationShown = new Array(couplets.length).fill(false);
// 记录每副楹联是否已完成（所有空白填满）
let coupletCompleted = new Array(couplets.length).fill(false);

// DOM 元素
const coupletContentDiv = document.getElementById('coupletContent');
const cardsContainer = document.getElementById('cardsContainer');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const resetBtn = document.getElementById('resetCurrentBtn');
const coupletIndexSpan = document.getElementById('coupletIndex');
const completionMsgDiv = document.getElementById('completionMsg');
const locationBadge = document.getElementById('locationBadge');

// 弹窗元素
const modalOverlay = document.getElementById('finalModal');
const closeModalBtn = document.getElementById('closeModalBtn');

// 音效
function initAudio() {
    if (audioCtx) return audioCtx;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
}

function playInkSound() {
    try {
        const ctx = initAudio();
        if (ctx.state === 'suspended') ctx.resume();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 520;
        gain.gain.value = 0.4;
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(now + 0.45);
        const bufferSize = 4096;
        const noise = ctx.createBufferSource();
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() - 0.5) * 0.2;
        }
        noise.buffer = buffer;
        const noiseGain = ctx.createGain();
        noiseGain.gain.value = 0.15;
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
        noise.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        noise.start();
        noise.stop(now + 0.3);
    } catch(e) { console.warn("audio error", e); }
}

function playErrorSound() {
    try {
        const ctx = initAudio();
        if (ctx.state === 'suspended') ctx.resume();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = 320;
        gain.gain.value = 0.25;
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(now + 0.2);
    } catch(e) {}
}

// 显示含义简介（在下方消息区域）
function showExplanation(explanation) {
    completionMsgDiv.innerHTML = `<div class="explanation">📜 ${explanation}</div>`;
}

// 显示自定义弹窗
function showCompletionModal() {
    modalOverlay.classList.add('active');
}

function closeModal() {
    modalOverlay.classList.remove('active');
}

// 检查是否所有楹联都已填满
function checkAllCoupletsCompleted() {
    if (coupletCompleted.every(completed => completed === true)) {
        showCompletionModal(); // 替换原来的 alert
    }
}

// 更新当前楹联的完成状态，并在刚完成时显示简介（仅一次）
function updateCurrentCoupletCompletion() {
    const allFilled = blanksState.length > 0 && blanksState.every(state => state.filled === true);
    const wasCompleted = coupletCompleted[currentIndex];
    if (allFilled && !wasCompleted) {
        // 当前楹联刚刚被填满
        coupletCompleted[currentIndex] = true;
        // 如果简介尚未显示过，则显示
        if (!explanationShown[currentIndex]) {
            showExplanation(currentCouplet.explanation);
            explanationShown[currentIndex] = true;
        }
        checkAllCoupletsCompleted();
    } else if (!allFilled && wasCompleted) {
        coupletCompleted[currentIndex] = false;
    }
}

// 渲染楹联
function renderCouplet() {
    currentCouplet = couplets[currentIndex];
    const { upper, lower, blanks, location } = currentCouplet;
    locationBadge.textContent = location;

    function buildLineWithSlots(originalText, blanksOfLine, lineType) {
        let result = '';
        let lastIdx = 0;
        const lineBlanks = blanks.filter(b => b.position === lineType).sort((a,b) => a.index - b.index);
        for (let blank of lineBlanks) {
            const idx = blank.index;
            if (idx > lastIdx) {
                result += originalText.slice(lastIdx, idx);
            }
            result += `<span class="blank-slot" data-slot-id="${blank.slotId}" data-correct="${blank.correct}" data-filled="false">___</span>`;
            lastIdx = idx + 1;
        }
        if (lastIdx < originalText.length) {
            result += originalText.slice(lastIdx);
        }
        return result;
    }

    const upperHtml = buildLineWithSlots(upper, blanks, 'upper');
    const lowerHtml = buildLineWithSlots(lower, blanks, 'lower');

    coupletContentDiv.innerHTML = `
        <div class="upper-line">${upperHtml}</div>
        <div class="lower-line">${lowerHtml}</div>
    `;

    const slots = document.querySelectorAll('.blank-slot');
    blanksState = [];
    slots.forEach(slot => {
        const slotId = slot.dataset.slotId;
        const correctChar = slot.dataset.correct;
        blanksState.push({
            slotId: slotId,
            filled: false,
            correctChar: correctChar,
            domElement: slot,
        });
        slot.removeEventListener('click', slotClickHandler);
        slot.addEventListener('click', slotClickHandler);
    });

    clearActiveCard();
    renderCandidates(currentCouplet.candidates);
    updateNavButtons();
    
    // 清除消息区域
    completionMsgDiv.innerHTML = '';
    // 更新完成状态（渲染时所有空白未填，所以完成状态会重置为 false）
    updateCurrentCoupletCompletion();
}

function slotClickHandler(e) {
    const slot = e.currentTarget;
    const slotId = slot.dataset.slotId;
    const state = blanksState.find(s => s.slotId === slotId);
    if (!state || state.filled) {
        if (activeCard) clearActiveCard();
        return;
    }
    if (!activeCard) return;

    const selectedChar = activeCard.dataset.char;
    const correctChar = state.correctChar;

    if (selectedChar === correctChar) {
        fillSlot(state, selectedChar);
        playInkSound();
        addInkEffect(slot);
        removeCardByChar(selectedChar);
        clearActiveCard();
        
        // 每次正确填空后，更新完成状态（可能触发简介显示或全局完成检测）
        updateCurrentCoupletCompletion();
    } else {
        playErrorSound();
        if (activeCard) {
            activeCard.classList.add('shake');
            setTimeout(() => {
                if (activeCard) activeCard.classList.remove('shake');
            }, 300);
        }
        clearActiveCard();
    }
}

function fillSlot(state, char) {
    state.filled = true;
    const slot = state.domElement;
    slot.textContent = char;
    slot.classList.add('filled');
    slot.dataset.filled = 'true';
}

function addInkEffect(element) {
    element.classList.add('ink-splash');
    setTimeout(() => {
        element.classList.remove('ink-splash');
    }, 400);
}

function removeCardByChar(char) {
    const cards = document.querySelectorAll('.card');
    for (let card of cards) {
        if (card.dataset.char === char) {
            card.removeEventListener('click', cardClickHandler);
            card.remove();
            break;
        }
    }
}

function renderCandidates(candidatesArray) {
    cardsContainer.innerHTML = '';
    candidatesArray.forEach(ch => {
        const card = document.createElement('div');
        card.className = 'card';
        card.textContent = ch;
        card.dataset.char = ch;
        card.addEventListener('click', cardClickHandler);
        cardsContainer.appendChild(card);
    });
}

function cardClickHandler(e) {
    const card = e.currentTarget;
    if (activeCard === card) {
        clearActiveCard();
    } else {
        clearActiveCard();
        activeCard = card;
        activeCard.classList.add('active');
    }
}

function clearActiveCard() {
    if (activeCard) {
        activeCard.classList.remove('active');
        activeCard = null;
    }
}

function resetCurrentCouplet() {
    // 清空所有已填的空白
    blanksState.forEach(state => {
        if (state.filled) {
            state.filled = false;
            const slot = state.domElement;
            slot.textContent = '___';
            slot.classList.remove('filled');
            slot.dataset.filled = 'false';
        }
    });
    // 重新渲染候选字（恢复所有候选字）
    renderCandidates(currentCouplet.candidates);
    clearActiveCard();
    // 重置当前楹联的简介显示标记，以便下次填满时重新显示简介
    explanationShown[currentIndex] = false;
    // 重置当前楹联的完成状态
    coupletCompleted[currentIndex] = false;
    // 清除消息区域
    completionMsgDiv.innerHTML = '';
    // 重新更新完成状态（此时已重置，所有空白未填）
    updateCurrentCoupletCompletion();
}

function loadCouplet(index) {
    currentIndex = index;
    renderCouplet();
    updateProgressText();
}

function nextCouplet() {
    if (currentIndex + 1 < couplets.length) {
        currentIndex++;
        loadCouplet(currentIndex);
    }
}

function prevCouplet() {
    if (currentIndex - 1 >= 0) {
        currentIndex--;
        loadCouplet(currentIndex);
    }
}

function updateProgressText() {
    coupletIndexSpan.innerText = `第${currentIndex+1} / ${couplets.length}副`;
    updateNavButtons();
}

function updateNavButtons() {
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === couplets.length - 1;
}

// 弹窗关闭事件
closeModalBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
});

prevBtn.addEventListener('click', prevCouplet);
nextBtn.addEventListener('click', nextCouplet);
resetBtn.addEventListener('click', resetCurrentCouplet);

function init() {
    currentIndex = 0;
    loadCouplet(0);
    document.body.addEventListener('click', () => {
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    }, { once: true });
}

init();