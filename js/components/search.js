/* ==========================================================================
   VERNON — Instant Search Overlay, Relevance Engine & MR PORTER SVG Character
   File: js/components/search.js
   Loads on: index.html, catalog.html, product.html, brands.html
   Reads:    window.PRODUCTS, window.Store (esc, money, productUrl)
   Provides: window.SearchEngine (searchProducts, renderCharacterSvg, openSearch, closeSearch)
   ========================================================================== */
(() => {
  'use strict';

  const { esc, money, productUrl } = window.Store;

  const RECENT_KEY = 'store-recent-searches';
  const DEBOUNCE_MS = 150;
  const POPULAR_TAGS = ['Oxford Shirt', 'Bellroy', 'Seiko', 'Sneakers', 'Work & Office'];
  const CATEGORY_SUGGESTIONS = [
    { label: 'Clothing',    href: 'catalog.html?category=clothing' },
    { label: 'Shoes',       href: 'catalog.html?category=shoes' },
    { label: 'Accessories', href: 'catalog.html?category=accessories' },
    { label: 'Bags',        href: 'catalog.html?category=bags' },
  ];

  /* --- 1. Pre-Built Search Index & Relevance Scoring --- */

  let searchIndex = null;

  // Build lowercase searchable strings once so live keystrokes stay fast across 2,000+ items
  function buildSearchIndex() {
    if (searchIndex) return searchIndex;
    searchIndex = (window.PRODUCTS || []).map(product => {
      const brandLower = (product.brand || '').toLowerCase();
      const nameLower = (product.name || '').toLowerCase();
      const secondaryText = [
        product.category || '',
        (product.subcategory || '').replace(/-/g, ' '),
        ...(product.variants || []).map(v => `${v.colorName || ''} ${v.materialLabel || ''}`),
        ...(product.occasions || []),
      ].join(' ').toLowerCase();

      return {
        product,
        brandLower,
        nameLower,
        secondaryText,
        searchText: `${brandLower} ${nameLower} ${secondaryText}`,
      };
    });
    return searchIndex;
  }

  // Multi-word AND matching: every typed word must appear somewhere in the product record.
  // Scoring ranks prefix matches (+10) above title/brand hits (+5) above attribute hits (+2).
  function scoreEntry(entry, fullQuery, tokens) {
    if (!tokens.every(word => entry.searchText.includes(word))) return 0;

    let score = 0;
    if (entry.brandLower.startsWith(fullQuery) || entry.nameLower.startsWith(fullQuery)) {
      score += 10;
    }
    tokens.forEach(word => {
      if (entry.brandLower.includes(word) || entry.nameLower.includes(word)) score += 5;
      if (entry.secondaryText.includes(word)) score += 2;
    });
    return score;
  }

  function searchProducts(rawQuery) {
    const query = String(rawQuery || '').trim().toLowerCase();
    const tokens = query.split(/\s+/).filter(Boolean);
    if (!tokens.length) return [];

    return buildSearchIndex()
      .map(entry => ({ product: entry.product, score: scoreEntry(entry, query, tokens) }))
      .filter(hit => hit.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(hit => hit.product);
  }

  /* --- 2. MR PORTER-Style Editorial Character (Inline SVG) --- */
  // Pure CSS animations in css/layout.css switch poses via data-pose: 'idle' | 'typing' | 'empty'

  function renderCharacterSvg(pose = 'idle', caption = '') {
    const captionHtml = caption ? `<p class="editorial-char__caption">${esc(caption)}</p>` : '';
    return `
      <div class="editorial-char" data-pose="${esc(pose)}" aria-hidden="true">
        <svg class="editorial-char__svg" viewBox="0 0 140 160" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse class="char-shadow" cx="70" cy="149" rx="34" ry="3.5" stroke="currentColor" stroke-width="1" stroke-dasharray="3 4" opacity=".35"/>
          <g class="char-question">
            <path d="M98 20c0-4.2 3.4-7 7.5-7 3.8 0 6.8 2.4 6.8 5.8 0 3.2-2.6 4.6-4.8 6.2-1.4 1-2 2.2-2 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="105.5" cy="34.5" r="1.2" fill="currentColor"/>
          </g>
          <g class="char-body">
            <path d="M58 118v24M80 118v24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
            <path d="M58 142c-5 0-9 2-9 4.5h13.5c1 0 1.5-.8 1.5-1.8V142" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M80 142c5 0 9 2 9 4.5H75.5c-1 0-1.5-.8-1.5-1.8V142" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <g class="char-coat">
              <path d="M47 58c1.5-8 8-12 23-12s21.5 4 23 12l4 59c0 1.5-1 2.5-2.5 2.5h-49c-1.5 0-2.5-1-2.5-2.5l4-59Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
              <path d="M58 47l12 22 12-22" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M55 48l-4 10 9 4M85 48l4 10-9 4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M70 69v50" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
              <circle cx="65.5" cy="79" r="1.3" fill="currentColor"/>
              <circle cx="65.5" cy="91" r="1.3" fill="currentColor"/>
              <path d="M51 96h9M80 96h9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
            </g>
            <g class="char-head">
              <path d="M66 46v-5M74 46v-5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
              <ellipse cx="70" cy="29" rx="10.5" ry="12.5" stroke="currentColor" stroke-width="1.6"/>
              <path d="M59.5 26c1-8 7-11.5 13-11 4.5.4 7.5 3.5 8 8.5-3.5-2.5-8-3-12.5-2-3.5.8-6 2.5-8.5 4.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
              <circle cx="65.5" cy="29.5" r="2.7" stroke="currentColor" stroke-width="1.2"/>
              <circle cx="74.5" cy="29.5" r="2.7" stroke="currentColor" stroke-width="1.2"/>
              <path d="M68.2 29.5h3.6" stroke="currentColor" stroke-width="1.2"/>
              <path d="M67.5 36.2c1.5.9 3.5.9 5 0" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
            </g>
            <g class="char-arm-left">
              <path d="M48 56c-6 11-7 24-5 35" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
              <g class="char-bag">
                <path d="M36 91c0-4 3-6.5 6.5-6.5S49 87 49 91" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                <rect x="29" y="91" width="27" height="24" rx="2" stroke="currentColor" stroke-width="1.5"/>
                <path d="M29 98h27" stroke="currentColor" stroke-width="1.2"/>
              </g>
            </g>
            <g class="char-arm-right">
              <path class="char-arm-idle" d="M92 56c7 9 9 18 3 24-4 4-10 3-14 0" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
              <g class="char-watch">
                <rect x="82" y="76.5" width="5.5" height="6.5" rx="1.5" stroke="currentColor" stroke-width="1.2" fill="#fff"/>
                <path d="M84.7 78.2v1.8l1.2.8" stroke="currentColor" stroke-width="1" stroke-linecap="round"/>
              </g>
            </g>
            <g class="char-arm-inspect">
              <path d="M92 56c10 2 16-3 18-13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
              <circle cx="113" cy="34" r="8.5" stroke="currentColor" stroke-width="1.6" fill="#fff"/>
              <path d="M107.5 40.5 103 45.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M110 31.5a4.5 4.5 0 0 1 5.5 0" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" opacity=".6"/>
            </g>
            <g class="char-arms-shrug">
              <path d="M47 57c-10 8-14 6-18-3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
              <path d="M93 57c10 8 14 6 18-3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
            </g>
          </g>
        </svg>
        ${captionHtml}
      </div>`;
  }

  /* --- 3. Recent Searches (localStorage) --- */

  function getRecentSearches() {
    try {
      const saved = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      return Array.isArray(saved) ? saved.slice(0, 5) : [];
    } catch {
      return [];
    }
  }

  function saveRecentSearch(query) {
    const clean = String(query || '').trim();
    if (!clean) return;
    const next = getRecentSearches().filter(item => item.toLowerCase() !== clean.toLowerCase());
    next.unshift(clean);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(next.slice(0, 5))); } catch { /* ignore */ }
  }

  /* --- 4. Slide-Down Search Overlay UI --- */

  let overlayEl = null;
  let backdropEl = null;
  let inputEl = null;
  let clearBtn = null;
  let resultsEl = null;
  let isOpen = false;
  let debounceTimer = null;

  function renderIdleState() {
    const recent = getRecentSearches();
    const recentHtml = recent.length
      ? `<div class="search-pills-group">
          <div class="search-pills-head">
            <span class="search-section-label">Recent Searches</span>
            <button type="button" class="search-link-muted" data-clear-recent>Clear</button>
          </div>
          <div class="search-pills">
            ${recent.map(q => `<button type="button" class="search-pill" data-search-tag="${esc(q)}">${esc(q)}</button>`).join('')}
          </div>
        </div>`
      : '';

    resultsEl.innerHTML = `
      <div class="search-idle">
        ${renderCharacterSvg('idle', 'What are you looking for today?')}
        <div class="search-idle__lists">
          ${recentHtml}
          <div class="search-pills-group">
            <div class="search-pills-head"><span class="search-section-label">Popular Searches</span></div>
            <div class="search-pills">
              ${POPULAR_TAGS.map(tag => `<button type="button" class="search-pill" data-search-tag="${esc(tag)}">${esc(tag)}</button>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderResultCard(product, query) {
    const first = product.variants?.[0];
    const thumb = first?.images?.[0] || product.image;
    const href = productUrl(product.id, first?.colorName || '');
    return `
      <li>
        <a class="search-card" href="${href}" data-save-query="${esc(query)}">
          <span class="search-card__img">
            <img src="${esc(thumb)}" alt="${esc(product.brand)} ${esc(product.name)}" loading="lazy">
          </span>
          <span class="search-card__brand">${esc(product.brand)}</span>
          <span class="search-card__name">${esc(product.name)}</span>
          <span class="search-card__price">${money(product.price)}</span>
        </a>
      </li>`;
  }

  function renderLiveResults(query) {
    const matches = searchProducts(query);

    if (!matches.length) {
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

    const viewAllHref = `catalog.html?q=${encodeURIComponent(query)}`;
    const itemWord = matches.length === 1 ? 'item' : 'items';

    resultsEl.innerHTML = `
      <div class="search-results">
        <div class="search-results__head">
          <div class="search-results__status">
            <div class="editorial-char--compact">${renderCharacterSvg('typing')}</div>
            <div>
              <p class="search-section-label">Top Matches</p>
              <p class="search-results__count">${matches.length} ${itemWord} found for <strong>"${esc(query)}"</strong></p>
            </div>
          </div>
          <a class="link-arrow" href="${viewAllHref}" data-save-query="${esc(query)}">View all ${matches.length} results →</a>
        </div>
        <ul class="search-cards">${matches.slice(0, 5).map(p => renderResultCard(p, query)).join('')}</ul>
        <div class="search-results__foot">
          <a class="btn btn--dark" href="${viewAllHref}" data-save-query="${esc(query)}">View all ${matches.length} results →</a>
        </div>
      </div>`;
  }

  function mountSearchOverlay() {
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
          <input type="search" id="search-overlay-input" class="search-bar__input" placeholder="Search shirts, Bellroy, Seiko, navy linen..." autocomplete="off" aria-label="Search products">
          <button type="button" class="search-bar__clear" id="search-input-clear" hidden aria-label="Clear search">Clear</button>
          <button type="button" class="icon-btn search-bar__close" id="search-overlay-close" aria-label="Close search">✕</button>
        </form>
        <div class="search-body" id="search-overlay-body"></div>
      </div>`;

    document.body.append(backdropEl, overlayEl);

    inputEl = overlayEl.querySelector('#search-overlay-input');
    clearBtn = overlayEl.querySelector('#search-input-clear');
    resultsEl = overlayEl.querySelector('#search-overlay-body');

    overlayEl.querySelector('#search-overlay-close').addEventListener('click', closeSearch);
    backdropEl.addEventListener('click', closeSearch);

    clearBtn.addEventListener('click', () => {
      inputEl.value = '';
      clearBtn.hidden = true;
      renderIdleState();
      inputEl.focus();
    });

    overlayEl.querySelector('#search-overlay-form').addEventListener('submit', event => {
      event.preventDefault();
      const query = inputEl.value.trim();
      if (!query) return;
      saveRecentSearch(query);
      window.location.href = `catalog.html?q=${encodeURIComponent(query)}`;
    });

    // Debounce input (~150ms) so fast typing does not re-render results on every single keystroke
    inputEl.addEventListener('input', () => {
      const value = inputEl.value;
      clearBtn.hidden = !value.length;
      clearTimeout(debounceTimer);
      if (!value.trim()) {
        renderIdleState();
        return;
      }
      debounceTimer = setTimeout(() => renderLiveResults(value.trim()), DEBOUNCE_MS);
    });

    resultsEl.addEventListener('click', event => {
      if (event.target.closest('[data-clear-recent]')) {
        try { localStorage.removeItem(RECENT_KEY); } catch { /* ignore */ }
        renderIdleState();
        return;
      }
      const tagBtn = event.target.closest('[data-search-tag]');
      if (tagBtn) {
        inputEl.value = tagBtn.dataset.searchTag;
        clearBtn.hidden = false;
        renderLiveResults(inputEl.value);
        inputEl.focus();
        return;
      }
      const savedLink = event.target.closest('[data-save-query]');
      if (savedLink) saveRecentSearch(savedLink.dataset.saveQuery);
    });
  }

  function openSearch() {
    mountSearchOverlay();
    buildSearchIndex();
    isOpen = true;
    backdropEl.hidden = false;
    overlayEl.hidden = false;
    overlayEl.setAttribute('aria-hidden', 'false');

    const urlQuery = new URLSearchParams(window.location.search).get('q') || '';
    if (urlQuery && !inputEl.value) {
      inputEl.value = urlQuery;
      clearBtn.hidden = false;
      renderLiveResults(urlQuery);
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

  /* --- 5. Bind Navbar Trigger & Export Engine --- */

  document.querySelectorAll('.nav__actions .icon-btn[aria-label="Search"]').forEach(btn => {
    btn.addEventListener('click', () => (isOpen ? closeSearch() : openSearch()));
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen) closeSearch();
  });

  if (window.PRODUCTS?.length) buildSearchIndex();

  window.SearchEngine = {
    searchProducts,
    renderCharacterSvg,
    openSearch,
    closeSearch,
    CATEGORY_SUGGESTIONS,
  };
})();
