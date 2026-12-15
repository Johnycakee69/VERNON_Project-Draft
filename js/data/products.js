/* ==========================================================================
   VERNON — Product Catalog Registry (Single Source of Truth)
   File: js/data/products.js
   Loads on: index.html, catalog.html, product.html, brands.html
   Reads:    window.FEATURED_PRODUCTS, window.GENERATED_PRODUCTS
   Provides: window.PRODUCTS (full merged catalog consumed by all pages)
   ========================================================================== */
(() => {
  'use strict';

  /* --- 1. Merge Hand-Crafted & Generated Catalog --- */
  // Featured UNIQLO shirts appear first, followed by deterministic catalog items.
  window.PRODUCTS = [
    ...(window.FEATURED_PRODUCTS || []),
    ...(window.GENERATED_PRODUCTS || []),
  ];
})();
