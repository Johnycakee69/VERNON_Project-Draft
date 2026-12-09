/* ==========================================================
   Beta — Homepage Trending Row Renderer (index.html)
   Folder: js/home.js
   Renders 4 curated best-sellers (2 clothing, 1 watch, 1 bag)
   using the shared Bellroy-style color swatch card renderer.
   ========================================================== */
(() => {
  'use strict';

  const grid = document.getElementById('trending-grid');
  if (!grid || !window.PRODUCTS || !window.Store) return;

  const FEATURED_IDS = [
    'uni-sh-01',      // UNIQLO Oxford Oversized Shirt (hand-crafted)
    'cos-tshi-01',    // COS Heavyweight Crewneck Tee
    'sei-wat-02',     // Seiko Automatic Field Mechanical Watch
    'bel-bac-01',     // Bellroy 22L Commuter Workpack
  ];
  const featured = FEATURED_IDS
    .map(id => window.PRODUCTS.find(p => p.id === id))
    .filter(Boolean);

  grid.innerHTML = featured
    .map(p => window.Store.renderProductCard(p, { showQuickAdd: true }))
    .join('');
})();
