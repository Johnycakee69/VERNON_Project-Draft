/* ==========================================================================
   VERNON — Homepage Controller
   File: js/pages/home.js
   Loads on: index.html only
   Reads:    window.PRODUCTS, window.Store.renderProductCard
   Provides: Trending Now card grid, scroll reveals & Editorial Dispatch form
   ========================================================================== */
(() => {
  'use strict';

  /* --- 1. Render Trending Now Product Grid --- */

  function renderTrendingProducts() {
    const gridEl = document.getElementById('trending-grid');
    if (!gridEl || !window.PRODUCTS || !window.Store) return;

    const FEATURED_IDS = [
      'uni-sh-01',    // UNIQLO Oxford Oversized Shirt
      'cos-tshi-01',  // COS Heavyweight Crewneck Tee
      'sei-wat-02',   // Seiko Automatic Field Mechanical Watch
      'bel-bac-01',   // Bellroy 22L Commuter Workpack
    ];

    const trending = FEATURED_IDS
      .map(id => window.PRODUCTS.find(item => item.id === id))
      .filter(Boolean);

    gridEl.innerHTML = trending
      .map(item => window.Store.renderProductCard(item, { showQuickAdd: true }))
      .join('');
  }

  /* --- 2. Scroll-In Section Reveals (IntersectionObserver) --- */

  function initScrollReveals() {
    const sections = document.querySelectorAll('.reveal-on-scroll');
    if (!sections.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      sections.forEach(el => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    sections.forEach(el => observer.observe(el));
  }

  /* --- 3. Editorial Dispatch Newsletter Form --- */

  function initNewsletterForm() {
    const formEl = document.getElementById('dispatch-form');
    const inputEl = document.getElementById('dispatch-email');
    const statusEl = document.getElementById('dispatch-status');
    if (!formEl || !inputEl || !statusEl) return;

    formEl.addEventListener('submit', event => {
      event.preventDefault();
      const email = inputEl.value.trim();

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        statusEl.textContent = 'Please enter a valid email address.';
        inputEl.focus();
        return;
      }

      statusEl.textContent = 'Subscribed to the VERNON Editorial Dispatch.';
      inputEl.value = '';
    });
  }

  renderTrendingProducts();
  initScrollReveals();
  initNewsletterForm();
})();
