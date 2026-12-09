# 02. Giao diện

Giao diện đồng bộ với bộ nhận diện **TroCapJP**: xanh rừng đậm, nền kem, chữ xanh lá nhạt làm điểm nhấn.

## Bảng màu (định nghĩa trong `assets/css/tokens.css`)

| Token | Mã màu | Dùng cho |
| --- | --- | --- |
| `--c-brand` | `#047857` | Logo, nút chính, đường link |
| `--c-brand-strong` | `#0f5c44` | Hover, mục menu đang chọn |
| `--c-brand-soft` | `#d1f0e2` | Nền nhãn nhỏ (pill) |
| `--c-brand-tint` | `#ecfdf5` | Nền mục menu đang chọn, hộp ghi chú |
| `--c-hero-from` → `--c-hero-to` | `#163e33` → `#20644d` | Nền gradient khối hero, chân trang, ô KPI chính |
| `--c-accent` | `#d3eeb7` | Dòng chữ nhỏ trên tiêu đề, năm trong tiêu đề, số nổi bật trên nền tối |
| `--c-bg` | `#f7f6ee` | Nền trang (kem) |
| `--c-surface` | `#fffefa` | Thẻ, thanh menu |
| `--c-surface-alt` | `#f3f2ea` | Ô phụ bên trong thẻ |
| `--c-border` / `--c-border-strong` | `#e3e6dd` / `#cad9d2` | Viền |
| `--c-ink` / `--c-text` / `--c-text-muted` | `#143a2f` / `#24423a` / `#5d6f68` | Tiêu đề / chữ thường / chữ phụ |
| `--c-warning*` | cam | Cảnh báo, "Bắt buộc HĐĐT" |
| `--c-danger*` | đỏ hồng | Cảnh báo rủi ro, "Thuộc diện nộp thuế" |

## Luật màu

- **Chỉ dùng biến**, ví dụ `color: var(--c-brand)`. Cấm viết `#047857`, `rgb(...)`, `rgba(...)` ở bất kỳ file nào ngoài `tokens.css` (kể cả trong chuỗi HTML do JS tạo ra). Kiểm tra tự động sẽ báo lỗi.
- Cần màu mới: thêm token vào `tokens.css` với tên theo **vai trò** (`--c-info-soft`), không theo tên màu (`--green-300`).
- Chữ trên nền tối dùng `--c-on-dark`, `--c-on-dark-muted`, `--c-accent`.
- Đảm bảo độ tương phản chữ/nền tối thiểu 4.5:1 (chuẩn WCAG AA).

## Phông chữ

- **Be Vietnam Pro** (Google Fonts), dự phòng phông hệ thống. Khai báo qua `--font-sans`.
- Tiêu đề hero: đậm 800, khoảng cách chữ `-0.025em`.
- Số liệu, công thức: `--font-mono`.

## Khung trang bắt buộc

Mọi trang có đúng thứ tự: **thanh menu → khối hero → `<main>` → chân trang**. Lấy khung từ [templates/new-page.html](templates/new-page.html).

- **Thanh menu** (`.site-nav`): giống hệt nhau ở mọi trang, chỉ khác thuộc tính `aria-current="page"` ở mục của trang hiện tại. Thêm trang mới vào menu thì phải sửa menu ở **tất cả** các trang.
- **Hero** (`.hero`): gồm dòng chữ nhỏ (`.hero__eyebrow`), tiêu đề `h1` (`.hero__title`, năm đặt trong `<span>`), một đoạn mô tả (`.hero__lead`).
- **Chân trang:** luôn có hộp miễn trừ trách nhiệm (`.disclaimer-box`).

## Bố cục màn hình rộng

Mọi khối (menu, hero, nội dung, chân trang) dùng chung `.container`: rộng tối đa `--container-wide` (1320px), lề 16px trên điện thoại, 24px từ 960px, 32px từ 1280px. Nhờ vậy mép trái và mép phải của logo, tiêu đề và nội dung luôn thẳng hàng.

