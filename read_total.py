# -*- coding: gb2312 -*-
import os
import sys
import threading
from pathlib import Path

# 尝试导入 GUI 和绘图库
try:
    import tkinter as tk
    from tkinter import ttk, filedialog, messagebox
    import matplotlib
    matplotlib.use('TkAgg')
    from matplotlib.backends.backend_tkagg import FigureCanvasTkAgg
    import matplotlib.pyplot as plt
except ImportError as e:
    print(f"缺少必要库：{e}\n请安装：pip install matplotlib")
    sys.exit(1)

# 设置 matplotlib 中文字体（避免乱码）
plt.rcParams['font.sans-serif'] = ['Microsoft YaHei', 'SimHei', 'WenQuanYi Micro Hei'] + plt.rcParams['font.sans-serif']
plt.rcParams['axes.unicode_minus'] = False

# ---------- 核心分析函数 ----------
def get_size(path):
    """递归计算文件/文件夹大小（字节），忽略符号链接"""
    total = 0
    try:
        with os.scandir(path) as it:
            for entry in it:
                try:
                    if entry.is_file(follow_symlinks=False):
                        total += entry.stat().st_size
                    elif entry.is_dir(follow_symlinks=False):
                        total += get_size(entry.path)
                    else:
                        total += entry.stat().st_size
                except (PermissionError, OSError):
                    continue  # 跳过无权限项
    except (PermissionError, FileNotFoundError):
        pass
    return total

def human_readable_size(size):
    """字节转易读格式"""
    for unit in ['B', 'KB', 'MB', 'GB', 'TB']:
        if size < 1024.0:
            return f"{size:.2f} {unit}"
        size /= 1024.0
    return f"{size:.2f} PB"

def analyze_path(path, progress_callback=None):
    """
    分析目录：
    - 直接子项列表（名称，大小，是否为目录）
    - 所有文件按扩展名分类大小
    返回 (items, total_size, ext_dict)
    """
    root = Path(path).expanduser().resolve()
    items = []          # (名称, 大小, 是否为目录)
    total_size = 0
    ext_size = {}       # 扩展名 -> 总大小

    try:
        with os.scandir(root) as it:
            entries = list(it)
    except PermissionError as e:
        raise PermissionError(f"无法读取目录: {e}")

    for idx, entry in enumerate(entries):
        if progress_callback:
            progress_callback(idx, len(entries), entry.name)

        try:
            if entry.is_file(follow_symlinks=False):
                size = entry.stat().st_size
                # 文件类型统计
                ext = os.path.splitext(entry.name)[1].lower() or '(无扩展名)'
                ext_size[ext] = ext_size.get(ext, 0) + size
            elif entry.is_dir(follow_symlinks=False):
                size = get_size(entry.path)
                # 文件夹不计入文件类型统计
            else:
                size = entry.stat().st_size
                # 其他类型视作无扩展名文件
                ext = '(无扩展名)'
                ext_size[ext] = ext_size.get(ext, 0) + size

            items.append((entry.name, size, entry.is_dir(follow_symlinks=False)))
            total_size += size
        except (PermissionError, OSError):
            continue  # 跳过无法访问的项

    # 对直接子项按大小降序排序
    items.sort(key=lambda x: x[1], reverse=True)

    # 递归扫描所有文件以完善文件类型统计（因为上面只统计了直接子项中的文件，子文件夹内的文件未统计）
    # 我们需要重新遍历整个树，但为避免重复扫描，可以在这里递归统计所有文件
    # 简单起见，我们单独写一个递归函数
    def scan_files_for_ext(dir_path):
        try:
            with os.scandir(dir_path) as it:
                for entry in it:
                    try:
                        if entry.is_file(follow_symlinks=False):
                            size = entry.stat().st_size
                            ext = os.path.splitext(entry.name)[1].lower() or '(无扩展名)'
                            ext_size[ext] = ext_size.get(ext, 0) + size
                        elif entry.is_dir(follow_symlinks=False):
                            scan_files_for_ext(entry.path)
                    except (PermissionError, OSError):
                        continue
        except (PermissionError, FileNotFoundError):
            pass

    # 执行完整文件类型扫描（从根目录开始，包括子文件夹）
    scan_files_for_ext(root)

    return items, total_size, ext_size

