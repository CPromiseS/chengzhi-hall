// ========== 水墨涂色工具 - 双层画布，连续绘制，保存/打印功能 ==========
class ColoringApp {
    constructor() {
        // DOM 元素
        this.bgCanvas = document.getElementById('backgroundCanvas');
        this.drawCanvas = document.getElementById('drawCanvas');
        this.bgCtx = this.bgCanvas.getContext('2d');
        this.drawCtx = this.drawCanvas.getContext('2d');
        
        // 工具状态
        this.currentTool = 'pencil';   // 'pencil' or 'eraser'
        this.currentColor = '#FF0000';
        this.brushSize = 8;
        this.opacity = 1;              // 0-1
        this.isDrawing = false;
        this.lastX = 0;
        this.lastY = 0;
        
        // 历史记录 (存储绘制层的ImageData)
        this.historyStack = [];
        this.historyIndex = -1;
        this.MAX_HISTORY = 50;
        
        // 线稿图片 - 使用更可靠的图片源
        // 请将这三张图片替换为您的实际线稿图片路径
        this.sketchImages = {
            1: '../pic/涂色游戏/5.png',
            2: '../pic/涂色游戏/5.png',
            3: '../pic/涂色游戏/5.png'
        };
        this.currentSketch = 1;
        this.sketchImgElement = new Image();
        
        this.init();
    }
    
    init() {
        // 绑定 DOM 元素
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
        
        // 事件监听
        this.bindEvents();
        
        // 初始化绘制层 (透明)
        this.drawCtx.globalCompositeOperation = 'source-over';
        this.setOpacity(this.opacity);
        this.setColor(this.currentColor);
        
        // 加载默认线稿
        this.loadSketch(this.currentSketch);
    }
    
