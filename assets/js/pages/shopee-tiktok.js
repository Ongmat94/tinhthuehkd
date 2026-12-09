/**
 * =========================================================================
 * TRANG SHOPEE / TIKTOK SHOP (thue-shopee-tiktok.html)
 * Cần nạp trước: assets/js/tax-config.js, assets/js/tax-engine.js
 * Mọi con số (ngưỡng, tỷ lệ) lấy từ taxConfig — không viết số cứng ở đây.
 * =========================================================================
 */
(function () {
  'use strict';

  const t = taxConfig.thresholds;
  const INDUSTRY_IDS = ['goods', 'service']; // 2 nhóm ngành hay gặp khi bán trên sàn

  const $ = id => document.getElementById(id);
  const fmt = n => taxEngine.formatVND(n);
  const pct = r => (r * 100).toLocaleString('vi-VN');
  const fmtNum = n => Math.round(n).toLocaleString('vi-VN');

  function renderIndustryOptions() {
    $('type').innerHTML = INDUSTRY_IDS.map(id => {
      const ind = taxEngine.getIndustry(id);
      const label = ind.shortName.replace(/^\d+\.\s*/, '');
      return '<option value="' + id + '">' + label + ' (' + pct(ind.vat) + '% GTGT + ' + pct(ind.pit) + '% TNCN = ' + pct(ind.vat + ind.pit) + '%)</option>';
    }).join('');
  }

  function calcTax() {
    const raw = Number($('revenue').value.replace(/\D/g, ''));
    if (!raw) { alert('Vui lòng nhập doanh thu!'); return; }

    const perMonth = $('period').value === 'month';
    const div = perMonth ? 12 : 1;
    const unit = perMonth ? 'tháng' : 'năm';
    const yearly = perMonth ? raw * 12 : raw;

    const r = taxEngine.quickRevenueTax({ revenue: yearly, industryId: $('type').value });
    const ind = r.industry;

    $('vatRate').textContent = pct(ind.vat);
    $('pitRate').textContent = pct(ind.pit);
    $('pitCutText').textContent = r.isReduced30 || r.isExempt ? 'đã giảm 30%' : 'không giảm 30% vì doanh thu > 10 tỷ';
    $('yearlyRev').textContent = fmt(yearly);
    $('vatVal').textContent = fmt(r.vat / div);
    $('pitVal').textContent = fmt(r.pitFinal / div);
    $('totalTax').textContent = fmt(r.total / div);
    $('totalLabel').textContent = perMonth ? 'Tổng thuế ước tính / tháng (bình quân):' : 'Tổng thuế ước tính / năm:';

    // Sàn khấu trừ theo từng giao dịch trên toàn bộ doanh thu (chưa trừ ngưỡng, chưa giảm 30%)
    const withheld = r.withheld / div;
    const diff = withheld - r.total / div;
    $('withholdNote').innerHTML = '<strong>Sàn TMĐT khấu trừ tạm tính:</strong> ' + fmt(withheld) + ' / ' + unit +
      ' (' + pct(ind.vat) + '% GTGT + ' + pct(ind.pit) + '% TNCN trên toàn bộ doanh thu, chưa trừ ngưỡng 1 tỷ, chưa giảm 30%).' +
      (diff > 0 ? ' Phần sàn khấu trừ cao hơn nghĩa vụ thực tế (khoảng ' + fmt(diff) + ' / ' + unit + ') được bù trừ hoặc hoàn khi quyết toán.' : '');

    const badge = $('statusBadge');
    const note = $('methodNote');
    if (r.isExempt) {
      badge.innerHTML = '<span class="status-badge status-badge--free">Từ 1 tỷ/năm trở xuống — Không phải nộp thuế GTGT &amp; TNCN</span>';
      note.innerHTML = 'Theo Nghị định 141/2026/NĐ-CP, doanh thu từ 1 tỷ đồng/năm trở xuống không phải nộp thuế GTGT, TNCN (chỉ thông báo doanh thu thực tế với cơ quan thuế). Trường hợp sàn TMĐT đã khấu trừ thuế theo giao dịch, người nộp thuế thực hiện thủ tục hoàn/quyết toán theo quy định.';
    } else {
      badge.innerHTML = '<span class="status-badge status-badge--tax">Vượt ngưỡng 1 tỷ/năm — Thuộc diện nộp thuế</span>';
      if (yearly <= t.group2Max) {
        note.innerHTML = '<strong>Doanh thu trên 1 tỷ – 3 tỷ/năm:</strong> Số liệu trên tính theo phương pháp % doanh thu. Khi tự kê khai, bạn được chọn tính thuế TNCN theo % doanh thu hoặc theo thu nhập tính thuế (Doanh thu − Chi phí hợp lý) — dùng <a href="./">Máy tính thuế HKD</a> để so sánh.';
      } else if (yearly <= t.pitReductionMax) {
        note.innerHTML = '<strong>Doanh thu trên 3 tỷ – 10 tỷ/năm:</strong> Năm 2026 bắt buộc tính thuế TNCN theo thu nhập tính thuế (Doanh thu − Chi phí hợp lý, thuế suất ' + pct(taxConfig.profitRates.group3) + '%), nên số TNCN ở trên chỉ để tham khảo. Từ năm 2027 được chọn thêm phương pháp % doanh thu. Dùng <a href="./">Máy tính thuế HKD</a> để tính theo lợi nhuận.';
      } else {
        note.innerHTML = '<strong>Doanh thu trên 10 tỷ/năm:</strong> Bắt buộc tính thuế TNCN theo thu nhập tính thuế (Doanh thu − Chi phí hợp lý), nên số TNCN ở trên chỉ để tham khảo. Dùng <a href="./">Máy tính thuế HKD</a> để tính theo lợi nhuận.';
      }
    }

    $('result').classList.remove('hidden');
  }

  renderIndustryOptions();
  $('revenue').addEventListener('input', e => {
    const val = e.target.value.replace(/\D/g, '');
    e.target.value = val ? fmtNum(Number(val)) : '';
  });
  $('btnCalc').addEventListener('click', calcTax);
})();
