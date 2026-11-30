import os
import json
import re
from bs4 import BeautifulSoup

ARTICLES_DIR = "articles"
OUTPUT_FILE = "articles.json"

articles = []

if os.path.exists(ARTICLES_DIR):
    for filename in os.listdir(ARTICLES_DIR):
        if not filename.endswith(".html"):
            continue
        
        filepath = os.path.join(ARTICLES_DIR, filename)
        with open(filepath, "r", encoding="utf-8") as f:
            soup = BeautifulSoup(f.read(), "html.parser")
        
        # 從 HTML 的 <meta> 與標題自動抓取資訊
        def get_meta(name, default=""):
            tag = soup.find("meta", attrs={"name": name})
            return tag["content"].strip() if tag and tag.get("content") else default

        title_tag = soup.find("h1")
        title = title_tag.get_text(strip=True) if title_tag else filename.replace(".html", "")
        summary = get_meta("description", "")
        category = get_meta("article:category", "synergy")
        category_name = get_meta("article:categoryName", "協同營養與骨骼")
        sub_tag = get_meta("article:subTag", category_name)
        date = get_meta("article:date", "2026.12.01")
        read_time = get_meta("article:readTime", "閱讀時間約 4 分鐘")
        hashtags = get_meta("article:hashtags", "#全食物營養 #NDS酵母")
        featured = get_meta("article:featured", "false").lower() == "true"
        highlight_title = get_meta("article:highlightTitle", sub_tag)
        highlight_items_raw = get_meta("article:highlightItems", "")
        # 自動移除 Emoji 與特殊小圖示符號
        highlight_items = [
            re.sub(r'[^\w\s\+\-\/\(\)®™、，。：]+', '', item).strip()
            for item in highlight_items_raw.split("|")
            if item.strip()
        ]

        articles.append({
            "id": filename.replace(".html", ""),
            "featured": featured,
            "category": category,
            "categoryName": category_name,
            "subTag": sub_tag,
            "date": date,
            "readTime": read_time,
            "title": title,
            "summary": summary,
            "hashtags": hashtags,
            "url": f"articles/{filename}",
            "highlightBoxTitle": highlight_title,
            "highlightItems": highlight_items
        })

# 依照日期由新到舊自動排序
articles.sort(key=lambda x: x["date"], reverse=True)

with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    json.dump(articles, f, ensure_ascii=False, indent=2)

print(f"成功更新 {len(articles)} 篇文章至 {OUTPUT_FILE}")