    bindEvents() {
        // 绘图事件 (鼠标/数位板/触摸)
        this.drawCanvas.addEventListener('mousedown', this.startDraw.bind(this));
        this.drawCanvas.addEventListener('mousemove', this.draw.bind(this));
        this.drawCanvas.addEventListener('mouseup', this.endDraw.bind(this));
        this.drawCanvas.addEventListener('mouseleave', this.endDraw.bind(this));
        
        this.drawCanvas.addEventListener('touchstart', this.handleTouchStart.bind(this));
        this.drawCanvas.addEventListener('touchmove', this.handleTouchMove.bind(this));
        this.drawCanvas.addEventListener('touchend', this.endDraw.bind(this));
        
        // 工具按钮
        this.pencilBtn.addEventListener('click', () => this.setTool('pencil'));
        this.eraserBtn.addEventListener('click', () => this.setTool('eraser'));
        this.undoBtn.addEventListener('click', () => this.undo());
        this.redoBtn.addEventListener('click', () => this.redo());
        this.clearBtn.addEventListener('click', () => this.clearDrawing());
        this.saveBtn.addEventListener('click', () => this.saveImage());
        this.printBtn.addEventListener('click', () => this.printImage());
        
        // 画笔设置
        this.brushSizeSlider.addEventListener('input', (e) => {
            this.brushSize = parseInt(e.target.value);
            this.brushSizeValue.innerText = this.brushSize;
        });
        this.opacitySlider.addEventListener('input', (e) => {
            this.opacity = parseInt(e.target.value) / 100;
            this.opacityValue.innerText = e.target.value;
            this.setOpacity(this.opacity);
        });
        
        // 颜色
        this.colorPicker.addEventListener('input', (e) => this.setColor(e.target.value));
        this.presetColors.forEach(colorDiv => {
            colorDiv.addEventListener('click', () => {
                const bgColor = window.getComputedStyle(colorDiv).backgroundColor;
                this.setColor(this.rgbToHex(bgColor));
            });
        });
        
        // 线稿切换
        this.sketchBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const sketchId = parseInt(btn.getAttribute('data-sketch'));
                this.switchSketch(sketchId);
            });
        });
    }
    
    // 设置画笔透明度
    setOpacity(opacity) {
        if (this.currentTool === 'pencil') {
            this.drawCtx.globalAlpha = opacity;
        }
    }
    
    // 切换工具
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
    
    // 加载线稿 (背景层)
    loadSketch(sketchId) {
        const imgUrl = this.sketchImages[sketchId];
        if (!imgUrl) return;
        
        this.sketchImgElement.onload = () => {
            // 设置画布尺寸与图片一致
            this.bgCanvas.width = this.sketchImgElement.width;
            this.bgCanvas.height = this.sketchImgElement.height;
            this.drawCanvas.width = this.sketchImgElement.width;
            this.drawCanvas.height = this.sketchImgElement.height;
            
            // 绘制背景线稿
            this.bgCtx.clearRect(0, 0, this.bgCanvas.width, this.bgCanvas.height);
            this.bgCtx.drawImage(this.sketchImgElement, 0, 0);
            
            // 清空绘制层
            this.drawCtx.clearRect(0, 0, this.drawCanvas.width, this.drawCanvas.height);
            // 重置历史
            this.historyStack = [];
            this.historyIndex = -1;
            this.saveToHistory();
            
            // 重新设置工具状态
            this.setTool(this.currentTool);
            this.setColor(this.currentColor);
            this.setOpacity(this.opacity);
            
            // 调整 wrapper 尺寸
            const wrapper = document.querySelector('.canvas-wrapper');
            if (wrapper) {
                wrapper.style.width = this.bgCanvas.width + 'px';
                wrapper.style.height = this.bgCanvas.height + 'px';
            }
        };
        
        this.sketchImgElement.onerror = () => {
            console.error('线稿加载失败');
            // 创建默认背景
            this.bgCanvas.width = 600;
            this.bgCanvas.height = 400;
            this.drawCanvas.width = 600;
            this.drawCanvas.height = 400;
            this.bgCtx.fillStyle = '#f5f0e0';
            this.bgCtx.fillRect(0, 0, 600, 400);
            this.bgCtx.fillStyle = '#8b5a2b';
            this.bgCtx.font = '20px "Noto Serif SC"';
            this.bgCtx.textAlign = 'center';
            this.bgCtx.fillText('线稿加载失败，请检查图片地址', 300, 200);
            this.drawCtx.clearRect(0, 0, 600, 400);
            this.saveToHistory();
            
            const wrapper = document.querySelector('.canvas-wrapper');
            if (wrapper) {
                wrapper.style.width = '600px';
                wrapper.style.height = '400px';
            }
        };
        
        this.sketchImgElement.src = imgUrl;
    }
    
    switchSketch(sketchId) {
        if (this.currentSketch === sketchId) return;
        this.currentSketch = sketchId;
        this.loadSketch(sketchId);
        // 更新按钮样式
        this.sketchBtns.forEach(btn => {
            const id = parseInt(btn.getAttribute('data-sketch'));
            if (id === sketchId) btn.classList.add('active');
            else btn.classList.remove('active');
        });
    }
    
    // 绘制连续线条
    startDraw(e) {
        this.isDrawing = true;
        const pos = this.getCanvasCoordinates(e);
        this.lastX = pos.x;
        this.lastY = pos.y;
        this.drawPoint(pos.x, pos.y);
    }
    
    draw(e) {
        if (!this.isDrawing) return;
        const pos = this.getCanvasCoordinates(e);
        const x = pos.x;
        const y = pos.y;
        
        // 在两个点之间绘制线段，实现连续绘制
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
    
    endDraw() {
        if (this.isDrawing) {
            this.isDrawing = false;
            this.saveToHistory();
        }
    }
    
    drawPoint(x, y) {
        if (this.currentTool === 'pencil') {
            this.drawCtx.fillStyle = this.currentColor;
            this.drawCtx.beginPath();
            this.drawCtx.arc(x, y, this.brushSize / 2, 0, Math.PI * 2);
            this.drawCtx.fill();
        } else { // 橡皮擦
            this.drawCtx.globalCompositeOperation = 'destination-out';
            this.drawCtx.beginPath();
            this.drawCtx.arc(x, y, this.brushSize / 2, 0, Math.PI * 2);
            this.drawCtx.fill();
            // 恢复合成模式
            this.drawCtx.globalCompositeOperation = 'source-over';
        }
    }
    
    // 获取相对于画布的坐标
    getCanvasCoordinates(e) {
        const rect = this.drawCanvas.getBoundingClientRect();
        const scaleX = this.drawCanvas.width / rect.width;
        const scaleY = this.drawCanvas.height / rect.height;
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
        x = Math.max(0, Math.min(this.drawCanvas.width, x));
        y = Math.max(0, Math.min(this.drawCanvas.height, y));
        return { x, y };
    }
    
    handleTouchStart(e) {
        e.preventDefault();
        this.startDraw(e);
    }
    
    handleTouchMove(e) {
        e.preventDefault();
        this.draw(e);
    }
    
    // 历史记录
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
    
    // 保存图片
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
    
    // 打印功能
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
    
    // 辅助：rgb转hex
    rgbToHex(rgb) {
        const result = rgb.match(/\d+/g);
        if (!result) return '#000000';
        const r = parseInt(result[0]);
        const g = parseInt(result[1]);
        const b = parseInt(result[2]);
        return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }
}

// 启动应用
window.addEventListener('load', () => {
    new ColoringApp();
});