// 文件名：涂色游戏.js
class ColoringApp {
    constructor() {
        this.bgCanvas = document.getElementById('backgroundCanvas');
        this.drawCanvas = document.getElementById('drawCanvas');
        this.bgCtx = this.bgCanvas ? this.bgCanvas.getContext('2d') : null;
        this.drawCtx = this.drawCanvas ? this.drawCanvas.getContext('2d') : null;
        
        this.currentTool = 'pencil';
        this.currentColor = '#FF0000';
        this.brushSize = 8;
        this.opacity = 1;
        this.isDrawing = false;
        this.lastX = 0;
        this.lastY = 0;
        
        this.historyStack = [];
        this.historyIndex = -1;
        this.MAX_HISTORY = 50;
        
        // 线稿与参考图配置
        this.sketchConfig = {
            1: {
                line: '../pic/涂色游戏/花1.jpg',
                reference: '../pic/涂色游戏/花原1.jpg'
            },
            2: {
                line: '../pic/涂色游戏/花2.jpg',
                reference: '../pic/涂色游戏/花原2.jpg'
            }
        };
        this.currentSketch = 1;
        this.sketchImgElement = new Image();
        
        this.originalWidth = 0;
        this.originalHeight = 0;
        this.resizeTimer = null;
        
        this.init();
    }
    
    init() {
        this.pencilBtn = document.getElementById('pencil');
        this.eraserBtn = document.getElementById('eraser');
        this.undoBtn = document.getElementById('undo');
        this.redoBtn = document.getElementById('redo');
        this.clearBtn = document.getElementById('clear');
        this.saveBtn = document.getElementById('save');
        this.printBtn = document.getElementById('print');
        this.brushSizeSlider = document.getElementById('brushSize');
        this.brushSizeValue = document.getElementById('brushSizeValue');
        this.opacitySlider = document.getElementById('opacity');
        this.opacityValue = document.getElementById('opacityValue');
        this.colorPicker = document.getElementById('colorPicker');
        this.currentColorDiv = document.getElementById('currentColor');
        this.presetColors = document.querySelectorAll('.preset-color');
        this.sketchBtns = document.querySelectorAll('.sketch-btn');
        this.hoverImage = document.getElementById('hoverImage');
        
        if (!this.bgCanvas || !this.drawCanvas || !this.bgCtx || !this.drawCtx) {
            console.error('❌ 画布元素未找到');
            return;
        }
        
        this.bindEvents();
        
        // 添加点击事件，点击时放大查看
        if (this.hoverImage) {
            this.hoverImage.addEventListener('click', () => {
                const currentConfig = this.sketchConfig[this.currentSketch];
                if (currentConfig) {
                    this.showImageModal(currentConfig.reference);
                }
            });
        }
        
        this.drawCtx.globalCompositeOperation = 'source-over';
        this.setOpacity(this.opacity);
        this.setColor(this.currentColor);
        
        this.loadSketch(this.currentSketch);
        
        window.addEventListener('resize', () => {
            if (this.resizeTimer) clearTimeout(this.resizeTimer);
            this.resizeTimer = setTimeout(() => {
                if (this.originalWidth > 0 && this.originalHeight > 0) {
                    this.adjustCanvasDisplaySize();
                }
            }, 150);
        });
    }
    
