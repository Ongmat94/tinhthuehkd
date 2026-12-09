/**
 * =========================================================================
 * KIỂM TRA BỘ MÁY TÍNH THUẾ
 * Chạy bằng Node:      node tests/tax-engine.test.js
 * Chạy trên trình duyệt: mở tests/index.html
 *
 * Luật: mỗi thay đổi số liệu/công thức phải thêm hoặc sửa ca ở đây
 * (xem project-rules/03-tax-calculation.md). Số mong đợi tính tay, KHÔNG chép
 * từ kết quả của chính bộ máy.
 * =========================================================================
 */
(function (root) {
  'use strict';

  const isNode = typeof module === 'object' && module.exports;
  const taxEngine = isNode ? require('../assets/js/tax-engine.js') : root.taxEngine;

  const TY = 1000000000;

  // [tên ca, hàm trả về giá trị thực tế, giá trị mong đợi]
  const cases = [
    // ---- Ngưỡng 1 tỷ ----
    ['DT đúng 1 tỷ → miễn thuế',
      () => taxEngine.calculate({ year: 2026, rows: [{ industryId: 'goods', revenue: TY }], expense: 0 }).optimalTax, 0],
    ['DT 1 tỷ + 1 đồng → nhóm 2',
      () => taxEngine.calculate({ year: 2026, rows: [{ industryId: 'goods', revenue: TY + 1 }], expense: 0 }).groupCode, 2],

    // ---- Kịch bản mẫu ở trang chủ ----
    // Hàng hóa 1,5 tỷ + dịch vụ 1 tỷ: GTGT 15tr + 50tr = 65tr; TNCN trừ 1 tỷ vào dịch vụ (2%) → 1,5 tỷ × 0,5% = 7,5tr × 70% = 5,25tr
    ['Đa ngành 2,5 tỷ (2026) → 70.250.000',
      () => taxEngine.calculate({ year: 2026, rows: [{ industryId: 'goods', revenue: 1.5 * TY }, { industryId: 'service', revenue: TY }], expense: 1.8 * TY }).optimalTax, 70250000],
    // F&B 5 tỷ: GTGT 150tr; bắt buộc lợi nhuận 17% × 1,2 tỷ = 204tr × 70% = 142,8tr
    ['Nhà hàng F&B 5 tỷ (2026) → 292.800.000',
      () => taxEngine.calculate({ year: 2026, rows: [{ industryId: 'production', revenue: 5 * TY }], expense: 3.8 * TY }).optimalTax, 292800000],
    // Hàng hóa 15 tỷ: GTGT 150tr; 17% × 2,5 tỷ = 425tr, không giảm 30%
    ['Doanh thu 15 tỷ → không giảm 30%, 575.000.000',
      () => taxEngine.calculate({ year: 2026, rows: [{ industryId: 'goods', revenue: 15 * TY }], expense: 12.5 * TY }).optimalTax, 575000000],

    // ---- Quyền chọn phương án ----
    ['DT đúng 3 tỷ (2026) → được chọn',
      () => taxEngine.calculate({ year: 2026, rows: [{ industryId: 'goods', revenue: 3 * TY }], expense: 0 }).canChoose, true],
    ['DT 3 tỷ + 1 đồng (2026) → bắt buộc lợi nhuận',
      () => taxEngine.calculate({ year: 2026, rows: [{ industryId: 'goods', revenue: 3 * TY + 1 }], expense: 0 }).optimalKey, 'profit'],
    ['DT 5 tỷ (2027) → được chọn',
      () => taxEngine.calculate({ year: 2027, rows: [{ industryId: 'goods', revenue: 5 * TY }], expense: 0 }).canChoose, true],

    // ---- Cho thuê nhà ----
    // 1,8 tỷ: GTGT 90tr; TNCN 5% × 0,8 tỷ = 40tr × 70% = 28tr
    ['Cho thuê nhà 1,8 tỷ → 118.000.000',
      () => taxEngine.quickRevenueTax({ revenue: 1.8 * TY, industryId: 'real_estate' }).total, 118000000],
    ['Cho thuê nhà 1,8 tỷ (trang chủ) → 118.000.000',
      () => taxEngine.calculate({ year: 2026, rows: [{ industryId: 'real_estate', revenue: 1.8 * TY }], expense: 0 }).optimalTax, 118000000],
    // 12 tỷ: GTGT 600tr; TNCN 5% × 11 tỷ = 550tr, không giảm
    ['Cho thuê nhà 12 tỷ → 1.150.000.000',
      () => taxEngine.quickRevenueTax({ revenue: 12 * TY, industryId: 'real_estate' }).total, 1150000000],
    ['Cho thuê nhà 0,96 tỷ → 0',
      () => taxEngine.quickRevenueTax({ revenue: 0.96 * TY, industryId: 'real_estate' }).total, 0],

    // ---- Bán hàng trên sàn ----
    // 2 tỷ hàng hóa: GTGT 20tr; TNCN 0,5% × 1 tỷ = 5tr × 70% = 3,5tr
    ['Shopee hàng hóa 2 tỷ → 23.500.000',
      () => taxEngine.quickRevenueTax({ revenue: 2 * TY, industryId: 'goods' }).total, 23500000],
    ['Shopee hàng hóa 2 tỷ → sàn khấu trừ 30.000.000',
      () => taxEngine.quickRevenueTax({ revenue: 2 * TY, industryId: 'goods' }).withheld, 30000000],

    // ---- Miễn suất ăn 2027 ----
    // F&B 2 tỷ + hàng 2 tỷ: GTGT 60tr + 20tr; TNCN: trừ 1 tỷ vào hàng (ngành không miễn) → 1 tỷ × 0,5% = 5tr;
    // F&B 2 tỷ × 1,5% = 30tr được miễn; 5tr × 70% = 3,5tr → 83,5tr
    ['Suất ăn 2027: chỉ miễn phần F&B → 83.500.000',
      () => taxEngine.calculate({ year: 2027, rows: [{ industryId: 'production', revenue: 2 * TY }, { industryId: 'goods', revenue: 2 * TY }], expense: 3.5 * TY, meal2027: true }).optimalTax, 83500000],
    ['Suất ăn 2027: không có F&B thì không miễn gì',
      () => taxEngine.calculate({ year: 2027, rows: [{ industryId: 'goods', revenue: 2 * TY }], expense: 0, meal2027: true }).optimalTax, 23500000],

    // ---- Diễn giải ----
    ['Dòng 0đ đứng trước: số dòng TNCN khớp số dòng GTGT',
      () => taxEngine.calculate({ year: 2026, rows: [{ industryId: 'goods', revenue: 0 }, { industryId: 'service', revenue: 2 * TY }], expense: 0 })
        .breakdown.filter(b => /Dòng/.test(b.title)).map(b => b.title.match(/Dòng (\d+)/)[1]).join(','), '2,2']
  ];

  function run() {
    const lines = [];
    let failed = 0;
    cases.forEach(([name, fn, expected]) => {
      let actual;
      try { actual = fn(); } catch (e) { actual = 'LỖI: ' + e.message; }
      const ok = actual === expected;
      if (!ok) failed++;
      lines.push((ok ? 'ĐẠT   ' : 'TRƯỢT ') + name + (ok ? '' : '  (mong đợi ' + expected + ', nhận ' + actual + ')'));
    });
    lines.push('');
    lines.push(failed ? failed + '/' + cases.length + ' ca TRƯỢT' : 'Tất cả ' + cases.length + ' ca đều ĐẠT');
    return { failed, total: cases.length, lines };
  }

  if (isNode) {
    const r = run();
    console.log(r.lines.join('\n'));
    process.exit(r.failed ? 1 : 0);
  } else {
    root.runTaxTests = run;
  }
})(this);
