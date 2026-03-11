// 木雕.js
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
    updateDots();
    startAutoPlay();

    // ================= 2. 简介淡入观察 (已无图片，但保留类) =================
    // 无图片动画需求，可以忽略

    // ================= 3. 历史时间轴 =================
    const steps = document.querySelectorAll('#progress-bar-container .step');
    const lineProgress = document.getElementById('line-progress');
    const sections = document.querySelectorAll('#progress-content-section .section-content');

    function setActiveStep(index) {
        steps.forEach(step => step.classList.remove('active'));
        sections.forEach(section => section.classList.remove('active'));

        steps[index].classList.add('active');
        sections[index].classList.add('active');

        let widthPercent;
        if (index === 0) widthPercent = '3%';
        else if (index === 1) widthPercent = '50%';
        else widthPercent = '100%';
        lineProgress.style.width = widthPercent;
    }

    steps.forEach((step, idx) => {
        step.addEventListener('click', function() {
            setActiveStep(idx);
        });
    });

    setActiveStep(0); // 默认激活第一个

    // ================= 4. 浮动导航平滑滚动 (利用href) =================
    // 已由CSS处理，无需额外代码
})();