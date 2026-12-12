/* ==========================================================
   VERNON — Homepage Controller (index.html)
   Folder: js/home.js
   1. Renders 4 curated best-sellers (2 clothing, 1 watch, 1 bag)
      using the shared Bellroy-style color swatch card renderer.
   2. Smooth architectural reveal-on-scroll for below-the-fold
      homepage sections (respects prefers-reduced-motion).
   ========================================================== */
(() => {
  'use strict';

  const grid = document.getElementById('trending-grid');
  if (grid && window.PRODUCTS && window.Store) {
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
  }

  // Subtle editorial section reveals below the 3D storefront hero
  const revealEls = document.querySelectorAll('.reveal-on-scroll');
  if (!revealEls.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach(el => observer.observe(el));

  // Editorial Dispatch newsletter form confirmation
  const dispatchForm = document.getElementById('dispatch-form');
  const dispatchInput = document.getElementById('dispatch-email');
  const dispatchStatus = document.getElementById('dispatch-status');
  if (dispatchForm && dispatchInput && dispatchStatus) {
    dispatchForm.addEventListener('submit', e => {
      e.preventDefault();
      const val = dispatchInput.value.trim();
      if (!val || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        dispatchStatus.textContent = 'Please enter a valid email address.';
        dispatchInput.focus();
        return;
      }
      dispatchStatus.textContent = 'Subscribed to the VERNON Editorial Dispatch.';
      dispatchInput.value = '';
    });
  }
})();
