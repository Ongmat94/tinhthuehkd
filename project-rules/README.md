# Luật dự án TinhThueHKD

Thư mục này là **bộ luật bắt buộc** cho mọi nhánh phát triển dự án. Ai sửa code (người hay AI) đều phải đọc trước khi bắt đầu, và mọi pull request phải tuân theo.

> Lưu ý: "luật dự án" ở đây là **quy tắc làm việc của dự án** (cách đặt file, cách viết code, cách tính thuế, cách trích dẫn). Văn bản pháp luật về thuế được quản lý theo [04-legal-documents.md](04-legal-documents.md).

## 7 luật vàng (vi phạm là không được gộp vào nhánh chính)

1. **Một nguồn số liệu thuế duy nhất.** Ngưỡng doanh thu, tỷ lệ %, thuế suất, ưu đãi chỉ nằm trong `assets/js/tax-config.js`. Không trang nào được viết lại các con số này.
2. **Một bộ máy tính duy nhất.** Mọi phép tính thuế đi qua `assets/js/tax-engine.js`. Cùng một đầu vào thì mọi trang phải ra cùng một số.
3. **Một nguồn màu duy nhất.** Mã màu (`#hex`, `rgb()`, `rgba()`) chỉ được khai báo trong `assets/css/tokens.css`.
4. **Không viết CSS/JS nội tuyến trong HTML.** Không `<style>`, không `style="..."`, không `onclick="..."`, không `<script>` có code bên trong (trừ khối JSON-LD cho SEO).
5. **Sửa cách tính thì phải có bài kiểm tra.** Mọi thay đổi trong `tax-config.js` hoặc `tax-engine.js` phải thêm hoặc cập nhật ca kiểm tra trong `tests/tax-engine.test.js`.
6. **Mọi quy định đều phải dẫn nguồn văn bản gốc** (số hiệu, ngày hiệu lực, đường link chính thức).
7. **Kiểm tra tự động phải xanh** trước khi gộp nhánh (xem [06-git-workflow.md](06-git-workflow.md)).

## Mục lục

| File | Nội dung |
| --- | --- |
| [01-folder-structure.md](01-folder-structure.md) | File nào đặt ở đâu, đặt tên thế nào |
| [02-ui-design.md](02-ui-design.md) | Bảng màu, phông chữ, thành phần giao diện |
| [03-tax-calculation.md](03-tax-calculation.md) | Công thức chuẩn, cách thêm ngành/ngưỡng mới |
| [04-legal-documents.md](04-legal-documents.md) | Cách trích dẫn và cập nhật văn bản pháp luật |
| [05-new-pages-and-seo.md](05-new-pages-and-seo.md) | Thêm trang mới, SEO, sitemap |
| [06-git-workflow.md](06-git-workflow.md) | Đặt tên nhánh, commit, pull request, kiểm tra tự động |
| [templates/new-page.html](templates/new-page.html) | File mẫu để tạo trang mới |

## Thứ tự ưu tiên khi có mâu thuẫn

1. Văn bản pháp luật chính thức (nguồn gốc của mọi con số)
2. Thư mục `project-rules/` này
3. Code hiện có

Nếu code đang chạy trái với luật ở đây, sửa code cho đúng luật, không sửa luật cho khớp code.

## Sửa luật

Muốn thay đổi một luật: mở pull request riêng chỉ sửa file trong `project-rules/`, ghi rõ lý do. Không gộp việc đổi luật chung với việc sửa tính năng.
