// 承志堂图片 hover 切换逻辑（平滑过渡，预加载）
document.addEventListener('DOMContentLoaded', function () {
    const imgElement = document.getElementById('hoverImage');
    if (!imgElement) return;

    // 获取图片链接（支持自定义 data 属性）
    const originalSrc = imgElement.getAttribute('data-original-src');
    const hoverSrc = imgElement.getAttribute('data-hover-src');

    // 如果 data-original-src 未设置，则使用当前 src 作为默认原图
    const defaultOriginal = imgElement.src;
    let isHovering = false;

    // 切换图片时的过渡效果（避免闪烁）
    function setImageSrc(src, isHover = false) {
        if (!src) return;
        imgElement.style.transition = 'opacity 0.2s ease';
        imgElement.style.opacity = '0.85';
        setTimeout(() => {
            imgElement.src = src;
            imgElement.onload = () => {
                imgElement.style.opacity = '1';
                setTimeout(() => {
                    imgElement.style.transition = '';
                }, 150);
            };
            // 防止 onload 未触发时样式残留
            setTimeout(() => {
                if (imgElement.style.opacity !== '1') imgElement.style.opacity = '1';
            }, 200);
        }, 40);
    }

    // 鼠标悬停 → 切换到 hover 图
    imgElement.addEventListener('mouseenter', function () {
        if (isHovering) return;
        isHovering = true;
        if (hoverSrc) {
            setImageSrc(hoverSrc, true);
        }
    });

    // 鼠标离开 → 恢复原图
    imgElement.addEventListener('mouseleave', function () {
        if (!isHovering) return;
        isHovering = false;
        const targetOriginal = originalSrc || defaultOriginal;
        if (targetOriginal) {
            setImageSrc(targetOriginal, false);
        }
    });

    // 预加载两张图片，减少切换延迟
    if (hoverSrc) {
        const preloadHover = new Image();
        preloadHover.src = hoverSrc;
    }
    const preloadOriginal = new Image();
    preloadOriginal.src = originalSrc || defaultOriginal;
});