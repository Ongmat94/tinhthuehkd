<p align="center"><img src="assets/img/logo.svg" alt="TinhThueHKD — Máy tính thuế hộ kinh doanh" width="360" /></p>

# TinhThueHKD — Máy tính thuế hộ kinh doanh 2026–2027

Trang web tĩnh, miễn phí, giúp hộ và cá nhân kinh doanh tại Việt Nam ước tính thuế GTGT, thuế TNCN theo quy định 2026–2027, so sánh phương pháp % doanh thu với phương pháp lợi nhuận, kèm đường dẫn văn bản pháp luật gốc.

Trang đang chạy: <https://ongmat94.github.io/tinhthuehkd/>

## Các trang

| Trang | Nội dung |
| --- | --- |
| `index.html` | Máy tính thuế đầy đủ: đa ngành, so sánh 2 phương án, giảm 30% TNCN |
| `thue-shopee-tiktok.html` | Tính nhanh thuế bán hàng trên sàn TMĐT + số sàn khấu trừ tạm tính |
| `thue-cho-thue-nha.html` | Tính nhanh thuế cho thuê nhà, tài sản |
| `hoa-don-dien-tu-hkd-2026.html` | Hướng dẫn ngưỡng bắt buộc hóa đơn điện tử |
| `so-sanh-cach-tinh-thue-hkd-2026.html` | So sánh 2 phương pháp tính thuế TNCN |

## Trước khi sửa bất cứ thứ gì

Đọc **[project-rules/](project-rules/README.md)** — bộ luật bắt buộc cho mọi nhánh phát triển (cấu trúc thư mục, giao diện, cách tính thuế, trích dẫn văn bản pháp luật, quy trình nhánh và pull request).

## Chạy trên máy

Không cần cài đặt, không có bước build:

```bash
python3 -m http.server 8000
```

Rồi mở <http://localhost:8000>.

## Kiểm tra

```bash
python3 tests/check-structure.py
```

```bash
node tests/tax-engine.test.js
```

Hai kiểm tra này cũng tự chạy trên GitHub cho mọi nhánh và pull request.

## Miễn trừ trách nhiệm

Kết quả chỉ mang tính ước tính, tham khảo. Người nộp thuế cần đối chiếu với cơ quan thuế quản lý trực tiếp hoặc kế toán trước khi kê khai.
