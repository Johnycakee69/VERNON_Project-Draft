/* ==========================================================
   Beta — Modular Instant Search Overlay & Search Engine
   Folder: js/search.js
   Loads after js/script.js and js/products.js on all pages.
   Exports:
     - window.SearchEngine.searchProducts(query)
     - window.SearchEngine.renderCharacterSvg(pose, caption)
     - window.SearchEngine.openSearch()
     - window.SearchEngine.closeSearch()
   ========================================================== */
(() => {
  'use strict';

  const RECENT_KEY = 'store-recent-searches';
  const POPULAR_TAGS = ['Oxford Shirt', 'Bellroy', 'Seiko', 'Sneakers', 'Work & Office'];
  const CATEGORY_SUGGESTIONS = [
    { label: 'Clothing', href: 'catalog.html?category=clothing' },
    { label: 'Shoes', href: 'catalog.html?category=shoes' },
    { label: 'Accessories', href: 'catalog.html?category=accessories' },
    { label: 'Bags', href: 'catalog.html?category=bags' },
  ];

  const esc = s => (window.Store?.esc ? window.Store.esc(s) : String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'));
  const money = n => (window.Store?.money ? window.Store.money(n) : `$${Number(n).toFixed(2)}`);

  /* ==========================================================
     1. PRE-BUILT SEARCH INDEX & RELEVANCE SCORING
     ========================================================== */
  let searchIndex = null;

  function buildIndex() {
    if (searchIndex) return searchIndex;
    const products = window.PRODUCTS || [];
    searchIndex = products.map(p => {
      const brandLower = (p.brand || '').toLowerCase();
      const nameLower = (p.name || '').toLowerCase();
      const categoryLower = (p.category || '').toLowerCase();
      const subLower = (p.subcategory || '').replace(/-/g, ' ').toLowerCase();
      const occasionsLower = (p.occasions || []).join(' ').toLowerCase();
      const colorsLower = (p.variants || []).map(v => v.colorName || '').join(' ').toLowerCase();
      const materialsLower = (p.variants || []).map(v => v.materialLabel || '').join(' ').toLowerCase();

      const secondaryText = `${categoryLower} ${subLower} ${colorsLower} ${materialsLower} ${occasionsLower}`;
      const searchText = `${brandLower} ${nameLower} ${secondaryText}`;

      return {
        product: p,
        brandLower,
        nameLower,
        secondaryText,
        searchText,
      };
    });
    return searchIndex;
  }

  /**
   * Multi-word AND search with relevance ranking:
   *   +10 if brand or name starts with full query
   *   +5  if brand or name contains a query word
   *   +2  if subcategory, colorName, materialLabel, or occasions contains a query word
   */
  function searchProducts(rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase();
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    if (!tokens.length) return [];

    const idx = buildIndex();
    const scored = [];

    for (let i = 0; i < idx.length; i++) {
      const entry = idx[i];
      // All tokens must match somewhere in searchText
      let allMatch = true;
      for (let t = 0; t < tokens.length; t++) {
        if (!entry.searchText.includes(tokens[t])) {
          allMatch = false;
          break;
        }
      }
      if (!allMatch) continue;

      let score = 0;
      if (entry.brandLower.startsWith(q) || entry.nameLower.startsWith(q)) {
        score += 10;
      }
      for (let t = 0; t < tokens.length; t++) {
        const word = tokens[t];
        if (entry.brandLower.includes(word) || entry.nameLower.includes(word)) {
          score += 5;
        }
        if (entry.secondaryText.includes(word)) {
          score += 2;
        }
      }

      scored.push({ product: entry.product, score });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.map(s => s.product);
  }

  /* ==========================================================
     2. MR PORTER-STYLE ANIMATED EDITORIAL CHARACTER (INLINE SVG)
     Monochrome fine line-art shopper in a tailored overcoat,
     wristwatch, and structured tote/carry bag.
     Poses: 'idle' | 'typing' | 'empty'
     ========================================================== */
  function renderCharacterSvg(pose = 'idle', caption = '') {
    const captionHtml = caption ? `<p class="editorial-char__caption">${esc(caption)}</p>` : '';
    return `
      <div class="editorial-char" data-pose="${esc(pose)}" aria-hidden="true">
        <svg class="editorial-char__svg" viewBox="0 0 140 160" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Subtle ground shadow -->
          <ellipse class="char-shadow" cx="70" cy="149" rx="34" ry="3.5" stroke="currentColor" stroke-width="1" stroke-dasharray="3 4" opacity=".35"/>

          <!-- Floating question mark (visible in empty/zero-results pose) -->
          <g class="char-question">
            <path d="M98 20c0-4.2 3.4-7 7.5-7 3.8 0 6.8 2.4 6.8 5.8 0 3.2-2.6 4.6-4.8 6.2-1.4 1-2 2.2-2 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="105.5" cy="34.5" r="1.2" fill="currentColor"/>
          </g>

          <!-- Main figure group (subtle breathing / sway) -->
          <g class="char-body">
            <!-- Legs & loafers -->
            <path d="M58 118v24M80 118v24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
            <path d="M58 142c-5 0-9 2-9 4.5h13.5c1 0 1.5-.8 1.5-1.8V142" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M80 142c5 0 9 2 9 4.5H75.5c-1 0-1.5-.8-1.5-1.8V142" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>

            <!-- Tailored overcoat silhouette -->
            <g class="char-coat">
              <path d="M47 58c1.5-8 8-12 23-12s21.5 4 23 12l4 59c0 1.5-1 2.5-2.5 2.5h-49c-1.5 0-2.5-1-2.5-2.5l4-59Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
              <!-- Lapels & collar -->
              <path d="M58 47l12 22 12-22" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M55 48l-4 10 9 4M85 48l4 10-9 4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
              <!-- Center placket & buttons -->
              <path d="M70 69v50" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
              <circle cx="65.5" cy="79" r="1.3" fill="currentColor"/>
              <circle cx="65.5" cy="91" r="1.3" fill="currentColor"/>
              <!-- Welt pockets -->
              <path d="M51 96h9M80 96h9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
            </g>

            <!-- Head & minimalist hair / eyewear -->
            <g class="char-head">
              <path d="M66 46v-5M74 46v-5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
              <ellipse cx="70" cy="29" rx="10.5" ry="12.5" stroke="currentColor" stroke-width="1.6"/>
              <!-- Editorial swept hair stroke -->
              <path d="M59.5 26c1-8 7-11.5 13-11 4.5.4 7.5 3.5 8 8.5-3.5-2.5-8-3-12.5-2-3.5.8-6 2.5-8.5 4.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
              <!-- Minimalist spectacles -->
              <circle cx="65.5" cy="29.5" r="2.7" stroke="currentColor" stroke-width="1.2"/>
              <circle cx="74.5" cy="29.5" r="2.7" stroke="currentColor" stroke-width="1.2"/>
              <path d="M68.2 29.5h3.6" stroke="currentColor" stroke-width="1.2"/>
              <!-- Subtle mouth -->
              <path d="M67.5 36.2c1.5.9 3.5.9 5 0" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
            </g>

            <!-- Left arm + structured carry bag (sways gently; shrugs in empty state) -->
            <g class="char-arm-left">
              <path d="M48 56c-6 11-7 24-5 35" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
              <!-- Minimalist structured carry bag -->
              <g class="char-bag">
                <path d="M36 91c0-4 3-6.5 6.5-6.5S49 87 49 91" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                <rect x="29" y="91" width="27" height="24" rx="2" stroke="currentColor" stroke-width="1.5"/>
                <path d="M29 98h27" stroke="currentColor" stroke-width="1.2"/>
              </g>
            </g>

            <!-- Right arm: wrist-check in idle, magnifying glass in typing, shrug in empty -->
            <g class="char-arm-right">
              <path class="char-arm-idle" d="M92 56c7 9 9 18 3 24-4 4-10 3-14 0" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
              <!-- Wristwatch detail on cuff -->
              <g class="char-watch">
                <rect x="82" y="76.5" width="5.5" height="6.5" rx="1.5" stroke="currentColor" stroke-width="1.2" fill="#fff"/>
                <path d="M84.7 78.2v1.8l1.2.8" stroke="currentColor" stroke-width="1" stroke-linecap="round"/>
              </g>
            </g>

            <!-- Inspecting arm + magnifying glass (visible in typing pose) -->
            <g class="char-arm-inspect">
              <path d="M92 56c10 2 16-3 18-13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
              <circle cx="113" cy="34" r="8.5" stroke="currentColor" stroke-width="1.6" fill="#fff"/>
              <path d="M107.5 40.5 103 45.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M110 31.5a4.5 4.5 0 0 1 5.5 0" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" opacity=".6"/>
            </g>

            <!-- Shrug arms (visible in empty/zero-results pose) -->
            <g class="char-arms-shrug">
              <path d="M47 57c-10 8-14 6-18-3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
              <path d="M93 57c10 8 14 6 18-3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
            </g>
          </g>
        </svg>
        ${captionHtml}
      </div>`;
  }

  /* ==========================================================
     3. RECENT SEARCHES (localStorage)
     ========================================================== */
  function getRecent() {
    try {
      const arr = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      return Array.isArray(arr) ? arr.slice(0, 5) : [];
    } catch {
      return [];
    }
  }

  function saveRecent(query) {
    const clean = String(query || '').trim();
    if (!clean) return;
    const list = getRecent().filter(item => item.toLowerCase() !== clean.toLowerCase());
    list.unshift(clean);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 5)));
  }

  function clearRecent() {
    localStorage.removeItem(RECENT_KEY);
  }

  /* ==========================================================
     4. SLIDE-DOWN SEARCH OVERLAY UI
     ========================================================== */
  let overlayEl = null;
  let backdropEl = null;
  let inputEl = null;
  let clearInputBtn = null;
  let resultsEl = null;
  let isOpen = false;
  let debounceTimer = null;

  function ensureOverlayDom() {
    if (overlayEl) return;

    backdropEl = document.createElement('div');
    backdropEl.className = 'search-backdrop';
    backdropEl.hidden = true;

    overlayEl = document.createElement('section');
    overlayEl.className = 'search-overlay';
    overlayEl.id = 'search-overlay';
    overlayEl.setAttribute('role', 'dialog');
    overlayEl.setAttribute('aria-modal', 'true');
    overlayEl.setAttribute('aria-label', 'Search catalog');
    overlayEl.setAttribute('aria-hidden', 'true');
    overlayEl.hidden = true;

    overlayEl.innerHTML = `
      <div class="search-overlay__inner">
        <form class="search-bar" id="search-overlay-form" role="search">
          <svg class="search-bar__icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>
          </svg>
          <input
            type="search"
            id="search-overlay-input"
            class="search-bar__input"
            placeholder="Search shirts, Bellroy, Seiko, navy linen..."
            autocomplete="off"
            aria-label="Search products"
          >
          <button type="button" class="search-bar__clear" id="search-input-clear" hidden aria-label="Clear search">Clear</button>
          <button type="button" class="icon-btn search-bar__close" id="search-overlay-close" aria-label="Close search">✕</button>
        </form>
        <div class="search-body" id="search-overlay-body"></div>
      </div>`;

    document.body.appendChild(backdropEl);
    document.body.appendChild(overlayEl);

    inputEl = overlayEl.querySelector('#search-overlay-input');
    clearInputBtn = overlayEl.querySelector('#search-input-clear');
    resultsEl = overlayEl.querySelector('#search-overlay-body');

    // Close controls
    overlayEl.querySelector('#search-overlay-close').addEventListener('click', closeSearch);
    backdropEl.addEventListener('click', closeSearch);

    // Clear input button
    clearInputBtn.addEventListener('click', () => {
      inputEl.value = '';
      clearInputBtn.hidden = true;
      renderIdleState();
      inputEl.focus();
    });

    // Submit -> navigate to catalog.html?q=...
    overlayEl.querySelector('#search-overlay-form').addEventListener('submit', e => {
      e.preventDefault();
      const q = inputEl.value.trim();
      if (!q) return;
      saveRecent(q);
      window.location.href = `catalog.html?q=${encodeURIComponent(q)}`;
    });

    // Debounced live autocomplete (~150ms)
    inputEl.addEventListener('input', () => {
      const val = inputEl.value;
      clearInputBtn.hidden = !val.length;
      clearTimeout(debounceTimer);
      if (!val.trim()) {
        renderIdleState();
        return;
      }
      debounceTimer = setTimeout(() => renderLiveResults(val.trim()), 150);
    });

    // Delegated clicks inside overlay body (quick tags, recent searches, clear recent, result click)
    resultsEl.addEventListener('click', e => {
      const clearRecentBtn = e.target.closest('[data-clear-recent]');
      if (clearRecentBtn) {
        clearRecent();
        renderIdleState();
        return;
      }

      const tagBtn = e.target.closest('[data-search-tag]');
      if (tagBtn) {
        const q = tagBtn.dataset.searchTag;
        inputEl.value = q;
        clearInputBtn.hidden = false;
        renderLiveResults(q);
        inputEl.focus();
        return;
      }

      const resultLink = e.target.closest('[data-save-query]');
      if (resultLink) {
        saveRecent(resultLink.dataset.saveQuery);
      }
    });
  }

  function renderIdleState() {
    const recent = getRecent();
    const recentHtml = recent.length
      ? `
        <div class="search-pills-group">
          <div class="search-pills-head">
            <span class="search-section-label">Recent Searches</span>
            <button type="button" class="search-link-muted" data-clear-recent>Clear</button>
          </div>
          <div class="search-pills">
            ${recent.map(q => `<button type="button" class="search-pill" data-search-tag="${esc(q)}">${esc(q)}</button>`).join('')}
          </div>
        </div>`
      : '';

    const popularHtml = `
      <div class="search-pills-group">
        <div class="search-pills-head">
          <span class="search-section-label">Popular Searches</span>
        </div>
        <div class="search-pills">
          ${POPULAR_TAGS.map(t => `<button type="button" class="search-pill" data-search-tag="${esc(t)}">${esc(t)}</button>`).join('')}
        </div>
      </div>`;

    resultsEl.innerHTML = `
      <div class="search-idle">
        ${renderCharacterSvg('idle', 'What are you looking for today?')}
        <div class="search-idle__lists">
          ${recentHtml}
          ${popularHtml}
        </div>
      </div>`;
  }

  function renderLiveResults(query) {
    const matches = searchProducts(query);

    if (matches.length === 0) {
      resultsEl.innerHTML = `
        <div class="search-empty">
          ${renderCharacterSvg('empty', `No matches found for "${query}"`)}
          <p class="search-empty__sub">Try searching by brand, fabric, or browse a department below.</p>
          <div class="search-pills search-pills--center">
            ${CATEGORY_SUGGESTIONS.map(c => `<a class="search-pill" href="${c.href}">${esc(c.label)}</a>`).join('')}
          </div>
        </div>`;
      return;
    }

    const top5 = matches.slice(0, 5);
    const viewAllHref = `catalog.html?q=${encodeURIComponent(query)}`;

    resultsEl.innerHTML = `
      <div class="search-results">
        <div class="search-results__head">
          <div class="search-results__status">
            <div class="editorial-char--compact">
              ${renderCharacterSvg('typing')}
            </div>
            <div>
              <p class="search-section-label">Top Matches</p>
              <p class="search-results__count">${matches.length} ${matches.length === 1 ? 'item' : 'items'} found for <strong>"${esc(query)}"</strong></p>
            </div>
          </div>
          <a class="link-arrow" href="${viewAllHref}" data-save-query="${esc(query)}">View all ${matches.length} results →</a>
        </div>

        <ul class="search-cards">
          ${top5.map(p => {
            const first = p.variants?.[0];
            const thumb = first?.images?.[0] || p.image;
            const colorName = first?.colorName || '';
            const href = `product.html?id=${encodeURIComponent(p.id)}${colorName ? `&color=${encodeURIComponent(colorName)}` : ''}`;
            return `
              <li>
                <a class="search-card" href="${href}" data-save-query="${esc(query)}">
                  <span class="search-card__img">
                    <img src="${esc(thumb)}" alt="${esc(p.brand)} ${esc(p.name)}" loading="lazy">
                  </span>
                  <span class="search-card__brand">${esc(p.brand)}</span>
                  <span class="search-card__name">${esc(p.name)}</span>
                  <span class="search-card__price">${money(p.price)}</span>
                </a>
              </li>`;
          }).join('')}
        </ul>

        <div class="search-results__foot">
          <a class="btn btn--dark" href="${viewAllHref}" data-save-query="${esc(query)}">View all ${matches.length} results →</a>
        </div>
      </div>`;
  }

  function openSearch() {
    ensureOverlayDom();
    buildIndex();
    isOpen = true;
    backdropEl.hidden = false;
    overlayEl.hidden = false;
    overlayEl.setAttribute('aria-hidden', 'false');

    // Pre-fill if already on a ?q= catalog page
    const urlQ = new URLSearchParams(window.location.search).get('q') || '';
    if (urlQ && !inputEl.value) {
      inputEl.value = urlQ;
      clearInputBtn.hidden = false;
      renderLiveResults(urlQ);
    } else if (!inputEl.value.trim()) {
      renderIdleState();
    }

    requestAnimationFrame(() => {
      backdropEl.classList.add('is-open');
      overlayEl.classList.add('is-open');
      inputEl.focus();
      inputEl.select();
    });
  }

  function closeSearch() {
    if (!isOpen || !overlayEl) return;
    isOpen = false;
    backdropEl.classList.remove('is-open');
    overlayEl.classList.remove('is-open');
    overlayEl.setAttribute('aria-hidden', 'true');
    setTimeout(() => {
      if (!isOpen) {
        backdropEl.hidden = true;
        overlayEl.hidden = true;
      }
    }, 260);
  }

  /* ---------- Hook into Navbar Search Button & Keyboard ---------- */
  document.querySelectorAll('.nav__actions .icon-btn[aria-label="Search"]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (isOpen) closeSearch();
      else openSearch();
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen) {
      closeSearch();
    }
  });

  // Pre-build search index once products are available
  if (window.PRODUCTS && window.PRODUCTS.length) {
    buildIndex();
  }

  window.SearchEngine = {
    searchProducts,
    renderCharacterSvg,
    openSearch,
    closeSearch,
    CATEGORY_SUGGESTIONS,
  };
})();
