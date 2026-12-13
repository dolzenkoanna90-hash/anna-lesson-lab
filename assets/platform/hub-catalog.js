/* The hub links to published materials, not to an independent cloud inventory. */
(() => {
  'use strict';
  const label = document.getElementById('catalog-count');
  if (!label || !Array.isArray(window.LAB_MATERIALS)) return;
  const ids = new Set(window.LAB_MATERIALS.map(item => item?.id)
    .filter(id => typeof id === 'string' && id.length));
  if (!ids.size) return;
  const n = ids.size, last = n % 10, lastTwo = n % 100;
  const noun = lastTwo >= 11 && lastTwo <= 14 ? 'материалов' :
    last === 1 ? 'материал' : last >= 2 && last <= 4 ? 'материала' : 'материалов';
  label.textContent = 'В общем каталоге: ' + n + ' ' + noun;
})();
