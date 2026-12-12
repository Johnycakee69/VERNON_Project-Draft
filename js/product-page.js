/* ==========================================================
   Beta — Hybrid Product Detail Page Controller (product.html)
   Folder: js/product-page.js
   Reads ?id= and optional ?color= via URLSearchParams.
   Handles Bellroy gallery/color switching, ZALORA adaptive
   size controls, Size Guide modal, wishlist, cart, & related row.
   ========================================================== */
(() => {
  'use strict';

  const {
    money, slug, esc, MENU, DEPARTMENTS,
    addItemToCart, renderProductCard, wishlist,
  } = window.Store;
  const PRODUCTS = window.PRODUCTS || [];

  // Label lookup from MENU taxonomy
  const CATEGORY_LABELS = {};
  const SUBCATEGORY_LABELS = {};
  DEPARTMENTS.forEach(cat => {
    CATEGORY_LABELS[cat] = MENU[cat].label;
    MENU[cat].sub.forEach(name => { SUBCATEGORY_LABELS[slug(name)] = name; });
  });

  const labelForCat = c => CATEGORY_LABELS[c] || c;
  const labelForSub = s => SUBCATEGORY_LABELS[s] || s.replace(/-/g, ' ');

  /* ---------- Minimalist SVG Icons for the 2×3 Editorial Feature Grid ---------- */
  const ICONS = {
    fabric:   '<path d="M4 12c4-5 12-5 16 0-4 5-12 5-16 0Z"/><circle cx="12" cy="12" r="2"/>',
    stitch:   '<path d="M4 19 19 4M7 10l3 3M11 6l3 3M14 13l3 3"/>',
    fit:      '<path d="M3 7h18M6 7v4M10 7v3M14 7v4M18 7v3M3 17h18"/>',
    care:     '<path d="M12 3c4 5 6 8 6 11a6 6 0 1 1-12 0c0-3 2-6 6-11Z"/>',
    eco:      '<path d="M5 19c2-9 7-13 15-14-1 8-5 13-14 14Z"/><path d="M5 19l6-6"/>',
    warranty: '<path d="M12 3 4 6v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
    cushion:  '<rect x="3" y="9" width="18" height="6" rx="3"/><path d="M7 15v3M17 15v3"/>',
    grip:     '<path d="M3 16c4 0 4-6 9-6s5 6 9 6"/><path d="M5 19h14"/>',
    feather:  '<path d="M20 4C11 4 6 10 4 20c5-1 11-5 14-11"/><path d="M4 20l9-9"/>',
    water:    '<path d="M12 3s6 6.5 6 11a6 6 0 1 1-12 0c0-4.5 6-11 6-11Z"/>',
    shield:   '<path d="M12 3 4 6v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6l-8-3Z"/>',
    clock:    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    strap:    '<rect x="8" y="2" width="8" height="20" rx="2"/><circle cx="12" cy="12" r="3"/>',
    laptop:   '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
    zip:      '<path d="M12 3v18M9 6h3M12 9h3M9 12h3M12 15h3"/>',
    pocket:   '<path d="M5 6h14v9a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5V6Z"/><path d="M5 10h14"/>',
    gift:     '<rect x="3" y="8" width="18" height="4"/><path d="M5 12v8h14v-8M12 8v12"/>',
  };

  /* ---------- Resolve Product & Active Variant from URLSearchParams ---------- */
  const params = new URLSearchParams(window.location.search);
  const reqId = params.get('id');
  const reqColor = params.get('color');

  const product = PRODUCTS.find(p => p.id === reqId) || PRODUCTS[0];
  if (!product) return;

  let activeVariantIdx = 0;
  if (reqColor) {
    const idx = product.variants.findIndex(v => v.colorName.toLowerCase() === reqColor.toLowerCase());
    if (idx >= 0) activeVariantIdx = idx;
  }

  let activeUnit = product.sizeType === 'shoes' ? 'eu' : 'int';
  let selectedSize = '';

  /* ---------- DOM References ---------- */
  const breadcrumbEl = document.getElementById('pdp-breadcrumb');
  const mainImgEl = document.getElementById('pdp-main-img');
  const thumbsEl = document.getElementById('pdp-thumbs');
  const brandEl = document.getElementById('pdp-brand');
  const titleEl = document.getElementById('pdp-title');
  const priceEl = document.getElementById('pdp-price');
  const colorLabelEl = document.getElementById('pdp-color-label');
  const colorCardsEl = document.getElementById('pdp-color-cards');
  const sizeBlockEl = document.getElementById('pdp-size-block');
  const sizeErrorEl = document.getElementById('pdp-size-error');
  const addBtn = document.getElementById('pdp-add-btn');
  const wishBtn = document.getElementById('pdp-wish-btn');
  const taglineEl = document.getElementById('pdp-tagline');
  const highlightsEl = document.getElementById('pdp-highlights');

  /* ---------- 1. Breadcrumb & Core Product Info ---------- */
  const crumbs = [
    { label: 'Home', href: 'index.html' },
    { label: labelForCat(product.category), href: `catalog.html?category=${product.category}` },
    { label: labelForSub(product.subcategory), href: `catalog.html?category=${product.category}&subcategory=${product.subcategory}` },
  ];

  breadcrumbEl.innerHTML = crumbs
    .map(c => `<li><a href="${c.href}">${esc(c.label)}</a></li>`)
    .join('') + `<li aria-current="page">${esc(product.name)}</li>`;

  brandEl.textContent = product.brand;
  brandEl.href = `catalog.html?brand=${encodeURIComponent(product.brand)}`;
  titleEl.textContent = product.name;
  priceEl.textContent = money(product.price);
  document.title = `${product.brand} ${product.name} — VERNON`;

  /* ---------- 2. Interactive Gallery & Color Switching (Bellroy Style) ---------- */
  function swapMainPhoto(src, alt, tone = 'none') {
    mainImgEl.style.filter = tone;
    if (mainImgEl.src === src) return;
    mainImgEl.classList.add('is-swapping');
    setTimeout(() => {
      mainImgEl.src = src;
      mainImgEl.alt = alt;
      mainImgEl.style.filter = tone;
      mainImgEl.classList.remove('is-swapping');
    }, 110);
  }

  function renderGallery() {
    const v = product.variants[activeVariantIdx];
    const altBase = `${product.brand} ${product.name} in ${v.colorName}`;
    const tone = v.toneFilter || 'none';

    // Swap main image + apply colorway tonal grade
    if (!mainImgEl.getAttribute('src')) {
      mainImgEl.src = v.images[0];
      mainImgEl.alt = altBase;
      mainImgEl.style.filter = tone;
    } else {
      swapMainPhoto(v.images[0], altBase, tone);
    }

    // Update material & color text
    colorLabelEl.textContent = `${v.materialLabel} — ${v.colorName}`;

    // Render gallery thumbnails for active colorway
    thumbsEl.innerHTML = v.images.map((src, i) => `
      <button type="button" class="pdp-thumb${i === 0 ? ' is-active' : ''}" data-thumb-src="${esc(src)}" aria-label="View angle ${i + 1}">
        <img src="${esc(src)}" alt="${esc(altBase)} — view ${i + 1}" style="filter:${esc(tone)}">
      </button>`).join('');

    // Highlight active color card
    colorCardsEl.querySelectorAll('.color-card').forEach((card, i) => {
      const on = i === activeVariantIdx;
      card.classList.toggle('is-active', on);
      card.setAttribute('aria-pressed', on);
    });
  }

  function renderColorCards() {
    colorCardsEl.innerHTML = product.variants.map((v, i) => `
      <button type="button" class="color-card${i === activeVariantIdx ? ' is-active' : ''}" data-variant-idx="${i}" aria-pressed="${i === activeVariantIdx}">
        <span class="color-card__img"><img src="${esc(v.images[0])}" alt="" style="filter:${esc(v.toneFilter || 'none')}"></span>
        <span class="color-card__name">
          <span class="color-card__dot" style="background:${esc(v.hex)}" aria-hidden="true"></span>
          ${esc(v.colorName)}
        </span>
      </button>`).join('');
  }

  colorCardsEl.addEventListener('click', e => {
    const card = e.target.closest('.color-card');
    if (!card) return;
    const nextIdx = Number(card.dataset.variantIdx);
    if (nextIdx === activeVariantIdx) return;
    activeVariantIdx = nextIdx;
    renderGallery();

    // Update ?color= in URL with zero page reload
    const nextUrl = new URLSearchParams(window.location.search);
    nextUrl.set('id', product.id);
    nextUrl.set('color', product.variants[activeVariantIdx].colorName);
    history.replaceState(null, '', `product.html?${nextUrl.toString()}`);
  });

  thumbsEl.addEventListener('click', e => {
    const btn = e.target.closest('.pdp-thumb');
    if (!btn) return;
    const v = product.variants[activeVariantIdx];
    swapMainPhoto(btn.dataset.thumbSrc, `${product.brand} ${product.name} in ${v.colorName}`, v.toneFilter || 'none');
    thumbsEl.querySelectorAll('.pdp-thumb').forEach(t => t.classList.toggle('is-active', t === btn));
  });

  renderColorCards();
  renderGallery();

  /* ---------- 3. Adaptive Size Selector (ZALORA + Bellroy Mix) ---------- */
  function formatSizeLabel(sz) {
    if (product.sizeType === 'clothing' || product.sizeType === 'shoes') {
      const prefix = activeUnit.toUpperCase();
      return `${prefix} ${sz[activeUnit]}`;
    }
    return sz.label;
  }

  function renderSizeSelector() {
    const { sizeType, sizes } = product;

    if (sizeType === 'clothing' || sizeType === 'shoes') {
      sizeBlockEl.innerHTML = `
        <div class="size-head">
          <div class="size-head__left">
            <span class="pdp-label" style="margin:0"><span>Size:</span> <strong id="pdp-size-val">${selectedSize || 'Select size'}</strong></span>
            <div class="unit-tabs" role="group" aria-label="Size unit">
              ${['eu', 'int', 'us'].map(u => `
                <button type="button" class="unit-tab" data-unit="${u}" aria-pressed="${activeUnit === u}">${u.toUpperCase()}</button>
              `).join('')}
            </div>
          </div>
          <button type="button" class="size-guide-btn" id="open-size-guide">Size Guide</button>
        </div>
        <div class="size-pills" role="group" aria-label="Available sizes">
          ${sizes.map((sz, idx) => {
            const label = formatSizeLabel(sz);
            const selected = selectedSize === label;
            return `
              <button
                type="button"
                class="size-pill${selected ? ' is-selected' : ''}"
                data-size-idx="${idx}"
                data-size-label="${esc(label)}"
                ${sz.inStock ? '' : 'disabled aria-disabled="true"'}
              >${esc(sz[activeUnit])}</button>`;
          }).join('')}
        </div>`;
      return;
    }

    if (sizeType === 'bags') {
      const firstAvail = sizes.find(s => s.inStock) || sizes[0];
      if (!selectedSize) selectedSize = `${firstAvail.label} (${firstAvail.dimensions})`;
      sizeBlockEl.innerHTML = `
        <label class="pdp-label" for="pdp-bag-size"><span>Capacity &amp; dimensions:</span></label>
        <select class="bag-select" id="pdp-bag-size">
          ${sizes.map(s => {
            const text = `${s.label} (${s.dimensions})`;
            return `<option value="${esc(text)}" ${s.inStock ? '' : 'disabled'} ${selectedSize === text ? 'selected' : ''}>${esc(text)}${s.inStock ? '' : ' — Out of stock'}</option>`;
          }).join('')}
        </select>`;
      return;
    }

    if (sizeType === 'watches') {
      sizeBlockEl.innerHTML = `
        <p class="pdp-label"><span>Case diameter:</span> <strong id="pdp-size-val">${selectedSize || 'Select diameter'}</strong></p>
        <div class="size-pills" role="group" aria-label="Case diameter">
          ${sizes.map((sz, idx) => `
            <button
              type="button"
              class="size-pill${selectedSize === sz.label ? ' is-selected' : ''}"
              data-size-idx="${idx}"
              data-size-label="${esc(sz.label)}"
              ${sz.inStock ? '' : 'disabled aria-disabled="true"'}
            >${esc(sz.label)}</button>`).join('')}
        </div>`;
      return;
    }

    // one-size
    selectedSize = 'One Size';
    sizeBlockEl.innerHTML = `
      <p class="pdp-label"><span>Size:</span> <strong>One Size — Fits Most</strong></p>
      <div class="size-pills">
        <button type="button" class="size-pill is-selected" data-size-label="One Size">One Size</button>
      </div>`;
  }

  sizeBlockEl.addEventListener('click', e => {
    const unitBtn = e.target.closest('.unit-tab');
    if (unitBtn) {
      const prevIdx = product.sizes.findIndex(s => formatSizeLabel(s) === selectedSize);
      activeUnit = unitBtn.dataset.unit;
      if (prevIdx >= 0) selectedSize = formatSizeLabel(product.sizes[prevIdx]);
      renderSizeSelector();
      return;
    }

    const pill = e.target.closest('.size-pill');
    if (pill && !pill.disabled) {
      selectedSize = pill.dataset.sizeLabel;
      sizeErrorEl.hidden = true;
      renderSizeSelector();
      return;
    }

    if (e.target.closest('#open-size-guide')) {
      openSizeModal();
    }
  });

  sizeBlockEl.addEventListener('change', e => {
    if (e.target.id === 'pdp-bag-size') {
      selectedSize = e.target.value;
      sizeErrorEl.hidden = true;
    }
  });

  renderSizeSelector();

  /* ---------- 4. Size Guide Modal (ZALORA Conversion Chart) ---------- */
  const modal = document.getElementById('size-modal');
  const modalBackdrop = document.getElementById('size-modal-backdrop');
  const modalTable = document.getElementById('size-modal-table');
  const modalNote = document.getElementById('size-modal-note');

  function openSizeModal() {
    const isShoes = product.sizeType === 'shoes';
    modalNote.textContent = isShoes
      ? 'Footwear conversions for EU, International, US, and approximate foot length (cm).'
      : 'Apparel conversions for EU, International, US, and chest measurements (cm).';

    const extraHead = isShoes ? 'Foot Length' : 'Chest';
    const extraVals = isShoes
      ? ['24.5 cm', '25.2 cm', '26.0 cm', '26.7 cm', '27.5 cm', '28.3 cm', '29.0 cm']
      : ['84–88 cm', '88–94 cm', '94–100 cm', '100–106 cm', '106–112 cm', '112–118 cm'];

    modalTable.innerHTML = `
      <table class="size-table">
        <thead><tr><th>INT</th><th>EU</th><th>US</th><th>${extraHead}</th></tr></thead>
        <tbody>
          ${product.sizes.map((s, idx) => `
            <tr>
              <td>${esc(s.int)}</td>
              <td>${esc(s.eu)}</td>
              <td>${esc(s.us)}</td>
              <td>${extraVals[idx] || '—'}</td>
            </tr>`).join('')}
        </tbody>
      </table>`;

    modal.hidden = false;
    modalBackdrop.hidden = false;
  }

  function closeSizeModal() {
    modal.hidden = true;
    modalBackdrop.hidden = true;
  }

  document.getElementById('size-modal-close').addEventListener('click', closeSizeModal);
  modalBackdrop.addEventListener('click', closeSizeModal);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeSizeModal(); });

  /* ---------- 5. Add to Bag + Wishlist ---------- */
  addBtn.addEventListener('click', () => {
    if (!selectedSize) {
      sizeErrorEl.hidden = false;
      sizeBlockEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const v = product.variants[activeVariantIdx];
    addItemToCart({
      id: product.id,
      name: `${product.brand} ${product.name}`,
      price: product.price,
      color: v.colorName,
      size: selectedSize,
      src: v.images[0],
    });
  });

  function syncWishUi() {
    const saved = wishlist.has(product.id);
    wishBtn.setAttribute('aria-pressed', saved);
    wishBtn.setAttribute('aria-label', saved ? 'Remove from wishlist' : 'Save to wishlist');
  }
  wishBtn.addEventListener('click', () => {
    wishlist.toggle(product.id);
    syncWishUi();
  });
  syncWishUi();

  /* ---------- 6. Editorial Tagline, 6 Feature Highlights & Accordions ---------- */
  taglineEl.textContent = product.tagline;
  highlightsEl.innerHTML = (product.featureHighlights || []).map(h => `
    <li class="pdp-highlight">
      <svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[h.icon] || ICONS.shield}</svg>
      <span>${esc(h.text)}</span>
    </li>`).join('');

  const fillList = (id, items) => {
    document.getElementById(id).innerHTML = (items || []).map(t => `<li>${esc(t)}</li>`).join('');
  };
  fillList('acc-features', product.details.features);
  fillList('acc-materials', product.details.materialsAndCare);
  fillList('acc-dimensions', product.details.dimensionsAndFit);

  /* ---------- 7. "You May Also Like" 4-Column Row ---------- */
  const relatedGrid = document.getElementById('pdp-related-grid');
  document.getElementById('related-view-all').href = `catalog.html?category=${product.category}&subcategory=${product.subcategory}`;

  const candidates = PRODUCTS
    .filter(p => p.id !== product.id && (p.subcategory === product.subcategory || p.category === product.category))
    .map(p => ({
      product: p,
      score:
        (p.subcategory === product.subcategory ? 5 : 0) +
        (p.brand !== product.brand ? 2 : 0) +
        p.occasions.filter(o => product.occasions.includes(o)).length,
    }))
    .sort((a, b) => b.score - a.score);

  // Pick up to 4 related items favoring distinct brands in the same subcategory
  const related = [];
  const seenBrands = new Set();
  for (const { product: cand } of candidates) {
    if (related.length >= 4) break;
    if (!seenBrands.has(cand.brand)) {
      seenBrands.add(cand.brand);
      related.push(cand);
    }
  }
  for (const { product: cand } of candidates) {
    if (related.length >= 4) break;
    if (!related.includes(cand)) related.push(cand);
  }

  relatedGrid.innerHTML = related
    .map(p => renderProductCard(p, { showQuickAdd: true }))
    .join('');
})();