# ---------- GUI 应用程序 ----------
class DiskAnalyzerApp:
    def __init__(self, root):
        self.root = root
        self.root.title("磁盘空间分析器")
        self.root.geometry("1000x700")
        self.root.minsize(900, 600)

        # 设置样式
        style = ttk.Style()
        style.theme_use('clam')

        # 变量
        self.path_var = tk.StringVar()
        self.analyzing = False

        # 创建控件
        self.create_widgets()

        # 数据存储
        self.items = []          # 直接子项列表
        self.total_size = 0
        self.ext_data = {}        # 扩展名大小字典

    def create_widgets(self):
        # 顶部框架：路径选择
        top_frame = ttk.Frame(self.root, padding=5)
        top_frame.pack(fill=tk.X)

        ttk.Label(top_frame, text="文件夹路径:").pack(side=tk.LEFT)
        self.path_entry = ttk.Entry(top_frame, textvariable=self.path_var, width=60)
        self.path_entry.pack(side=tk.LEFT, padx=5, fill=tk.X, expand=True)
        ttk.Button(top_frame, text="浏览", command=self.browse_folder).pack(side=tk.LEFT, padx=5)
        self.analyze_btn = ttk.Button(top_frame, text="开始分析", command=self.start_analysis)
        self.analyze_btn.pack(side=tk.LEFT, padx=5)

        # 进度条和状态标签
        progress_frame = ttk.Frame(self.root, padding=5)
        progress_frame.pack(fill=tk.X)
        self.progress_var = tk.DoubleVar()
        self.progress_bar = ttk.Progressbar(progress_frame, variable=self.progress_var, maximum=100)
        self.progress_bar.pack(side=tk.LEFT, fill=tk.X, expand=True)
        self.status_label = ttk.Label(progress_frame, text="就绪")
        self.status_label.pack(side=tk.LEFT, padx=5)

        # 主内容区域：左侧表格，右侧图表（上下两个）
        main_pane = ttk.PanedWindow(self.root, orient=tk.HORIZONTAL)
        main_pane.pack(fill=tk.BOTH, expand=True, padx=5, pady=5)

        # 左侧表格框架
        left_frame = ttk.Frame(main_pane)
        main_pane.add(left_frame, weight=1)

        # 表格标题
        ttk.Label(left_frame, text="直接子项列表", font=('微软雅黑', 10, 'bold')).pack(anchor=tk.W)

        # 创建 Treeview 和滚动条
        tree_frame = ttk.Frame(left_frame)
        tree_frame.pack(fill=tk.BOTH, expand=True)

        columns = ('name', 'size', 'percent', 'type')
        self.tree = ttk.Treeview(tree_frame, columns=columns, show='headings', height=15)
        self.tree.heading('name', text='名称')
        self.tree.heading('size', text='大小')
        self.tree.heading('percent', text='占比')
        self.tree.heading('type', text='类型')

        self.tree.column('name', width=200, anchor='w')
        self.tree.column('size', width=100, anchor='e')
        self.tree.column('percent', width=80, anchor='e')
        self.tree.column('type', width=60, anchor='center')

        vsb = ttk.Scrollbar(tree_frame, orient=tk.VERTICAL, command=self.tree.yview)
        self.tree.configure(yscrollcommand=vsb.set)
        vsb.pack(side=tk.RIGHT, fill=tk.Y)
        self.tree.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)

        # 右侧图表框架
        right_frame = ttk.Frame(main_pane)
        main_pane.add(right_frame, weight=1)

        # 图表1：直接子项占比
        ttk.Label(right_frame, text="直接子项大小占比", font=('微软雅黑', 10, 'bold')).pack(anchor=tk.W)
        self.fig1 = plt.Figure(figsize=(5, 3), dpi=80)
        self.ax1 = self.fig1.add_subplot(111)
        self.canvas1 = FigureCanvasTkAgg(self.fig1, master=right_frame)
        self.canvas1.get_tk_widget().pack(fill=tk.BOTH, expand=True, pady=(0,5))

        # 图表2：文件类型占比
        ttk.Label(right_frame, text="文件类型大小占比", font=('微软雅黑', 10, 'bold')).pack(anchor=tk.W)
        self.fig2 = plt.Figure(figsize=(5, 3), dpi=80)
        self.ax2 = self.fig2.add_subplot(111)
        self.canvas2 = FigureCanvasTkAgg(self.fig2, master=right_frame)
        self.canvas2.get_tk_widget().pack(fill=tk.BOTH, expand=True)

    def browse_folder(self):
        folder = filedialog.askdirectory()
        if folder:
            self.path_var.set(folder)

    def start_analysis(self):
        if self.analyzing:
            messagebox.showinfo("提示", "正在分析中，请稍后...")
            return
        path = self.path_var.get().strip()
        if not path:
            messagebox.showerror("错误", "请选择文件夹路径")
            return
        if not os.path.isdir(path):
            messagebox.showerror("错误", "路径不存在或不是文件夹")
            return

        # 启动分析线程
        self.analyzing = True
        self.analyze_btn.config(state=tk.DISABLED)
        self.status_label.config(text="正在分析...")
        self.progress_var.set(0)
        self.tree.delete(*self.tree.get_children())
        # 清空图表
        self.ax1.clear()
        self.ax2.clear()
        self.canvas1.draw()
        self.canvas2.draw()

        thread = threading.Thread(target=self.analyze_thread, args=(path,))
        thread.daemon = True
        thread.start()

    def analyze_thread(self, path):
        try:
            # 进度回调（仅用于更新状态）
            def progress_callback(current, total, name):
                percent = (current + 1) / total * 100
                self.root.after(0, self.update_progress, percent, f"正在扫描: {name}")

            items, total_size, ext_data = analyze_path(path, progress_callback)
            self.root.after(0, self.display_results, items, total_size, ext_data)
        except Exception as e:
            self.root.after(0, self.show_error, str(e))

    def update_progress(self, value, status):
        self.progress_var.set(value)
        self.status_label.config(text=status)

    def display_results(self, items, total_size, ext_data):
        self.items = items
        self.total_size = total_size
        self.ext_data = ext_data

        # 更新表格
        for name, size, is_dir in items:
            percent = (size / total_size * 100) if total_size > 0 else 0
            size_str = human_readable_size(size)
            type_str = "文件夹" if is_dir else "文件"
            self.tree.insert('', tk.END, values=(name, size_str, f"{percent:.2f}%", type_str))

        self.status_label.config(text=f"分析完成，总大小: {human_readable_size(total_size)}")
        self.progress_var.set(100)

        # 绘制图表
        self.plot_items_chart(items, total_size)
        self.plot_ext_chart(ext_data, total_size)

        self.analyzing = False
        self.analyze_btn.config(state=tk.NORMAL)

    def show_error(self, msg):
        messagebox.showerror("分析出错", msg)
        self.analyzing = False
        self.analyze_btn.config(state=tk.NORMAL)
        self.status_label.config(text="就绪")
        self.progress_var.set(0)

    def plot_items_chart(self, items, total_size):
        """绘制直接子项占比图（自动选择饼图/柱状图）"""
        self.ax1.clear()
        if not items or total_size == 0:
            self.ax1.text(0.5, 0.5, "无数据", ha='center', va='center')
            self.canvas1.draw()
            return

        # 准备数据：如果项太多，只显示前 N-1 项，其余合并为“其他”
        max_items = 15  # 最多显示项数
        if len(items) > max_items:
            # 取前 max_items-1 项，剩余合并
            main_items = items[:max_items-1]
            other_size = sum(size for _, size, _ in items[max_items-1:])
            labels = [name for name, _, _ in main_items] + ['其他']
            sizes = [size for _, size, _ in main_items] + [other_size]
            title = f"直接子项占比 (前{max_items-1}项+其他)"
        else:
            labels = [name for name, _, _ in items]
            sizes = [size for _, size, _ in items]
            title = "直接子项占比"

        # 根据项数决定图表类型
        if len(labels) <= 10:
            # 饼图
            self.ax1.pie(sizes, labels=labels, autopct='%1.1f%%', startangle=90)
            self.ax1.axis('equal')
        else:
            # 柱状图（水平条形图更易读）
            y_pos = range(len(labels))
            self.ax1.barh(y_pos, sizes)
            self.ax1.set_yticks(y_pos)
            self.ax1.set_yticklabels(labels, fontsize=8)
            self.ax1.set_xlabel('大小 (字节)')
            self.ax1.invert_yaxis()  # 从上到下排列
            # 可能需要对x轴刻度进行格式化
            self.ax1.xaxis.set_major_formatter(plt.FuncFormatter(lambda x, p: human_readable_size(x)))

        self.ax1.set_title(title)
        self.fig1.tight_layout()
        self.canvas1.draw()

    def plot_ext_chart(self, ext_data, total_size):
        """绘制文件类型占比图（始终用饼图，合并小比例项）"""
        self.ax2.clear()
        if not ext_data or total_size == 0:
            self.ax2.text(0.5, 0.5, "无文件数据", ha='center', va='center')
            self.canvas2.draw()
            return

        # 过滤掉大小为零的项
        ext_data = {k: v for k, v in ext_data.items() if v > 0}
        # 按大小排序
        sorted_ext = sorted(ext_data.items(), key=lambda x: x[1], reverse=True)

        # 合并小于阈值（例如 1%）的项为“其他”
        threshold = total_size * 0.01  # 1%
        main_ext = []
        other_size = 0
        for ext, size in sorted_ext:
            if size >= threshold:
                main_ext.append((ext, size))
            else:
                other_size += size

        if other_size > 0:
            main_ext.append(('其他', other_size))

        labels = [ext for ext, _ in main_ext]
        sizes = [size for _, size in main_ext]

        # 绘制饼图
        self.ax2.pie(sizes, labels=labels, autopct='%1.1f%%', startangle=90)
        self.ax2.axis('equal')
        self.ax2.set_title("文件类型占比 (大小≥1%单独显示)")
        self.fig2.tight_layout()
        self.canvas2.draw()

# ---------- 启动程序 ----------
if __name__ == "__main__":
    root = tk.Tk()
    app = DiskAnalyzerApp(root)
    root.mainloop()