/* ==========================================================================
   VERNON — Dynamic Catalog, URL State & Faceted Filter Engine
   File: js/pages/catalog.js
   Loads on: catalog.html only
   Reads:    window.PRODUCTS, window.FILTER_SCHEMAS, window.Store, window.SearchEngine
   Provides: Live facet counts, URLSearchParams sync, chips, sort & Load More
   ========================================================================== */
(() => {
  'use strict';

  const { esc, renderProductCard, labelForCategory, labelForSubcategory } = window.Store;
  const PRODUCTS = window.PRODUCTS || [];
  const SCHEMAS = window.FILTER_SCHEMAS;
  const PRICE_MAP = Object.fromEntries(SCHEMAS.universal.prices.map(r => [r.value, r]));
  const BATCH_SIZE = 24;

  /* --- 1. DOM References & Filter State (URLSearchParams) --- */

  const breadcrumbEl = document.getElementById('breadcrumb');
  const titleEl = document.getElementById('catalog-title');
  const countEl = document.getElementById('result-count');
  const filterPanelEl = document.getElementById('filters');
  const filterGroupsEl = document.getElementById('filter-groups');
  const chipsEl = document.getElementById('active-chips');
  const formEl = document.getElementById('filter-form');
  const sortEl = document.getElementById('sort');
  const gridEl = document.getElementById('catalog-grid');
  const emptyEl = document.getElementById('empty-state');
  const paginationEl = document.getElementById('catalog-pagination');
  const paginationStatusEl = document.getElementById('pagination-status');
  const paginationFillEl = document.getElementById('pagination-fill');
  const loadMoreBtn = document.getElementById('load-more-btn');

  let currentList = [];
  let renderedCount = 0;
  let fadeTimer = null;

  // Read initial filter state directly from the URL query string (?category=, ?brand=, ?q=, etc.)
  const initialParams = new URLSearchParams(window.location.search);
  const state = {
    q: (initialParams.get('q') || '').trim(),
    category: initialParams.get('category') || '',
    subcategories: initialParams.getAll('subcategory').filter(Boolean),
    brands: initialParams.getAll('brand').filter(Boolean),
    prices: initialParams.getAll('price').filter(Boolean),
    colors: initialParams.getAll('color').filter(Boolean),
    occasions: initialParams.getAll('occasion').filter(Boolean),
    attrs: {},
    sort: initialParams.get('sort') || 'featured',
  };

  if (sortEl && ['featured', 'price-asc', 'price-desc'].includes(state.sort)) {
    sortEl.value = state.sort;
  }

  /* --- 2. Filtering & Facet Matching Helpers --- */

  function getActiveSpecificSchema() {
    if (state.subcategories.length === 1) return SCHEMAS.subcategories[state.subcategories[0]] || [];
    if (state.category && SCHEMAS.categories[state.category]) return SCHEMAS.categories[state.category];
    return [];
  }

  // Hydrate subcategory-specific query params (e.g. ?collar=Spread) on initial page load
  getActiveSpecificSchema().forEach(group => {
    const vals = initialParams.getAll(group.key).filter(Boolean);
    if (vals.length) state.attrs[group.key] = vals;
  });

  function matchesAttribute(productVal, selected) {
    if (!selected?.length) return true;
    return Array.isArray(productVal)
      ? productVal.some(v => selected.includes(v))
      : selected.includes(productVal);
  }

  function matchesPriceRange(price, selectedRanges) {
    if (!selectedRanges.length) return true;
    return selectedRanges.some(key => {
      const range = PRICE_MAP[key];
      return range && price >= range.min && price < range.max;
    });
  }

  // Use SearchEngine relevance results as the base pool when ?q= is active
  function getSourceProducts() {
    if (state.q && window.SearchEngine?.searchProducts) {
      return window.SearchEngine.searchProducts(state.q);
    }
    return PRODUCTS;
  }

  // Filter products by all active facets; pass excludeFacet to calculate live sidebar counts accurately
  function filterByState(excludeFacet = '') {
    const specificSchema = getActiveSpecificSchema();
    return getSourceProducts().filter(product => {
      if (state.category && product.category !== state.category) return false;
      if (excludeFacet !== 'subcategory' && state.subcategories.length && !state.subcategories.includes(product.subcategory)) return false;
      if (excludeFacet !== 'brand' && state.brands.length && !state.brands.includes(product.brand)) return false;
      if (excludeFacet !== 'price' && !matchesPriceRange(product.price, state.prices)) return false;
      if (excludeFacet !== 'color' && state.colors.length) {
        const productColors = product.colors || [product.color];
        if (!productColors.some(c => state.colors.includes(c))) return false;
      }
      if (excludeFacet !== 'occasion' && state.occasions.length && !product.occasions.some(o => state.occasions.includes(o))) return false;

      for (const group of specificSchema) {
        if (excludeFacet === `attr:${group.key}`) continue;
        const selected = state.attrs[group.key];
        if (selected?.length && !matchesAttribute(product[group.key], selected)) return false;
      }
      return true;
    });
  }

  function getFilteredAndSortedProducts() {
    const list = filterByState();
    if (state.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (state.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    return list;
  }

  /* --- 3. Dynamic Sidebar Rendering (with Live Counts) --- */

  function renderCheckboxRow(name, value, label, count, checked, swatchHex = '') {
    const emptyClass = count === 0 && !checked ? ' check--empty' : '';
    const swatchHtml = swatchHex ? `<span class="swatch" style="background:${swatchHex}" aria-hidden="true"></span>` : '';
    return `
      <label class="check${emptyClass}">
        <input type="checkbox" name="${name}" value="${esc(value)}" ${checked ? 'checked' : ''}>
        ${swatchHtml}
        <span>${label}</span>
        <span class="count">${count}</span>
      </label>`;
  }

  function renderFieldset(legend, rows) {
    if (!rows.length) return '';
    return `<fieldset><legend>${legend}</legend>${rows.join('')}</fieldset>`;
  }

  function renderFilterSidebar() {
    const prevScroll = filterPanelEl ? filterPanelEl.scrollTop : 0;
    const src = getSourceProducts();
    const catPool = state.category ? src.filter(p => p.category === state.category) : src;
    const scopePool = catPool.filter(p => !state.subcategories.length || state.subcategories.includes(p.subcategory));
    const specificSchema = getActiveSpecificSchema();
    const sections = [];

    // Subcategory-specific filters (shown at top when viewing a department or subcategory)
    if (specificSchema.length) {
      const scopeName = state.subcategories.length === 1
        ? labelForSubcategory(state.subcategories[0])
        : labelForCategory(state.category);
      sections.push(`<p class="filters__section-label">${scopeName} Filters</p>`);

      specificSchema.forEach(group => {
        const facetPool = filterByState(`attr:${group.key}`);
        const selected = state.attrs[group.key] || [];
        const rows = group.options.map(opt => {
          const count = facetPool.filter(p => matchesAttribute(p[group.key], [opt])).length;
          return renderCheckboxRow(`attr:${group.key}`, opt, opt, count, selected.includes(opt));
        });
        sections.push(renderFieldset(group.label, rows));
      });
    }

    sections.push('<p class="filters__section-label">Universal Filters</p>');

    // Subcategory switcher
    const subSet = new Set([...catPool.map(p => p.subcategory), ...state.subcategories]);
    if (subSet.size > 1) {
      const subPool = filterByState('subcategory');
      const subRows = Array.from(subSet).map(sub => {
        const count = subPool.filter(p => p.subcategory === sub).length;
        return renderCheckboxRow('subcategory', sub, labelForSubcategory(sub), count, state.subcategories.includes(sub));
      });
      sections.push(renderFieldset('Subcategory', subRows));
    }

    // Universal facets: Brand, Price, Color, Occasion
    const brandPool = filterByState('brand');
    const brandSet = new Set([...scopePool.map(p => p.brand), ...state.brands]);
    sections.push(renderFieldset('Brand', Array.from(brandSet).sort().map(brand => {
      const count = brandPool.filter(p => p.brand === brand).length;
      return renderCheckboxRow('brand', brand, brand, count, state.brands.includes(brand));
    })));

    const pricePool = filterByState('price');
    sections.push(renderFieldset('Price', SCHEMAS.universal.prices.map(range => {
      const count = pricePool.filter(p => p.price >= range.min && p.price < range.max).length;
      return renderCheckboxRow('price', range.value, range.label, count, state.prices.includes(range.value));
    })));

    const colorPool = filterByState('color');
    sections.push(renderFieldset('Color', SCHEMAS.universal.colors.map(color => {
      const count = colorPool.filter(p => (p.colors ? p.colors.includes(color.value) : p.color === color.value)).length;
      return renderCheckboxRow('color', color.value, color.value, count, state.colors.includes(color.value), color.hex);
    })));

    const occasionPool = filterByState('occasion');
    sections.push(renderFieldset('Occasion', SCHEMAS.universal.occasions.map(occ => {
      const count = occasionPool.filter(p => p.occasions.includes(occ)).length;
      return renderCheckboxRow('occasion', occ, occ, count, state.occasions.includes(occ));
    })));

    filterGroupsEl.innerHTML = sections.join('');
    if (filterPanelEl) filterPanelEl.scrollTop = prevScroll;
  }

  /* --- 4. Active Filter Chips, Breadcrumb & URL Sync --- */

  function renderActiveChips() {
    const chips = [];
    const pushChip = (type, value, label) => chips.push({ type, value, label });

    if (state.q) pushChip('q', state.q, `Search: "${state.q}"`);
    state.brands.forEach(v => pushChip('brand', v, v));
    state.prices.forEach(v => pushChip('price', v, PRICE_MAP[v]?.label || v));
    state.colors.forEach(v => pushChip('color', v, v));
    state.occasions.forEach(v => pushChip('occasion', v, v));
    getActiveSpecificSchema().forEach(group => {
      (state.attrs[group.key] || []).forEach(v => pushChip(`attr:${group.key}`, v, `${group.label}: ${v}`));
    });

    chipsEl.hidden = chips.length === 0;
    chipsEl.innerHTML = chips.map(chip => `
      <button type="button" class="chip" data-remove-type="${chip.type}" data-remove-val="${esc(chip.value)}">
        ${esc(chip.label)} <span aria-hidden="true">×</span>
      </button>`).join('');
  }

  function updateCatalogHeader(count) {
    const crumbs = [{ label: 'Home', href: 'index.html' }];
    let heading = 'All Products';

    if (state.q) {
      crumbs.push({ label: 'Search' }, { label: `"${state.q}"` });
      heading = `Search results for "${state.q}"`;
    } else {
      if (state.category) {
        const catLabel = labelForCategory(state.category);
        crumbs.push({ label: catLabel, href: `catalog.html?category=${state.category}` });
        heading = catLabel;
      }

      if (state.subcategories.length === 1) {
        heading = labelForSubcategory(state.subcategories[0]);
        crumbs.push({ label: heading });
      } else if (state.subcategories.length > 1) {
        crumbs.push({ label: `${state.subcategories.length} Subcategories` });
      } else if (state.occasions.length === 1 && !state.category) {
        heading = state.occasions[0];
        crumbs.push({ label: 'Occasion' }, { label: heading });
      } else if (state.brands.length === 1 && !state.category) {
        heading = state.brands[0];
        crumbs.push({ label: 'Brands', href: 'brands.html' }, { label: heading });
      } else if (crumbs.length === 1) {
        crumbs.push({ label: 'All Products' });
      }

      if (state.category && state.brands.length === 1 && !state.subcategories.length) {
        crumbs.push({ label: state.brands[0] });
        heading = `${state.brands[0]} ${labelForCategory(state.category)}`;
      }
    }

    breadcrumbEl.innerHTML = crumbs.map((crumb, idx) => {
      const isLast = idx === crumbs.length - 1;
      return isLast || !crumb.href
        ? `<li aria-current="page">${esc(crumb.label)}</li>`
        : `<li><a href="${crumb.href}">${esc(crumb.label)}</a></li>`;
    }).join('');

    titleEl.textContent = heading;
    document.title = `${heading} — VERNON`;
    countEl.textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
  }

  // Keep the browser URL synchronized with active filters without reloading the page
  function syncUrlParams() {
    const next = new URLSearchParams();
    if (state.q) next.set('q', state.q);
    if (state.category) next.set('category', state.category);
    state.subcategories.forEach(v => next.append('subcategory', v));
    state.brands.forEach(v => next.append('brand', v));
    state.prices.forEach(v => next.append('price', v));
    state.colors.forEach(v => next.append('color', v));
    state.occasions.forEach(v => next.append('occasion', v));
    getActiveSpecificSchema().forEach(group => {
      (state.attrs[group.key] || []).forEach(v => next.append(group.key, v));
    });
    if (state.sort !== 'featured') next.set('sort', state.sort);

    const qs = next.toString();
    history.replaceState(null, '', qs ? `catalog.html?${qs}` : 'catalog.html');
  }

  /* --- 5. Product Grid, Batch Pagination & Empty State --- */

  function buildCardMetaText(product) {
    const schema = SCHEMAS.subcategories[product.subcategory] || [];
    const parts = [];
    schema.slice(0, 2).forEach(group => {
      const val = product[group.key];
      if (Array.isArray(val) && val.length) parts.push(val[0]);
      else if (val) parts.push(val);
    });
    if (product.color) parts.push(product.color);
    return parts.join(' · ') || product.style;
  }

  const buildCardHtml = product =>
    renderProductCard(product, { metaText: buildCardMetaText(product), showQuickAdd: true });

  function updatePagination() {
    if (!paginationEl) return;
    const total = currentList.length;

    if (total === 0) {
      paginationEl.hidden = true;
      return;
    }

    paginationEl.hidden = false;
    const shown = Math.min(renderedCount, total);
    paginationStatusEl.textContent = `Showing ${shown} of ${total} ${total === 1 ? 'item' : 'items'}`;
    paginationFillEl.style.width = `${Math.round((shown / total) * 100)}%`;

    const remaining = total - shown;
    loadMoreBtn.hidden = remaining <= 0;
    if (remaining > 0) loadMoreBtn.textContent = `Load More (${Math.min(BATCH_SIZE, remaining)})`;
  }

  function appendNextBatch() {
    if (renderedCount >= currentList.length) return;
    const nextSlice = currentList.slice(renderedCount, renderedCount + BATCH_SIZE);
    gridEl.insertAdjacentHTML('beforeend', nextSlice.map(buildCardHtml).join(''));
    renderedCount += nextSlice.length;
    updatePagination();
  }

  function renderEmptyState() {
    const charSvg = window.SearchEngine?.renderCharacterSvg?.('empty') || '';
    const categories = window.SearchEngine?.CATEGORY_SUGGESTIONS || [];
    const headline = state.q ? `No matches found for "${state.q}"` : 'No products match these filters.';

    emptyEl.innerHTML = `
      ${charSvg}
      <p class="empty__title">${esc(headline)}</p>
      <p class="empty__sub">Explore our departments or clear your active filters to start fresh.</p>
      <div class="search-pills search-pills--center">
        ${categories.map(c => `<a class="search-pill" href="${c.href}">${esc(c.label)}</a>`).join('')}
      </div>
      <button type="button" class="btn btn--dark empty__reset" id="empty-reset">Clear All</button>`;
  }

  function renderProductGrid(animate = true) {
    currentList = getFilteredAndSortedProducts();
    renderedCount = 0;
    updateCatalogHeader(currentList.length);
    renderActiveChips();
    emptyEl.hidden = currentList.length > 0;
    if (currentList.length === 0) renderEmptyState();

    const paint = () => {
      const initialSlice = currentList.slice(0, BATCH_SIZE);
      gridEl.innerHTML = initialSlice.map(buildCardHtml).join('');
      renderedCount = initialSlice.length;
      updatePagination();
      gridEl.classList.remove('is-updating');
    };

    clearTimeout(fadeTimer);
    if (!animate) return paint();
    gridEl.classList.add('is-updating');
    fadeTimer = setTimeout(paint, 150);
  }

  /* --- 6. User Interaction Handlers --- */

  function applySidebarFilters(event) {
    const formData = new FormData(formEl);
    const prevSubKey = state.subcategories.join(',');

    if (formEl.querySelector('input[name="subcategory"]')) {
      state.subcategories = formData.getAll('subcategory');
    }
    state.brands = formData.getAll('brand');
    state.prices = formData.getAll('price');
    state.colors = formData.getAll('color');
    state.occasions = formData.getAll('occasion');
    state.sort = sortEl.value;

    const nextAttrs = {};
    for (const [key, val] of formData.entries()) {
      if (key.startsWith('attr:')) {
        const attrKey = key.slice(5);
        (nextAttrs[attrKey] = nextAttrs[attrKey] || []).push(val);
      }
    }
    state.attrs = nextAttrs;

    // Reset subcategory-specific attributes whenever the user switches subcategories
    if (event?.target?.name === 'subcategory' && state.subcategories.join(',') !== prevSubKey) {
      state.attrs = {};
    }

    syncUrlParams();
    if (event?.target !== sortEl) renderFilterSidebar();
    renderProductGrid();
  }

  function clearAllFilters() {
    state.q = '';
    state.category = '';
    state.subcategories = [];
    state.brands = [];
    state.prices = [];
    state.colors = [];
    state.occasions = [];
    state.attrs = {};
    state.sort = 'featured';
    sortEl.value = 'featured';
    syncUrlParams();
    renderFilterSidebar();
    renderProductGrid();
  }

  chipsEl.addEventListener('click', event => {
    const chipBtn = event.target.closest('.chip');
    if (!chipBtn) return;

    const { removeType: type, removeVal: val } = chipBtn.dataset;
    if (type === 'q') state.q = '';
    else if (type.startsWith('attr:')) {
      const attrKey = type.slice(5);
      state.attrs[attrKey] = (state.attrs[attrKey] || []).filter(v => v !== val);
    } else if (type === 'brand') state.brands = state.brands.filter(v => v !== val);
    else if (type === 'price') state.prices = state.prices.filter(v => v !== val);
    else if (type === 'color') state.colors = state.colors.filter(v => v !== val);
    else if (type === 'occasion') state.occasions = state.occasions.filter(v => v !== val);

    syncUrlParams();
    renderFilterSidebar();
    renderProductGrid();
  });

  formEl.addEventListener('change', applySidebarFilters);
  sortEl.addEventListener('change', applySidebarFilters);
  loadMoreBtn?.addEventListener('click', appendNextBatch);
  document.getElementById('clear-filters')?.addEventListener('click', clearAllFilters);
  emptyEl.addEventListener('click', event => {
    if (event.target.closest('#empty-reset')) clearAllFilters();
  });

  // Mobile drawer toggle for filter panel
  const filterToggleBtn = document.getElementById('filter-toggle');
  filterToggleBtn?.addEventListener('click', () => {
    const isOpen = filterPanelEl.classList.toggle('is-open');
    filterToggleBtn.setAttribute('aria-expanded', isOpen);
  });

  renderFilterSidebar();
  renderProductGrid(false);
})();
