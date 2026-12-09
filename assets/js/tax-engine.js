/**
 * =========================================================================
 * TAX ENGINE — BỘ MÁY TÍNH THUẾ DÙNG CHUNG
 * Xử lý đa ngành, ngoại lệ BĐS, Đại lý, Suất ăn 2027, so sánh 2 phương án.
 * Chỉ tính toán, không đụng tới giao diện (DOM). Chạy được cả trên trình
 * duyệt lẫn Node (dùng cho bài kiểm tra tự động).
 * =========================================================================
 */
(function (root) {
  'use strict';

  const taxConfig = (typeof module === 'object' && module.exports)
    ? require('./tax-config.js')
    : root.taxConfig;

  const taxEngine = {
    formatVND(amount) {
      return Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' đ';
    },

    getIndustry(id) {
      return taxConfig.industries.find(i => i.id === id) || taxConfig.industries[0];
    },

    calculate({ year, rows, expense, meal2027 }) {
      const t = taxConfig.thresholds;
      const cleanRows = (rows || []).map(r => {
        const ind = this.getIndustry(r.industryId);
        return {
          industryId: ind.id,
          industry: ind,
          revenue: Math.max(0, Number(r.revenue) || 0)
        };
      });

      const totalRev = cleanRows.reduce((sum, r) => sum + r.revenue, 0);
      const totalExp = Math.max(0, Number(expense) || 0);
      const isMealExempt = (year === 2027 && Boolean(meal2027));
      // Miễn TNCN suất ăn 2027 chỉ áp dụng cho doanh thu ngành nhóm 2 (ăn uống/F&B), không áp cho ngành khác
      const isMealRow = r => isMealExempt && r.industry.id === taxConfig.mealExemptIndustryId;
      const mealRev = cleanRows.filter(isMealRow).reduce((sum, r) => sum + r.revenue, 0);

      const nonRealEstateRev = cleanRows
        .filter(r => !r.industry.isRealEstate)
        .reduce((sum, r) => sum + r.revenue, 0);
      const realEstateRev = totalRev - nonRealEstateRev;
      const isPureRealEstate = (totalRev > 0 && nonRealEstateRev === 0);
      const hasAgent = cleanRows.some(r => r.industry.isAgent && r.revenue > 0);

      const isReduced30 = taxConfig.pitReduction.years.includes(year) && totalRev > t.exempt && totalRev <= t.pitReductionMax;
      const reductionFactor = isReduced30 ? (1 - taxConfig.pitReduction.rate) : 1;

      // NHÓM 1: <= 1 TỶ
      if (totalRev <= t.exempt) {
        return {
          totalRev,
          groupCode: 1,
          groupLabel: 'Nhóm 1: Doanh thu ≤ 1 tỷ',
          einvoiceRequired: false,
          einvoiceText: 'Không bắt buộc HĐĐT',
          canChoose: false,
          isReduced30: false,
          optimalTax: 0,
          savingsTotal: 0,
          savingsNote: 'Miễn 100% thuế GTGT & TNCN',
          statusBanner: 'Tổng doanh thu năm <strong>' + this.formatVND(totalRev) + '</strong> không vượt quá ngưỡng 1 tỷ đồng. Hộ kinh doanh được <strong>miễn toàn bộ thuế GTGT, thuế TNCN</strong> và <strong>không bắt buộc sử dụng hóa đơn điện tử</strong>.',
          methodRevenue: null,
          methodProfit: null,
          methodRevenueRef: null,
          optimalKey: null,
          breakdown: [
            {
              title: 'Lệ phí môn bài',
              formula: '0 đ (Đã bãi bỏ hoàn toàn từ 01/01/2026)',
              amount: 0,
              source: 'Nghị quyết 198/2025/QH15'
            },
            {
              title: 'Thuế GTGT & Thuế TNCN',
              formula: 'Tổng doanh thu ' + this.formatVND(totalRev) + ' ≤ 1.000.000.000 đ → Miễn thuế 100%',
              amount: 0,
              source: 'Nghị định 68/2026/NĐ-CP & Nghị định 141/2026/NĐ-CP'
            }
          ]
        };
      }

      // Xác định nhóm doanh thu > 1 tỷ
      let groupCode = 2;
      let groupLabel = 'Nhóm 2: > 1 tỷ – 3 tỷ';
      let profitRate = taxConfig.profitRates.group2;

      if (totalRev > t.group2Max && totalRev <= t.group3Max) {
        groupCode = 3;
        groupLabel = 'Nhóm 3: > 3 tỷ – 50 tỷ';
        profitRate = taxConfig.profitRates.group3;
      } else if (totalRev > t.group3Max) {
        groupCode = 4;
        groupLabel = 'Nhóm 4: Doanh thu > 50 tỷ';
        profitRate = taxConfig.profitRates.group4;
      }

      // 1. THUẾ GTGT
      let totalVat = 0;
      const vatSteps = [];
      cleanRows.forEach((r, idx) => {
        if (r.revenue <= 0) return;
        const rowVat = Math.round(r.revenue * r.industry.vat);
        totalVat += rowVat;
        vatSteps.push({
          title: 'Thuế GTGT — Dòng ' + (idx + 1) + ' (' + (r.industry.vat * 100).toFixed(1) + '%)',
          formula: r.industry.isAgent
            ? this.formatVND(r.revenue) + ' × 0% (Đại lý không chịu thuế GTGT)'
            : this.formatVND(r.revenue) + ' × ' + (r.industry.vat * 100).toFixed(1) + '%',
          amount: rowVat,
          source: 'Nghị định 68/2026/NĐ-CP & Nghị định 141/2026/NĐ-CP'
        });
      });

      // 2. PHƯƠNG ÁN A: THEO % DOANH THU (Ưu tiên trừ 1 tỷ vào ngành thuế suất TNCN cao nhất trước;
      //    dòng được miễn TNCN suất ăn 2027 xếp cuối vì trừ ngưỡng vào đó không có lợi)
      const sortedForExempt = cleanRows
        .map((r, i) => ({ ...r, origIdx: i + 1 }))
        .filter(r => r.revenue > 0)
        .sort((a, b) => (isMealRow(a) - isMealRow(b)) || (b.industry.pit - a.industry.pit));

      let remainingExempt = t.exempt;
      let pitRevRaw = 0;
      let pitRevMeal = 0;
      const pitRevSteps = [];

      sortedForExempt.forEach(item => {
        const deducted = Math.min(item.revenue, remainingExempt);
        remainingExempt -= deducted;
        const taxableRev = item.revenue - deducted;
        const rowPit = Math.round(taxableRev * item.industry.pit);
        pitRevRaw += rowPit;
        if (isMealRow(item)) pitRevMeal += rowPit;
        pitRevSteps.push({
          origIdx: item.origIdx,
          revenue: item.revenue,
          deducted,
          taxableRev,
          rate: item.industry.pit,
          rowPit,
          isMeal: isMealRow(item)
        });
      });

      const pitRevAfterMeal = pitRevRaw - pitRevMeal;
      const pitRevDiscount = isReduced30 ? (pitRevAfterMeal - Math.round(pitRevAfterMeal * reductionFactor)) : 0;
      const pitRevFinal = pitRevAfterMeal - pitRevDiscount;

      const methodRevenue = {
        key: 'revenue',
        name: 'Phương án A: Theo % Doanh thu',
        vatTax: totalVat,
        pitRaw: pitRevRaw,
        pitMeal: pitRevMeal,
        pitDiscount: pitRevDiscount,
        pitFinal: pitRevFinal,
        totalTax: totalVat + pitRevFinal,
        steps: pitRevSteps
      };

      // 3. PHƯƠNG ÁN B: THEO LỢI NHUẬN (Chỉ cho phần không phải Cho thuê BĐS)
      let methodProfit = null;
      if (!isPureRealEstate) {
        const taxableProfit = Math.max(0, nonRealEstateRev - totalExp);
        const pitProfitNonRE = Math.round(taxableProfit * profitRate);

        let pitProfitRE = 0;
        if (realEstateRev > 0) {
          pitProfitRE = Math.round(Math.max(0, realEstateRev - t.exempt) * 0.05);
        }

        const pitProfRaw = pitProfitNonRE + pitProfitRE;
        // Lợi nhuận không tách theo ngành → phân bổ phần miễn suất ăn theo tỷ trọng doanh thu
        const mealShare = nonRealEstateRev > 0 ? mealRev / nonRealEstateRev : 0;
        const pitProfMeal = Math.round(pitProfitNonRE * mealShare);
        const pitProfAfterMeal = pitProfRaw - pitProfMeal;
        const pitProfDiscount = isReduced30 ? (pitProfAfterMeal - Math.round(pitProfAfterMeal * reductionFactor)) : 0;
        const pitProfFinal = pitProfAfterMeal - pitProfDiscount;

        methodProfit = {
          key: 'profit',
          name: 'Phương án B: Theo Lợi nhuận (' + Math.round(profitRate * 100) + '%)',
          vatTax: totalVat,
          pitRaw: pitProfRaw,
          pitMeal: pitProfMeal,
          mealShare,
          pitDiscount: pitProfDiscount,
          pitFinal: pitProfFinal,
          totalTax: totalVat + pitProfFinal,
          profitRate,
          taxableProfit,
          nonRealEstateRev,
          realEstateRev,
          pitProfitNonRE,
          pitProfitRE
        };
      }

      // 4. QUYỀN CHỌN PHƯƠNG ÁN
      let canChoose = false;
      let allowMethodRevenue = false;
      let allowMethodProfit = !isPureRealEstate;

      if (isPureRealEstate) {
        allowMethodRevenue = true;
        allowMethodProfit = false;
      } else if (totalRev <= t.group2Max) {
        allowMethodRevenue = true;
        allowMethodProfit = true;
        canChoose = true;
      } else if (totalRev <= t.pitReductionMax) {
        if (year === 2027) {
          allowMethodRevenue = true;
          allowMethodProfit = true;
          canChoose = true;
        } else {
          allowMethodRevenue = false;
          allowMethodProfit = true;
        }
      } else {
        allowMethodRevenue = false;
        allowMethodProfit = true;
      }

      let optimal = allowMethodProfit ? methodProfit : methodRevenue;
      let methodSavings = 0;

      if (canChoose && methodRevenue && methodProfit) {
        if (methodRevenue.totalTax <= methodProfit.totalTax) {
          optimal = methodRevenue;
          methodSavings = methodProfit.totalTax - methodRevenue.totalTax;
        } else {
          optimal = methodProfit;
          methodSavings = methodRevenue.totalTax - methodProfit.totalTax;
        }
      }

      const specialPitSavings = optimal.pitMeal + optimal.pitDiscount;
      const savingsTotal = methodSavings + specialPitSavings;
      let savingsNote = 'Không phát sinh khoản giảm thêm';
      if (optimal.pitMeal > 0) {
        savingsNote = 'Miễn TNCN phần suất ăn 2027' + (optimal.pitDiscount > 0 ? ' + Giảm 30% phần còn lại' : '');
      } else if (methodSavings > 0 && specialPitSavings > 0) {
        savingsNote = 'Chọn phương án tối ưu + Giảm 30% TNCN';
      } else if (methodSavings > 0) {
        savingsNote = 'Tiết kiệm nhờ chọn phương án tối ưu';
      } else if (specialPitSavings > 0) {
        savingsNote = 'Nhờ ưu đãi giảm 30% thuế TNCN';
      }

      const einvoiceRequired = !isPureRealEstate;
      const einvoiceText = einvoiceRequired ? 'Bắt buộc HĐĐT' : 'Không bắt buộc HĐĐT';

      // Giải trình từng bước
      const breakdown = [
        {
          title: 'Lệ phí môn bài',
          formula: '0 đ (Đã bãi bỏ hoàn toàn từ 01/01/2026)',
          amount: 0,
          source: 'Nghị quyết 198/2025/QH15'
        },
        ...vatSteps
      ];

      const pitSource = (year === 2027 && groupCode === 3 && totalRev <= t.pitReductionMax)
        ? 'Luật sửa đổi thông qua 20/11/2026 (Mở rộng chọn PP đến 10 tỷ từ 2027)'
        : 'Nghị định 68/2026/NĐ-CP & Nghị định 141/2026/NĐ-CP';

      if (optimal.key === 'revenue') {
        if (cleanRows.filter(r => r.revenue > 0).length > 1) {
          breakdown.push({
            title: 'Quy tắc trừ ngưỡng miễn 1 tỷ (Đa ngành)',
            formula: 'Ưu tiên trừ 1.000.000.000 đ vào ngành có thuế suất TNCN cao nhất trước' + (mealRev > 0 ? ' (trừ trước vào ngành không được miễn suất ăn)' : ''),
            amount: null,
            source: 'Nghị định 141/2026/NĐ-CP'
          });
        }
        optimal.steps.forEach(s => {
          breakdown.push({
            title: 'Thuế TNCN gốc — Dòng ' + s.origIdx + ' (' + (s.rate * 100).toFixed(1) + '%)',
            formula: '(' + this.formatVND(s.revenue) + ' - ' + this.formatVND(s.deducted) + ' miễn) × ' + (s.rate * 100).toFixed(1) + '%',
            amount: s.rowPit,
            source: pitSource
          });
        });
      } else {
        breakdown.push({
          title: 'Thuế TNCN gốc theo Lợi nhuận (' + Math.round(optimal.profitRate * 100) + '%)',
          formula: 'max(0, ' + this.formatVND(optimal.nonRealEstateRev) + ' - ' + this.formatVND(totalExp) + ' chi phí) × ' + Math.round(optimal.profitRate * 100) + '%',
          amount: optimal.pitProfitNonRE,
          source: pitSource
        });
        if (optimal.realEstateRev > 0) {
          breakdown.push({
            title: 'Thuế TNCN phần Cho thuê BĐS (Ngoại lệ 5%)',
            formula: 'max(0, ' + this.formatVND(optimal.realEstateRev) + ' - 1.000.000.000 đ) × 5%',
            amount: optimal.pitProfitRE,
            source: 'Nghị định 68/2026/NĐ-CP & Nghị định 141/2026/NĐ-CP'
          });
        }
      }

      if (isMealExempt) {
        let mealFormula;
        if (mealRev === 0) {
          mealFormula = 'Không có doanh thu ngành nhóm 2 (ăn uống/F&B) nên không áp dụng miễn';
        } else if (optimal.key === 'revenue') {
          mealFormula = '-100% thuế TNCN của các dòng ngành nhóm 2 (ăn uống/F&B)';
        } else {
          mealFormula = '-100% × ' + this.formatVND(optimal.pitProfitNonRE) + ' × ' + (optimal.mealShare * 100).toFixed(1) + '% (tỷ trọng doanh thu nhóm 2)';
        }
        breakdown.push({
          title: 'Miễn thuế TNCN phần suất ăn học đường / bệnh viện (2027)',
          formula: mealFormula,
          amount: -optimal.pitMeal,
          isDiscount: true,
          source: 'Luật sửa đổi thông qua 20/11/2026'
        });
      }
      if (isReduced30 && optimal.pitDiscount > 0) {
        breakdown.push({
          title: 'Ưu đãi giảm 30% thuế TNCN (Tổng DT ≤ 10 tỷ)',
          formula: '-30% × ' + this.formatVND(optimal.pitRaw - optimal.pitMeal),
          amount: -optimal.pitDiscount,
          isDiscount: true,
          source: 'Nghị quyết 43/2026/QH16 & Nghị định 398/2026/NĐ-CP'
        });
      }

      if (hasAgent) {
        breakdown.push({
          title: 'Lưu ý nhóm Đại lý (Bảo hiểm / Xổ số / Đa cấp)',
          formula: 'Tổ chức chi trả thường khấu trừ thuế TNCN tại nguồn',
          amount: null,
          source: 'Nghị định 68/2026/NĐ-CP'
        });
      }

      let statusBanner = '';
      if (isPureRealEstate) {
        statusBanner = '<strong>Ngoại lệ Cho thuê bất động sản:</strong> Chỉ áp dụng tính cố định (5% GTGT &amp; 5% TNCN trên phần vượt 1 tỷ), không tính theo lợi nhuận và <strong>không bắt buộc hóa đơn điện tử</strong>.';
      } else if (canChoose) {
        statusBanner = methodSavings > 0
          ? '<strong>Gợi ý tối ưu chi phí thuế:</strong> Chọn <strong>' + optimal.name + '</strong> giúp tiết kiệm <strong>' + this.formatVND(methodSavings) + '</strong>. Xem kỹ lưu ý về hóa đơn chứng từ bên dưới trước khi quyết định.'
          : 'Hai phương án cho ra số thuế bằng nhau (<strong>' + this.formatVND(optimal.totalTax) + '</strong>).';
      } else if (groupCode === 3 && year === 2026 && totalRev <= t.pitReductionMax) {
        statusBanner = '<strong>Năm 2026:</strong> Doanh thu &gt; 3 tỷ bắt buộc tính TNCN theo lợi nhuận (17%). Chuyển sang tab <strong>Năm 2027</strong> để xem quyền chọn thêm phương án % doanh thu.';
      } else {
        statusBanner = 'Áp dụng bắt buộc <strong>' + optimal.name + '</strong> cho <strong>' + groupLabel + '</strong>.' + (totalRev > t.pitReductionMax ? ' (Doanh thu > 10 tỷ không giảm 30% TNCN).' : '');
      }

      return {
        totalRev,
        groupCode,
        groupLabel,
        einvoiceRequired,
        einvoiceText,
        canChoose,
        optimalTax: optimal.totalTax,
        methodSavings,
        savingsTotal,
        savingsNote,
        statusBanner,
        isReduced30,
        methodRevenue: allowMethodRevenue ? methodRevenue : null,
        methodProfit: allowMethodProfit ? methodProfit : null,
        methodRevenueRef: methodRevenue, // luôn có, kể cả khi không được chọn (để trang con tham khảo)
        optimalKey: optimal.key,
        breakdown
      };
    },

    /**
     * Tính nhanh theo phương pháp % doanh thu cho 1 ngành (dùng ở trang
     * Shopee/TikTok và trang Cho thuê nhà). Cùng công thức với trang chính.
     * Trả về số cả năm + số sàn/đơn vị chi trả khấu trừ tạm tính.
     */
    quickRevenueTax({ revenue, industryId, year = taxConfig.defaultYear }) {
      const ind = this.getIndustry(industryId);
      const yearlyRevenue = Math.max(0, Number(revenue) || 0);
      const res = this.calculate({ year, rows: [{ industryId: ind.id, revenue: yearlyRevenue }], expense: 0 });
      const m = res.methodRevenueRef;
      const vat = m ? m.vatTax : 0;
      const pitRaw = m ? m.pitRaw : 0;
      const pitDiscount = m ? m.pitDiscount : 0;
      const pitFinal = m ? m.pitFinal : 0;
      return {
        revenue: yearlyRevenue,
        industry: ind,
        isExempt: res.groupCode === 1,
        isReduced30: Boolean(res.isReduced30),
        groupCode: res.groupCode,
        vat,
        pitRaw,
        pitDiscount,
        pitFinal,
        total: vat + pitFinal,
        withheld: Math.round(yearlyRevenue * (ind.vat + ind.pit)) // khấu trừ trên toàn bộ doanh thu
      };
    }
  };

  if (typeof module === 'object' && module.exports) module.exports = taxEngine;
  else root.taxEngine = taxEngine;
})(this);
