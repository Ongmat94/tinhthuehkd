#!/usr/bin/env python3
"""
KIỂM TRA LUẬT DỰ ÁN — chạy: python3 tests/check-structure.py

Tự động kiểm tra các luật trong thư mục project-rules/ mà máy kiểm được:
cấu trúc thư mục, màu chỉ nằm trong tokens.css, không CSS/JS nội tuyến,
thẻ SEO, thanh menu đồng nhất, sitemap, không viết số thuế cứng trong trang.
Thoát với mã 1 nếu có vi phạm (để GitHub Actions báo đỏ).
Chỉ dùng thư viện chuẩn của Python 3.
"""
import os
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = 'https://ongmat94.github.io/tinhthuehkd/'
SKIP_PAGES = {'googled2ab40c96672bdc9.html'}  # file xác minh Google

errors = []


def err(where, msg):
    errors.append(f'{where}: {msg}')


def rel(p):
    return str(Path(p).relative_to(ROOT))


def read(p):
    return Path(p).read_text(encoding='utf-8')


# ---------------------------------------------------------------- 1. File bắt buộc
REQUIRED = [
    'assets/css/tokens.css', 'assets/css/base.css',
    'assets/js/tax-config.js', 'assets/js/tax-engine.js', 'assets/js/analytics.js',
    'tests/tax-engine.test.js',
    'project-rules/README.md', 'project-rules/01-folder-structure.md', 'project-rules/02-ui-design.md',
    'project-rules/03-tax-calculation.md', 'project-rules/04-legal-documents.md',
    'project-rules/05-new-pages-and-seo.md', 'project-rules/06-git-workflow.md',
    'project-rules/templates/new-page.html',
    'assets/img/logo.svg', 'assets/img/logo-mark.svg', 'assets/img/apple-touch-icon.png',
    'sitemap.xml', 'robots.txt', 'googled2ab40c96672bdc9.html',
]
for f in REQUIRED:
    if not (ROOT / f).is_file():
        err(f, 'thiếu file bắt buộc (project-rules/01-folder-structure.md)')

# Chỉ dẫn cho trợ lý AI chỉ có một nguồn: AGENTS.md. CLAUDE.md chỉ trỏ sang (project-rules/01-folder-structure.md)
if (ROOT / 'CLAUDE.md').is_file():
    claude_lines = [l.strip() for l in re.sub(r'<!--.*?-->', '', read(ROOT / 'CLAUDE.md'), flags=re.S).splitlines() if l.strip()]
    if claude_lines != ['@AGENTS.md']:
        err('CLAUDE.md', 'chỉ được chứa dòng "@AGENTS.md"; viết chỉ dẫn vào AGENTS.md')

# CSS riêng của 1 trang nằm trong assets/css/pages/ (project-rules/01-folder-structure.md)
for p in (ROOT / 'assets/css').glob('*.css'):
    if p.name not in ('tokens.css', 'base.css'):
        err(rel(p), 'CSS riêng của trang phải đặt trong assets/css/pages/<page-name>.css')

# File SVG phải là XML hợp lệ, nếu không trình duyệt sẽ không hiển thị (project-rules/02-ui-design.md)
for p in (ROOT / 'assets').rglob('*.svg'):
    try:
        ET.parse(p)
    except ET.ParseError as e:
        err(rel(p), f'SVG lỗi XML, ảnh sẽ không hiển thị: {e}')

# ---------------------------------------------------------------- 2. Màu chỉ trong tokens.css
COLOR_RE = re.compile(r'#[0-9a-fA-F]{3,8}\b|\brgba?\s*\(|\bhsla?\s*\(')
tokens_css = read(ROOT / 'assets/css/tokens.css') if (ROOT / 'assets/css/tokens.css').is_file() else ''
defined_vars = set(re.findall(r'(--[\w-]+)\s*:', tokens_css))

