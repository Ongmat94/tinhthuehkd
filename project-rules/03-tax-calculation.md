# 03. Quy tắc tính thuế

## Nguyên tắc

- **Số liệu** chỉ nằm trong `assets/js/tax-config.js`.
- **Công thức** chỉ nằm trong `assets/js/tax-engine.js`.
- **Trang** (`assets/js/pages/*.js`) chỉ đọc đầu vào, gọi `taxEngine`, rồi hiển thị kết quả. Trang không được tự nhân, chia ra số thuế.
- Kiểm tra tự động sẽ báo lỗi nếu file trong `assets/js/pages/` có số tiền cứng (ví dụ `1000000000`) hoặc tỷ lệ cứng (ví dụ `* 0.05`).
- Ngoại lệ duy nhất: **doanh thu ví dụ** của kịch bản mẫu (không phải số liệu thuế) đặt trong vùng `/* <du-lieu-mau> */ … /* </du-lieu-mau> */`. Không đặt ngưỡng, tỷ lệ hay thuế suất vào vùng này.

Hai hàm công khai của `taxEngine`:

| Hàm | Dùng khi |
| --- | --- |
| `calculate({ year, rows, expense, meal2027 })` | Tính đầy đủ: nhiều ngành, so sánh 2 phương án (trang chủ) |
| `quickRevenueTax({ revenue, industryId, year })` | Tính nhanh 1 ngành theo % doanh thu + số sàn/đơn vị chi trả khấu trừ tạm tính (trang con) |

## Công thức chuẩn hiện hành

Ký hiệu: **DT** = tổng doanh thu năm của tất cả ngành.

1. **DT ≤ 1 tỷ:** miễn thuế GTGT và TNCN, không bắt buộc hóa đơn điện tử.
2. **Thuế GTGT** (khi DT > 1 tỷ) = Σ (doanh thu từng ngành × tỷ lệ GTGT của ngành), tính trên **toàn bộ** doanh thu.
3. **Thuế TNCN – Phương án A (% doanh thu)** = Σ (doanh thu ngành − phần ngưỡng 1 tỷ được trừ) × tỷ lệ TNCN của ngành.
   - Ngưỡng 1 tỷ chỉ được trừ **một lần** cho cả hộ, ưu tiên trừ vào ngành có tỷ lệ TNCN cao nhất.
   - Ngành được miễn TNCN (suất ăn 2027) xếp cuối khi trừ ngưỡng.
4. **Thuế TNCN – Phương án B (lợi nhuận)** = max(0, DT ngoài cho thuê BĐS − chi phí hợp lệ) × thuế suất
   (15% nếu DT ≤ 3 tỷ; 17% nếu ≤ 50 tỷ; 20% nếu > 50 tỷ),
   cộng phần cho thuê BĐS (nếu có) = max(0, DT cho thuê − 1 tỷ) × 5%.
5. **Cho thuê bất động sản, tài sản:** không được tính theo lợi nhuận; không bắt buộc HĐĐT cho riêng phần này.
6. **Miễn TNCN suất ăn học đường/bệnh viện (từ 2027):** chỉ miễn phần TNCN của ngành nhóm 2 (ăn uống/F&B). Ở phương án B, phần miễn phân bổ theo tỷ trọng doanh thu nhóm 2.
7. **Giảm 30% thuế TNCN:** năm 2026–2027, khi 1 tỷ < DT ≤ 10 tỷ, áp dụng **sau** khi đã trừ phần được miễn. Cả 2 phương án đều được giảm.
8. **Quyền chọn phương án:**

   | Doanh thu năm | 2026 | 2027 |
   | --- | --- | --- |
   | > 1 – 3 tỷ | Chọn A hoặc B (B: 15%) | Chọn A hoặc B |
   | > 3 – 10 tỷ | Bắt buộc B (17%) | Chọn A hoặc B |
   | > 10 – 50 tỷ | Bắt buộc B (17%) | Bắt buộc B (17%) |
   | > 50 tỷ | Bắt buộc B (20%) | Bắt buộc B (20%) |
   | Chỉ cho thuê BĐS | Bắt buộc A | Bắt buộc A |

9. **Sàn TMĐT/đơn vị chi trả khấu trừ tạm tính** = doanh thu × (tỷ lệ GTGT + tỷ lệ TNCN), **không** trừ ngưỡng, **không** giảm 30%. Phần chênh lệch với nghĩa vụ thực tế được bù trừ/hoàn khi quyết toán.
10. **Làm tròn:** làm tròn đến đồng ở từng dòng tính (`Math.round`), rồi mới cộng.

Mỗi điểm trên phải có văn bản gốc tương ứng trong `taxConfig.legalDocs` (xem [04-legal-documents.md](04-legal-documents.md)).

## Khi luật thuế thay đổi

1. Tạo nhánh `law/<document-id>` (ví dụ `law/decree-150-2027`).
2. Thêm văn bản mới vào `taxConfig.legalDocs`.
3. Sửa số trong `taxConfig` (ngưỡng, tỷ lệ, năm áp dụng). Nếu luật mới chỉ áp dụng từ một năm nhất định, thêm điều kiện theo năm, **không xóa** quy định của năm cũ khi người dùng vẫn còn chọn năm đó.
4. Nếu công thức đổi: sửa `tax-engine.js` và cập nhật mục "Công thức chuẩn" ở file này.
5. Thêm ca kiểm tra vào `tests/tax-engine.test.js`: ít nhất 1 ca bình thường + 1 ca đúng ngưỡng (ví dụ đúng 1 tỷ, đúng 3 tỷ) + 1 ca vượt ngưỡng 1 đồng.
6. Cập nhật chữ ở các trang hướng dẫn, câu hỏi thường gặp và `lastmod` trong `sitemap.xml` cho trang bị ảnh hưởng.
7. Chạy kiểm tra (xem [06-git-workflow.md](06-git-workflow.md)).

## Thêm một ngành nghề mới

Thêm một mục vào `taxConfig.industries` với đủ các trường: `id` (không dấu, gạch dưới), `shortName`, `tableGroup`, `vat`, `pit`, `isRealEstate`, `isAgent`, `note`. Bảng tra cứu và danh sách chọn ngành ở trang chủ tự cập nhật theo.
