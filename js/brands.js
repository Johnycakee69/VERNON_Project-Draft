/* ==========================================================
   Beta — Brand Directory Controller (brands.html)
   Folder: js/brands.js
   Renders the 10 Core Anchor Brand cards + Alphabetical A–Z Directory.
   ========================================================== */
(() => {
  'use strict';

  const BRANDS = window.BRANDS || [];
  const PRODUCTS = window.PRODUCTS || [];

  const anchorGrid = document.getElementById('anchor-grid');
  const azGrid = document.getElementById('az-grid');
  const tabs = document.querySelectorAll('[data-tier-filter]');

  const productCount = name => PRODUCTS.filter(p => p.brand === name).length;

  /* ---------- 1. Render 10 Core Anchor Brand Cards ---------- */
  const coreBrands = BRANDS.filter(b => b.tier === 'core');
  anchorGrid.innerHTML = coreBrands.map(b => {
    const n = productCount(b.name);
    return `
      <a class="brand-card" href="catalog.html?brand=${encodeURIComponent(b.name)}">
        <div>
          <p class="brand-card__tier">Core Anchor</p>
          <h3 class="brand-card__name">${b.name}</h3>
          <p class="brand-card__focus">${b.tagline}</p>
        </div>
        <div class="brand-card__foot">
          <span>${n > 0 ? `${n} ${n === 1 ? 'item' : 'items'}` : 'Explore'}</span>
          <span aria-hidden="true">→</span>
        </div>
      </a>`;
  }).join('');

  /* ---------- 2. Render Alphabetical A–Z Directory ---------- */
  function renderDirectory(filter = 'all') {
    const list = BRANDS
      .filter(b => {
        if (filter === 'all') return true;
        if (filter === 'core') return b.tier === 'core';
        return b.specialty === filter;
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    // Group alphabetically by first letter
    const grouped = list.reduce((acc, brand) => {
      const letter = brand.name[0].toUpperCase();
      (acc[letter] = acc[letter] || []).push(brand);
      return acc;
    }, {});

    azGrid.innerHTML = Object.keys(grouped).sort().map(letter => `
      <div class="az-group">
        <h3 class="az-group__letter">${letter}</h3>
        <ul>
          ${grouped[letter].map(b => `
            <li>
              <a class="az-item" href="catalog.html?brand=${encodeURIComponent(b.name)}">
                <span class="az-item__name">${b.name}</span>
                <span class="az-item__tag">${b.specialty}</span>
              </a>
            </li>`).join('')}
        </ul>
      </div>`).join('');
  }

  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => t.setAttribute('aria-pressed', t === tab));
    renderDirectory(tab.dataset.tierFilter);
  }));

  renderDirectory('all');
})();