css_files = [p for p in ROOT.rglob('*.css') if '.git' not in p.parts]
for p in css_files:
    text = read(p)
    if p.name != 'tokens.css':
        for m in COLOR_RE.finditer(text):
            line = text.count('\n', 0, m.start()) + 1
            err(f'{rel(p)}:{line}', f'mã màu "{m.group(0)}" phải chuyển vào tokens.css (project-rules/02-ui-design.md)')
        own_vars = set(re.findall(r'(--[\w-]+)\s*:', text))
        if own_vars:
            err(rel(p), f'khai báo biến CSS {sorted(own_vars)} ngoài tokens.css')
    for v in set(re.findall(r'var\((--[\w-]+)', text)):
        if v not in defined_vars:
            err(rel(p), f'dùng biến {v} chưa khai báo trong tokens.css')
    # Ngoặc { } phải khớp: thừa/thiếu một dấu là trình duyệt bỏ luôn các quy tắc phía sau
    depth = 0
    for i, ch in enumerate(re.sub(r'/\*.*?\*/', lambda m: re.sub(r'[^\n]', ' ', m.group(0)), text, flags=re.S)):
        depth += (ch == '{') - (ch == '}')
        if depth < 0:
            err(f'{rel(p)}:{text.count(chr(10), 0, i) + 1}', 'thừa dấu "}" — các quy tắc phía sau sẽ bị bỏ qua')
            break
    else:
        if depth:
            err(rel(p), f'thiếu {depth} dấu "}}" đóng khối')

# ---------------------------------------------------------------- 3. JS
js_files = [p for p in (ROOT / 'assets/js').rglob('*.js')]
for p in js_files:
    text = read(p)
    for m in re.finditer(r'#[0-9a-fA-F]{6}\b|\brgba?\s*\(|style\s*=\s*\\?["\']', text):
        line = text.count('\n', 0, m.start()) + 1
        err(f'{rel(p)}:{line}', f'không viết màu/style nội tuyến trong JS ("{m.group(0)}")')

# Trang không được viết số thuế cứng (project-rules/03-tax-calculation.md)
for p in (ROOT / 'assets/js/pages').glob('*.js'):
    text = read(p)
    # Bỏ qua vùng dữ liệu mẫu (doanh thu ví dụ) được đánh dấu /* <du-lieu-mau> */ ... /* </du-lieu-mau> */
    text = re.sub(r'/\* <du-lieu-mau> \*/.*?/\* </du-lieu-mau> \*/', lambda m: '\n' * m.group(0).count('\n'), text, flags=re.S)
    code = re.sub(r"'(?:[^'\\\n]|\\.)*'|\"(?:[^\"\\\n]|\\.)*\"|//[^\n]*|/\*.*?\*/", '', text, flags=re.S)
    for m in re.finditer(r'\b\d{7,}\b|[*/]\s*0?\.\d+|\b\d+(?:\.\d+)?\s*\*\s*0?\.\d+', code):
        line = code.count('\n', 0, m.start()) + 1
        err(f'{rel(p)}', f'có số cứng "{m.group(0).strip()}" — lấy số liệu từ taxConfig/taxEngine (project-rules/03-tax-calculation.md)')

# ---------------------------------------------------------------- 4. Trang HTML
pages = sorted(p for p in ROOT.glob('*.html') if p.name not in SKIP_PAGES)
sitemap = read(ROOT / 'sitemap.xml') if (ROOT / 'sitemap.xml').is_file() else ''
sitemap_locs = re.findall(r'<loc>(.*?)</loc>', sitemap)
nav_blocks = {}


def page_url(name):
    return SITE if name == 'index.html' else SITE + name


def check_inline(where, html):
    if re.search(r'<style[\s>]', html):
        err(where, 'có thẻ <style> — chuyển CSS vào assets/css/')
    for m in re.finditer(r'\sstyle\s*=\s*"', html):
        line = html.count('\n', 0, m.start()) + 1
        err(f'{where}:{line}', 'có thuộc tính style="..." — dùng class trong CSS')
    for m in re.finditer(r'\son[a-z]+\s*=\s*"', html):
        line = html.count('\n', 0, m.start()) + 1
        err(f'{where}:{line}', f'có trình xử lý sự kiện nội tuyến "{m.group(0).strip()}" — dùng addEventListener trong file JS')
    for m in re.finditer(r'<script([^>]*)>(.*?)</script>', html, re.S):
        attrs, body = m.group(1), m.group(2)
        if 'application/ld+json' in attrs:
            continue
        if body.strip():
            line = html.count('\n', 0, m.start()) + 1
            err(f'{where}:{line}', 'có <script> chứa code — chuyển vào assets/js/')


asset_versions = {}


