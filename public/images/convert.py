import os
import sqlite3

def convert_image_to_blob(image_path):
    """将图片文件转换为二进制数据"""
    with open(image_path, 'rb') as file:
        blob = file.read()
    return blob

def batch_process_current_directory():
    """
    处理当前目录中的所有图片文件
    """
    # 获取当前目录
    current_dir = os.getcwd()
    print(f"正在处理目录: {current_dir}")
    
    # 支持的图片格式
    supported_formats = ('.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp')
    
    # 查找当前目录中的所有图片文件
    image_files = []
    for filename in os.listdir(current_dir):
        if filename.lower().endswith(supported_formats):
            image_files.append(filename)
    
    if not image_files:
        print("当前目录中没有找到图片文件")
        print("支持的格式:", ", ".join(supported_formats))
        return
    
    print(f"找到 {len(image_files)} 个图片文件:")
    for file in image_files:
        print(f"  - {file}")
    
    # 连接数据库 (假设数据库在上级目录)
    try:
        conn = sqlite3.connect('../database.sqlite')
        cursor = conn.cursor()
        
        # 获取所有产品信息
        cursor.execute("SELECT id, name FROM products")
        products = cursor.fetchall()
        print(f"\n数据库中有 {len(products)} 个产品:")
        for product_id, product_name in products:
            print(f"  [{product_id}] {product_name}")
        
        # 为每个图片文件更新数据库
        updated_count = 0
        for image_file in image_files:
            print(f"\n处理文件: {image_file}")
            
            # 转换图片为blob
            try:
                blob_data = convert_image_to_blob(image_file)
                print(f"  图片大小: {len(blob_data)} 字节")
            except Exception as e:
                print(f"  转换失败: {e}")
                continue
            
            # 尝试匹配产品名（基于文件名）
            name_without_ext = os.path.splitext(image_file)[0]
            matched = False
            
            # 精确匹配
            for product_id, product_name in products:
                if name_without_ext == product_name or name_without_ext in product_name:
                    cursor.execute(
                        "UPDATE products SET image = ? WHERE id = ?", 
                        (blob_data, product_id)
                    )
                    print(f"  ✓ 更新产品 [{product_id}] {product_name}")
                    updated_count += 1
                    matched = True
                    break
            
            # 如果精确匹配失败，尝试模糊匹配
            if not matched:
                for product_id, product_name in products:
                    if name_without_ext.lower() in product_name.lower() or \
                       product_name.lower() in name_without_ext.lower():
                        cursor.execute(
                            "UPDATE products SET image = ? WHERE id = ?", 
                            (blob_data, product_id)
                        )
                        print(f"  ~ 模糊匹配更新产品 [{product_id}] {product_name}")
                        updated_count += 1
                        matched = True
                        break
            
            if not matched:
                print(f"  ✗ 未找到匹配的产品")
        
        # 提交更改
        conn.commit()
        conn.close()
        print(f"\n处理完成! 成功更新 {updated_count} 个产品的图片。")
        
    except sqlite3.Error as e:
        print(f"数据库错误: {e}")
    except FileNotFoundError:
        print("错误: 找不到数据库文件 '../database.sqlite'")
        print("请确保在正确的目录下运行此脚本")

def show_help():
    """
    显示帮助信息
    """
    print("""
使用说明:
1. 将此脚本放在包含图片文件的目录中
2. 确保数据库文件 database.sqlite 在上级目录中
3. 运行脚本: python convert.py

脚本会自动:
- 查找当前目录中的所有图片文件
- 尝试将文件名与数据库中的产品名匹配
- 更新匹配产品的image字段为图片的二进制数据

文件名匹配规则:
- 精确匹配: 文件名(不含扩展名) == 产品名
- 包含匹配: 文件名包含在产品名中 或 产品名包含在文件名中

示例:
  图片文件: 红茶玛奇朵.jpg  ->  产品名: 红茶玛奇朵
  图片文件: xueyu.jpg       ->  产品名: 雪域牦牛乳恰安莫
""")

if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1 and sys.argv[1] == "help":
        show_help()
    else:
        batch_process_current_directory()