# 06. Quy trình nhánh, commit & pull request

## Nhánh

- `main` là nhánh chính, GitHub Pages xuất bản trực tiếp từ đây. **Không commit thẳng vào `main`.**
- Mỗi việc một nhánh. Tên nhánh **bằng tiếng Anh**, viết thường, nối bằng gạch ngang, bắt đầu bằng tiền tố theo loại việc:

| Tiền tố | Dùng cho | Ví dụ |
| --- | --- | --- |
| `fix/` | Sửa lỗi | `fix/rental-exempt-threshold` |
| `feat/` | Tính năng, công cụ mới | `feat/transport-tax-tool` |
| `law/` | Cập nhật theo văn bản pháp luật mới | `law/decree-150-2027` |
| `content/` | Sửa chữ, thêm bài hướng dẫn | `content/e-invoice-faq` |
| `ui/` | Chỉ đổi giao diện | `ui/mobile-menu` |
| `rules/` | Sửa bộ luật trong `project-rules/` | `rules/image-guidelines` |

## Commit

- Viết tiếng Việt có dấu, câu đầu ≤ 72 ký tự, bắt đầu bằng động từ: `Sửa trang cho thuê nhà trừ ngưỡng 1 tỷ`.
- Mỗi commit một việc. Không gộp đổi giao diện với đổi cách tính.

## Pull request

1. Mở pull request vào `main`, điền đủ danh sách kiểm tra trong mẫu (`.github/pull_request_template.md`).
2. Kiểm tra tự động (GitHub Actions `Kiểm tra luật dự án`) phải **xanh**.
3. Đổi cách tính thuế: ghi rõ trong mô tả "trước – sau" với ít nhất một ví dụ số.
4. Gộp bằng "Squash and merge" để lịch sử `main` gọn.

## Chạy kiểm tra trên máy

```bash
python3 tests/check-structure.py
```

```bash
node tests/tax-engine.test.js
```

Không có Node: mở `tests/index.html` trên trình duyệt (qua một máy chủ tĩnh, ví dụ `python3 -m http.server`) để xem kết quả.

## Bảo vệ nhánh chính (làm một lần trên GitHub)

Vào **Settings → Branches → Add branch ruleset** cho `main`:

- Bật "Require a pull request before merging".
- Bật "Require status checks to pass" và chọn kiểm tra `Kiểm tra luật dự án`.

Có bước này thì nhánh vi phạm luật sẽ không gộp được vào `main`.