def check_asset_versions(where, html):
    """Mọi link CSS/JS nội bộ phải có ?v=<phiên bản> giống nhau ở mọi trang (project-rules/01-folder-structure.md)."""
    for ref in re.findall(r'(?:href|src)="(assets/[^"]+\.(?:css|js|svg|png)[^"]*)"', html):
        m = re.search(r'\?v=([\w.-]+)$', ref)
        if not m:
            err(where, f'link {ref} thiếu ?v=<phiên bản> (chống trình duyệt giữ file cũ)')
        else:
            asset_versions.setdefault(m.group(1), set()).add(where)


def check_hero(where, html):
    """Hero 2 cột: phần chữ + đúng 3 ô thông tin nhanh (project-rules/02-ui-design.md)."""
    hero = re.search(r'<section class="hero">.*?</section>', html, re.S)
    if not hero:
        err(where, 'khối hero phải là <section class="hero">')
        return
    h = hero.group(0)
    if 'class="container hero__grid"' not in h or 'class="hero__text"' not in h:
        err(where, 'hero phải gồm <div class="container hero__grid"> và <div class="hero__text">')
    facts = re.search(r'<dl class="hero__facts".*?</dl>', h, re.S)
    if not facts:
        err(where, 'hero thiếu thẻ thông tin nhanh <dl class="hero__facts">')
        return
    n = len(re.findall(r'class="hero-fact"', facts.group(0)))
    if n != 3:
        err(where, f'thẻ thông tin nhanh phải có đúng 3 ô .hero-fact (đang có {n})')
    for v in re.findall(r'<dt class="hero-fact__value">(.*?)</dt>', facts.group(0)):
        if len(v) > 14 and '{{' not in v:
            err(where, f'con số "{v}" trong thông tin nhanh dài quá 14 ký tự')


def check_logo(where, html):
    """Logo trên menu và biểu tượng tab (project-rules/02-ui-design.md, mục Logo)."""
    if not re.search(r'<link rel="icon" href="assets/img/logo-mark\.svg[^"]*" type="image/svg\+xml"', html):
        err(where, 'thiếu <link rel="icon"> trỏ tới assets/img/logo-mark.svg')
    if not re.search(r'<link rel="apple-touch-icon" href="assets/img/apple-touch-icon\.png', html):
        err(where, 'thiếu <link rel="apple-touch-icon">')
    if not re.search(r'<img class="brand__mark" src="assets/img/logo-mark\.svg', html):
        err(where, 'thanh menu phải dùng logo <img class="brand__mark" src="assets/img/logo-mark.svg…">')


