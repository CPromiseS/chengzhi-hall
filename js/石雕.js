// 石雕.js - 完全沿用木雕的JS逻辑
(function() {
    // ================= 1. 轮播图 =================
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

    // ================= 2. 历史时间轴 =================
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

    // ================= 3. 卡片交互增强 =================
    const subjectCards = document.querySelectorAll('.subject-card');
    subjectCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            // 可以添加额外效果
        });
    });

    // ================= 4. 滚动时导航高亮 =================
    const sections_all = document.querySelectorAll('.section');
    const navDots = document.querySelectorAll('.nav-dot');

    window.addEventListener('scroll', () => {
        let current = '';
        sections_all.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navDots.forEach(dot => {
            dot.classList.remove('active');
            const href = dot.getAttribute('href').substring(1);
            if (href === current) {
                dot.style.background = '#3e5a6b';
                dot.style.color = '#f0e0c0';
            } else {
                dot.style.background = '#2c3e4fe0';
                dot.style.color = '#e6d5b8';
            }
        });
    });
})();