    bindEvents() {
        this.drawCanvas.addEventListener('mousedown', this.startDraw.bind(this));
        this.drawCanvas.addEventListener('mousemove', this.draw.bind(this));
        this.drawCanvas.addEventListener('mouseup', this.endDraw.bind(this));
        this.drawCanvas.addEventListener('mouseleave', this.endDraw.bind(this));
        
        this.drawCanvas.addEventListener('touchstart', this.handleTouchStart.bind(this));
        this.drawCanvas.addEventListener('touchmove', this.handleTouchMove.bind(this));
        this.drawCanvas.addEventListener('touchend', this.endDraw.bind(this));
        
        this.pencilBtn.addEventListener('click', () => this.setTool('pencil'));
        this.eraserBtn.addEventListener('click', () => this.setTool('eraser'));
        this.undoBtn.addEventListener('click', () => this.undo());
        this.redoBtn.addEventListener('click', () => this.redo());
        this.clearBtn.addEventListener('click', () => this.clearDrawing());
        this.saveBtn.addEventListener('click', () => this.saveImage());
        this.printBtn.addEventListener('click', () => this.printImage());
        
        this.brushSizeSlider.addEventListener('input', (e) => {
            this.brushSize = parseInt(e.target.value);
            this.brushSizeValue.innerText = this.brushSize;
        });
        this.opacitySlider.addEventListener('input', (e) => {
            this.opacity = parseInt(e.target.value) / 100;
            this.opacityValue.innerText = e.target.value;
            this.setOpacity(this.opacity);
        });
        
        this.colorPicker.addEventListener('input', (e) => this.setColor(e.target.value));
        this.presetColors.forEach(colorDiv => {
            colorDiv.addEventListener('click', () => {
                const bgColor = window.getComputedStyle(colorDiv).backgroundColor;
                this.setColor(this.rgbToHex(bgColor));
            });
        });
        
        this.sketchBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const sketchId = parseInt(btn.getAttribute('data-sketch'));
                this.switchSketch(sketchId);
            });
        });
    }
    
    setOpacity(opacity) {
        if (this.currentTool === 'pencil') {
            this.drawCtx.globalAlpha = opacity;
        }
    }
    
    setTool(tool) {
        this.currentTool = tool;
        if (tool === 'pencil') {
            this.pencilBtn.classList.add('active');
            this.eraserBtn.classList.remove('active');
            this.drawCtx.globalCompositeOperation = 'source-over';
            this.drawCtx.globalAlpha = this.opacity;
            this.drawCtx.fillStyle = this.currentColor;
        } else {
            this.eraserBtn.classList.add('active');
            this.pencilBtn.classList.remove('active');
            this.drawCtx.globalCompositeOperation = 'destination-out';
            this.drawCtx.globalAlpha = 1;
        }
    }
    
    setColor(color) {
        this.currentColor = color;
        this.colorPicker.value = color;
        this.currentColorDiv.style.backgroundColor = color;
        if (this.currentTool === 'pencil') {
            this.drawCtx.fillStyle = color;
        }
    }
    
    loadSketch(sketchId) {
        const config = this.sketchConfig[sketchId];
        if (!config) return;
        
        const imgUrl = config.line;
        const refUrl = config.reference;
        
        // 加载显示的原图
        if (this.hoverImage) {
            this.hoverImage.alt = '加载中...';
            this.hoverImage.src = refUrl;
            this.hoverImage.onerror = () => {
                console.error(`原图加载失败: ${refUrl}`);
                this.hoverImage.alt = '原图加载失败';
            };
            this.hoverImage.onload = () => {
                console.log(`原图加载成功: ${refUrl}`);
            };
        }
        
        console.log(`加载线稿: ${imgUrl}`);
        
        this.sketchImgElement.onload = () => {
            console.log(`线稿加载成功: ${imgUrl}, 原始尺寸: ${this.sketchImgElement.width}x${this.sketchImgElement.height}`);
            this.originalWidth = this.sketchImgElement.width;
            this.originalHeight = this.sketchImgElement.height;
            
            this.bgCanvas.width = this.originalWidth;
            this.bgCanvas.height = this.originalHeight;
            this.drawCanvas.width = this.originalWidth;
            this.drawCanvas.height = this.originalHeight;
            
            this.bgCtx.clearRect(0, 0, this.originalWidth, this.originalHeight);
            this.bgCtx.drawImage(this.sketchImgElement, 0, 0);
            
            this.drawCtx.clearRect(0, 0, this.originalWidth, this.originalHeight);
            this.historyStack = [];
            this.historyIndex = -1;
            this.saveToHistory();
            
            this.setTool(this.currentTool);
            this.setColor(this.currentColor);
            this.setOpacity(this.opacity);
            
            this.adjustCanvasDisplaySize();
        };
        
        this.sketchImgElement.onerror = () => {
            console.error(`❌ 线稿加载失败: ${imgUrl}`);
            this.originalWidth = 800;
            this.originalHeight = 600;
            this.bgCanvas.width = 800;
            this.bgCanvas.height = 600;
            this.drawCanvas.width = 800;
            this.drawCanvas.height = 600;
            
            this.bgCtx.fillStyle = '#f5f0e0';
            this.bgCtx.fillRect(0, 0, 800, 600);
            this.bgCtx.fillStyle = '#c44';
            this.bgCtx.font = '18px "Noto Serif SC"';
            this.bgCtx.textAlign = 'center';
            this.bgCtx.fillText('❌ 线稿加载失败', 400, 280);
            this.bgCtx.fillStyle = '#8b5a2b';
            this.bgCtx.font = '14px monospace';
            this.bgCtx.fillText(imgUrl, 400, 330);
            this.bgCtx.fillStyle = '#666';
            this.bgCtx.font = '12px sans-serif';
            this.bgCtx.fillText('请检查图片路径是否正确', 400, 380);
            
            this.drawCtx.clearRect(0, 0, 800, 600);
            this.saveToHistory();
            this.adjustCanvasDisplaySize();
        };
        
        this.sketchImgElement.src = imgUrl;
    }
    
    adjustCanvasDisplaySize() {
        if (!this.bgCanvas.width || !this.bgCanvas.height) return;
        
        const wrapper = document.querySelector('.canvas-wrapper');
        if (!wrapper) return;
        
        // 获取可用区域：canvas-area 的宽高减去内边距
        const area = wrapper.parentElement;
        const areaStyle = getComputedStyle(area);
        const areaWidth = area.clientWidth - parseFloat(areaStyle.paddingLeft) - parseFloat(areaStyle.paddingRight);
        const areaHeight = area.clientHeight - parseFloat(areaStyle.paddingTop) - parseFloat(areaStyle.paddingBottom);
        
        const maxWidth = Math.min(areaWidth, window.innerWidth * 0.9);
        const maxHeight = Math.min(areaHeight, window.innerHeight * 0.65);
        
        const imgW = this.bgCanvas.width;
        const imgH = this.bgCanvas.height;
        
        let displayWidth = imgW;
        let displayHeight = imgH;
        
        if (displayWidth > maxWidth) {
            const ratio = maxWidth / displayWidth;
            displayWidth = maxWidth;
            displayHeight = imgH * ratio;
        }
        if (displayHeight > maxHeight) {
            const ratio = maxHeight / displayHeight;
            displayHeight = maxHeight;
            displayWidth = imgW * ratio;
        }
        
        // 设置 CSS 尺寸
        this.bgCanvas.style.width = `${displayWidth}px`;
        this.bgCanvas.style.height = `${displayHeight}px`;
        this.drawCanvas.style.width = `${displayWidth}px`;
        this.drawCanvas.style.height = `${displayHeight}px`;
        
        // 调整 wrapper 尺寸
        wrapper.style.width = `${displayWidth}px`;
        wrapper.style.height = `${displayHeight}px`;
    }
    
    switchSketch(sketchId) {
        if (this.currentSketch === sketchId) return;
        this.currentSketch = sketchId;
        this.loadSketch(sketchId);
        this.sketchBtns.forEach(btn => {
            const id = parseInt(btn.getAttribute('data-sketch'));
            if (id === sketchId) btn.classList.add('active');
            else btn.classList.remove('active');
        });
    }
    
    getCanvasCoordinates(e) {
        const rect = this.drawCanvas.getBoundingClientRect();
        const canvasRealW = this.drawCanvas.width;
        const canvasRealH = this.drawCanvas.height;
        const displayW = rect.width;
        const displayH = rect.height;
        const scaleX = canvasRealW / displayW;
        const scaleY = canvasRealH / displayH;
        
        let clientX, clientY;
        if (e.touches) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }
        let x = (clientX - rect.left) * scaleX;
        let y = (clientY - rect.top) * scaleY;
        x = Math.max(0, Math.min(canvasRealW, x));
        y = Math.max(0, Math.min(canvasRealH, y));
        return { x, y };
    }
    
    startDraw(e) {
        e.preventDefault();
        this.isDrawing = true;
        const pos = this.getCanvasCoordinates(e);
        this.lastX = pos.x;
        this.lastY = pos.y;
        this.drawPoint(pos.x, pos.y);
    }
    
    draw(e) {
        if (!this.isDrawing) return;
        e.preventDefault();
        const pos = this.getCanvasCoordinates(e);
        const x = pos.x;
        const y = pos.y;
        
        const distance = Math.hypot(x - this.lastX, y - this.lastY);
        if (distance > 0.5) {
            const steps = Math.ceil(distance / (this.brushSize / 2));
            for (let i = 0; i <= steps; i++) {
                const t = i / steps;
                const ix = this.lastX + (x - this.lastX) * t;
                const iy = this.lastY + (y - this.lastY) * t;
                this.drawPoint(ix, iy);
            }
        } else {
            this.drawPoint(x, y);
        }
        
        this.lastX = x;
        this.lastY = y;
    }
    
    drawPoint(x, y) {
        if (this.currentTool === 'pencil') {
            this.drawCtx.fillStyle = this.currentColor;
            this.drawCtx.beginPath();
            this.drawCtx.arc(x, y, this.brushSize / 2, 0, Math.PI * 2);
            this.drawCtx.fill();
        } else {
            const prevOp = this.drawCtx.globalCompositeOperation;
            this.drawCtx.globalCompositeOperation = 'destination-out';
            this.drawCtx.beginPath();
            this.drawCtx.arc(x, y, this.brushSize / 2, 0, Math.PI * 2);
            this.drawCtx.fill();
            this.drawCtx.globalCompositeOperation = prevOp;
        }
    }
    
    endDraw() {
        if (this.isDrawing) {
            this.isDrawing = false;
            this.saveToHistory();
        }
    }
    
    handleTouchStart(e) {
        e.preventDefault();
        this.startDraw(e);
    }
    
    handleTouchMove(e) {
        e.preventDefault();
        this.draw(e);
    }
    
    saveToHistory() {
        if (this.drawCanvas.width === 0) return;
        this.historyStack = this.historyStack.slice(0, this.historyIndex + 1);
        const imageData = this.drawCtx.getImageData(0, 0, this.drawCanvas.width, this.drawCanvas.height);
        this.historyStack.push(imageData);
        if (this.historyStack.length > this.MAX_HISTORY) {
            this.historyStack.shift();
        } else {
            this.historyIndex++;
        }
    }
    
    restoreFromHistory(index) {
        if (index >= 0 && index < this.historyStack.length) {
            const imageData = this.historyStack[index];
            this.drawCtx.putImageData(imageData, 0, 0);
            this.historyIndex = index;
        }
    }
    
    undo() {
        if (this.historyIndex > 0) {
            this.restoreFromHistory(this.historyIndex - 1);
        }
    }
    
    redo() {
        if (this.historyIndex < this.historyStack.length - 1) {
            this.restoreFromHistory(this.historyIndex + 1);
        }
    }
    
    clearDrawing() {
        this.drawCtx.clearRect(0, 0, this.drawCanvas.width, this.drawCanvas.height);
        this.saveToHistory();
    }
    
    saveImage() {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.bgCanvas.width;
        tempCanvas.height = this.bgCanvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(this.bgCanvas, 0, 0);
        tempCtx.drawImage(this.drawCanvas, 0, 0);
        
        const link = document.createElement('a');
        link.download = `承志堂涂色_${this.currentSketch}.png`;
        link.href = tempCanvas.toDataURL('image/png');
        link.click();
    }
    
    printImage() {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.bgCanvas.width;
        tempCanvas.height = this.bgCanvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(this.bgCanvas, 0, 0);
        tempCtx.drawImage(this.drawCanvas, 0, 0);
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
            <head>
                <title>承志堂涂色作品</title>
                <style>
                    body { margin: 0; padding: 20px; display: flex; justify-content: center; align-items: center; background: #f0e6d2; }
                    img { max-width: 100%; height: auto; box-shadow: 0 4px 12px rgba(0,0,0,0.2); }
                    @media print {
                        body { margin: 0; padding: 0; }
                        img { box-shadow: none; }
                    }
                </style>
            </head>
            <body>
                <img src="${tempCanvas.toDataURL()}" alt="涂色作品">
                <script>window.onload = () => { window.print(); setTimeout(() => window.close(), 500); };<\/script>
            </body>
            </html>
        `);
        printWindow.document.close();
    }
    
    // 显示图片放大模态框
    showImageModal(imageUrl) {
        // 创建模态框元素
        const modal = document.createElement('div');
        modal.className = 'image-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <span class="modal-close">&times;</span>
                <img src="${imageUrl}" class="modal-image" alt="放大查看">
            </div>
        `;
        
        // 添加样式
        const style = document.createElement('style');
        style.textContent = `
            .image-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background-color: rgba(0, 0, 0, 0.9);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 1000;
                backdrop-filter: blur(5px);
            }
            .modal-content {
                background: #fff;
                border-radius: 20px;
                padding: 20px;
                max-width: 90%;
                max-height: 90%;
                position: relative;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
            }
            .modal-close {
                position: absolute;
                top: -10px;
                right: -10px;
                font-size: 40px;
                font-weight: bold;
                color: #fff;
                cursor: pointer;
                background: #b47c48;
                border-radius: 50%;
                width: 40px;
                height: 40px;
                display: flex;
                align-items: center;
                justify-content: center;
                line-height: 1;
            }
            .modal-close:hover {
                background: #9a6234;
            }
            .modal-image {
                max-width: 100%;
                max-height: 80vh;
                border-radius: 12px;
            }
        `;
        document.head.appendChild(style);
        
        // 添加到页面
        document.body.appendChild(modal);
        
        // 添加关闭事件
        modal.querySelector('.modal-close').addEventListener('click', () => {
            document.body.removeChild(modal);
            document.head.removeChild(style);
        });
        
        // 点击背景关闭
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
                document.head.removeChild(style);
            }
        });
    }
    
    rgbToHex(rgb) {
        const result = rgb.match(/\d+/g);
        if (!result) return '#000000';
        const r = parseInt(result[0]);
        const g = parseInt(result[1]);
        const b = parseInt(result[2]);
        return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }
}

window.addEventListener('load', () => {
    new ColoringApp();
});