document.addEventListener('DOMContentLoaded', function () {
    const imgElement = document.getElementById('hoverImage');
    if (!imgElement) return;

    const originalSrc = imgElement.getAttribute('data-original-src');
    const hoverSrc = imgElement.getAttribute('data-hover-src');
    const defaultOriginal = imgElement.src;
    let isHovering = false;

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
            setTimeout(() => {
                if (imgElement.style.opacity !== '1') imgElement.style.opacity = '1';
            }, 200);
        }, 40);
    }

    imgElement.addEventListener('mouseenter', function () {
        if (isHovering) return;
        isHovering = true;
        if (hoverSrc) {
            setImageSrc(hoverSrc, true);
            // 直接设置缩放，缩小到 0.5 倍
            imgElement.style.transform = 'scale(0.6)';
            imgElement.style.transition = 'transform 0.3s ease';
        }
    });

    imgElement.addEventListener('mouseleave', function () {
        if (!isHovering) return;
        isHovering = false;
        const targetOriginal = originalSrc || defaultOriginal;
        if (targetOriginal) {
            setImageSrc(targetOriginal, false);
            // 恢复原大小
            imgElement.style.transform = 'scale(1)';
            imgElement.style.transition = 'transform 0.3s ease';
        }
    });

    if (hoverSrc) {
        const preloadHover = new Image();
        preloadHover.src = hoverSrc;
    }
    const preloadOriginal = new Image();
    preloadOriginal.src = originalSrc || defaultOriginal;
});