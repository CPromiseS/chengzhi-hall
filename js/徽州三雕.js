// 三雕.js —— 轮播图 + 历史时间轴 (整页滚动由CSS实现)

(function() {
    // ---------- 1. 轮播图 (点击小圆点放大效果，然后恢复) ----------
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
                goToSlideWithZoom(index);
                resetAutoPlay();
            });
        });
    }

    function goToSlideWithZoom(index) {
        // 先移除所有slide的zoom
        document.querySelectorAll('.carousel-slide').forEach(slide => slide.classList.remove('zoom'));
        currentIndex = index;
        slides.style.transform = `translateX(-${currentIndex * 100}%)`;
        updateDots();

        // 给当前slide添加zoom类，500ms后移除
        const currentSlide = document.querySelectorAll('.carousel-slide')[currentIndex];
        if (currentSlide) {
            currentSlide.classList.add('zoom');
            setTimeout(() => {
                currentSlide.classList.remove('zoom');
            }, 500);
        }
    }

    function goToNext() {
        const nextIndex = (currentIndex + 1) % totalSlides;
        goToSlideWithZoom(nextIndex);
    }

    function goToPrev() {
        const prevIndex = (currentIndex - 1 + totalSlides) % totalSlides;
        goToSlideWithZoom(prevIndex);
    }

    function startAutoPlay() {
        autoPlayInterval = setInterval(goToNext, 5000);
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

    // ---------- 2. 历史时间轴 ----------
    const steps = document.querySelectorAll('#progress-bar-container .step');
    const lineProgress = document.getElementById('line-progress');
    const sections = document.querySelectorAll('#progress-content-section .section-content');

    function setActiveStep(index) {
        if (!steps.length || !sections.length) return;
        steps.forEach(step => step.classList.remove('active'));
        sections.forEach(section => section.classList.remove('active'));

        steps[index].classList.add('active');
        sections[index].classList.add('active');

        let widthPercent = index === 0 ? '3%' : index === 1 ? '50%' : '100%';
        if (lineProgress) lineProgress.style.width = widthPercent;
    }

    steps.forEach((step, idx) => {
        step.addEventListener('click', function() { setActiveStep(idx); });
    });
    setActiveStep(0); // 默认激活宋元

    // ---------- 3. 可选：处理滚屏后导航高亮 (无强制要求，可留空) ----------
    // 可增加滚动监听，但非必需，保留空函数或忽略
})();