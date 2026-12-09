# 01. Cấu trúc thư mục

```
tinhthuehkd/
├── index.html                          ← Trang chủ: máy tính thuế đầy đủ
├── thue-shopee-tiktok.html             ← Công cụ: bán hàng trên sàn TMĐT
├── thue-cho-thue-nha.html              ← Công cụ: cho thuê nhà, tài sản
├── hoa-don-dien-tu-hkd-2026.html       ← Hướng dẫn: hóa đơn điện tử
├── so-sanh-cach-tinh-thue-hkd-2026.html← Hướng dẫn: so sánh 2 cách tính
├── sitemap.xml                         ← SEO (đã khai báo trong Search Console)
├── robots.txt                          ← Chỉ có tác dụng khi dùng tên miền riêng (xem dưới)
├── googled2ab40c96672bdc9.html         ← Xác minh Google Search Console (KHÔNG xóa, KHÔNG sửa)
│
├── assets/
│   ├── css/
│   │   ├── tokens.css                  ← Bảng màu, phông, bo góc (nguồn màu duy nhất)
│   │   ├── base.css                    ← Thành phần dùng chung: menu, hero, thẻ, bảng, chân trang…
│   │   └── pages/                      ← CSS riêng của 1 trang, cùng tên với file JS của trang
│   │       └── home.css                ← index.html (máy tính thuế)
│   ├── img/
│   │   ├── logo.svg                    ← Logo đầy đủ (biểu tượng + chữ), dùng cho README, tài liệu
│   │   ├── logo-mark.svg               ← Biểu tượng vuông: thanh menu + biểu tượng tab trình duyệt
│   │   └── apple-touch-icon.png        ← Biểu tượng khi lưu ra màn hình điện thoại (180×180)
│   └── js/
│       ├── analytics.js                ← Google Analytics
│       ├── tax-config.js               ← Số liệu thuế (nguồn số liệu duy nhất)
│       ├── tax-engine.js               ← Bộ máy tính thuế (không đụng tới giao diện)
│       └── pages/                      ← Mỗi trang công cụ 1 file, tên tiếng Anh theo chức năng
│           ├── home.js                 ← index.html
│           ├── shopee-tiktok.js        ← thue-shopee-tiktok.html
│           └── rental.js               ← thue-cho-thue-nha.html
│
├── tests/
│   ├── tax-engine.test.js              ← Ca kiểm tra cách tính (chạy bằng Node hoặc trình duyệt)
│   ├── index.html                      ← Mở trên trình duyệt để chạy kiểm tra
│   ├── run-in-browser.js, tests.css    ← Phần hiển thị của trang kiểm tra
│   └── check-structure.py              ← Kiểm tra luật dự án (màu, CSS nội tuyến, SEO…)
│
├── project-rules/                      ← Luật dự án (thư mục này)
│   └── templates/new-page.html         ← File mẫu cho trang mới
│
├── .github/
│   ├── workflows/project-rules.yml     ← Kiểm tra tự động cho mọi nhánh và pull request
│   └── pull_request_template.md        ← Danh sách tự kiểm trước khi gộp
│
├── _config.yml                         ← Không đưa thư mục nội bộ lên trang web GitHub Pages
├── README.md                           ← Giới thiệu dự án
├── AGENTS.md                           ← Chỉ dẫn cho trợ lý AI (nguồn duy nhất)
├── CLAUDE.md                           ← Chỉ một dòng @AGENTS.md, không viết nội dung vào đây
└── .editorconfig                       ← Thụt lề, mã hóa file
```

## Quy tắc đặt file

