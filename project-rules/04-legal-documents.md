# 04. Văn bản pháp luật & trích dẫn nguồn

Công cụ tính thuế chỉ đáng tin khi mọi con số đều truy được về văn bản gốc.

## Danh mục văn bản

Danh mục chuẩn nằm trong `taxConfig.legalDocs` (`assets/js/tax-config.js`) và được hiển thị ở mục "Căn cứ pháp lý" trên trang chủ. Mỗi mục gồm:

- `code`: số thứ tự + số hiệu văn bản, ví dụ `5. Nghị định 141/2026/NĐ-CP`
- `desc`: văn bản quy định điều gì (1 câu), kèm ngày hiệu lực nếu quan trọng
- `url`: đường link tới văn bản

## Luật trích dẫn

1. **Ưu tiên nguồn chính thức**, theo thứ tự: `vanban.chinhphu.vn` → `xaydungchinhsach.chinhphu.vn` / `baochinhphu.vn` → trang của Bộ Tài chính, Tổng cục Thuế → trang tra cứu luật tư nhân (thuvienphapluat, luatvietnam) khi chưa có bản chính thức.
2. **Ghi đúng số hiệu đầy đủ** (`Nghị định 68/2026/NĐ-CP`, không viết tắt `NĐ 68`) ở lần nhắc đầu tiên trong mỗi trang.
3. **Ghi ngày hiệu lực** khi quy định chỉ áp dụng từ một thời điểm (ví dụ "hiệu lực từ 01/07/2026").
4. **Văn bản chưa có toàn văn chính thức** (mới thông qua, chưa đăng công báo): được dùng nguồn báo chí chính thống, nhưng phải ghi rõ trong `desc` và thay link khi có toàn văn.
5. **Trang con nhắc tới văn bản nào thì có link tới văn bản đó** trong mục "Căn cứ pháp lý" của trang.
6. **Liên kết ra ngoài** luôn có `target="_blank" rel="noopener noreferrer"`.
7. **Không chép nguyên văn dài** từ trang tra cứu luật tư nhân; tóm tắt bằng lời của mình và dẫn link.

## Rà soát định kỳ

- Mỗi khi có văn bản mới về thuế hộ kinh doanh: làm theo mục "Khi luật thuế thay đổi" trong [03-tax-calculation.md](03-tax-calculation.md).
- Mỗi quý: mở lại toàn bộ link văn bản, thay link hỏng, cập nhật văn bản bị thay thế hoặc hết hiệu lực.
- Văn bản bị thay thế: không xóa ngay nếu còn năm tính thuế dùng tới; ghi chú "đã được thay thế bởi …".

## Miễn trừ trách nhiệm

Mọi trang phải có hộp miễn trừ trách nhiệm ở chân trang, nói rõ kết quả chỉ để tham khảo và người dùng cần đối chiếu với cơ quan thuế.
