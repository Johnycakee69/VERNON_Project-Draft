/* ==========================================================================
   VERNON — Header, Mega-Menu, Mobile Nav & Theme Switcher
   File: js/components/header.js
   Loads on: index.html, catalog.html, product.html, brands.html
   Reads:    window.Store (MENU, DEPARTMENTS, img, slug)
   Provides: Theme persistence ('vernon-theme') + 'vernon:themechange' event
   ========================================================================== */
(() => {
  'use strict';

  const { MENU, DEPARTMENTS, img, slug } = window.Store;
  const THEME_KEY = 'vernon-theme';

  /* --- 1. Theme Engine (Light / Nocturne Dark Mode) --- */

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch { /* ignore private-browsing storage restrictions */ }
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(nextTheme, persist = true) {
    const theme = nextTheme === 'dark' ? 'dark' : 'light';
    const isDark = theme === 'dark';
    document.documentElement.dataset.theme = theme;

    if (persist) {
      try { localStorage.setItem(THEME_KEY, theme); } catch { /* ignore */ }
    }

    // Keep both the navbar toggle and the homepage hero pill in sync
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', isDark);
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      const labelEl = btn.querySelector('[data-theme-label]');
      if (labelEl) labelEl.textContent = isDark ? 'Light' : 'Dark';
    });

    // Notify listeners like storefront-hero.js to swap light/dark 3D frame sets
    window.dispatchEvent(new CustomEvent('vernon:themechange', { detail: { theme } }));
  }

  document.addEventListener('click', event => {
    if (!event.target.closest('[data-theme-toggle]')) return;
    applyTheme(getSavedTheme() === 'dark' ? 'light' : 'dark');
  });

  applyTheme(getSavedTheme(), false);

  /* --- 2. Desktop Mega-Menu & Mobile Accordion Builders --- */

  function resolveSubItem(catKey, entry) {
    if (typeof entry === 'string') {
      return { name: entry, href: `catalog.html?category=${catKey}&subcategory=${slug(entry)}` };
    }
    return entry;
  }

  function buildBrandHref(catKey, brandName) {
    const encoded = encodeURIComponent(brandName);
    return DEPARTMENTS.includes(catKey)
      ? `catalog.html?category=${catKey}&brand=${encoded}`
      : `catalog.html?brand=${encoded}`;
  }

  function renderSubcategoryList(catKey, config) {
    const items = config.sub.map(entry => resolveSubItem(catKey, entry));
    const toLi = item => `<li><a href="${item.href}">${item.name}</a></li>`;

    if (config.cols === 2) {
      const midpoint = Math.ceil(items.length / 2);
      return `
        <div class="mega__subgrid">
          <ul>${items.slice(0, midpoint).map(toLi).join('')}</ul>
          <ul>${items.slice(midpoint).map(toLi).join('')}</ul>
        </div>`;
    }
    return `<ul>${items.map(toLi).join('')}</ul>`;
  }

  function buildMegaPanel(catKey) {
    const config = MENU[catKey];
    if (!config) return '';

    const featureHref = catKey === 'brand'
      ? 'brands.html'
      : DEPARTMENTS.includes(catKey) ? `catalog.html?category=${catKey}` : 'catalog.html';

    return `
      <div class="mega__inner${config.cols === 2 ? ' mega__inner--split' : ''}">
        <div class="mega__col">
          <h3 class="mega__title">${config.subTitle}</h3>
          ${renderSubcategoryList(catKey, config)}
        </div>
        <div class="mega__col">
          <h3 class="mega__title">${config.brandTitle || 'Featured Brands'}</h3>
          <ul>${config.brands.map(b => `<li><a href="${buildBrandHref(catKey, b)}">${b}</a></li>`).join('')}</ul>
          ${config.cta ? `<a class="mega__cta" href="${config.cta.href}">${config.cta.label}</a>` : ''}
        </div>
        <div class="mega__features">
          ${config.feature.map(([photoId, caption]) => `
            <a class="mega__card" href="${featureHref}">
              <img src="${img(photoId, 500)}" alt="" loading="lazy">
              <span>${caption}</span>
            </a>`).join('')}
        </div>
      </div>`;
  }

  function renderNavigationMenus() {
    document.querySelectorAll('[data-mega]').forEach(panel => {
      panel.innerHTML = buildMegaPanel(panel.dataset.mega);
    });

    const mobileList = document.getElementById('mobile-menu-list');
    if (!mobileList) return;

    mobileList.innerHTML = Object.entries(MENU).map(([catKey, config]) => {
      const items = config.sub.map(entry => resolveSubItem(catKey, entry));
      const ctaRow = config.cta ? `<li><a href="${config.cta.href}"><strong>${config.cta.label}</strong></a></li>` : '';
      return `
        <details>
          <summary>${config.label}</summary>
          <ul>${items.map(i => `<li><a href="${i.href}">${i.name}</a></li>`).join('')}${ctaRow}</ul>
        </details>`;
    }).join('');
  }

  /* --- 3. Active Link Highlighting & Mobile Drawer Toggle --- */

  function highlightActiveNavLink() {
    const page = window.location.pathname.split('/').pop() || 'index.html';
    const category = new URLSearchParams(window.location.search).get('category') || '';

    document.querySelectorAll('.nav__item > a').forEach(link => {
      const href = link.getAttribute('href') || '';
      const isActive =
        (page === 'brands.html' && href === 'brands.html') ||
        (page === 'catalog.html' && category && href === `catalog.html?category=${category}`);

      if (isActive) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  const menuBtn = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', !isOpen);
      mobileMenu.hidden = isOpen;
    });
  }

  renderNavigationMenus();
  highlightActiveNavLink();
})();
