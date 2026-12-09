/**
 * =========================================================================
 * TAX CONFIG — NGUỒN SỐ LIỆU THUẾ DUY NHẤT CỦA DỰ ÁN
 * Ngưỡng doanh thu, tỷ lệ % theo ngành, thuế suất lợi nhuận, ưu đãi giảm
 * thuế và danh mục văn bản pháp luật gốc.
 *
 * Luật: KHÔNG viết lại các con số này ở bất kỳ file nào khác. Mọi trang
 * phải đọc từ taxConfig. Sửa số ở đây thì phải sửa/ thêm bài kiểm tra trong
 * tests/tax-engine.test.js. Xem project-rules/03-tax-calculation.md.
 * =========================================================================
 */
(function (root) {
  'use strict';

  const taxConfig = {
    defaultYear: 2026, // Năm mặc định cho các trang không có nút chọn năm
    thresholds: {
      exempt: 1000000000,           // 1 tỷ VNĐ
      group2Max: 3000000000,        // 3 tỷ VNĐ
      pitReductionMax: 10000000000, // 10 tỷ VNĐ
      group3Max: 50000000000        // 50 tỷ VNĐ
    },
    pitReduction: {
      rate: 0.30,
      years: [2026, 2027]
    },
    profitRates: {
      group2: 0.15,
      group3: 0.17,
      group4: 0.20
    },
    mealExemptIndustryId: 'production', // Ngành được miễn TNCN suất ăn học đường/bệnh viện từ 2027
    industries: [
      {
        id: 'goods',
        shortName: '1. Phân phối, cung cấp hàng hóa (bán lẻ, online, tạp hóa)',
        tableGroup: 'Nhóm 1: Phân phối, cung cấp hàng hóa (bán lẻ, online, tạp hóa)',
        vat: 0.01,
        pit: 0.005,
        isRealEstate: false,
        isAgent: false,
        note: 'Áp dụng đủ quy tắc 4 nhóm; được chọn tính theo lợi nhuận hoặc % doanh thu nếu thuộc ngưỡng.'
      },
      {
        id: 'production',
        shortName: '2. Sản xuất, vận tải, dịch vụ gắn hàng hóa, F&B, XD bao thầu NVL',
        tableGroup: 'Nhóm 2: Sản xuất, vận tải, dịch vụ gắn với hàng hóa, ăn uống/F&B, XD có bao thầu NVL',
        vat: 0.03,
        pit: 0.015,
        isRealEstate: false,
        isAgent: false,
        note: 'Bao gồm nhà hàng, quán ăn, gia công, sửa chữa xe/máy móc.'
      },
      {
        id: 'service',
        shortName: '3. Dịch vụ, XD không bao thầu NVL, lưu trú/khách sạn, spa, tư vấn',
        tableGroup: 'Nhóm 3: Dịch vụ, xây dựng không bao thầu NVL, lưu trú/khách sạn, spa, tư vấn',
        vat: 0.05,
        pit: 0.02,
        isRealEstate: false,
        isAgent: false,
        note: 'Lưu trú ngắn ngày (khách sạn, homestay) thuộc nhóm này (TNCN 2%), khác cho thuê nhà dài hạn.'
      },
      {
        id: 'other',
        shortName: '4. Hoạt động kinh doanh khác',
        tableGroup: 'Nhóm 4: Hoạt động kinh doanh khác',
        vat: 0.02,
        pit: 0.01,
        isRealEstate: false,
        isAgent: false,
        note: 'Các hoạt động sản xuất, dịch vụ khác chưa liệt kê ở nhóm 1, 2, 3.'
      },
      {
        id: 'digital',
        shortName: '5. Dịch vụ nội dung thông tin số (game, quảng cáo số, giải trí số)',
        tableGroup: 'Nhóm 5A: Dịch vụ nội dung thông tin số (game, quảng cáo số, giải trí số)',
        vat: 0.05,
        pit: 0.05,
        isRealEstate: false,
        isAgent: false,
        note: 'Áp dụng đủ quy tắc 4 nhóm doanh thu.'
      },
      {
        id: 'real_estate',
        shortName: '6. Cho thuê bất động sản, tài sản (Ngoại lệ: không tính lợi nhuận)',
        tableGroup: 'Nhóm 5B: Cho thuê bất động sản, tài sản (trừ dịch vụ lưu trú)',
        vat: 0.05,
        pit: 0.05,
        isRealEstate: true,
        isAgent: false,
        note: 'NGOẠI LỆ: Không tính theo lợi nhuận (15%/17%/20%), không bắt buộc HĐĐT cho riêng phần cho thuê BĐS.'
      },
      {
        id: 'agent',
        shortName: '7. Đại lý bảo hiểm, xổ số, bán hàng đa cấp (Miễn GTGT)',
        tableGroup: 'Nhóm 6: Đại lý bảo hiểm, xổ số, bán hàng đa cấp',
        vat: 0,
        pit: 0.05,
        isRealEstate: false,
        isAgent: true,
        note: 'Không chịu thuế GTGT (0%). Tổ chức chi trả thường khấu trừ thuế TNCN tại nguồn.'
      }
    ],
    legalDocs: [
      {
        code: '1. Nghị quyết 198/2025/QH15',
        desc: 'Bãi bỏ thuế khoán và chấm dứt thu lệ phí môn bài đối với hộ kinh doanh từ 01/01/2026.',
        url: 'https://luatvietnam.vn/doanh-nghiep/nghi-quyet-198-2025-qh15-cua-quoc-hoi-ve-mot-so-co-che-chinh-sach-dac-biet-phat-trien-kinh-te-tu-nhan-400419-d1.html'
      },
      {
        code: '2. Thông tư 152/2025/TT-BTC',
        desc: 'Hướng dẫn chế độ sổ sách kế toán cho hộ kinh doanh, cá nhân kinh doanh.',
        url: 'https://vanban.chinhphu.vn/?pageid=27160&docid=216533'
      },
      {
        code: '3. Nghị định 68/2026/NĐ-CP',
        desc: 'Khung chính sách thuế & quản lý thuế HKD: phương pháp tính thuế, chi phí được trừ, thuế suất lợi nhuận 15%/17%/20%.',
        url: 'https://vanban.chinhphu.vn/?pageid=27160&docid=217111'
      },
      {
        code: '4. Luật số 09/2026/QH16',
        desc: 'Luật sửa đổi Luật Thuế TNCN, Luật Thuế GTGT năm 2026.',
        url: 'https://thuvienphapluat.vn/van-ban/Thue-Phi-Le-Phi/Luat-sua-doi-Luat-Thue-thu-nhap-ca-nhan-Luat-Thue-gia-tri-gia-tang-2026-703956.aspx'
      },
      {
        code: '5. Nghị định 141/2026/NĐ-CP',
        desc: 'Nâng ngưỡng doanh thu không phải chịu thuế GTGT, TNCN và ngưỡng bắt buộc HĐĐT lên 1 tỷ đồng/năm.',
        url: 'https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-dinh-so-141-2026-nd-cp-nang-nguong-doanh-thu-khong-phai-chiu-thue-len-1-ty-dong-119260504154326455.htm'
      },
      {
        code: '6. Nghị quyết 43/2026/QH16',
        desc: 'Chính sách giảm 30% số thuế TNCN phải nộp năm 2026–2027 (áp dụng doanh thu ≤ 10 tỷ/năm).',
        url: 'https://vanban.chinhphu.vn/?pageid=27160&docid=219330'
      },
      {
        code: '7. Nghị định 398/2026/NĐ-CP',
        desc: 'Quy định chi tiết thi hành chính sách giảm 30% thuế TNCN, thuế TNDN cho cá nhân và doanh nghiệp.',
        url: 'https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-dinh-398-2026-nd-cp-ve-giam-thue-thu-nhap-ca-nhan-thue-thu-nhap-doanh-nghiep-doi-voi-ca-nhan-va-doanh-nghiep-119261031044659307.htm'
      },
      {
        code: '8. Luật sửa đổi Luật Thuế TNDN, TNCN (20/11/2026)',
        desc: 'Mở rộng quyền chọn tính TNCN theo % doanh thu đến ngưỡng 10 tỷ/năm và miễn TNCN suất ăn học đường/bệnh viện (áp dụng từ 2027).',
        url: 'https://baochinhphu.vn/nang-nguong-doanh-thu-mien-thue-cu-hich-cho-ho-va-ca-nhan-kinh-doanh-102261126111704031.htm'
      }
    ]
  };

  if (typeof module === 'object' && module.exports) module.exports = taxConfig;
  else root.taxConfig = taxConfig;
})(this);
