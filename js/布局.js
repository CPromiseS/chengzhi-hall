(function() {
    // DOM 元素
    const container = document.getElementById('sectionsContainer');
    const sections = document.querySelectorAll('.section');
    const dots = document.querySelectorAll('.dot');
    const total = sections.length;
    let currentIndex = 0;
    let isAnimating = false;
    let animationTimer = null;
    
    // 获取视口高度 (动态)
    function getViewportHeight() {
        return window.innerHeight;
    }

    // 核心滚动函数: 移动容器到指定索引
    function goToPage(index, smooth = true) {
        if (index < 0) index = 0;
        if (index >= total) index = total - 1;
        if (index === currentIndex && smooth === true) return;
        if (isAnimating) return;

        const newIndex = index;
        const targetY = -newIndex * getViewportHeight();
        
        if (smooth) {
            isAnimating = true;
            container.style.transition = 'transform 0.75s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            container.style.transform = `translateY(${targetY}px)`;
            
            // 清除之前的定时器，防止冲突
            if (animationTimer) clearTimeout(animationTimer);
            animationTimer = setTimeout(() => {
                isAnimating = false;
                animationTimer = null;
                // 确保最后位置精确（防止浮点误差）
                const finalY = -currentIndex * getViewportHeight();
                if (Math.abs(parseFloat(container.style.transform.replace('translateY(', '').replace('px)', '')) - finalY) > 1) {
                    container.style.transform = `translateY(${finalY}px)`;
                }
            }, 750);
        } else {
            // 无动画跳转 (resize时使用)
            container.style.transition = 'none';
            container.style.transform = `translateY(${targetY}px)`;
            // 强制重绘后恢复过渡
            void container.offsetHeight;
            container.style.transition = '';
        }
        
        // 更新当前索引
        currentIndex = newIndex;
        updateActiveDot();
        updateHintVisibility();
    }
    
    // 更新导航点样式
    function updateActiveDot() {
        dots.forEach((dot, i) => {
            if (i === currentIndex) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }
    
    // 滚动提示优雅隐藏（滚动到底部或顶部时稍有变化，简单处理）
    function updateHintVisibility() {
        const hint = document.getElementById('scrollHint');
        if (currentIndex === 0) {
            hint.innerHTML = '⏬ 向下滚动 / 键盘下键 ⏬';
        } else if (currentIndex === total - 1) {
            hint.innerHTML = '⏫ 向上滚动 / 键盘上键 ⏫';
        } else {
            hint.innerHTML = '⏫ 上下滚动 探索布局 ⏬';
        }
    }
    
    // 监听滚轮事件 (全屏翻页)
    let wheelTimeout = null;
    function handleWheel(e) {
        if (isAnimating) {
            e.preventDefault();
            return;
        }
        const delta = e.deltaY;
        // 防止滚动过于灵敏，设定阈值
        if (Math.abs(delta) < 20) return;
        
        e.preventDefault();
        
        if (wheelTimeout) clearTimeout(wheelTimeout);
        wheelTimeout = setTimeout(() => {}, 100);
        
        if (delta > 0) {
            // 向下滚动
            if (currentIndex < total - 1) {
                goToPage(currentIndex + 1, true);
            }
        } else {
            // 向上滚动
            if (currentIndex > 0) {
                goToPage(currentIndex - 1, true);
            }
        }
    }
    
    // 键盘事件支持
    function handleKeydown(e) {
        if (isAnimating) return;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (currentIndex < total - 1) goToPage(currentIndex + 1, true);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (currentIndex > 0) goToPage(currentIndex - 1, true);
        } else if (e.key === 'Home') {
            e.preventDefault();
            goToPage(0, true);
        } else if (e.key === 'End') {
            e.preventDefault();
            goToPage(total - 1, true);
        }
    }
    
    // 窗口resize重新计算位置，并修正偏移
    let resizeTimer;
    function handleResize() {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            // 取消动画进行中的标记，避免卡死
            isAnimating = false;
            if (animationTimer) {
                clearTimeout(animationTimer);
                animationTimer = null;
            }
            // 临时关闭过渡，重新定位
            container.style.transition = 'none';
            const correctY = -currentIndex * getViewportHeight();
            container.style.transform = `translateY(${correctY}px)`;
            void container.offsetHeight;
            container.style.transition = 'transform 0.75s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        }, 100);
    }
    
    // 导航点点击跳转
    dots.forEach(dot => {
        dot.addEventListener('click', (e) => {
            const idx = parseInt(dot.getAttribute('data-index'), 10);
            if (!isNaN(idx) && idx !== currentIndex) {
                goToPage(idx, true);
            }
        });
    });
    
    // 增加触摸滑动支持 (移动端友好)
    let touchStartY = 0;
    let touchEndY = 0;
    function handleTouchStart(e) {
        if (isAnimating) return;
        touchStartY = e.touches[0].clientY;
    }
    function handleTouchEnd(e) {
        if (isAnimating) return;
        touchEndY = e.changedTouches[0].clientY;
        const diff = touchStartY - touchEndY;
        if (Math.abs(diff) < 30) return;
        if (diff > 0) {
            // 上滑 -> 下一页
            if (currentIndex < total - 1) goToPage(currentIndex + 1, true);
        } else {
            // 下滑 -> 上一页
            if (currentIndex > 0) goToPage(currentIndex - 1, true);
        }
    }
    
    // 防止页面滚动干扰，并优化内部滚动区域
    function preventDefaultScroll(e) {
        if (e.type === 'wheel') {
            if (isAnimating) {
                e.preventDefault();
                return;
            }
            // 如果目标在 .text-area 且该区域可滚动且未滚动到边界，则允许内部滚动
            const target = e.target;
            const textBox = target.closest('.text-area');
            if (textBox) {
                const isAtTop = textBox.scrollTop === 0;
                const isAtBottom = textBox.scrollHeight - textBox.scrollTop - textBox.clientHeight <= 1;
                if ((e.deltaY < 0 && !isAtTop) || (e.deltaY > 0 && !isAtBottom)) {
                    return; // 允许内部滚动，不翻页
                }
            }
            e.preventDefault();
        }
    }
    
    // 启用平滑初始加载
    function init() {
        // 设置初始位置无动画
        container.style.transition = 'none';
        const initY = -currentIndex * getViewportHeight();
        container.style.transform = `translateY(${initY}px)`;
        void container.offsetHeight;
        container.style.transition = 'transform 0.75s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        updateActiveDot();
        updateHintVisibility();
        
        // 事件监听
        window.addEventListener('wheel', handleWheel, { passive: false });
        window.addEventListener('keydown', handleKeydown);
        window.addEventListener('resize', handleResize);
        // 触摸事件移动端
        window.addEventListener('touchstart', handleTouchStart, { passive: true });
        window.addEventListener('touchend', handleTouchEnd, { passive: true });
        // 增强防止页面滚动（针对wheel再次确保）
        document.body.addEventListener('wheel', preventDefaultScroll, { passive: false });
        
        // 可选：为所有图片添加加载失败后备
        const imgs = document.querySelectorAll('.image-area img');
        imgs.forEach(img => {
            img.addEventListener('error', () => {
                if (!img.src.includes('data:image')) {
                    img.src = 'https://placehold.co/600x450/e6d5b8/7a5a3a?text=徽派古建+图片待替换';
                }
            });
        });
        
        console.log('✅ 全屏翻页已启动 | 所有图片、背景图均可替换 | 悬浮动画流畅');
    }
    
    // 执行初始化
    init();
})();