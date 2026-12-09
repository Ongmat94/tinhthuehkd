# 05. Thêm trang mới & SEO

## Các bước thêm trang

1. Chép `project-rules/templates/new-page.html` ra thư mục gốc, đặt tên viết thường không dấu, nối bằng gạch ngang, chứa từ khóa chính (ví dụ `thue-hkd-van-tai.html`).
2. Điền đủ các chỗ có `{{...}}` trong file mẫu.
   Giữ nguyên bố cục `.page-grid`: nội dung chính trong `.page-main`, "Căn cứ pháp lý" và "Công cụ & Hướng dẫn liên quan" trong `<aside class="page-aside">` (xem [02-ui-design.md](02-ui-design.md)).
3. Trang có tính thuế: tạo `assets/js/pages/<page-name>.js` (tên tiếng Anh theo chức năng, ví dụ `transport.js`), chỉ gọi `taxEngine` (xem [03-tax-calculation.md](03-tax-calculation.md)).
4. Thêm trang vào **thanh menu của tất cả các trang** (nếu là trang chính) và vào mục "Công cụ & Hướng dẫn liên quan" của các trang có liên quan.
5. Thêm trang vào `sitemap.xml` với `lastmod` là ngày đăng.
6. Chạy kiểm tra tự động.

## Thẻ SEO bắt buộc trong `<head>`

| Thẻ | Yêu cầu |
| --- | --- |
| `<html lang="vi">` | Bắt buộc |
| `<title>` | 50–65 ký tự, có từ khóa chính và năm |
| `<meta name="description">` | 120–160 ký tự, nói rõ trang giúp được gì |
| `<link rel="canonical">` | URL đầy đủ `https://ongmat94.github.io/tinhthuehkd/<ten-trang>.html` (trang chủ: kết thúc bằng `/`) |
| `og:type`, `og:locale`, `og:url`, `og:title`, `og:description` | Bắt buộc, `og:url` trùng `canonical` |
| `<meta name="robots" content="index, follow">` | Bắt buộc |
| JSON-LD | Trang công cụ: `WebApplication`. Trang hướng dẫn có hỏi đáp: `FAQPage` |

## Nội dung

- Mỗi trang chỉ có **một** `h1` (nằm trong khối hero).
- Tiêu đề mục dùng `h2`, không nhảy cấp.
- Câu trả lời ngắn đặt ngay đầu bài (hộp `.summary-box`).
- Mọi con số thuế trong chữ phải khớp với `taxConfig`. Khi đổi số trong `taxConfig`, tìm và sửa chữ ở tất cả các trang.

## Sitemap

- Mỗi khi sửa nội dung một trang: cập nhật `lastmod` của trang đó trong `sitemap.xml` (định dạng `YYYY-MM-DD`).
- Không đưa vào sitemap: file xác minh Google, thư mục `tests/`, `project-rules/`.
