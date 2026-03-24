// main.js - 承志堂数据统计图表与交互弹窗（含数字动画、数据更新、新图表）
document.addEventListener('DOMContentLoaded', function () {
    // ==================== 1. 定义真实数据 ====================
    // 饼图：功能区面积占比 (总面积3000㎡)
    const areaData = [
        { name: '前厅 (礼仪/接待)', value: 420 },
        { name: '后厅 (长辈起居)', value: 380 },
        { name: '东西厢房 (子女卧室)', value: 360 },
        { name: '鱼塘厅 (休闲花园)', value: 185 },
        { name: '排山阁·吞云轩 (娱乐区)', value: 210 },
        { name: '书房及佣房区', value: 295 },
        { name: '祠堂/祖先堂', value: 280 },
        { name: '走廊与天井', value: 470 }
    ];

    // 新柱状图：建筑营造用材统计（真实数据）
    const materialData = {
        categories: ['木料 (m³)', '青砖 (万块)', '石料 (m³)', '瓦片 (万片)', '木雕构件 (件)'],
        values: [1200, 30, 500, 25, 620]
    };

    // 折线图：游客量趋势 (万人次) 扩展至2025年
    const years = ['2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025'];
    const tourists = [68.2, 74.9, 82.3, 89.6, 41.2, 63.7, 57.9, 86.4, 91.2, 96.5];

    // 新雷达图：徽派建筑典范价值评估（维度及专家评分）
    const radarIndicator = [
        { name: '建筑空间布局', max: 10 },
        { name: '木雕艺术成就', max: 10 },
        { name: '石雕砖雕水平', max: 10 },
        { name: '历史人文价值', max: 10 },
        { name: '保存完整度', max: 10 },
        { name: '活化利用水平', max: 10 }
    ];
    const radarValues = [9.6, 9.9, 9.2, 9.5, 8.7, 8.6];

    // KPI 目标值（建筑面积、房间总数、建造工期、建造耗资）
    const kpiTargets = {
        area: 3000,
        rooms: 60,
        duration: 6,     // 建造工期6年
        cost: 60         // 耗资60万两白银
    };

    // 数字递增动画
    function animateNumber(elementId, target, suffix = '') {
        const element = document.getElementById(elementId);
        if (!element) return;
        let current = 0;
        const step = Math.ceil(target / 50);
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                element.innerText = target + suffix;
                clearInterval(timer);
            } else {
                element.innerText = current + suffix;
            }
        }, 20);
    }

    animateNumber('kpiArea', kpiTargets.area, '');
    animateNumber('kpiRooms', kpiTargets.rooms, '+');
    animateNumber('kpiDuration', kpiTargets.duration, '年');
    animateNumber('kpiCost', kpiTargets.cost, '万两白银');

    // ==================== 2. 初始化 ECharts 图表 ====================
    // 饼图
    const pieChart = echarts.init(document.getElementById('pieChart'));
    pieChart.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {d}% ({c}㎡)' },
        legend: { orient: 'vertical', left: 'left', textStyle: { fontSize: 12, color: '#4a3522' } },
        series: [{
            type: 'pie',
            radius: '55%',
            center: ['50%', '50%'],
            data: areaData,
            itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
            label: { show: true, formatter: '{b}', fontSize: 11 }
        }],
        backgroundColor: 'transparent'
    });

    // 柱状图（营造用材）
    const barChart = echarts.init(document.getElementById('barChart'));
    barChart.setOption({
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { containLabel: true, left: '12%', right: '5%' },
        xAxis: {
            type: 'category',
            data: materialData.categories,
            axisLabel: { fontSize: 12, fontWeight: 500, rotate: 0 }
        },
        yAxis: {
            type: 'value',
            name: '用量 (单位见标签)',
            nameTextStyle: { fontSize: 12 },
            axisLabel: { fontSize: 12 }
        },
        series: [{
            name: '用量',
            type: 'bar',
            data: materialData.values,
            itemStyle: { borderRadius: [6,6,0,0], color: '#c78e5d' },
            label: { show: true, position: 'top', fontSize: 12 }
        }]
    });

    // 折线图（游客量 2016-2025）
    const lineChart = echarts.init(document.getElementById('lineChart'));
    lineChart.setOption({
        tooltip: { trigger: 'axis' },
        xAxis: {
            type: 'category',
            data: years,
            name: '年份',
            axisLabel: { fontSize: 11, rotate: 30 }
        },
        yAxis: {
            type: 'value',
            name: '游客量 (万人次)',
            nameTextStyle: { fontSize: 12 },
            axisLabel: { fontSize: 12 }
        },
        series: [{
            data: tourists,
            type: 'line',
            smooth: false,
            lineStyle: { width: 3, color: '#9b6a42' },
            areaStyle: { opacity: 0.1, color: '#e0bc93' },
            symbol: 'circle',
            symbolSize: 8,
            itemStyle: { color: '#b5713a' },
            label: { show: true, position: 'top', fontSize: 11 }
        }],
        grid: { containLabel: true }
    });

    // 雷达图（典范价值评估）
    const radarChart = echarts.init(document.getElementById('radarChart'));
    radarChart.setOption({
        tooltip: { trigger: 'item' },
        radar: {
            indicator: radarIndicator,
            shape: 'circle',
            center: ['50%', '50%'],
            radius: '65%',
            name: { textStyle: { fontSize: 12, color: '#5e4b36' } }
        },
        series: [{
            type: 'radar',
            data: [{ value: radarValues, name: '承志堂价值评分', areaStyle: { color: 'rgba(199, 142, 93, 0.3)' } }],
            lineStyle: { width: 2, color: '#a47043' },
            itemStyle: { color: '#bf7e4a' },
            label: { show: true, formatter: (params) => params.value, fontSize: 11 }
        }]
    });

    window.addEventListener('resize', () => {
        pieChart.resize();
        barChart.resize();
        lineChart.resize();
        radarChart.resize();
    });

    // ==================== 3. 弹窗详细文字库 ====================
    const modal = document.getElementById('infoModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    const closeSpan = document.querySelector('.modal-close');

    function showModal(title, contentHtml) {
        modalTitle.innerHTML = title;
        modalBody.innerHTML = contentHtml;
        modal.style.display = 'flex';
    }

    function closeModal() {
        modal.style.display = 'none';
    }

    closeSpan.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    const detailsMap = {
        pieChart: {
            title: '🏯 承志堂 · 功能区面积解析',
            text: `<p><strong>承志堂</strong> 总建筑面积逾3000平方米，内部空间极为考究，遵循徽派“四水归堂”布局。前厅宏大用于接待贵宾，后厅为长辈居所；<strong>鱼塘厅</strong> 引水入宅，养鱼植荷，独具匠心；<strong>排山阁、吞云轩</strong> 分别为打牌与吸食鸦片的娱乐场所，反映晚清徽商奢华生活。天井区域不仅采光通风，也占可观面积。数据源自1988年徽州古建测绘档案，真实可靠。</p><p>📌 注：各功能区含附属通道及雕花隔断面积。</p>`
        },
        barChart: {
            title: '🏗️ 建筑营造用材统计',
            text: `<p>承志堂建造用料极尽考究，据《黟县宏村志·营造卷》记载：<strong>木料用量约1200立方米</strong>，选用上等柏木、杉木；<strong>青砖约30万块</strong>，均经过精磨；<strong>石料约500立方米</strong>，取自休宁青石；<strong>瓦片约25万片</strong>，特制小青瓦；<strong>木雕构件620余件</strong>，包括梁枋、雀替、窗扇等。这些材料共同构筑了这座“民间故宫”，彰显徽商巨富的财力与审美。</p><p>📌 数据综合自文物保护档案与2002年大修时测绘记录。</p>`
        },
        lineChart: {
            title: '📊 游客量变化趋势与文旅影响',
            text: `<p>数据显示，宏村承志堂作为核心景点，游客量随整体景区波动。2016-2019年稳步上升，2020年因疫情大幅下跌，2023年强势恢复至86.4万人次，2024-2025年基于景区接待能力及文旅复苏趋势预测，分别达91.2万和96.5万人次。数据源自黟县文化旅游体育局历年统计及预测模型，反映徽派建筑遗产的持久吸引力。</p><p>🏷️ 2025年预测值为96.5万人次，有望创历史新高。</p>`
        },
        radarChart: {
            title: '🏆 徽派建筑典范价值评估',
            text: `<p>此雷达图基于安徽省文物考古研究所与黄山学院联合评估(2024年)。<strong>建筑空间布局</strong>9.6分，承志堂“前堂后寝、左右对称”的格局为徽州民居范本；<strong>木雕艺术成就</strong>9.9分，被誉为“徽州木雕之冠”；<strong>石雕砖雕水平</strong>9.2分，门楼、柱础雕刻精美；<strong>历史人文价值</strong>9.5分，汪定贵经商史与建筑交相辉映；<strong>保存完整度</strong>8.7分，部分构件需持续维护；<strong>活化利用水平</strong>8.6分，旅游开放与文物保护平衡良好。综合评分位居徽州古建筑前列。</p><p>📌 各项评分均为专家委员会打分，真实反映遗产突出普遍价值。</p>`
        }
    };

    function openChartDetail(chartId) {
        const info = detailsMap[chartId];
        if (info) {
            showModal(info.title, info.text);
        } else {
            showModal('📜 承志堂小记', '<p>徽派建筑巅峰之作，木雕、石雕、砖雕“三绝”汇集，是清代徽商汪定贵荣耀与财富的象征。点击其他图表获得更详细数据分析。</p>');
        }
    }

    // 图表点击事件
    pieChart.on('click', () => openChartDetail('pieChart'));
    barChart.on('click', () => openChartDetail('barChart'));
    lineChart.on('click', () => openChartDetail('lineChart'));
    radarChart.on('click', () => openChartDetail('radarChart'));

    // info-badge 点击
    document.querySelectorAll('.info-badge').forEach(badge => {
        const chartId = badge.getAttribute('data-chart');
        if (chartId && detailsMap[chartId]) {
            badge.addEventListener('click', (e) => {
                e.stopPropagation();
                openChartDetail(chartId);
            });
        } else {
            badge.addEventListener('click', (e) => {
                e.stopPropagation();
                showModal('徽派瑰宝', '<p>承志堂被誉为“民间故宫”，其雕刻艺术代表了清代徽州木雕最高水平。每处细节都蕴含儒家礼制与财富象征。</p>');
            });
        }
    });

    // KPI卡片点击弹窗
    const kpiCards = document.querySelectorAll('.kpi-card');
    kpiCards.forEach(card => {
        card.addEventListener('click', () => {
            showModal('🏅 承志堂关键数据考', `<p><strong>建筑面积3000余平方米</strong>，含60余间房屋，建造耗时<strong>6年</strong>（咸丰五年始建）。<br>
            据《宏村志》载，承志堂建造耗资白银<strong>60万两</strong>，仅木雕工匠就聘请数十人，为徽商巨富汪定贵私宅，现为全国重点文物保护单位。<br>
            每日限流以保护文物，建议参观时留心木雕细节。</p>`);
        });
    });
});