/* Hiển thị kết quả tests/tax-engine.test.js trên trình duyệt */
(function () {
  'use strict';
  const out = document.getElementById('output');
  const r = window.runTaxTests();
  out.textContent = r.lines.join('\n');
  out.classList.add(r.failed ? 'test-output--fail' : 'test-output--pass');
  document.title = (r.failed ? '✗ ' : '✓ ') + document.title;
})();
