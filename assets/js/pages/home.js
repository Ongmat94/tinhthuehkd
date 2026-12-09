/**
 * =========================================================================
 * TRANG CHỦ (index.html) — GIAO DIỆN & TƯƠNG TÁC
 * Cần nạp trước: assets/js/tax-config.js, assets/js/tax-engine.js
 * =========================================================================
 */
(function () {
  'use strict';

  // Nội dung riêng của trang: kịch bản mẫu & câu hỏi thường gặp.
  // Số tiền trong vùng <du-lieu-mau> là DOANH THU VÍ DỤ do người dùng nhập, không phải số liệu thuế,
  // nên được bộ kiểm tra luật bỏ qua. Số liệu thuế thật chỉ nằm trong tax-config.js.
  /* <du-lieu-mau> */
  const pageContent = {
      defaultPresetId: 'multi_25b',
      newRowRevenue: 500000000, // doanh thu gợi ý khi bấm "+ Thêm ngành nghề"
      presets: [
        {
          id: 'under_1b',
          label: 'Dưới 1 tỷ (800tr)',
          year: 2026,
          rows: [{ industryId: 'goods', revenue: 800000000 }],
          expense: 560000000,
          meal2027: false
        },
        {
          id: 'multi_25b',
          label: 'Đa ngành (2.5 tỷ)',
          year: 2026,
          rows: [
            { industryId: 'goods', revenue: 1500000000 },
            { industryId: 'service', revenue: 1000000000 }
          ],
          expense: 1800000000,
          meal2027: false
        },
        {
          id: 'fnb_5b',
          label: 'Nhà hàng F&B (5 tỷ)',
          year: 2026,
          rows: [{ industryId: 'production', revenue: 5000000000 }],
          expense: 3800000000,
          meal2027: false
        },
        {
          id: 'rental_18b',
          label: 'Cho thuê nhà (1.8 tỷ)',
          year: 2026,
          rows: [{ industryId: 'real_estate', revenue: 1800000000 }],
          expense: 0,
          meal2027: false
        },
        {
          id: 'large_15b',
          label: 'Doanh thu lớn (15 tỷ)',
          year: 2026,
          rows: [{ industryId: 'goods', revenue: 15000000000 }],
          expense: 12500000000,
          meal2027: false
        }
      ],
      faqs: [
        {
          q: '1. Tại sao kết quả tính ở đây có thể khác với số thuế thực tế khi đi nộp?',
          a: 'Công cụ tính dựa trên con số bạn tự nhập. Trên thực tế, số thuế có thể chênh lệch do 4 nguyên nhân chính: (1) Một số khoản chi phí bạn nhập không có hóa đơn hợp lệ nên bị cơ quan thuế loại ra; (2) Chọn sai nhóm ngành nghề thực tế; (3) Sàn thương mại điện tử hoặc đối tác đã khấu trừ một phần thuế tại nguồn; (4) Phát sinh các sắc thuế đặc thù khác (như Thuế Tiêu thụ đặc biệt, Tài nguyên) hoặc tiền chậm nộp.'
        },
        {
          q: '2. Khi nào nên chọn tính thuế theo % Doanh thu, khi nào nên chọn theo Lợi nhuận?',
          a: 'Hãy chọn theo Lợi nhuận (15%/17%) nếu biên lợi nhuận của bạn mỏng (chi phí chiếm trên 75–85% doanh thu) VÀ bạn có đầy đủ hóa đơn đầu vào hợp lệ. Ngược lại, hãy chọn theo % Doanh thu nếu bạn mua hàng từ nguồn nhỏ lẻ khó lấy hóa đơn đỏ, biên lợi nhuận cao, hoặc muốn thủ tục kê khai đơn giản, ít rủi ro bị xuất toán chi phí.'
        },
        {
          q: '3. Chi phí như thế nào mới được cơ quan thuế chấp nhận trừ khi tính theo Lợi nhuận?',
          a: 'Chi phí được trừ phải đáp ứng 3 điều kiện: (1) Thực tế phát sinh liên quan trực tiếp đến hoạt động kinh doanh; (2) Có đầy đủ hóa đơn, chứng từ hợp pháp (hóa đơn điện tử, hợp đồng thuê nhà, bảng lương, chứng từ ngân hàng...); (3) Không phải là khoản chi tiêu cá nhân/gia đình. Nếu thiếu hóa đơn hợp lệ, khoản chi đó sẽ không được trừ.'
        },
        {
          q: '4. Đã đăng ký một phương pháp tính thuế thì có đổi giữa năm được không?',
          a: 'Thông thường, phương pháp tính thuế đã lựa chọn sẽ áp dụng ổn định cho cả năm dương lịch (trừ trường hợp doanh thu thực tế vượt ngưỡng bắt buộc phải chuyển đổi sang phương pháp theo lợi nhuận). Bạn nên cân nhắc kỹ chứng từ đầu vào trước khi chốt phương án đầu năm.'
        },
        {
          q: '5. Bán hàng trên Shopee, TikTok Shop đã bị sàn khấu trừ thuế thì có phải đóng lại không?',
          a: 'Không phải đóng trùng 2 lần. Số thuế GTGT và TNCN mà sàn thương mại điện tử đã khấu trừ và nộp thay cho bạn sẽ được ghi nhận vào nghĩa vụ thuế trong năm. Khi kê khai hoặc quyết toán với cơ quan thuế, bạn đối trừ phần sàn đã nộp thay (dựa trên chứng từ khấu trừ của sàn).'
        },
        {
          q: '6. Doanh thu dưới 1 tỷ đồng được miễn thuế thì có cần kê khai hay làm sổ sách không?',
          a: 'Dù được miễn nộp thuế GTGT, TNCN và không bắt buộc xuất hóa đơn điện tử, hộ kinh doanh vẫn cần theo dõi doanh thu thực tế (ghi chép đơn giản theo Thông tư 152/2025/TT-BTC) và thực hiện kê khai thông báo doanh thu theo yêu cầu quản lý của cơ quan thuế để chứng minh mình thuộc diện dưới 1 tỷ đồng.'
        }
      ]
  };
  /* </du-lieu-mau> */

  const UI = {
    state: {
      // Giá trị khởi đầu được nạp từ kịch bản mẫu mặc định trong init()
      year: taxConfig.defaultYear,
      activePreset: null,
      rows: [],
      expense: 0,
      expenseRatio: 0,
      expenseManual: false, // true khi người dùng tự gõ số chi phí → giữ nguyên số đó khi sửa doanh thu
      meal2027: false
    },

    init() {
      this.cacheDOM();
      this.renderStatic();
      this.bindEvents();
      this.applyPreset(this.getPreset(pageContent.defaultPresetId));

      let frame = 0;
      const rebalance = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => this.updateRowsHint());
      };
      window.addEventListener('resize', rebalance);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(rebalance);
    },

    getPreset(id) {
      return pageContent.presets.find(p => p.id === id) || pageContent.presets[0];
    },

    cacheDOM() {
      this.presetsList = document.getElementById('presetsList');
      this.yearBtns = document.querySelectorAll('.year-btn');
      this.yearHint = document.getElementById('yearHint');
      this.industryRowsEl = document.getElementById('industryRows');
      this.btnAddRow = document.getElementById('btnAddRow');
      this.btnReset = document.getElementById('btnReset');
      this.totalRevenueDisplay = document.getElementById('totalRevenueDisplay');
      this.expenseInput = document.getElementById('expenseInput');
      this.expenseSlider = document.getElementById('expenseSlider');
      this.expensePercentBadge = document.getElementById('expensePercentBadge');
      this.meal2027Wrapper = document.getElementById('meal2027Wrapper');
      this.meal2027Checkbox = document.getElementById('meal2027Checkbox');

      this.kpiTotalTax = document.getElementById('kpiTotalTax');
      this.kpiEffectiveRate = document.getElementById('kpiEffectiveRate');
      this.kpiSavings = document.getElementById('kpiSavings');
      this.kpiSavingsNote = document.getElementById('kpiSavingsNote');
      this.kpiEinvoice = document.getElementById('kpiEinvoice');
      this.statusBanner = document.getElementById('statusBanner');
      this.compareHeading = document.getElementById('compareHeading');
      this.groupTag = document.getElementById('groupTag');
      this.comparisonGrid = document.getElementById('comparisonGrid');
      this.breakdownList = document.getElementById('breakdownList');

      this.rowsCountPill = document.getElementById('rowsCountPill');
    },

    /** Nhãn cạnh danh sách ngành nghề: báo khi danh sách đang phải cuộn (khung cao bằng cột kết quả). */
    updateRowsHint() {
      const n = this.state.rows.length;
      const list = this.industryRowsEl;
      const scrolling = list.scrollHeight > list.clientHeight + 1;
      this.rowsCountPill.textContent = n < 2
        ? 'Hỗ trợ đa ngành'
        : n + ' ngành' + (scrolling ? ' · cuộn để xem' : '');
    },

    renderStatic() {
      this.presetsList.innerHTML = pageContent.presets.map(p =>
        '<button type="button" class="preset-btn' + (p.id === this.state.activePreset ? ' active' : '') + '" data-preset="' + p.id + '">' + p.label + '</button>'
      ).join('');

      document.getElementById('industryTableBody').innerHTML = taxConfig.industries.map(ind =>
        '<tr>' +
          '<td><strong>' + ind.tableGroup + '</strong></td>' +
          '<td class="center"><span class="pill ' + (ind.vat === 0 ? 'pill-neutral' : 'pill-brand') + '">' + (ind.vat === 0 ? '0% (Miễn)' : (ind.vat * 100).toFixed(1) + '%') + '</span></td>' +
          '<td class="center"><span class="pill pill-success">' + (ind.pit * 100).toFixed(1) + '%</span></td>' +
          '<td class="cell-note">' + ind.note + '</td>' +
        '</tr>'
      ).join('');

      document.getElementById('legalGrid').innerHTML = taxConfig.legalDocs.map(doc =>
        '<div class="legal-card">' +
          '<div>' +
            '<div class="legal-code">' + doc.code + '</div>' +
            '<div class="legal-desc">' + doc.desc + '</div>' +
          '</div>' +
          '<a class="legal-link" href="' + doc.url + '" target="_blank" rel="noopener noreferrer">Xem văn bản gốc ↗</a>' +
        '</div>'
      ).join('');

      document.getElementById('faqList').innerHTML = pageContent.faqs.map((f, idx) =>
        '<div class="faq-item' + (idx === 0 ? ' open' : '') + '">' +
          '<button type="button" class="faq-btn">' +
            '<span>' + f.q + '</span>' +
            '<span class="faq-icon">+</span>' +
          '</button>' +
          '<div class="faq-answer">' + f.a + '</div>' +
        '</div>'
      ).join('');
    },

    bindEvents() {
      this.presetsList.addEventListener('click', e => {
        const btn = e.target.closest('.preset-btn');
        if (!btn) return;
        const preset = pageContent.presets.find(p => p.id === btn.dataset.preset);
        if (preset) this.applyPreset(preset);
      });

      this.yearBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          this.state.year = Number(btn.dataset.year);
          this.updateYearUI();
          this.renderResult();
        });
      });

      this.btnAddRow.addEventListener('click', () => {
        this.state.activePreset = null;
        this.highlightPreset();
        this.state.rows.push({ industryId: 'goods', revenue: pageContent.newRowRevenue });
        this.syncExpenseWithRevenue();
        this.renderRows();
        this.industryRowsEl.scrollTop = this.industryRowsEl.scrollHeight; // cuộn tới ngành vừa thêm
        this.syncExpenseUI();
        this.renderResult();
      });

      this.btnReset.addEventListener('click', () => {
        this.applyPreset(this.getPreset(pageContent.defaultPresetId));
      });

      this.expenseInput.addEventListener('input', e => {
        const val = this.parseNum(e.target.value);
        this.state.expense = val;
        this.state.expenseManual = true;
        e.target.value = val > 0 ? this.formatNum(val) : '';
        this.syncExpenseWithRevenue();
        this.syncExpenseRatioUI();
        this.renderResult();
      });

      this.expenseSlider.addEventListener('input', e => {
        this.state.expenseRatio = Number(e.target.value);
        this.state.expenseManual = false;
        this.syncExpenseWithRevenue();
        this.syncExpenseUI();
        this.renderResult();
      });

      this.meal2027Checkbox.addEventListener('change', e => {
        this.state.meal2027 = e.target.checked;
        this.renderResult();
      });

      document.querySelectorAll('.faq-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          btn.parentElement.classList.toggle('open');
        });
      });
    },

    applyPreset(preset) {
      this.state.activePreset = preset.id;
      this.state.year = preset.year;
      this.state.rows = preset.rows.map(r => ({ ...r }));
      this.state.expense = preset.expense;
      this.state.expenseManual = false;
      this.state.meal2027 = preset.meal2027;
      const totalRev = this.getTotalRev();
      this.state.expenseRatio = totalRev > 0 ? Math.min(95, Math.round((preset.expense / totalRev) * 100)) : 0;

      this.highlightPreset();
      this.updateYearUI();
      this.renderRows();
      this.syncExpenseUI();
      this.renderResult();
    },

    highlightPreset() {
      document.querySelectorAll('.preset-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.preset === this.state.activePreset);
      });
    },

    updateYearUI() {
      this.yearBtns.forEach(b => b.classList.toggle('active', Number(b.dataset.year) === this.state.year));
      this.yearHint.textContent = this.state.year === 2026
        ? 'Năm 2026: Nhóm > 3 tỷ bắt buộc tính TNCN theo lợi nhuận (17%).'
        : 'Năm 2027: Nhóm > 3 tỷ đến 10 tỷ được mở rộng quyền chọn theo % doanh thu hoặc lợi nhuận.';
      this.meal2027Wrapper.classList.toggle('hidden', this.state.year !== 2027);
      this.meal2027Checkbox.checked = this.state.meal2027;
    },

    renderRows() {
      const optionsHtml = selectedId => taxConfig.industries.map(ind =>
        '<option value="' + ind.id + '"' + (ind.id === selectedId ? ' selected' : '') + '>' + ind.shortName + '</option>'
      ).join('');

      const pct = rate => (rate * 100).toLocaleString('vi-VN') + '%';

      const keepScroll = this.industryRowsEl.scrollTop;
      this.industryRowsEl.innerHTML = this.state.rows.map((row, idx) => {
        const ind = taxEngine.getIndustry(row.industryId);
        const label = 'Ngành nghề #' + (idx + 1);
        return (
          '<div class="industry-row" data-idx="' + idx + '">' +
            '<span class="row-index" aria-hidden="true">' + (idx + 1) + '</span>' +
            '<select class="select-control row-select" data-idx="' + idx + '" aria-label="' + label + '">' +
              optionsHtml(row.industryId) +
            '</select>' +
            (this.state.rows.length > 1
              ? '<button type="button" class="btn-remove-row" data-remove="' + idx + '" aria-label="Xóa ' + label + '" title="Xóa ' + label + '">×</button>'
              : '') +
            '<div class="row-amount">' +
              '<div class="input-wrapper">' +
                '<input type="text" class="input-control row-rev-input" data-idx="' + idx + '" inputmode="numeric" aria-label="Doanh thu năm của ' + label + '" value="' + (row.revenue > 0 ? this.formatNum(row.revenue) : '') + '" placeholder="Doanh thu năm" />' +
                '<span class="input-suffix">VNĐ</span>' +
              '</div>' +
              '<div class="row-meta">' +
                '<span class="pill ' + (ind.vat === 0 ? 'pill-neutral' : 'pill-brand') + '">GTGT ' + (ind.vat === 0 ? '0% (Miễn)' : pct(ind.vat)) + '</span>' +
                '<span class="pill pill-success">TNCN ' + pct(ind.pit) + '</span>' +
                (ind.isRealEstate ? '<span class="pill pill-warning">Ngoại lệ BĐS</span>' : '') +
                (ind.isAgent ? '<span class="pill pill-warning">Khấu trừ tại nguồn</span>' : '') +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      this.industryRowsEl.scrollTop = keepScroll;

      this.industryRowsEl.querySelectorAll('.row-select').forEach(sel => {
        sel.addEventListener('change', e => {
          const idx = Number(e.target.dataset.idx);
          this.state.activePreset = null;
          this.highlightPreset();
          this.state.rows[idx].industryId = e.target.value;
          this.renderRows();
          this.renderResult();
        });
      });

      this.industryRowsEl.querySelectorAll('.row-rev-input').forEach(inp => {
        inp.addEventListener('input', e => {
          const idx = Number(e.target.dataset.idx);
          const val = this.parseNum(e.target.value);
          this.state.activePreset = null;
          this.highlightPreset();
          this.state.rows[idx].revenue = val;
          e.target.value = val > 0 ? this.formatNum(val) : '';
          this.syncExpenseWithRevenue();
          this.syncExpenseUI();
          this.renderResult();
        });
      });

      this.industryRowsEl.querySelectorAll('.btn-remove-row').forEach(btn => {
        btn.addEventListener('click', e => {
          const idx = Number(e.currentTarget.dataset.remove);
          if (this.state.rows.length <= 1) return;
          this.state.activePreset = null;
          this.highlightPreset();
          this.state.rows.splice(idx, 1);
          this.syncExpenseWithRevenue();
          this.renderRows();
          this.syncExpenseUI();
          this.renderResult();
        });
      });
    },

    getTotalRev() {
      return this.state.rows.reduce((s, r) => s + (Number(r.revenue) || 0), 0);
    },

    // Chi phí tự nhập: giữ nguyên số tiền, chỉ cập nhật lại tỷ lệ %.
    // Chi phí theo thanh trượt: giữ nguyên tỷ lệ %, tính lại số tiền theo doanh thu mới.
    syncExpenseWithRevenue() {
      const totalRev = this.getTotalRev();
      if (this.state.expenseManual) {
        this.state.expenseRatio = totalRev > 0 ? Math.round((this.state.expense / totalRev) * 100) : 0;
      } else {
        this.state.expense = Math.round(totalRev * (this.state.expenseRatio / 100));
      }
    },

    syncExpenseRatioUI() {
      const ratio = this.state.expenseRatio;
      this.expenseSlider.value = Math.min(Number(this.expenseSlider.max), ratio);
      this.expensePercentBadge.textContent = ratio + '% doanh thu';
    },

    syncExpenseUI() {
      this.expenseInput.value = this.state.expense > 0 ? this.formatNum(this.state.expense) : '0';
      this.syncExpenseRatioUI();
    },

    renderResult() {
      const res = taxEngine.calculate(this.state);

      this.totalRevenueDisplay.textContent = taxEngine.formatVND(res.totalRev);
      this.kpiTotalTax.textContent = taxEngine.formatVND(res.optimalTax);
      const effRate = res.totalRev > 0 ? ((res.optimalTax / res.totalRev) * 100).toFixed(2) : '0.00';
      this.kpiEffectiveRate.textContent = effRate + '% tổng doanh thu';

      this.kpiSavings.textContent = taxEngine.formatVND(res.savingsTotal);
      this.kpiSavingsNote.textContent = res.savingsNote;

      this.kpiEinvoice.textContent = res.einvoiceText;
      this.kpiEinvoice.className = 'kpi-card-value kpi-card-value--sm ' + (res.einvoiceRequired ? 'text-amber' : 'text-emerald');

      this.statusBanner.innerHTML = res.statusBanner;
      this.groupTag.textContent = res.groupLabel;

      if (res.groupCode === 1) {
        this.compareHeading.textContent = 'Trạng thái nghĩa vụ thuế';
        this.comparisonGrid.className = 'compare-grid';
        this.comparisonGrid.innerHTML =
          '<div class="compare-card optimal">' +
            '<span class="compare-badge best">✓ MIỄN THUẾ 100%</span>' +
            '<div class="compare-title">Hộ kinh doanh doanh thu ≤ 1 tỷ đồng/năm</div>' +
            '<div class="compare-total">0 đ</div>' +
            '<div class="compare-details">' +
              '<div class="compare-row"><span>Thuế GTGT:</span><strong>0 đ (Miễn)</strong></div>' +
              '<div class="compare-row"><span>Thuế TNCN:</span><strong>0 đ (Miễn)</strong></div>' +
            '</div>' +
          '</div>';
      } else if (res.canChoose && res.methodRevenue && res.methodProfit) {
        this.compareHeading.textContent = 'So sánh 2 phương án tính thuế';
        this.comparisonGrid.className = 'compare-grid two-cols';
        const list = [res.methodRevenue, res.methodProfit];
        this.comparisonGrid.innerHTML = list.map(m => {
          const isBest = m.key === res.optimalKey;
          const badgeText = isBest
            ? '✓ Tối ưu chi phí thuế' + (res.methodSavings > 0 ? ' (-' + taxEngine.formatVND(res.methodSavings) + ')' : '')
            : 'Phương án tham khảo';
          return (
            '<div class="compare-card' + (isBest ? ' optimal' : '') + '">' +
              '<span class="compare-badge ' + (isBest ? 'best' : 'alt') + '">' + badgeText + '</span>' +
              '<div class="compare-title">' + m.name + '</div>' +
              '<div class="compare-total">' + taxEngine.formatVND(m.totalTax) + '</div>' +
              '<div class="compare-details">' +
                '<div class="compare-row"><span>Thuế GTGT:</span><strong>' + taxEngine.formatVND(m.vatTax) + '</strong></div>' +
                '<div class="compare-row"><span>Thuế TNCN (sau ưu đãi):</span><strong>' + taxEngine.formatVND(m.pitFinal) + '</strong></div>' +
              '</div>' +
            '</div>'
          );
        }).join('');
      } else {
        const onlyMethod = res.methodRevenue || res.methodProfit;
        this.compareHeading.textContent = 'Phương án tính thuế áp dụng bắt buộc';
        this.comparisonGrid.className = 'compare-grid';
        this.comparisonGrid.innerHTML =
          '<div class="compare-card optimal">' +
            '<span class="compare-badge mandatory">ÁP DỤNG BẮT BUỘC</span>' +
            '<div class="compare-title">' + onlyMethod.name + '</div>' +
            '<div class="compare-total">' + taxEngine.formatVND(onlyMethod.totalTax) + '</div>' +
            '<div class="compare-details">' +
              '<div class="compare-row"><span>Thuế GTGT:</span><strong>' + taxEngine.formatVND(onlyMethod.vatTax) + '</strong></div>' +
              '<div class="compare-row"><span>Thuế TNCN (sau ưu đãi):</span><strong>' + taxEngine.formatVND(onlyMethod.pitFinal) + '</strong></div>' +
            '</div>' +
          '</div>';
      }

      this.breakdownList.innerHTML = res.breakdown.map(item =>
        '<li class="breakdown-item">' +
          '<div class="breakdown-body">' +
            '<div class="breakdown-title">' + item.title + '</div>' +
            '<div class="breakdown-formula">' + item.formula + '</div>' +
            '<div class="breakdown-source">Căn cứ: ' + item.source + '</div>' +
          '</div>' +
          (item.amount !== null
            ? '<div class="breakdown-amount' + (item.isDiscount ? ' discount' : '') + '">' +
                (item.amount < 0 ? '-' + taxEngine.formatVND(Math.abs(item.amount)) : taxEngine.formatVND(item.amount)) +
              '</div>'
            : '') +
        '</li>'
      ).join('');

      this.updateRowsHint();
    },

    parseNum(str) {
      return Number(String(str).replace(/\D/g, '')) || 0;
    },

    formatNum(num) {
      return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }
  };

  UI.init();
})();
