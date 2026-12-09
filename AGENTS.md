# Chỉ dẫn cho trợ lý AI (Claude, Copilot, Codex…)

Dự án có bộ luật bắt buộc trong thư mục `project-rules/`. **Đọc `project-rules/README.md` trước khi sửa bất kỳ file nào**, rồi đọc file luật liên quan tới việc đang làm:

- Sửa giao diện, màu, CSS → `project-rules/02-ui-design.md`
- Sửa số liệu hoặc cách tính thuế → `project-rules/03-tax-calculation.md` (bắt buộc thêm ca kiểm tra)
- Thêm/sửa văn bản pháp luật → `project-rules/04-legal-documents.md`
- Thêm trang mới → `project-rules/05-new-pages-and-seo.md` và file mẫu `project-rules/templates/new-page.html`
- Tạo nhánh, commit, pull request → `project-rules/06-git-workflow.md`

Tóm tắt những điều không được làm:

- Không viết số thuế (ngưỡng, tỷ lệ) ngoài `assets/js/tax-config.js`.
- Không tính thuế ngoài `assets/js/tax-engine.js`.
- Không viết mã màu ngoài `assets/css/tokens.css`.
- Không dùng `<style>`, `style="..."`, `onclick="..."` hay `<script>` có code bên trong HTML (trừ JSON-LD).
- Không đổi tên, di chuyển hoặc xóa trang HTML đã đăng; không đụng `googled2ab40c96672bdc9.html`.
- Không commit thẳng vào `main`.

Sau khi sửa, chạy `python3 tests/check-structure.py` và `node tests/tax-engine.test.js` (hoặc mở `tests/index.html`), và chỉ báo xong khi cả hai đều đạt.
