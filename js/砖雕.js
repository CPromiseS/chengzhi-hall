// 砖雕.js —— 交互功能 (继承木雕逻辑并针对标记优化)
(function() {
    // ================= 1. 轮播图 (自动播放) =================
    const slides = document.getElementById('carouselSlides');
    const leftBtn = document.getElementById('carouselLeft');
    const rightBtn = document.getElementById('carouselRight');
    const dotsContainer = document.getElementById('carouselDots');
    const totalSlides = document.querySelectorAll('.carousel-slide').length;
    let currentIndex = 0;
    let autoPlayInterval;

    function updateDots() {
        if (!dotsContainer) return;
        let html = '';
        for (let i = 0; i < totalSlides; i++) {
            html += `<span class="dot ${i === currentIndex ? 'active' : ''}" data-index="${i}"></span>`;
        }
        dotsContainer.innerHTML = html;
        document.querySelectorAll('.dot').forEach(dot => {
            dot.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                currentIndex = index;
                slides.style.transform = `translateX(-${currentIndex * 100}%)`;
                updateDots();
                resetAutoPlay();
            });
        });
    }

    function goToNext() {
        currentIndex = (currentIndex + 1) % totalSlides;
        slides.style.transform = `translateX(-${currentIndex * 100}%)`;
        updateDots();
    }

    function goToPrev() {
        currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
        slides.style.transform = `translateX(-${currentIndex * 100}%)`;
        updateDots();
    }

    function startAutoPlay() {
        autoPlayInterval = setInterval(goToNext, 4000);
    }

    function resetAutoPlay() {
        clearInterval(autoPlayInterval);
        startAutoPlay();
    }

    if (leftBtn && rightBtn) {
        leftBtn.addEventListener('click', () => { goToPrev(); resetAutoPlay(); });
        rightBtn.addEventListener('click', () => { goToNext(); resetAutoPlay(); });
    }
    if (slides) {
        updateDots();
        startAutoPlay();
    }

    // ================= 2. 历史时间轴 =================
    const steps = document.querySelectorAll('#progress-bar-container .step');
    const lineProgress = document.getElementById('line-progress');
    const sections = document.querySelectorAll('#progress-content-section .section-content');

    function setActiveStep(index) {
        if (!steps.length || !sections.length) return;
        steps.forEach(step => step.classList.remove('active'));
        sections.forEach(section => section.classList.remove('active'));

        steps[index].classList.add('active');
        sections[index].classList.add('active');

        let widthPercent;
        if (index === 0) widthPercent = '3%';
        else if (index === 1) widthPercent = '50%';
        else widthPercent = '100%';
        if (lineProgress) lineProgress.style.width = widthPercent;
    }

    steps.forEach((step, idx) => {
        step.addEventListener('click', function() {
            setActiveStep(idx);
        });
    });

    setActiveStep(0); // 默认激活宋元

    // ================= 3. 地图标记增强 =================
    // 所有方向控制已通过CSS类实现，无需额外JS
    const markers = document.querySelectorAll('.map-marker');
    markers.forEach(marker => {
        marker.addEventListener('mouseenter', (e) => {
            // 预留，无额外动作
        });
    });

})();