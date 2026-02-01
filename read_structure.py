# coding: gb2312

import os
import sys
from pathlib import Path
from datetime import datetime
import json

class DirectoryScanner:
    def __init__(self, source_dir=None):
        """
        初始化目录扫描器
        
        Args:
            source_dir: 源目录的绝对路径，None则使用当前目录
        """
        if source_dir is None:
            source_dir = os.getcwd()
        
        self.source_dir = Path(source_dir).resolve()
        self.structure = {
            'root': str(self.source_dir),
            'type': 'directory',
            'name': os.path.basename(self.source_dir),
            'size': 0,
            'file_count': 0,
            'dir_count': 0,
            'created': None,
            'modified': None,
            'contents': []
        }
        self.stats = {
            'total_files': 0,
            'total_dirs': 0,
            'total_size': 0,
            'ext_counts': {}
        }
        self.output_lines = []  # 用于收集输出内容
        self.found_files = []   # 用于存储搜索到的文件
        
    def scan_directory_structure(self, include_content=False, content_extensions=None, choice_number=1):
        """
        扫描目录结构并直接保存到文件
        
        Args:
            include_content: 是否读取文件内容
            content_extensions: 需要读取内容的文件扩展名，None表示所有文件
            choice_number: 选择编号，用于文件名后缀
            
        Returns:
            (是否成功, 输出文件名)
        """
        self.output_lines = []  # 清空输出
        
        # 收集所有输出到列表
        self.output_lines.append(f"正在扫描目录: {self.source_dir}")
        self.output_lines.append("-" * 60)
        
        try:
            self._scan_recursive(self.source_dir, self.structure, include_content, content_extensions)
            
            # 更新根目录信息
            self.structure['size'] = self.stats['total_size']
            self.structure['file_count'] = self.stats['total_files']
            self.structure['dir_count'] = self.stats['total_dirs']
            
            self.output_lines.append(f"\n扫描完成！")
            self.output_lines.append(f"  目录数量: {self.stats['total_dirs']}")
            self.output_lines.append(f"  文件数量: {self.stats['total_files']}")
            self.output_lines.append(f"  总大小: {self._format_size(self.stats['total_size'])}")
            
            if self.stats['ext_counts']:
                self.output_lines.append(f"  文件类型分布:")
                for ext, count in sorted(self.stats['ext_counts'].items(), key=lambda x: x[1], reverse=True)[:10]:
                    ext_display = ext if ext else '(无扩展名)'
                    self.output_lines.append(f"    {ext_display:10s}: {count:6d} 个")
            
            # 生成输出文件名
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            
            # 修复这里：将Path对象转换为字符串再处理
            source_dir_str = str(self.source_dir)
            base_name = os.path.basename(source_dir_str.rstrip('/\\'))
            if not base_name or base_name == '.':
                base_name = 'current_directory'
            
            output_file = f"{base_name}_structure_{timestamp}_{choice_number}.txt"
            
            # 直接保存到文件（不询问）
            success = self._save_to_file(output_file, include_content)
            
            if success:
                # 只在终端显示简要信息
                print(f"扫描完成！结果已保存到: {output_file}")
                print(f"  目录数量: {self.stats['total_dirs']}")
                print(f"  文件数量: {self.stats['total_files']}")
                print(f"  总大小: {self._format_size(self.stats['total_size'])}")
                return True, output_file
            else:
                print(f"保存文件失败")
                return False, None
            
        except Exception as e:
            print(f"扫描过程中出错: {e}")
            import traceback
            traceback.print_exc()  # 打印详细错误信息
            return False, None
    
    def search_and_select_files(self, search_name, include_content=True):
        """
        搜索指定文件名并让用户选择要读取的文件
        
        Args:
            search_name: 要搜索的文件名（不带后缀）
            include_content: 是否读取选中文件的内容
            
        Returns:
            (是否成功, 输出文件名)
        """
        self.output_lines = []  # 清空输出
        self.found_files = []   # 清空搜索结果
        
        print(f"\n正在搜索文件: '{search_name}'")
        print(f"搜索目录: {self.source_dir}")
        print("-" * 60)
        
        # 搜索文件
        search_count = self._search_files_recursive(self.source_dir, search_name)
        
        if search_count == 0:
            print(f"\n未找到文件名为 '{search_name}' 的文件")
            return False, None
        
        print(f"\n找到 {search_count} 个匹配的文件:")
        for i, file_info in enumerate(self.found_files, 1):
            print(f"  [{i:2d}] {file_info['path']}")
        
        # 让用户选择要读取的文件
        print(f"\n请选择要读取的文件:")
        print("  输入 'all' 或留空: 读取所有文件")
        print("  输入单个数字: 读取指定文件")
        print("  输入多个数字(逗号分隔): 读取多个文件，如 '1,3,5'")
        print("  输入范围: 如 '1-5'")
        print("  输入 'none': 不读取任何文件内容")
        
        selection = input("\n请选择: ").strip()
        
        selected_files = []
        
        if selection.lower() in ['all', '']:
            # 选择所有文件
            selected_files = self.found_files
            print(f"将读取所有 {len(selected_files)} 个文件")
        elif selection.lower() == 'none':
            # 不读取任何文件
            selected_files = []
            include_content = False
            print("不读取任何文件内容")
        else:
            # 解析选择
            selected_indices = self._parse_selection(selection, len(self.found_files))
            if selected_indices:
                selected_files = [self.found_files[i-1] for i in selected_indices]
                print(f"选择了 {len(selected_files)} 个文件:")
                for idx in selected_indices:
                    file_info = self.found_files[idx-1]
                    print(f"  [{idx:2d}] {file_info['path']}")
            else:
                print("选择无效，将读取所有文件")
                selected_files = self.found_files
        
        # 生成输出
        self.output_lines.append(f"文件搜索报告")
        self.output_lines.append(f"生成时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        self.output_lines.append(f"搜索文件名: {search_name}")
        self.output_lines.append(f"搜索目录: {self.source_dir}")
        self.output_lines.append(f"找到文件数量: {len(self.found_files)}")
        self.output_lines.append(f"读取文件数量: {len(selected_files)}")
        self.output_lines.append(f"{'=' * 60}")
        
        # 写入所有找到的文件
        self.output_lines.append(f"\n所有找到的文件 ({len(self.found_files)} 个):")
        for i, file_info in enumerate(self.found_files, 1):
            self.output_lines.append(f"[{i:3d}] {file_info['path']} ({self._format_size(file_info['size'])})")
        
        # 读取选中的文件内容
        if selected_files and include_content:
            self.output_lines.append(f"\n{'=' * 60}")
            self.output_lines.append(f"选中的文件内容 ({len(selected_files)} 个):")
            self.output_lines.append(f"{'=' * 60}")
            
            for i, file_info in enumerate(selected_files, 1):
                self.output_lines.append(f"\n文件 [{i}/{len(selected_files)}]: {file_info['path']}")
                self.output_lines.append(f"{'-' * 80}")
                
                # 读取文件内容 - 使用改进的编码检测
                content = self._read_file_content_with_encoding(Path(file_info['path']))
                if content:
                    lines = content.split('\n')
                    total_lines = len(lines)
                    
                    # 添加行号，显示完整的文件内容
                    for j, line in enumerate(lines):
                        self.output_lines.append(f"{j+1:6d}: {line}")
                    
                    self.output_lines.append(f"\n文件总行数: {total_lines}")
                else:
                    self.output_lines.append("[无法读取文件内容]")
                
                self.output_lines.append(f"{'-' * 80}")
        
        # 生成输出文件名
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        source_dir_str = str(self.source_dir)
        base_name = os.path.basename(source_dir_str.rstrip('/\\'))
        if not base_name or base_name == '.':
            base_name = 'current_directory'
        
        output_file = f"{base_name}_search_{search_name}_{timestamp}.txt"
        
        # 保存到文件
        try:
            with open(output_file, 'w', encoding='utf-8') as f:
                for line in self.output_lines:
                    f.write(line + "\n")
            
            print(f"\n搜索完成！结果已保存到: {output_file}")
            print(f"  找到文件: {len(self.found_files)} 个")
            print(f"  读取文件: {len(selected_files)} 个")
            
            return True, output_file
            
        except Exception as e:
            print(f"保存文件失败: {e}")
            return False, None
    
    def _search_files_recursive(self, current_dir, search_name):
        """递归搜索指定文件名的文件"""
        count = 0
        try:
            for item in os.listdir(str(current_dir)):
                item_path = current_dir / item
                
                try:
                    if os.path.isdir(str(item_path)):
                        # 递归搜索子目录
                        count += self._search_files_recursive(item_path, search_name)
                    else:
                        # 检查文件名是否匹配（不带扩展名）
                        file_name_without_ext = os.path.splitext(item)[0]
                        if file_name_without_ext.lower() == search_name.lower():
                            # 找到匹配的文件
                            file_info = self._create_file_info(item_path)
                            self.found_files.append(file_info)
                            count += 1
                except PermissionError:
                    continue  # 跳过权限不足的文件/目录
                except Exception:
                    continue  # 跳过其他错误
                    
        except PermissionError:
            pass  # 跳过权限不足的目录
        except Exception:
            pass  # 跳过其他错误
            
        return count
    
    def _parse_selection(self, selection, max_index):
        """解析用户的选择输入"""
        selected_indices = set()
        
        # 移除所有空格
        selection = selection.replace(' ', '')
        
        # 处理逗号分隔的列表
        parts = selection.split(',')
        
        for part in parts:
            if not part:
                continue
                
            if '-' in part:
                # 处理范围，如 "1-5"
                try:
                    start_str, end_str = part.split('-', 1)
                    start = int(start_str)
                    end = int(end_str)
                    if 1 <= start <= end <= max_index:
                        selected_indices.update(range(start, end + 1))
                except (ValueError, IndexError):
                    pass
            else:
                # 处理单个数字
                try:
                    idx = int(part)
                    if 1 <= idx <= max_index:
                        selected_indices.add(idx)
                except ValueError:
                    pass
        
        return sorted(selected_indices)
    
    def _scan_recursive(self, current_dir, parent_node, include_content, content_extensions):
        """递归扫描目录"""
        try:
            # 获取目录内容并排序（目录在前，文件在后）
            items = []
            try:
                items = os.listdir(current_dir)
            except PermissionError:
                parent_node['error'] = '权限不足'
                return
            
            items.sort(key=lambda x: (not os.path.isdir(os.path.join(str(current_dir), x)), x.lower()))
            
            for item_name in items:
                item_path = current_dir / item_name
                
                try:
                    if os.path.isdir(str(item_path)):
                        # 处理目录
                        self.stats['total_dirs'] += 1
                        dir_info = self._create_directory_info(item_path)
                        parent_node['contents'].append(dir_info)
                        
                        # 递归扫描子目录
                        self._scan_recursive(item_path, dir_info, include_content, content_extensions)
                        
                    else:
                        # 处理文件
                        self.stats['total_files'] += 1
                        file_info = self._create_file_info(item_path)
                        
                        # 如果需要读取内容
                        if include_content:
                            # 检查是否需要读取此文件的内容
                            if content_extensions is None or file_info['extension'] in content_extensions:
                                content = self._read_file_content_with_encoding(item_path)
                                if content is not None:
                                    # 这里也读取完整内容，不截断
                                    file_info['content_preview'] = content  # 改为完整内容
                                    file_info['content_length'] = len(content)
                        
                        parent_node['contents'].append(file_info)
                        
                        # 更新统计
                        self.stats['total_size'] += file_info.get('size', 0)
                        
                        # 统计扩展名
                        ext = file_info.get('extension', '')
                        if ext not in self.stats['ext_counts']:
                            self.stats['ext_counts'][ext] = 0
                        self.stats['ext_counts'][ext] += 1
                        
                except PermissionError:
                    # 权限不足，跳过
                    error_info = {
                        'name': item_name,
                        'type': 'error',
                        'error': '权限不足'
                    }
                    parent_node['contents'].append(error_info)
                    
                except Exception as e:
                    # 其他错误
                    error_info = {
                        'name': item_name,
                        'type': 'error',
                        'error': str(e)
                    }
                    parent_node['contents'].append(error_info)
                    
        except PermissionError:
            parent_node['error'] = '权限不足'
        except Exception as e:
            parent_node['error'] = str(e)
    
    def _create_directory_info(self, dir_path):
        """创建目录信息"""
        try:
            stat_info = os.stat(str(dir_path))  # 转换为字符串
            return {
                'name': dir_path.name,
                'path': str(dir_path),
                'type': 'directory',
                'size': 0,
                'created': datetime.fromtimestamp(stat_info.st_ctime).strftime('%Y-%m-%d %H:%M:%S'),
                'modified': datetime.fromtimestamp(stat_info.st_mtime).strftime('%Y-%m-%d %H:%M:%S'),
                'contents': []
            }
        except:
            return {
                'name': dir_path.name,
                'path': str(dir_path),
                'type': 'directory',
                'error': '无法获取目录信息',
                'contents': []
            }
    
    def _create_file_info(self, file_path):
        """创建文件信息"""
        try:
            stat_info = os.stat(str(file_path))  # 转换为字符串
            size = stat_info.st_size
            extension = os.path.splitext(file_path.name)[1].lower()
            
            return {
                'name': file_path.name,
                'path': str(file_path),
                'type': 'file',
                'size': size,
                'size_formatted': self._format_size(size),
                'extension': extension,
                'created': datetime.fromtimestamp(stat_info.st_ctime).strftime('%Y-%m-%d %H:%M:%S'),
                'modified': datetime.fromtimestamp(stat_info.st_mtime).strftime('%Y-%m-%d %H:%M:%S')
            }
        except:
            return {
                'name': file_path.name,
                'path': str(file_path),
                'type': 'file',
                'error': '无法获取文件信息'
            }
    
    def _read_file_content_with_encoding(self, file_path, max_size_mb=50):
        """
        读取文件内容，自动检测编码
        使用改进的编码检测方法，避免中文乱码
        
        Args:
            file_path: 文件路径
            max_size_mb: 最大文件大小限制（MB），默认50MB
        """
        try:
            # 检查文件大小
            file_size = os.path.getsize(str(file_path))
            max_size_bytes = max_size_mb * 1024 * 1024
            
            if file_size > max_size_bytes:
                return f"[文件过大({self._format_size(file_size)})，超过{max_size_mb}MB限制]"
            
            # 优先尝试UTF-8和GBK编码
            encodings_to_try = ['utf-8', 'gbk', 'gb2312', 'gb18030', 'big5', 'latin-1']
            
            # 首先读取二进制内容
            with open(str(file_path), 'rb') as f:
                raw_content = f.read()
            
            # 尝试各种编码
            for encoding in encodings_to_try:
                try:
                    content = raw_content.decode(encoding, errors='strict')
                    # 如果是文本文件，返回内容
                    if self._is_text_file(content):
                        return content
                except UnicodeDecodeError:
                    continue
            
            # 如果严格解码失败，尝试宽松模式
            for encoding in encodings_to_try:
                try:
                    content = raw_content.decode(encoding, errors='replace')
                    # 如果是文本文件，返回内容
                    if self._is_text_file(content):
                        return content
                except Exception:
                    continue
            
            # 如果所有编码都失败，返回二进制标识
            return f"[二进制文件，大小: {self._format_size(file_size)}]"
            
        except Exception as e:
            return f"[读取错误: {str(e)}]"
    
    def _read_file_content(self, file_path):
        """读取文件内容（兼容旧版本）"""
        return self._read_file_content_with_encoding(file_path)
    
    def _is_text_file(self, content):
        """判断是否为文本文件"""
        if len(content) == 0:
            return True
        
        # 计算非文本字符的比例
        control_chars = sum(1 for c in content if ord(c) < 32 and c not in '\n\r\t\f')
        return control_chars / len(content) < 0.3  # 提高容忍度
    
    def _format_size(self, size):
        """格式化文件大小"""
        for unit in ['B', 'KB', 'MB', 'GB', 'TB']:
            if size < 1024.0:
                return f"{size:.1f} {unit}"
            size /= 1024.0
        return f"{size:.1f} PB"
    
    def _save_to_file(self, output_file, include_content):
        """将结果保存到文件"""
        try:
            with open(output_file, 'w', encoding='utf-8') as f:
                f.write("=" * 80 + "\n")
                f.write(f"目录结构扫描报告\n")
                f.write(f"生成时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
                f.write(f"扫描目录: {self.source_dir}\n")
                f.write(f"扫描模式: {'包含文件内容' if include_content else '仅目录结构'}\n")
                f.write("=" * 80 + "\n\n")
                
                # 写入基本信息
                for line in self.output_lines:
                    f.write(line + "\n")
                
                # 写入目录结构
                f.write("\n" + "=" * 80 + "\n")
                f.write("详细目录结构\n")
                f.write("=" * 80 + "\n")
                self._write_tree_to_file(f, self.structure, "", True, include_content)
            
            return True
        except Exception as e:
            print(f"保存文件时出错: {e}")
            return False
    
    def _write_tree_to_file(self, file_obj, node, prefix, is_last, include_content):
        """递归写入树形结构到文件"""
        # 当前节点的显示
        connector = "└── " if is_last else "├── "
        display_name = node['name']
        
        # 添加文件详情
        details = []
        if node['type'] == 'file':
            if 'size_formatted' in node:
                details.append(f"大小: {node['size_formatted']}")
            if 'extension' in node and node['extension']:
                details.append(f"类型: {node['extension']}")
            if 'modified' in node:
                details.append(f"修改: {node['modified'][:10]}")
        
        if details:
            display_name += f" ({', '.join(details)})"
        
        file_obj.write(f"{prefix}{connector}{display_name}\n")
        
        # 如果包含内容且是文件，写入内容预览
        if include_content and node['type'] == 'file' and 'content_preview' in node:
            content = node['content_preview']
            content_prefix = prefix + ("    " if is_last else "│   ") + "    "
            file_obj.write(f"{content_prefix}[文件内容开始]\n")
            
            # 分行写入内容 - 写入完整内容
            lines = content.split('\n')
            for i, line in enumerate(lines):
                file_obj.write(f"{content_prefix}{i+1:6d}: {line}\n")
            
            # 显示文件总行数
            file_obj.write(f"{content_prefix}文件总行数: {len(lines)}\n")
            file_obj.write(f"{content_prefix}[文件内容结束]\n")
        
        if node['type'] == 'directory' and 'contents' in node:
            # 更新前缀
            new_prefix = prefix + ("    " if is_last else "│   ")
            
            # 写入子节点
            contents = node['contents']
            for i, child in enumerate(contents):
                is_last_child = (i == len(contents) - 1)
                self._write_tree_to_file(file_obj, child, new_prefix, is_last_child, include_content)


def parse_extensions(input_str):
    """解析文件扩展名"""
    if not input_str:
        return None
    
    extensions = set()
    # 替换各种分隔符为逗号
    input_str = input_str.replace('，', ',').replace('；', ',').replace(';', ',')
    parts = input_str.split(',')
    
    for part in parts:
        part = part.strip().lower()
        if part:
            if not part.startswith('.'):
                part = '.' + part
            extensions.add(part)
    
    return extensions


def search_file_mode():
    """搜索文件模式 - 新功能"""
    print("\n" + "=" * 60)
    print("文件搜索与内容读取工具")
    print("=" * 60)
    print(f"当前目录: {os.getcwd()}")
    print("=" * 60)
    
    # 1. 询问要搜索的目录
    print("\n1. 选择要搜索的目录:")
    print(f"   当前目录: {os.getcwd()}")
    use_current = input("   是否使用当前目录？(y/n): ").lower().strip()
    
    if use_current in ['y', 'yes', '是', '']:
        source_dir = os.getcwd()
    else:
        source_dir = input("   请输入要搜索的目录绝对路径: ").strip()
        if not source_dir:
            source_dir = os.getcwd()
    
    if not os.path.isdir(source_dir):
        print(f"错误: 目录 '{source_dir}' 不存在")
        return
    
    # 2. 询问要搜索的文件名
    print("\n2. 输入要搜索的文件名:")
    print("   注意: 输入文件名不带扩展名，会搜索所有同名文件（不同扩展名）")
    print("   示例: 输入 'config' 会搜索 config.txt, config.json, config.py 等")
    
    search_name = input("   请输入要搜索的文件名: ").strip()
    
    if not search_name:
        print("错误: 文件名不能为空")
        return
    
    # 3. 创建扫描器并搜索
    scanner = DirectoryScanner(source_dir)
    success, output_file = scanner.search_and_select_files(search_name)
    
    if success:
        print(f"\n搜索完成！结果已保存到: {output_file}")
    else:
        print("\n搜索失败")


def interactive_mode():
    """交互式模式 - 简化版"""
    print("\n" + "=" * 60)
    print("目录结构扫描工具")
    print("=" * 60)
    print(f"当前目录: {os.getcwd()}")
    print("=" * 60)
    
    # 询问选择哪种功能
    print("\n请选择功能:")
    print("   [1] 扫描目录结构")
    print("   [2] 搜索指定文件并读取内容")
    
    function_choice = input("\n请选择功能 (1/2): ").strip()
    
    if function_choice == '2':
        # 使用新功能：搜索文件
        search_file_mode()
        return
    
    # 继续原有的扫描目录功能
    print("\n1. 选择要扫描的目录:")
    print(f"   当前目录: {os.getcwd()}")
    use_current = input("   是否使用当前目录？(y/n): ").lower().strip()
    
    if use_current in ['y', 'yes', '是', '']:
        source_dir = os.getcwd()
    else:
        source_dir = input("   请输入要扫描的目录绝对路径: ").strip()
        if not source_dir:
            source_dir = os.getcwd()
    
    if not os.path.isdir(source_dir):
        print(f"错误: 目录 '{source_dir}' 不存在")
        return
    
    # 2. 询问选择哪种模式
    print("\n2. 请选择扫描模式:")
    print("   [1] 仅扫描目录结构（不读取文件内容）")
    print("   [2] 扫描目录结构并读取所有文件内容")
    print("   [3] 扫描目录结构并读取特定类型文件的内容")
    print("   [4] 仅扫描Python和文本文件 (.py, .txt)")
    print("   [5] 仅扫描源代码文件 (.py, .java, .c, .cpp, .js)")
    print("   [6] 仅扫描配置文件 (.json, .yaml, .yml, .xml, .ini)")
    print("   [7] 仅扫描文档文件 (.md, .txt, .pdf, .doc, .docx)")
    print("   [8] 仅扫描图片文件 (.jpg, .jpeg, .png, .gif, .bmp)")
    print("   [9] 自定义文件类型")
    
    choice = input("\n   请选择模式 (1-9): ").strip()
    
    include_content = False
    content_extensions = None
    choice_number = "1"  # 默认
    
    if choice == '1':
        include_content = False
        content_extensions = None
        choice_number = "1"
        print("   模式1: 仅扫描目录结构")
    elif choice == '2':
        include_content = True
        content_extensions = None
        choice_number = "2"
        print("   模式2: 扫描目录并读取所有文件内容")
    elif choice == '3':
        include_content = True
        print("\n   请输入要读取内容的文件扩展名（以点开头，多个用逗号分隔）")
        print("   示例: .txt,.py,.md,.java")
        ext_input = input("   需要读取哪些类型的文件内容: ").strip()
        content_extensions = parse_extensions(ext_input)
        choice_number = "3"
        if content_extensions:
            print(f"   模式3: 读取以下类型文件: {', '.join(sorted(content_extensions))}")
    elif choice == '4':
        include_content = True
        content_extensions = {'.py', '.txt'}
        choice_number = "4"
        print("   模式4: 仅扫描Python和文本文件 (.py, .txt)")
    elif choice == '5':
        include_content = True
        content_extensions = {'.py', '.java', '.c', '.cpp', '.js', '.ts', '.cs', '.go', '.rs'}
        choice_number = "5"
        print("   模式5: 仅扫描源代码文件")
    elif choice == '6':
        include_content = True
        content_extensions = {'.json', '.yaml', '.yml', '.xml', '.ini', '.cfg, .conf', '.properties'}
        choice_number = "6"
        print("   模式6: 仅扫描配置文件")
    elif choice == '7':
        include_content = True
        content_extensions = {'.md', '.txt', '.pdf', '.doc', '.docx', '.rtf', '.odt'}
        choice_number = "7"
        print("   模式7: 仅扫描文档文件")
    elif choice == '8':
        include_content = False  # 图片文件不读取内容
        content_extensions = {'.jpg', '.jpeg', '.png', '.gif', '.bmp', '.tiff', '.svg'}
        choice_number = "8"
        print("   模式8: 仅扫描图片文件（不读取内容）")
    elif choice == '9':
        include_content = True
        print("\n   请自定义要扫描的文件类型:")
        print("   格式: 扩展名1,扩展名2,... 或 扩展名1 扩展名2 ...")
        print("   示例1: .py,.java,.cpp")
        print("   示例2: .py .java .cpp")
        ext_input = input("   请输入文件扩展名: ").strip()
        content_extensions = parse_extensions(ext_input)
        choice_number = "9"
        if content_extensions:
            print(f"   模式9: 自定义类型: {', '.join(sorted(content_extensions))}")
    else:
        print("   无效选择，使用默认模式1")
        include_content = False
        choice_number = "1"
    
    # 3. 显示配置信息并开始扫描
    print("\n" + "=" * 60)
    print("扫描配置:")
    print(f"   目录: {source_dir}")
    print(f"   模式: 模式{choice_number}")
    print(f"   内容: {'读取文件内容' if include_content else '仅目录结构'}")
    if content_extensions:
        print(f"   类型: {', '.join(sorted(content_extensions))}")
    print("=" * 60)
    
    confirm = input("\n是否开始扫描？(y/n): ").lower().strip()
    if confirm not in ['y', 'yes', '是']:
        print("扫描已取消")
        return
    
    print("\n开始扫描...")
    
    # 创建扫描器并扫描
    scanner = DirectoryScanner(source_dir)
    success, output_file = scanner.scan_directory_structure(
        include_content=include_content,
        content_extensions=content_extensions,
        choice_number=choice_number
    )
    
    if success:
        print(f"\n扫描完成！文件已保存为: {output_file}")
    else:
        print("\n扫描失败")


def quick_scan_mode():
    """快速扫描模式 - 使用默认参数"""
    print("\n快速扫描模式")
    print("-" * 40)
    print(f"扫描目录: {os.getcwd()}")
    print("模式: 仅目录结构 (模式1)")
    print("-" * 40)
    
    confirm = input("是否开始扫描？(y/n): ").lower().strip()
    if confirm not in ['y', 'yes', '是']:
        print("扫描已取消")
        return
    
    print("\n开始扫描...")
    
    scanner = DirectoryScanner()
    success, output_file = scanner.scan_directory_structure(
        include_content=False,
        content_extensions=None,
        choice_number="1"
    )
    
    if success:
        print(f"\n扫描完成！文件已保存为: {output_file}")
    else:
        print("\n扫描失败")


def command_line_mode():
    """命令行模式"""
    import argparse
    
    parser = argparse.ArgumentParser(
        description='目录结构扫描工具 - 支持文件搜索',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
使用示例:
  %(prog)s                     # 启动交互式模式
  %(prog)s --quick            # 快速扫描当前目录（模式1）
  %(prog)s C:/MyProject -m 2  # 扫描指定目录（模式2）
  %(prog)s -m 3 -e .py,.txt   # 扫描当前目录（模式3）并读取指定文件
  %(prog)s --search config    # 搜索名为config的文件并读取内容
  
模式说明:
  1: 仅目录结构   2: 所有文件内容   3: 自定义类型
  4: Python/文本  5: 源代码文件     6: 配置文件
  7: 文档文件     8: 图片文件       9: 完全自定义
        """
    )
    
    parser.add_argument('directory', nargs='?', default=None,
                       help='要扫描的目录（默认: 当前目录）')
    
    parser.add_argument('-m', '--mode', type=int, choices=range(1, 10), default=1,
                       help='扫描模式 (1-9，默认: 1)')
    
    parser.add_argument('-e', '--ext', type=str, default='',
                       help='模式3或9时，指定文件扩展名（多个用逗号分隔）')
    
    parser.add_argument('--search', type=str, metavar='FILENAME',
                       help='搜索指定文件名（不带扩展名）并读取内容')
    
    parser.add_argument('--quick', action='store_true',
                       help='快速模式（使用模式1扫描当前目录）')
    
    parser.add_argument('--max-size', type=int, default=50,
                       help='最大读取文件大小(MB)，默认50MB')
    
    args = parser.parse_args()
    
    # 快速模式
    if args.quick:
        quick_scan_mode()
        return
    
    # 如果指定了搜索模式
    if args.search:
        source_dir = args.directory if args.directory else os.getcwd()
        
        if not os.path.isdir(source_dir):
            print(f"错误: 目录 '{source_dir}' 不存在")
            sys.exit(1)
        
        print(f"搜索文件: '{args.search}'")
        print(f"搜索目录: {source_dir}")
        
        scanner = DirectoryScanner(source_dir)
        success, output_file = scanner.search_and_select_files(args.search)
        
        if success:
            print(f"\n搜索完成！文件已保存为: {output_file}")
        else:
            print("\n搜索失败")
        
        return
    
    # 如果没有任何参数，使用交互式模式
    if len(sys.argv) == 1:
        interactive_mode()
        return
    
    # 命令行模式
    source_dir = args.directory if args.directory else os.getcwd()
    
    if not os.path.isdir(source_dir):
        print(f"错误: 目录 '{source_dir}' 不存在")
        sys.exit(1)
    
    # 根据模式设置参数
    include_content = False
    content_extensions = None
    
    if args.mode == 1:
        include_content = False
        content_extensions = None
    elif args.mode == 2:
        include_content = True
        content_extensions = None
    elif args.mode == 3:
        include_content = True
        if args.ext:
            content_extensions = parse_extensions(args.ext)
        else:
            print("模式3需要指定文件扩展名 (-e 参数)")
            sys.exit(1)
    elif args.mode == 4:
        include_content = True
        content_extensions = {'.py', '.txt'}
    elif args.mode == 5:
        include_content = True
        content_extensions = {'.py', '.java', '.c', '.cpp', '.js', '.ts', '.cs', '.go', '.rs'}
    elif args.mode == 6:
        include_content = True
        content_extensions = {'.json', '.yaml', '.yml', '.xml', '.ini', '.cfg', '.conf', '.properties'}
    elif args.mode == 7:
        include_content = True
        content_extensions = {'.md', '.txt', '.pdf', '.doc', '.docx', '.rtf', '.odt'}
    elif args.mode == 8:
        include_content = False
        content_extensions = {'.jpg', '.jpeg', '.png', '.gif', '.bmp', '.tiff', '.svg'}
    elif args.mode == 9:
        include_content = True
        if args.ext:
            content_extensions = parse_extensions(args.ext)
        else:
            print("模式9需要指定文件扩展名 (-e 参数)")
            sys.exit(1)
    
    print(f"开始扫描...")
    print(f"目录: {source_dir}")
    print(f"模式: {args.mode}")
    
    scanner = DirectoryScanner(source_dir)
    success, output_file = scanner.scan_directory_structure(
        include_content=include_content,
        content_extensions=content_extensions,
        choice_number=str(args.mode)
    )
    
    if success:
        print(f"\n扫描完成！文件已保存为: {output_file}")
    else:
        print("\n扫描失败")


def main():
    """主程序"""
    try:
        # 检查命令行参数
        if len(sys.argv) > 1:
            # 如果有参数，使用命令行模式
            command_line_mode()
        else:
            # 没有参数，使用交互式模式
            interactive_mode()
    except KeyboardInterrupt:
        print("\n\n程序被用户中断")
    except Exception as e:
        print(f"\n程序执行出错: {e}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    main()