for p in pages:
    name = p.name
    html = read(p)
    where = name
    check_inline(where, html)

    if '<html lang="vi">' not in html:
        err(where, 'thiếu <html lang="vi">')
    if not re.search(r'<title>[^<]{20,}</title>', html):
        err(where, 'thiếu hoặc quá ngắn <title>')
    if not re.search(r'<meta name="description" content="[^"]{60,}"', html):
        err(where, 'thiếu hoặc quá ngắn meta description')
    if '<meta name="robots" content="index, follow"' not in html:
        err(where, 'thiếu meta robots "index, follow"')
    canon = re.search(r'<link rel="canonical" href="([^"]+)"', html)
    if not canon or canon.group(1) != page_url(name):
        err(where, f'canonical phải là {page_url(name)}')
    ogurl = re.search(r'<meta property="og:url" content="([^"]+)"', html)
    if not ogurl or (canon and ogurl.group(1) != canon.group(1)):
        err(where, 'og:url phải trùng canonical')
    for prop in ('og:type', 'og:locale', 'og:title', 'og:description'):
        if f'property="{prop}"' not in html:
            err(where, f'thiếu {prop}')
    for css in ('assets/css/tokens.css', 'assets/css/base.css'):
        if not re.search(rf'href="{re.escape(css)}(\?v=[^"]+)?"', html):
            err(where, f'chưa nạp {css}')
    if not re.search(r'src="assets/js/analytics\.js(\?v=[^"]+)?"', html):
        err(where, 'chưa nạp assets/js/analytics.js')
    check_asset_versions(where, html)
    check_logo(where, html)

    # Bố cục màn hình rộng (project-rules/02-ui-design.md)
    if 'container--narrow' in html:
        err(where, 'không dùng container--narrow nữa — trang con dùng lưới .page-grid 2 cột')
    if name != 'index.html':
        if 'class="page-grid"' not in html or 'class="page-main"' not in html:
            err(where, 'trang con phải dùng bố cục <div class="page-grid"> + <div class="page-main"> + <aside class="page-aside">')
        aside = re.search(r'<aside class="page-aside".*?</aside>', html, re.S)
        if not aside or 'Căn cứ pháp lý' not in aside.group(0):
            err(where, 'mục "Căn cứ pháp lý" phải nằm trong cột phụ <aside class="page-aside">')
    if len(re.findall(r'<h1[\s>]', html)) != 1:
        err(where, 'mỗi trang phải có đúng 1 thẻ <h1>')
    if 'class="hero"' not in html:
        err(where, 'thiếu khối hero (project-rules/02-ui-design.md)')
    else:
        check_hero(where, html)
    if 'class="disclaimer-box"' not in html:
        err(where, 'thiếu hộp miễn trừ trách nhiệm ở chân trang')
    if page_url(name) not in sitemap_locs:
        err(where, 'chưa có trong sitemap.xml')

    # Liên kết ngoài mở tab mới phải có rel noopener
    for m in re.finditer(r'<a\s[^>]*target="_blank"[^>]*>', html):
        if 'noopener' not in m.group(0):
            err(where, f'liên kết target="_blank" thiếu rel="noopener noreferrer": {m.group(0)[:80]}')

    # File nội bộ được tham chiếu phải tồn tại
    for ref in re.findall(r'(?:href|src)="([^"#?]+)[^"]*"', html):
        if re.match(r'(https?:)?//|mailto:|tel:', ref) or ref in ('./', ''):
            continue
        if not (ROOT / ref).exists():
            err(where, f'tham chiếu tới file không tồn tại: {ref}')

    # Thanh menu
    nav = re.search(r'<header class="site-nav">.*?</header>', html, re.S)
    if not nav:
        err(where, 'thiếu thanh menu <header class="site-nav">')
    else:
        block = nav.group(0)
        nav_blocks[name] = block.replace(' aria-current="page"', '')
        href = './' if name == 'index.html' else name
        if f'href="{href}"' in block and f'<a href="{href}" aria-current="page">' not in block:
            err(where, f'mục menu của trang này phải có aria-current="page"')
        if block.count('aria-current="page"') > 1:
            err(where, 'menu có nhiều hơn 1 mục aria-current')

if nav_blocks:
    ref_name, ref_block = next(iter(nav_blocks.items()))
    for name, block in nav_blocks.items():
        if block != ref_block:
            err(name, f'thanh menu khác với {ref_name} — menu phải giống hệt nhau ở mọi trang')

# Sitemap không trỏ tới trang không tồn tại
for loc in sitemap_locs:
    name = 'index.html' if loc == SITE else loc.replace(SITE, '')
    if not (ROOT / name).is_file():
        err('sitemap.xml', f'trỏ tới trang không tồn tại: {loc}')

# File mẫu cũng phải đúng luật
tpl = ROOT / 'project-rules/templates/new-page.html'
if tpl.is_file():
    tpl_html = read(tpl)
    check_inline(rel(tpl), tpl_html)
    check_asset_versions(rel(tpl), tpl_html)
    check_logo(rel(tpl), tpl_html)
    check_hero(rel(tpl), tpl_html)
    if 'class="page-grid"' not in tpl_html:
        err(rel(tpl), 'file mẫu phải dùng bố cục .page-grid')

if len(asset_versions) > 1:
    detail = '; '.join(f'?v={v}: {", ".join(sorted(w))}' for v, w in sorted(asset_versions.items()))
    err('assets', f'các trang dùng phiên bản CSS/JS khác nhau — phải giống nhau ({detail})')

# ---------------------------------------------------------------- Kết quả
if errors:
    print(f'✗ {len(errors)} vi phạm luật dự án:\n')
    for e in errors:
        print('  - ' + e)
    print('\nXem project-rules/README.md để biết cách sửa.')
    sys.exit(1)

print(f'✓ Đạt: {len(pages)} trang, {len(css_files)} file CSS, {len(js_files)} file JS tuân thủ luật dự án.')
