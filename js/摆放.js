// script.js - 承志堂 · 终生平静 游戏交互逻辑
(function() {
    const dragItems = document.querySelectorAll('.drag-item');
    const dropSpots = document.querySelectorAll('.drop-spot');
    const dragList = document.getElementById('dragList');
    const introText = document.getElementById('introText');
    const finalArtwork = document.getElementById('finalArtwork');
    const resetBtn = document.getElementById('resetGameBtn');

    let dragState = {
        active: false,
        currentItem: null,
        cloneElement: null,
        startX: 0,
        startY: 0,
        currentType: null,
        offsetX: 0,
        offsetY: 0
    };

    let placedCount = 0;
    const totalItems = 3;

    // 重置游戏状态
    function resetGame() {
        // 清空所有放置点
        dropSpots.forEach(spot => {
            spot.setAttribute('data-filled', 'false');
            const spotImageDiv = spot.querySelector('.spot-image');
            if (spotImageDiv) spotImageDiv.innerHTML = '';
        });
        // 显示所有拖拽项
        dragItems.forEach(item => {
            item.classList.remove('hidden-item');
            item.setAttribute('data-placed', 'false');
            item.style.opacity = '';
            item.classList.remove('dragging-clone');
        });
        placedCount = 0;
        dragList.style.display = 'flex';
        introText.style.display = 'none';
        finalArtwork.style.display = 'none';
        if (dragState.active) cleanupDrag();
    }

    // 检查是否全部完成
    function checkCompletion() {
        if (placedCount === totalItems) {
            dragList.style.display = 'none';
            introText.style.display = 'block';
            finalArtwork.style.display = 'flex';
        }
    }

    // 放置物品
    function placeItem(dragItem, targetSpot) {
        const itemType = dragItem.getAttribute('data-type');
        const spotType = targetSpot.getAttribute('data-spot');
        const isFilled = targetSpot.getAttribute('data-filled') === 'true';

        if (itemType === spotType && !isFilled) {
            targetSpot.setAttribute('data-filled', 'true');
            const sourceWrapper = dragItem.querySelector('.drag-img-wrapper');
            const contentClone = sourceWrapper.cloneNode(true);
            const spotImageDiv = targetSpot.querySelector('.spot-image');
            spotImageDiv.innerHTML = '';
            spotImageDiv.appendChild(contentClone);
            // 调整克隆内容样式
            const clonedImg = contentClone.querySelector('img, svg');
            if (clonedImg) {
                clonedImg.style.width = '200%';
                clonedImg.style.height = '200%';
                clonedImg.style.objectFit = 'contain';
            }
            dragItem.classList.add('hidden-item');
            dragItem.setAttribute('data-placed', 'true');
            placedCount++;
            checkCompletion();
            return true;
        }
        return false;
    }

    // ---- 拖拽实现 ----
    function createClone(item, mouseX, mouseY) {
        const rect = item.getBoundingClientRect();
        const clone = item.cloneNode(true);
        clone.classList.add('drag-clone');
        clone.style.position = 'fixed';
        clone.style.left = rect.left + 'px';
        clone.style.top = rect.top + 'px';
        clone.style.width = rect.width + 'px';
        clone.style.height = rect.height + 'px';
        clone.style.margin = '0';
        clone.style.zIndex = '10000';
        clone.style.opacity = '0.85';
        clone.style.pointerEvents = 'none';
        document.body.appendChild(clone);
        const offsetX = mouseX - rect.left;
        const offsetY = mouseY - rect.top;
        return { clone, offsetX, offsetY };
    }

    function updateClonePosition(clone, clientX, clientY, offsetX, offsetY) {
        if (clone) {
            clone.style.left = (clientX - offsetX) + 'px';
            clone.style.top = (clientY - offsetY) + 'px';
        }
    }

    function removeClone() {
        if (dragState.cloneElement && dragState.cloneElement.parentNode) {
            dragState.cloneElement.parentNode.removeChild(dragState.cloneElement);
        }
        dragState.cloneElement = null;
    }

    function onDragStart(e, item) {
        if (item.classList.contains('hidden-item')) return;
        e.preventDefault();
        let clientX, clientY;
        if (e.type === 'mousedown') {
            clientX = e.clientX;
            clientY = e.clientY;
        } else if (e.type === 'touchstart') {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            return;
        }
        const { clone, offsetX, offsetY } = createClone(item, clientX, clientY);
        dragState.active = true;
        dragState.currentItem = item;
        dragState.cloneElement = clone;
        dragState.currentType = item.getAttribute('data-type');
        dragState.offsetX = offsetX;
        dragState.offsetY = offsetY;
        dragState.startX = clientX;
        dragState.startY = clientY;
        item.classList.add('dragging-clone');
        item.style.opacity = '0.4';

        document.addEventListener('mousemove', onDragMove);
        document.addEventListener('mouseup', onDragEnd);
        document.addEventListener('touchmove', onDragMove, { passive: false });
        document.addEventListener('touchend', onDragEnd);
        document.addEventListener('touchcancel', onDragEnd);
    }

    function onDragMove(e) {
        if (!dragState.active) return;
        e.preventDefault();
        let clientX, clientY;
        if (e.type === 'mousemove') {
            clientX = e.clientX;
            clientY = e.clientY;
        } else if (e.type === 'touchmove') {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            return;
        }
        updateClonePosition(dragState.cloneElement, clientX, clientY, dragState.offsetX, dragState.offsetY);
    }

    function onDragEnd(e) {
        if (!dragState.active) {
            cleanupDrag();
            return;
        }
        e.preventDefault();
        let endX, endY;
        if (e.type === 'mouseup') {
            endX = e.clientX;
            endY = e.clientY;
        } else if (e.type === 'touchend' || e.type === 'touchcancel') {
            if (e.changedTouches && e.changedTouches.length > 0) {
                endX = e.changedTouches[0].clientX;
                endY = e.changedTouches[0].clientY;
            } else {
                endX = dragState.startX;
                endY = dragState.startY;
            }
        }
        let dropped = false;
        if (endX && endY) {
            const elementsAtCursor = document.elementsFromPoint(endX, endY);
            for (let el of elementsAtCursor) {
                const spot = el.closest('.drop-spot');
                if (spot) {
                    if (placeItem(dragState.currentItem, spot)) {
                        dropped = true;
                    }
                    break;
                }
            }
        }
        cleanupDrag();
        if (!dropped && dragState.currentItem) {
            dragState.currentItem.classList.remove('dragging-clone');
            dragState.currentItem.style.opacity = '';
        }
    }

    function cleanupDrag() {
        if (dragState.currentItem) {
            dragState.currentItem.classList.remove('dragging-clone');
            dragState.currentItem.style.opacity = '';
        }
        removeClone();
        dragState.active = false;
        dragState.currentItem = null;
        document.removeEventListener('mousemove', onDragMove);
        document.removeEventListener('mouseup', onDragEnd);
        document.removeEventListener('touchmove', onDragMove);
        document.removeEventListener('touchend', onDragEnd);
        document.removeEventListener('touchcancel', onDragEnd);
    }

    // 绑定拖拽事件
    function bindDragEvents() {
        dragItems.forEach(item => {
            if (item._dragBound) return;
            item._dragBound = true;
            item.addEventListener('mousedown', (e) => {
                if (!item.classList.contains('hidden-item')) onDragStart(e, item);
            });
            item.addEventListener('touchstart', (e) => {
                if (!item.classList.contains('hidden-item')) {
                    e.preventDefault();
                    onDragStart(e, item);
                }
            }, { passive: false });
        });
    }

    // 初始化
    function init() {
        resetGame();
        bindDragEvents();
        if (resetBtn) resetBtn.addEventListener('click', resetGame);
    }

    init();
})();