/* ==========================================================================
   VERNON — Brand Directory Controller
   File: js/pages/brands.js
   Loads on: brands.html only
   Reads:    window.BRANDS, window.PRODUCTS
   Provides: 10 Core Anchor brand cards + filterable alphabetical A–Z index
   ========================================================================== */
(() => {
  'use strict';

  const BRANDS = window.BRANDS || [];
  const PRODUCTS = window.PRODUCTS || [];

  const anchorGridEl = document.getElementById('anchor-grid');
  const azGridEl = document.getElementById('az-grid');
  const tierTabs = document.querySelectorAll('[data-tier-filter]');

  const countBrandProducts = name => PRODUCTS.filter(item => item.brand === name).length;

  /* --- 1. Render Core Anchor Brand Cards --- */

  function renderCoreAnchors() {
    if (!anchorGridEl) return;

    anchorGridEl.innerHTML = BRANDS
      .filter(brand => brand.tier === 'core')
      .map(brand => {
        const count = countBrandProducts(brand.name);
        const countLabel = count > 0 ? `${count} ${count === 1 ? 'item' : 'items'}` : 'Explore';
        return `
          <a class="brand-card" href="catalog.html?brand=${encodeURIComponent(brand.name)}">
            <div>
              <p class="brand-card__tier">Core Anchor</p>
              <h3 class="brand-card__name">${brand.name}</h3>
              <p class="brand-card__focus">${brand.tagline}</p>
            </div>
            <div class="brand-card__foot">
              <span>${countLabel}</span>
              <span aria-hidden="true">→</span>
            </div>
          </a>`;
      })
      .join('');
  }

  /* --- 2. Render Filterable Alphabetical A–Z Index --- */

  function renderBrandDirectory(tierFilter = 'all') {
    if (!azGridEl) return;

    const filtered = BRANDS
      .filter(brand => {
        if (tierFilter === 'all') return true;
        if (tierFilter === 'core') return brand.tier === 'core';
        return brand.specialty === tierFilter;
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    const groupedByLetter = filtered.reduce((groups, brand) => {
      const letter = brand.name[0].toUpperCase();
      (groups[letter] = groups[letter] || []).push(brand);
      return groups;
    }, {});

    azGridEl.innerHTML = Object.keys(groupedByLetter).sort().map(letter => `
      <div class="az-group">
        <h3 class="az-group__letter">${letter}</h3>
        <ul>
          ${groupedByLetter[letter].map(brand => `
            <li>
              <a class="az-item" href="catalog.html?brand=${encodeURIComponent(brand.name)}">
                <span class="az-item__name">${brand.name}</span>
                <span class="az-item__tag">${brand.specialty}</span>
              </a>
            </li>`).join('')}
        </ul>
      </div>`).join('');
  }

  /* --- 3. Bind Tier Filter Tabs --- */

  tierTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tierTabs.forEach(btn => btn.setAttribute('aria-pressed', btn === tab));
      renderBrandDirectory(tab.dataset.tierFilter);
    });
  });

  renderCoreAnchors();
  renderBrandDirectory('all');
})();
