/* ==========================================================
   Beta — Dynamic Catalog & Filter Engine (catalog.html)
   Folder: js/catalog.js
   Renders 4 Universal Filters (Brand, Price, Color, Occasion)
   + dynamic Subcategory-Specific Filters from FILTER_SCHEMAS.
   ========================================================== */
(() => {
  'use strict';

  const { slug, esc, MENU, DEPARTMENTS, renderProductCard } = window.Store;
  const PRODUCTS = window.PRODUCTS || [];
  const SCHEMAS = window.FILTER_SCHEMAS;

  // Build label lookup from MENU taxonomy so labels match the navbar
  const CATEGORY_LABELS = {};
  const SUBCATEGORY_LABELS = {};
  DEPARTMENTS.forEach(cat => {
    CATEGORY_LABELS[cat] = MENU[cat].label;
    MENU[cat].sub.forEach(name => {
      SUBCATEGORY_LABELS[slug(name)] = name;
    });
  });

  const labelForCategory = c => CATEGORY_LABELS[c] || c;
  const labelForSubcategory = s => SUBCATEGORY_LABELS[s] || s.replace(/-/g, ' ').replace(/\b\w/g, m => m.toUpperCase());
  const labelForGender = g => (g === 'women' ? 'Women' : g === 'men' ? 'Men' : g);

  const PRICE_MAP = Object.fromEntries(SCHEMAS.universal.prices.map(p => [p.value, p]));
  const BATCH_SIZE = 24;

  /* ---------- DOM ---------- */
  const breadcrumbEl = document.getElementById('breadcrumb');
  const titleEl = document.getElementById('catalog-title');
  const countEl = document.getElementById('result-count');
  const filterPanelEl = document.getElementById('filters');
  const filterGroupsEl = document.getElementById('filter-groups');
  const chipsEl = document.getElementById('active-chips');
  const form = document.getElementById('filter-form');
  const sortEl = document.getElementById('sort');
  const grid = document.getElementById('catalog-grid');
  const emptyEl = document.getElementById('empty-state');
  const paginationEl = document.getElementById('catalog-pagination');
  const paginationStatusEl = document.getElementById('pagination-status');
  const paginationFillEl = document.getElementById('pagination-fill');
  const loadMoreBtn = document.getElementById('load-more-btn');

  let currentList = [];
  let renderedCount = 0;

  /* ---------- State (initialized from URLSearchParams) ---------- */
  const params = new URLSearchParams(window.location.search);
  const state = {
    q: (params.get('q') || '').trim(),
    category: params.get('category') || '',
    subcategories: params.getAll('subcategory').filter(Boolean),
    brands: params.getAll('brand').filter(Boolean),
    prices: params.getAll('price').filter(Boolean),
    colors: params.getAll('color').filter(Boolean),
    occasions: params.getAll('occasion').filter(Boolean),
    genders: params.getAll('gender').filter(Boolean),
    attrs: {}, // dynamic subcategory-specific filters: { collar: ['Button-Down'], ... }
    sort: params.get('sort') || 'featured',
  };

  if (sortEl && ['featured', 'price-asc', 'price-desc'].includes(state.sort)) {
    sortEl.value = state.sort;
  }

  /* ---------- Determine active category-specific filter schema ---------- */
  function activeSpecificSchema() {
    if (state.subcategories.length === 1) {
      return SCHEMAS.subcategories[state.subcategories[0]] || [];
    }
    if (state.category && SCHEMAS.categories[state.category]) {
      return SCHEMAS.categories[state.category];
    }
    return [];
  }

  // Hydrate any attribute query params present in the initial URL
  activeSpecificSchema().forEach(group => {
    const vals = params.getAll(group.key).filter(Boolean);
    if (vals.length) state.attrs[group.key] = vals;
  });

  // Helper: test whether product property (string or array) matches selected values
  function matchesAttr(productVal, selected) {
    if (!selected || !selected.length) return true;
    if (Array.isArray(productVal)) return productVal.some(v => selected.includes(v));
    return selected.includes(productVal);
  }

  function matchesPrice(price, selectedRanges) {
    if (!selectedRanges.length) return true;
    return selectedRanges.some(key => {
      const r = PRICE_MAP[key];
      return r && price >= r.min && price < r.max;
    });
  }

  /* ---------- Source Product Pool (uses SearchEngine when ?q= is active) ---------- */
  function sourceProducts() {
    if (state.q && window.SearchEngine?.searchProducts) {
      return window.SearchEngine.searchProducts(state.q);
    }
    return PRODUCTS;
  }

  /* ---------- Filter Helper (supports excluding 1 facet for live sidebar counts) ---------- */
  function filterByState(excludeFacet = '') {
    const specificSchema = activeSpecificSchema();
    return sourceProducts().filter(p => {
      if (state.category && p.category !== state.category) return false;
      if (excludeFacet !== 'subcategory' && state.subcategories.length && !state.subcategories.includes(p.subcategory)) return false;
      if (excludeFacet !== 'brand' && state.brands.length && !state.brands.includes(p.brand)) return false;
      if (excludeFacet !== 'price' && !matchesPrice(p.price, state.prices)) return false;
      if (excludeFacet !== 'color' && state.colors.length) {
        const pColors = p.colors || [p.color];
        if (!pColors.some(c => state.colors.includes(c))) return false;
      }
      if (excludeFacet !== 'occasion' && state.occasions.length && !p.occasions.some(o => state.occasions.includes(o))) return false;
      if (excludeFacet !== 'gender' && state.genders.length && p.gender !== 'unisex' && !state.genders.includes(p.gender)) return false;

      // Subcategory-specific attributes
      for (const group of specificSchema) {
        if (excludeFacet === `attr:${group.key}`) continue;
        const selected = state.attrs[group.key];
        if (selected && selected.length && !matchesAttr(p[group.key], selected)) {
          return false;
        }
      }
      return true;
    });
  }

  // Base scope for discovering available brands/subcategories in current view
  function basePool() {
    return sourceProducts().filter(p => {
      if (state.category && p.category !== state.category) return false;
      if (state.subcategories.length && !state.subcategories.includes(p.subcategory)) return false;
      return true;
    });
  }

  function categoryPool() {
    const src = sourceProducts();
    return state.category
      ? src.filter(p => p.category === state.category)
      : src;
  }

  /* ---------- Render Dynamic Sidebar (with Live Facet Counts) ---------- */
  function checkboxRow(name, value, label, count, checked, swatchHex = '') {
    const emptyClass = count === 0 && !checked ? ' check--empty' : '';
    const swatch = swatchHex ? `<span class="swatch" style="background:${swatchHex}" aria-hidden="true"></span>` : '';
    return `
      <label class="check${emptyClass}">
        <input type="checkbox" name="${name}" value="${value.replace(/"/g, '&quot;')}" ${checked ? 'checked' : ''}>
        ${swatch}
        <span>${label}</span>
        <span class="count">${count}</span>
      </label>`;
  }

  function renderFieldset(legend, rows, badge = '') {
    if (!rows.length) return '';
    const badgeHtml = badge ? `<span class="filters__badge">${badge}</span>` : '';
    return `
      <fieldset>
        <legend>${legend} ${badgeHtml}</legend>
        ${rows.join('')}
      </fieldset>`;
  }

  function renderSidebar() {
    const prevScroll = filterPanelEl ? filterPanelEl.scrollTop : 0;
    const catPool = categoryPool();
    const pool = basePool();
    const specificSchema = activeSpecificSchema();
    const sections = [];

    // 1. Subcategory-Specific Filters (placed prominently at top when active)
    if (specificSchema.length) {
      const scopeName = state.subcategories.length === 1
        ? labelForSubcategory(state.subcategories[0])
        : labelForCategory(state.category);
      sections.push(`<p class="filters__section-label">${scopeName} Filters</p>`);

      specificSchema.forEach(group => {
        const facetPool = filterByState(`attr:${group.key}`);
        const selected = state.attrs[group.key] || [];
        const rows = group.options.map(opt => {
          const count = facetPool.filter(p => matchesAttr(p[group.key], [opt])).length;
          return checkboxRow(`attr:${group.key}`, opt, opt, count, selected.includes(opt));
        });
        sections.push(renderFieldset(group.label, rows));
      });
    }

    // 2. Universal Filters Section
    sections.push(`<p class="filters__section-label">Universal Filters</p>`);

    // Subcategory switcher (lets users switch subcategories cleanly inside a department or catalog)
    const subSet = new Set(catPool.map(p => p.subcategory));
    state.subcategories.forEach(s => subSet.add(s));
    if (subSet.size > 1) {
      const subFacetPool = filterByState('subcategory');
      const subRows = Array.from(subSet).map(s => {
        const count = subFacetPool.filter(p => p.subcategory === s).length;
        return checkboxRow('subcategory', s, labelForSubcategory(s), count, state.subcategories.includes(s));
      });
      sections.push(renderFieldset('Subcategory', subRows));
    }

    // Universal 1: Brand
    const brandFacetPool = filterByState('brand');
    const brandSet = new Set(pool.map(p => p.brand));
    state.brands.forEach(b => brandSet.add(b));
    const brandRows = Array.from(brandSet).sort().map(b => {
      const count = brandFacetPool.filter(p => p.brand === b).length;
      return checkboxRow('brand', b, b, count, state.brands.includes(b));
    });
    sections.push(renderFieldset('Brand', brandRows));

    // Universal 2: Price
    const priceFacetPool = filterByState('price');
    const priceRows = SCHEMAS.universal.prices.map(r => {
      const count = priceFacetPool.filter(p => p.price >= r.min && p.price < r.max).length;
      return checkboxRow('price', r.value, r.label, count, state.prices.includes(r.value));
    });
    sections.push(renderFieldset('Price', priceRows));

    // Universal 3: Color (matches across all colorway variants)
    const colorFacetPool = filterByState('color');
    const colorRows = SCHEMAS.universal.colors.map(c => {
      const count = colorFacetPool.filter(p => (p.colors ? p.colors.includes(c.value) : p.color === c.value)).length;
      return checkboxRow('color', c.value, c.value, count, state.colors.includes(c.value), c.hex);
    });
    sections.push(renderFieldset('Color', colorRows));

    // Universal 4: Occasion
    const occasionFacetPool = filterByState('occasion');
    const occasionRows = SCHEMAS.universal.occasions.map(o => {
      const count = occasionFacetPool.filter(p => p.occasions.includes(o)).length;
      return checkboxRow('occasion', o, o, count, state.occasions.includes(o));
    });
    sections.push(renderFieldset('Occasion', occasionRows));

    // Gender (compact 2-option filter when browsing across genders)
    const genderFacetPool = filterByState('gender');
    const genderRows = ['women', 'men'].map(g => {
      const count = genderFacetPool.filter(p => p.gender === g || p.gender === 'unisex').length;
      return checkboxRow('gender', g, labelForGender(g), count, state.genders.includes(g));
    });
    sections.push(renderFieldset('Gender', genderRows));

    filterGroupsEl.innerHTML = sections.join('');
    if (filterPanelEl) filterPanelEl.scrollTop = prevScroll;
  }

  /* ---------- Filter & Sort Products ---------- */
  function filterProducts() {
    const list = filterByState();
    if (state.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (state.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    return list;
  }

  /* ---------- Active Filter Chips ---------- */
  function renderChips() {
    const chips = [];
    const add = (type, value, label) => chips.push({ type, value, label });

    if (state.q) add('q', state.q, `Search: "${state.q}"`);
    state.genders.forEach(v => add('gender', v, labelForGender(v)));
    state.brands.forEach(v => add('brand', v, v));
    state.prices.forEach(v => add('price', v, PRICE_MAP[v] ? PRICE_MAP[v].label : v));
    state.colors.forEach(v => add('color', v, v));
    state.occasions.forEach(v => add('occasion', v, v));
    activeSpecificSchema().forEach(group => {
      (state.attrs[group.key] || []).forEach(v => add(`attr:${group.key}`, v, `${group.label}: ${v}`));
    });

    chipsEl.hidden = chips.length === 0;
    chipsEl.innerHTML = chips.map(c => `
      <button type="button" class="chip" data-remove-type="${c.type}" data-remove-val="${esc(c.value)}">
        ${esc(c.label)} <span aria-hidden="true">×</span>
      </button>`).join('');
  }

  /* ---------- Breadcrumb & Page Title ---------- */
  function updateHeader(count) {
    const crumbs = [{ label: 'Home', href: 'index.html' }];
    let heading = 'All Products';

    if (state.q) {
      crumbs.push({ label: 'Search' }, { label: `"${state.q}"` });
      heading = `Search results for "${state.q}"`;
    } else {
      if (state.genders.length === 1) {
        const gLabel = labelForGender(state.genders[0]);
        crumbs.push({ label: gLabel, href: `catalog.html?gender=${state.genders[0]}` });
        heading = `${gLabel}'s Collection`;
      }

      if (state.category) {
        const cLabel = labelForCategory(state.category);
        crumbs.push({ label: cLabel, href: `catalog.html?category=${state.category}` });
        heading = state.genders.length === 1 ? `${labelForGender(state.genders[0])}'s ${cLabel}` : cLabel;
      }

      if (state.subcategories.length === 1) {
        const sLabel = labelForSubcategory(state.subcategories[0]);
        crumbs.push({ label: sLabel });
        heading = state.genders.length === 1 ? `${labelForGender(state.genders[0])}'s ${sLabel}` : sLabel;
      } else if (state.subcategories.length > 1) {
        crumbs.push({ label: `${state.subcategories.length} Subcategories` });
      } else if (state.occasions.length === 1 && !state.category) {
        crumbs.push({ label: 'Occasion' }, { label: state.occasions[0] });
        heading = state.occasions[0];
      } else if (state.brands.length === 1 && !state.category) {
        crumbs.push({ label: 'Brands', href: 'brands.html' }, { label: state.brands[0] });
        heading = state.brands[0];
      } else if (crumbs.length === 1) {
        crumbs.push({ label: 'All Products' });
      }

      if (state.category && state.brands.length === 1 && !state.subcategories.length) {
        crumbs.push({ label: state.brands[0] });
        heading = `${state.brands[0]} ${labelForCategory(state.category)}`;
      }
    }

    breadcrumbEl.innerHTML = crumbs.map((c, idx) => {
      const isLast = idx === crumbs.length - 1;
      return isLast || !c.href
        ? `<li aria-current="page">${esc(c.label)}</li>`
        : `<li><a href="${c.href}">${esc(c.label)}</a></li>`;
    }).join('');

    titleEl.textContent = heading;
    document.title = `${heading} — Beta`;
    countEl.textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
  }

  /* ---------- Sync URL cleanly ---------- */
  function syncUrl() {
    const next = new URLSearchParams();
    if (state.q) next.set('q', state.q);
    if (state.category) next.set('category', state.category);
    state.subcategories.forEach(v => next.append('subcategory', v));
    state.brands.forEach(v => next.append('brand', v));
    state.prices.forEach(v => next.append('price', v));
    state.colors.forEach(v => next.append('color', v));
    state.occasions.forEach(v => next.append('occasion', v));
    state.genders.forEach(v => next.append('gender', v));
    activeSpecificSchema().forEach(group => {
      (state.attrs[group.key] || []).forEach(v => next.append(group.key, v));
    });
    if (state.sort !== 'featured') next.set('sort', state.sort);

    const qs = next.toString();
    history.replaceState(null, '', qs ? `catalog.html?${qs}` : 'catalog.html');
  }

  /* ---------- Product Card Metadata & Rendering ---------- */
  function cardSummary(p) {
    const spec = SCHEMAS.subcategories[p.subcategory] || [];
    const bits = [];
    spec.slice(0, 2).forEach(g => {
      const v = p[g.key];
      if (Array.isArray(v) && v.length) bits.push(v[0]);
      else if (v) bits.push(v);
    });
    if (p.color) bits.push(p.color);
    return bits.join(' · ') || p.style;
  }

  const cardHtml = p => renderProductCard(p, { metaText: cardSummary(p), showQuickAdd: true });

  /* ---------- Batch Pagination ("Load More" — 24 items per batch) ---------- */
  function updatePagination() {
    const total = currentList.length;
    if (!paginationEl) return;

    if (total === 0) {
      paginationEl.hidden = true;
      return;
    }

    paginationEl.hidden = false;
    const shown = Math.min(renderedCount, total);
    paginationStatusEl.textContent = `Showing ${shown} of ${total} ${total === 1 ? 'item' : 'items'}`;
    paginationFillEl.style.width = `${Math.round((shown / total) * 100)}%`;

    const remaining = total - shown;
    if (remaining > 0) {
      const nextCount = Math.min(BATCH_SIZE, remaining);
      loadMoreBtn.hidden = false;
      loadMoreBtn.textContent = `Load More (${nextCount})`;
    } else {
      loadMoreBtn.hidden = true;
    }
  }

  function appendNextBatch() {
    if (renderedCount >= currentList.length) return;
    const slice = currentList.slice(renderedCount, renderedCount + BATCH_SIZE);
    grid.insertAdjacentHTML('beforeend', slice.map(cardHtml).join(''));
    renderedCount += slice.length;
    updatePagination();
  }

  function renderEmptyState() {
    const charSvg = window.SearchEngine?.renderCharacterSvg
      ? window.SearchEngine.renderCharacterSvg('empty')
      : '';
    const cats = window.SearchEngine?.CATEGORY_SUGGESTIONS || [
      { label: 'Clothing', href: 'catalog.html?category=clothing' },
      { label: 'Shoes', href: 'catalog.html?category=shoes' },
      { label: 'Accessories', href: 'catalog.html?category=accessories' },
      { label: 'Bags', href: 'catalog.html?category=bags' },
    ];
    const headline = state.q
      ? `No matches found for "${state.q}"`
      : 'No products match these filters.';

    emptyEl.innerHTML = `
      ${charSvg}
      <p class="empty__title">${esc(headline)}</p>
      <p class="empty__sub">Explore our departments or clear your active filters to start fresh.</p>
      <div class="search-pills search-pills--center">
        ${cats.map(c => `<a class="search-pill" href="${c.href}">${esc(c.label)}</a>`).join('')}
      </div>
      <button type="button" class="btn btn--dark empty__reset" id="empty-reset">Clear All</button>`;
  }

  let fadeTimer;
  function render(animate = true) {
    currentList = filterProducts();
    renderedCount = 0;
    updateHeader(currentList.length);
    renderChips();
    emptyEl.hidden = currentList.length > 0;
    if (currentList.length === 0) renderEmptyState();

    const paint = () => {
      const initialSlice = currentList.slice(0, BATCH_SIZE);
      grid.innerHTML = initialSlice.map(cardHtml).join('');
      renderedCount = initialSlice.length;
      updatePagination();
      grid.classList.remove('is-updating');
    };

    clearTimeout(fadeTimer);
    if (!animate) return paint();
    grid.classList.add('is-updating');
    fadeTimer = setTimeout(paint, 150);
  }

  function readSidebarState(e) {
    const data = new FormData(form);
    const prevSubKey = state.subcategories.join(',');

    // Only update subcategories if subcategory checkboxes exist in DOM
    if (form.querySelector('input[name="subcategory"]')) {
      state.subcategories = data.getAll('subcategory');
    }
    state.brands = data.getAll('brand');
    state.prices = data.getAll('price');
    state.colors = data.getAll('color');
    state.occasions = data.getAll('occasion');
    state.genders = data.getAll('gender');
    state.sort = sortEl.value;

    // Collect active dynamic attributes
    const nextAttrs = {};
    for (const [k, v] of data.entries()) {
      if (k.startsWith('attr:')) {
        const attrKey = k.slice(5);
        (nextAttrs[attrKey] = nextAttrs[attrKey] || []).push(v);
      }
    }
    state.attrs = nextAttrs;

    // If subcategory selection changed, reset subcategory-specific attributes
    if (e && e.target && e.target.name === 'subcategory' && state.subcategories.join(',') !== prevSubKey) {
      state.attrs = {};
    }

    syncUrl();
    // Dynamically refresh sidebar brand & attribute counts whenever filters change
    if (e && e.target !== sortEl) {
      renderSidebar();
    }
    render();
  }

  function clearAll() {
    state.q = '';
    state.category = '';
    state.subcategories = [];
    state.brands = [];
    state.prices = [];
    state.colors = [];
    state.occasions = [];
    state.genders = [];
    state.attrs = {};
    state.sort = 'featured';
    sortEl.value = 'featured';
    syncUrl();
    renderSidebar();
    render();
  }

  // Click an active chip to remove a single filter
  chipsEl.addEventListener('click', e => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    const { removeType: type, removeVal: val } = btn.dataset;
    if (type === 'q') state.q = '';
    else if (type.startsWith('attr:')) {
      const k = type.slice(5);
      state.attrs[k] = (state.attrs[k] || []).filter(x => x !== val);
    } else if (type === 'gender') state.genders = state.genders.filter(x => x !== val);
    else if (type === 'brand') state.brands = state.brands.filter(x => x !== val);
    else if (type === 'price') state.prices = state.prices.filter(x => x !== val);
    else if (type === 'color') state.colors = state.colors.filter(x => x !== val);
    else if (type === 'occasion') state.occasions = state.occasions.filter(x => x !== val);
    syncUrl();
    renderSidebar();
    render();
  });

  /* ---------- Events ---------- */
  form.addEventListener('change', readSidebarState);
  sortEl.addEventListener('change', readSidebarState);
  loadMoreBtn?.addEventListener('click', appendNextBatch);
  document.getElementById('clear-filters').addEventListener('click', clearAll);
  emptyEl.addEventListener('click', e => {
    if (e.target.closest('#empty-reset')) clearAll();
  });

  // Mobile: show/hide filter panel
  const toggle = document.getElementById('filter-toggle');
  const panel = document.getElementById('filters');
  toggle.addEventListener('click', () => {
    const open = panel.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open);
  });

  renderSidebar();
  render(false);
})();
