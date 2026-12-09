/**
 * =========================================================================
 * TRANG CHO THUÊ NHÀ, TÀI SẢN (thue-cho-thue-nha.html)
 * Cần nạp trước: assets/js/tax-config.js, assets/js/tax-engine.js
 * Mọi con số (ngưỡng, tỷ lệ) lấy từ taxConfig — không viết số cứng ở đây.
 * =========================================================================
 */
(function () {
  'use strict';

  const INDUSTRY_ID = 'real_estate';

  const $ = id => document.getElementById(id);
  const fmt = n => taxEngine.formatVND(n);
  const fmtNum = n => Math.round(n).toLocaleString('vi-VN');

  function calcRentTax() {
    const monthly = Number($('rent').value.replace(/\D/g, ''));
    if (!monthly) { alert('Vui lòng nhập tiền cho thuê hàng tháng!'); return; }

    const yearly = monthly * Number($('months').value);
    const r = taxEngine.quickRevenueTax({ revenue: yearly, industryId: INDUSTRY_ID });

    $('yearlyRev').textContent = fmt(yearly);
    $('statusBadge').innerHTML = r.isExempt
      ? '<span class="status-badge status-badge--free">Doanh thu năm từ 1 tỷ trở xuống — Không phải nộp thuế</span>'
      : '<span class="status-badge status-badge--tax">Doanh thu năm trên 1 tỷ — Thuộc diện nộp thuế</span>';
    $('vatVal').textContent = fmt(r.vat);
    $('pitRawVal').textContent = fmt(r.pitRaw);
    $('pitCutLabel').textContent = (!r.isExempt && !r.isReduced30)
      ? 'Giảm 30% thuế TNCN (không áp dụng, doanh thu > 10 tỷ):'
      : 'Giảm 30% thuế TNCN (năm 2026–2027):';
    $('pitCutVal').textContent = r.pitDiscount > 0 ? '-' + fmt(r.pitDiscount) : '0 đ';
    $('pitVal').textContent = fmt(r.pitFinal);
    $('totalTax').textContent = fmt(r.total);

    $('result').classList.remove('hidden');
  }

  $('rent').addEventListener('input', e => {
    const val = e.target.value.replace(/\D/g, '');
    e.target.value = val ? fmtNum(Number(val)) : '';
  });
  $('btnCalc').addEventListener('click', calcRentTax);
})();
