function loadComponents() {
    // 自動判斷目前頁面是否位於 articles/ 子資料夾內
    const isSubFolder = window.location.pathname.includes('/articles/');
    const basePath = isSubFolder ? '../' : './';

    // 1. 載入 Nav
    const navPlaceholder = document.getElementById('nav-placeholder');
    if (navPlaceholder) {
        fetch(`${basePath}nav.html`)
            .then(res => {
                if (!res.ok) throw new Error('找不到 nav.html');
                return res.text();
            })
            .then(data => {
                navPlaceholder.innerHTML = data;
                // 若在子資料夾，自動修正導覽列內的站內相對路徑（包含 Logo 圖片與所有分頁連結）
                if (isSubFolder) {
                    fixRelativePaths(navPlaceholder, basePath);
                }
                initNavLogic(basePath); 
            })
            .catch(err => console.error("Nav 載入失敗:", err));
    }

    // 2. 載入 Footer
    const footerPlaceholder = document.getElementById('footer-placeholder');
    if (footerPlaceholder) {
        fetch(`${basePath}footer.html`)
            .then(res => {
                if (!res.ok) throw new Error('找不到 footer.html');
                return res.text();
            })
            .then(data => {
                footerPlaceholder.innerHTML = data;
                // 若在子資料夾，自動修正頁尾內的站內相對路徑
                if (isSubFolder) {
                    fixRelativePaths(footerPlaceholder, basePath);
                }
            })
            .catch(err => console.error("Footer 載入失敗:", err));
    }
}

// 自動幫子資料夾頁面修正導覽列與頁尾的站內相對路徑（排除 http、https、#、mailto、tel）
function fixRelativePaths(container, basePath) {
    container.querySelectorAll('a[href]').forEach(a => {
        const href = a.getAttribute('href');
        if (href && !href.startsWith('http') && !href.startsWith('#') && !href.startsWith('mailto:') && !href.startsWith('tel:') && !href.startsWith('/')) {
            a.setAttribute('href', `${basePath}${href}`);
        }
    });
    container.querySelectorAll('img[src]').forEach(img => {
        const src = img.getAttribute('src');
        if (src && !src.startsWith('http') && !src.startsWith('data:') && !src.startsWith('/')) {
            img.setAttribute('src', `${basePath}${src}`);
        }
    });
}

function initNavLogic(basePath = './') {
    const hb = document.getElementById('hamburger-btn');
    const menu = document.getElementById('mobile-nav-panel');
    const newsTrigger = document.getElementById('mobile-news-trigger');
    const newsBox = document.getElementById('mobile-news-box');
    const trigger = document.getElementById('mobile-sub-trigger');
    const subBox = document.getElementById('mobile-sub-box');

    // 定義手機版「新知」下拉選單內容
    const newsHtml = `
        <a href="${basePath}blog.html" class="sub-item">成長科學專欄</a>
        <a href="https://drlesliechen.wordpress.com/" target="_blank" class="sub-item flex items-center justify-between pr-4">
            <span>劍橋博士的基因醫學</span>
            <span class="text-xs text-gray-400">↗</span>
        </a>
    `;

    // 定義手機版「檢測」下拉選單的內容 (確保這裡跟你的 nav 結構匹配)
    const subHtml = `
        <a href="${basePath}wgs.html" class="sub-item">WGS 全基因體檢測</a>
        <a href="${basePath}wes.html" class="sub-item">WES 外顯體基因檢測</a>
        <a href="${basePath}height.html" class="sub-item">身高管理</a>
        <a href="${basePath}sleep.html" class="sub-item">睡眠追蹤</a>
    `;

    // 漢堡選單點擊
    if (hb) {
        hb.onclick = (e) => {
            e.stopPropagation();
            menu.classList.toggle('show');
        };
    }

    // 手機版「新知」子選單點擊
    if (newsTrigger && newsBox) {
        newsTrigger.onclick = (e) => {
            e.stopPropagation();
            if (!newsBox.innerHTML.trim()) {
                newsBox.innerHTML = newsHtml;
            }
            newsBox.classList.toggle('hidden');
            newsBox.classList.toggle('flex');
            newsBox.classList.toggle('active');
        };
    }

    // 手機版「檢測」子選單點擊
    if (trigger) {
        trigger.onclick = (e) => {
            e.stopPropagation();
            // 如果裡面沒東西，就塞入內容
            if (!subBox.innerHTML.trim()) {
                subBox.innerHTML = subHtml;
            }
            subBox.classList.toggle('active');
        };
    }
    
    // 點擊空白處關閉選單
    document.onclick = (e) => {
        if (menu && menu.classList.contains('show') && !menu.contains(e.target) && e.target !== hb) {
            menu.classList.remove('show');
        }
    };
}

document.addEventListener('DOMContentLoaded', loadComponents);