**Cấm** giới hạn độ rộng riêng cho từng khối bên trong (ví dụ `max-width: 820px` cho thẻ), vì sẽ làm nội dung lệch trái so với menu. Muốn dòng chữ không quá dài thì dùng lưới 2 cột như dưới đây.

| Trang | Bố cục |
| --- | --- |
| Trang con (hướng dẫn, công cụ nhỏ) | `<div class="page-grid">` gồm `<div class="page-main">` (nội dung, công cụ, hỏi đáp) và `<aside class="page-aside">` (Căn cứ pháp lý, Công cụ & Hướng dẫn liên quan). Từ 980px chia 2 cột, cột phụ rộng `--aside-width` (300–380px). |
| Trang chủ | `.calc-grid` (nhập liệu / kết quả), `.split-grid` (hỏi đáp / công cụ liên quan, tỉ lệ 7:5 từ 980px), bảng tra cứu rộng hết khung, danh sách văn bản `.legal-grid--4` (4 cột từ 1100px). |

Kiểm tra mỗi thay đổi giao diện ở 4 khổ: **375px** (điện thoại), **768px** (máy tính bảng), **1440px** và **1920px** (máy tính). Ở mọi khổ: không tràn ngang, mép nội dung thẳng hàng với menu.

## Logo

Logo ghép hai ý: **mái hiên cửa hàng** (hộ kinh doanh) và **dấu %** (thuế), đặt trên nền vuông bo góc màu xanh rừng của hero.

| File | Dùng ở đâu |
| --- | --- |
| `assets/img/logo-mark.svg` | Thanh menu (`<img class="brand__mark">`) và biểu tượng tab trình duyệt (`<link rel="icon">`) |
| `assets/img/apple-touch-icon.png` | Biểu tượng khi người dùng lưu trang ra màn hình điện thoại (180×180, không bo góc vì điện thoại tự bo) |
| `assets/img/logo.svg` | Logo đầy đủ có chữ: README, tài liệu, ảnh chia sẻ |

- **Tên hiển thị:** `TinhThue` màu `--c-ink` + `HKD` màu `--c-brand` (thanh menu dùng `<span class="brand__accent">HKD</span>`).
- **Màu trong file SVG** là ngoại lệ duy nhất được viết mã màu ngoài `tokens.css` (ảnh không đọc được biến CSS), nhưng chỉ được dùng đúng các màu `--c-hero-to`, `--c-hero-from`, `--c-accent`, `--c-on-dark`, `--c-ink`, `--c-brand`, `--c-text-muted`. Đổi các màu này trong `tokens.css` thì phải đổi theo trong logo và xuất lại `apple-touch-icon.png`.
- **Không** kéo méo, đổi màu, thêm bóng hay viền cho logo; không dùng biểu tượng nhỏ hơn 16px.
- Mọi trang phải có trong `<head>`:

```html
<link rel="icon" href="assets/img/logo-mark.svg?v=2026.12.09" type="image/svg+xml" />
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png?v=2026.12.09" />
```

- Chú thích trong file SVG không được chứa hai dấu gạch ngang liền nhau (lỗi XML làm ảnh không hiển thị).

## Thành phần có sẵn trong `base.css`

`.card`, `.card-title`, `.hint-text`, `.summary-box`, `.table-wrap` + `table`, `.pill` (`-brand`, `-success`, `-warning`, `-neutral`), `.legal-list`, `.legal-grid` + `.legal-card`, `.qa-item`, `.tool-card` (biểu mẫu), `.form-row`, `.btn-primary`, `.result-box`, `.status-badge`, `.res-item`, `.note-box`.

Dùng lại thành phần có sẵn trước khi viết CSS mới.

## Giao diện điện thoại

- Không được tràn ngang ở khổ 375px; bảng rộng phải nằm trong `.table-wrap` để vuốt ngang.
- Ô nhập số dùng `inputmode="numeric"`.