- **Trang HTML nằm ở thư mục gốc.** Không chuyển trang vào thư mục con: đường dẫn trang đã được Google lập chỉ mục, đổi đường dẫn sẽ mất thứ hạng tìm kiếm.
- **Thư mục và file nội bộ đặt tên tiếng Anh**, viết thường, nối bằng gạch ngang: `project-rules/`, `assets/js/pages/rental.js`, `tests/check-structure.py`. Nội dung bên trong (tài liệu, chú thích) vẫn viết tiếng Việt.
- **Ngoại lệ duy nhất: trang HTML công khai** đặt tên tiếng Việt không dấu theo từ khóa người dùng tìm kiếm (`thue-cho-thue-nha.html`), vì tên file chính là đường dẫn trên Google.
- **Không đổi tên hoặc xóa trang đã đăng.** Nếu bắt buộc phải đổi, giữ lại trang cũ có thẻ `canonical` và liên kết sang trang mới.
- **CSS:** thành phần dùng ≥ 2 trang → `base.css`. Chỉ 1 trang dùng → `assets/css/pages/<page-name>.css`, cùng tên với file JS của trang (`home.css` ↔ `home.js`). Trong `assets/css/` chỉ có `tokens.css` và `base.css`.
- **JS:** logic tính toán → `tax-engine.js`. Code giao diện của trang → `assets/js/pages/<page-name>.js`.
- **Chỉ dẫn cho trợ lý AI chỉ viết trong `AGENTS.md`.** `CLAUDE.md` chỉ chứa dòng `@AGENTS.md` để Claude Code đọc cùng nội dung; viết riêng vào `CLAUDE.md` sẽ làm hai bản lệch nhau.
- **`robots.txt` hiện không có tác dụng:** trang chạy ở `ongmat94.github.io/tinhthuehkd/`, máy tìm kiếm chỉ đọc `robots.txt` ở gốc tên miền. Muốn ẩn một trang khỏi Google thì dùng thẻ `<meta name="robots" content="noindex">` trong trang đó. File được giữ để có tác dụng ngay nếu sau này dùng tên miền riêng.
- **Không thêm thư viện ngoài** (jQuery, React, framework CSS…) nếu chưa có pull request đổi luật được duyệt. Dự án là trang tĩnh, không có bước build.

## Thứ tự nạp file trong mỗi trang

```html
<head>
  ... meta SEO ...
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-3R4EERWCWX"></script>
  <script src="assets/js/analytics.js?v=2026.12.09"></script>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:...">
  <link rel="stylesheet" href="assets/css/tokens.css?v=2026.12.09" />
  <link rel="stylesheet" href="assets/css/base.css?v=2026.12.09" />
  <link rel="stylesheet" href="assets/css/pages/<page-name>.css?v=2026.12.09" />  <!-- nếu trang có CSS riêng -->
</head>
<body>
  ...
  <!-- Trang có tính thuế: -->
  <script src="assets/js/tax-config.js?v=2026.12.09"></script>
  <script src="assets/js/tax-engine.js?v=2026.12.09"></script>
  <script src="assets/js/pages/<page-name>.js?v=2026.12.09"></script>
</body>
```

## Phiên bản file CSS/JS (`?v=`)

GitHub Pages cho trình duyệt giữ file CSS/JS khoảng 10 phút. Nếu không đổi phiên bản, người dùng có thể nhận HTML mới nhưng CSS/JS cũ và thấy giao diện vỡ.

- Mọi link tới `assets/…css` và `assets/…js` phải có `?v=<năm.tháng.ngày>`, **giống nhau ở mọi trang** (kể cả file mẫu).
- Sửa bất kỳ file nào trong `assets/` thì đổi `?v=` ở **tất cả** các trang thành ngày phát hành mới. Phát hành lần thứ hai trong cùng một ngày thì thêm hậu tố: `2026.12.09-2`, `2026.12.09-3`… Ví dụ, chạy từ thư mục gốc (macOS):

```bash
sed -i '' 's/?v=2026\.12\.09/?v=2026.12.20/g' *.html project-rules/templates/new-page.html
```

Kiểm tra tự động báo lỗi nếu thiếu `?v=` hoặc các trang dùng phiên bản khác nhau.
