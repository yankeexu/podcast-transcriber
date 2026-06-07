#!/usr/bin/env python3
"""
从 Word 文档导入播客订阅列表到 subscriptions.json
用法: python import_from_docx.py [docx路径]
"""
import json
import os
import re
import sys
from docx import Document


def is_valid_podcast_id(url):
    """过滤掉占位符 URL（如大量重复数字的24位ID）"""
    match = re.search(r'/podcast/([a-f0-9]+)', url)
    if not match:
        return False
    podcast_id = match.group(1)
    if len(podcast_id) < 10:
        return True
    # 计算最常见字符的比例
    from collections import Counter
    most_common_count = Counter(podcast_id).most_common(1)[0][1]
    if most_common_count / len(podcast_id) > 0.8:
        return False
    return True


def parse_docx(docx_path):
    """解析 docx，提取播客名称和 URL"""
    doc = Document(docx_path)
    podcasts = []
    current_category = ""

    for para in doc.paragraphs:
        text = para.text.strip()
        if not text:
            continue

        # 识别分类标题（如"一、证券研究所 / 卖方研究员"）
        if re.match(r'^[一二三四五六七八九十]+、', text):
            current_category = text
            continue

        # 提取名称和 URL
        # 格式: "名称 https://www.xiaoyuzhoufm.com/podcast/xxx"
        match = re.match(r'(.+?)\s+(https?://\S+)', text)
        if match:
            name = match.group(1).strip()
            url = match.group(2).strip()
            if is_valid_podcast_id(url):
                podcasts.append({
                    "name": name,
                    "url": url,
                    "category": current_category
                })
            else:
                print(f"⚠️ 跳过占位符: {name} -> {url}")

    return podcasts


def import_to_subscriptions(podcasts, subscriptions_file):
    """导入到 subscriptions.json，完全替换现有内容"""
    subscriptions = []
    for p in podcasts:
        subscription = {
            "id": f"sub_{os.urandom(8).hex()}",
            "name": p["name"],
            "url": p["url"],
            "category": p.get("category", ""),
            "createdAt": ""
        }
        subscriptions.append(subscription)

    os.makedirs(os.path.dirname(subscriptions_file), exist_ok=True)
    with open(subscriptions_file, 'w', encoding='utf-8') as f:
        json.dump(subscriptions, f, ensure_ascii=False, indent=2)

    print(f"✅ 成功导入 {len(subscriptions)} 个播客订阅到 {subscriptions_file}")


def main():
    # 默认路径
    default_docx = os.path.join(os.path.dirname(__file__), "一.docx")
    docx_path = sys.argv[1] if len(sys.argv) > 1 else default_docx
    subscriptions_file = os.path.join(os.path.dirname(__file__), "data", "subscriptions.json")

    if not os.path.exists(docx_path):
        print(f"❌ 文件不存在: {docx_path}")
        sys.exit(1)

    print(f"📄 正在解析: {docx_path}")
    podcasts = parse_docx(docx_path)
    print(f"📊 共发现 {len(podcasts)} 个有效播客")

    import_to_subscriptions(podcasts, subscriptions_file)


if __name__ == "__main__":
    main()
