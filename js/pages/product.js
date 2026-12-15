/* ==========================================================================
   VERNON — Product Detail Page Controller
   File: js/pages/product.js
   Loads on: product.html only
   Reads:    window.PRODUCTS, window.Store (money, esc, addItemToCart, renderProductCard, wishlist)
   Provides: Gallery/colorway switching, adaptive sizing, Size Guide modal & related items
   ========================================================================== */
(() => {
  'use strict';

  const {
    money, esc, labelForCategory, labelForSubcategory,
    addItemToCart, renderProductCard, wishlist,
  } = window.Store;
  const PRODUCTS = window.PRODUCTS || [];

  /* --- 1. Feature Highlight SVG Icon Map --- */

  const FEATURE_ICONS = {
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

  /* --- 2. Resolve Active Product & Colorway from URL --- */

  const params = new URLSearchParams(window.location.search);
  const product = PRODUCTS.find(item => item.id === params.get('id')) || PRODUCTS[0];
  if (!product) return;

  const requestedColor = (params.get('color') || '').toLowerCase();
  const matchedIdx = requestedColor
    ? product.variants.findIndex(v => v.colorName.toLowerCase() === requestedColor)
    : -1;

  let activeVariantIdx = matchedIdx >= 0 ? matchedIdx : 0;
  let activeUnit = product.sizeType === 'shoes' ? 'eu' : 'int';
  let selectedSize = '';

  const mainImgEl = document.getElementById('pdp-main-img');
  const thumbsEl = document.getElementById('pdp-thumbs');
  const colorLabelEl = document.getElementById('pdp-color-label');
  const colorCardsEl = document.getElementById('pdp-color-cards');
  const sizeBlockEl = document.getElementById('pdp-size-block');
  const sizeErrorEl = document.getElementById('pdp-size-error');
  const wishBtn = document.getElementById('pdp-wish-btn');

  /* --- 3. Breadcrumb & Core Product Header --- */

  function renderHeaderAndBreadcrumb() {
    const crumbs = [
      { label: 'Home', href: 'index.html' },
      { label: labelForCategory(product.category), href: `catalog.html?category=${product.category}` },
      { label: labelForSubcategory(product.subcategory), href: `catalog.html?category=${product.category}&subcategory=${product.subcategory}` },
    ];

    document.getElementById('pdp-breadcrumb').innerHTML =
      crumbs.map(c => `<li><a href="${c.href}">${esc(c.label)}</a></li>`).join('') +
      `<li aria-current="page">${esc(product.name)}</li>`;

    const brandEl = document.getElementById('pdp-brand');
    brandEl.textContent = product.brand;
    brandEl.href = `catalog.html?brand=${encodeURIComponent(product.brand)}`;

    document.getElementById('pdp-title').textContent = product.name;
    document.getElementById('pdp-price').textContent = money(product.price);
    document.title = `${product.brand} ${product.name} — VERNON`;
  }

  /* --- 4. Interactive Gallery & Colorway Switching --- */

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
    const variant = product.variants[activeVariantIdx];
    const altBase = `${product.brand} ${product.name} in ${variant.colorName}`;
    const tone = variant.toneFilter || 'none';

    if (!mainImgEl.getAttribute('src')) {
      mainImgEl.src = variant.images[0];
      mainImgEl.alt = altBase;
      mainImgEl.style.filter = tone;
    } else {
      swapMainPhoto(variant.images[0], altBase, tone);
    }

    colorLabelEl.textContent = `${variant.materialLabel} — ${variant.colorName}`;

    thumbsEl.innerHTML = variant.images.map((src, idx) => `
      <button type="button" class="pdp-thumb${idx === 0 ? ' is-active' : ''}" data-thumb-src="${esc(src)}" aria-label="View angle ${idx + 1}">
        <img src="${esc(src)}" alt="${esc(altBase)} — view ${idx + 1}" style="filter:${esc(tone)}">
      </button>`).join('');

    colorCardsEl.querySelectorAll('.color-card').forEach((card, idx) => {
      const isSelected = idx === activeVariantIdx;
      card.classList.toggle('is-active', isSelected);
      card.setAttribute('aria-pressed', isSelected);
    });
  }

  function renderColorCards() {
    colorCardsEl.innerHTML = product.variants.map((variant, idx) => `
      <button type="button" class="color-card${idx === activeVariantIdx ? ' is-active' : ''}" data-variant-idx="${idx}" aria-pressed="${idx === activeVariantIdx}">
        <span class="color-card__img"><img src="${esc(variant.images[0])}" alt="" style="filter:${esc(variant.toneFilter || 'none')}"></span>
        <span class="color-card__name">
          <span class="color-card__dot" style="background:${esc(variant.hex)}" aria-hidden="true"></span>
          ${esc(variant.colorName)}
        </span>
      </button>`).join('');
  }

  colorCardsEl.addEventListener('click', event => {
    const card = event.target.closest('.color-card');
    if (!card) return;

    const nextIdx = Number(card.dataset.variantIdx);
    if (nextIdx === activeVariantIdx) return;

    activeVariantIdx = nextIdx;
    renderGallery();

    // Update ?color= in the address bar without reloading so links can be shared directly
    const nextParams = new URLSearchParams(window.location.search);
    nextParams.set('id', product.id);
    nextParams.set('color', product.variants[activeVariantIdx].colorName);
    history.replaceState(null, '', `product.html?${nextParams.toString()}`);
  });

  thumbsEl.addEventListener('click', event => {
    const thumbBtn = event.target.closest('.pdp-thumb');
    if (!thumbBtn) return;

    const variant = product.variants[activeVariantIdx];
    swapMainPhoto(thumbBtn.dataset.thumbSrc, `${product.brand} ${product.name} in ${variant.colorName}`, variant.toneFilter || 'none');
    thumbsEl.querySelectorAll('.pdp-thumb').forEach(btn => btn.classList.toggle('is-active', btn === thumbBtn));
  });

  /* --- 5. Adaptive Size Selector & Size Guide Modal --- */

  function formatSizeLabel(sizeObj) {
    if (product.sizeType === 'clothing' || product.sizeType === 'shoes') {
      return `${activeUnit.toUpperCase()} ${sizeObj[activeUnit]}`;
    }
    return sizeObj.label;
  }

  function renderSizeSelector() {
    const { sizeType, sizes } = product;

    if (sizeType === 'clothing' || sizeType === 'shoes') {
      sizeBlockEl.innerHTML = `
        <div class="size-head">
          <div class="size-head__left">
            <span class="pdp-label" style="margin:0"><span>Size:</span> <strong id="pdp-size-val">${selectedSize || 'Select size'}</strong></span>
            <div class="unit-tabs" role="group" aria-label="Size unit">
              ${['eu', 'int', 'us'].map(u => `<button type="button" class="unit-tab" data-unit="${u}" aria-pressed="${activeUnit === u}">${u.toUpperCase()}</button>`).join('')}
            </div>
          </div>
          <button type="button" class="size-guide-btn" id="open-size-guide">Size Guide</button>
        </div>
        <div class="size-pills" role="group" aria-label="Available sizes">
          ${sizes.map((sz, idx) => {
            const label = formatSizeLabel(sz);
            return `
              <button type="button" class="size-pill${selectedSize === label ? ' is-selected' : ''}" data-size-idx="${idx}" data-size-label="${esc(label)}" ${sz.inStock ? '' : 'disabled aria-disabled="true"'}>
                ${esc(sz[activeUnit])}
              </button>`;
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
            <button type="button" class="size-pill${selectedSize === sz.label ? ' is-selected' : ''}" data-size-idx="${idx}" data-size-label="${esc(sz.label)}" ${sz.inStock ? '' : 'disabled aria-disabled="true"'}>
              ${esc(sz.label)}
            </button>`).join('')}
        </div>`;
      return;
    }

    selectedSize = 'One Size';
    sizeBlockEl.innerHTML = `
      <p class="pdp-label"><span>Size:</span> <strong>One Size — Fits Most</strong></p>
      <div class="size-pills"><button type="button" class="size-pill is-selected" data-size-label="One Size">One Size</button></div>`;
  }

  const modalEl = document.getElementById('size-modal');
  const modalBackdropEl = document.getElementById('size-modal-backdrop');

  function openSizeModal() {
    const isShoes = product.sizeType === 'shoes';
    document.getElementById('size-modal-note').textContent = isShoes
      ? 'Footwear conversions for EU, International, US, and approximate foot length (cm).'
      : 'Apparel conversions for EU, International, US, and chest measurements (cm).';

    const extraCol = isShoes ? 'Foot Length' : 'Chest';
    const measurements = isShoes
      ? ['24.5 cm', '25.2 cm', '26.0 cm', '26.7 cm', '27.5 cm', '28.3 cm', '29.0 cm']
      : ['84–88 cm', '88–94 cm', '94–100 cm', '100–106 cm', '106–112 cm', '112–118 cm'];

    document.getElementById('size-modal-table').innerHTML = `
      <table class="size-table">
        <thead><tr><th>INT</th><th>EU</th><th>US</th><th>${extraCol}</th></tr></thead>
        <tbody>
          ${product.sizes.map((s, idx) => `
            <tr><td>${esc(s.int)}</td><td>${esc(s.eu)}</td><td>${esc(s.us)}</td><td>${measurements[idx] || '—'}</td></tr>`).join('')}
        </tbody>
      </table>`;

    modalEl.hidden = false;
    modalBackdropEl.hidden = false;
  }

  function closeSizeModal() {
    modalEl.hidden = true;
    modalBackdropEl.hidden = true;
  }

  sizeBlockEl.addEventListener('click', event => {
    const unitBtn = event.target.closest('.unit-tab');
    if (unitBtn) {
      const prevIdx = product.sizes.findIndex(s => formatSizeLabel(s) === selectedSize);
      activeUnit = unitBtn.dataset.unit;
      if (prevIdx >= 0) selectedSize = formatSizeLabel(product.sizes[prevIdx]);
      renderSizeSelector();
      return;
    }

    const pillBtn = event.target.closest('.size-pill');
    if (pillBtn && !pillBtn.disabled) {
      selectedSize = pillBtn.dataset.sizeLabel;
      sizeErrorEl.hidden = true;
      renderSizeSelector();
      return;
    }

    if (event.target.closest('#open-size-guide')) openSizeModal();
  });

  sizeBlockEl.addEventListener('change', event => {
    if (event.target.id === 'pdp-bag-size') {
      selectedSize = event.target.value;
      sizeErrorEl.hidden = true;
    }
  });

  document.getElementById('size-modal-close')?.addEventListener('click', closeSizeModal);
  modalBackdropEl?.addEventListener('click', closeSizeModal);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !modalEl.hidden) closeSizeModal();
  });

  /* --- 6. Add to Bag, Wishlist, Highlights & Specifications --- */

  document.getElementById('pdp-add-btn')?.addEventListener('click', () => {
    if (!selectedSize) {
      sizeErrorEl.hidden = false;
      sizeBlockEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const variant = product.variants[activeVariantIdx];
    addItemToCart({
      id: product.id,
      name: `${product.brand} ${product.name}`,
      price: product.price,
      color: variant.colorName,
      size: selectedSize,
      src: variant.images[0],
    });
  });

  function syncWishlistButton() {
    const isSaved = wishlist.has(product.id);
    wishBtn.setAttribute('aria-pressed', isSaved);
    wishBtn.setAttribute('aria-label', isSaved ? 'Remove from wishlist' : 'Save to wishlist');
  }

  wishBtn?.addEventListener('click', () => {
    wishlist.toggle(product.id);
    syncWishlistButton();
  });

  function renderSpecifications() {
    document.getElementById('pdp-tagline').textContent = product.tagline;
    document.getElementById('pdp-highlights').innerHTML = (product.featureHighlights || []).map(item => `
      <li class="pdp-highlight">
        <svg viewBox="0 0 24 24" aria-hidden="true">${FEATURE_ICONS[item.icon] || FEATURE_ICONS.shield}</svg>
        <span>${esc(item.text)}</span>
      </li>`).join('');

    const fillList = (id, rows) => {
      document.getElementById(id).innerHTML = (rows || []).map(text => `<li>${esc(text)}</li>`).join('');
    };
    fillList('acc-features', product.details.features);
    fillList('acc-materials', product.details.materialsAndCare);
    fillList('acc-dimensions', product.details.dimensionsAndFit);
  }

  /* --- 7. "You May Also Like" Related Products Row --- */

  function renderRelatedProducts() {
    document.getElementById('related-view-all').href =
      `catalog.html?category=${product.category}&subcategory=${product.subcategory}`;

    const ranked = PRODUCTS
      .filter(p => p.id !== product.id && (p.subcategory === product.subcategory || p.category === product.category))
      .map(p => ({
        product: p,
        score:
          (p.subcategory === product.subcategory ? 5 : 0) +
          (p.brand !== product.brand ? 2 : 0) +
          p.occasions.filter(occ => product.occasions.includes(occ)).length,
      }))
      .sort((a, b) => b.score - a.score)
      .map(entry => entry.product);

    // Favor 4 distinct brands in the same subcategory before filling any remaining slots
    const related = [];
    const seenBrands = new Set();
    ranked.forEach(cand => {
      if (related.length < 4 && !seenBrands.has(cand.brand)) {
        seenBrands.add(cand.brand);
        related.push(cand);
      }
    });
    ranked.forEach(cand => {
      if (related.length < 4 && !related.includes(cand)) related.push(cand);
    });

    document.getElementById('pdp-related-grid').innerHTML = related
      .map(item => renderProductCard(item, { showQuickAdd: true }))
      .join('');
  }

  renderHeaderAndBreadcrumb();
  renderColorCards();
  renderGallery();
  renderSizeSelector();
  syncWishlistButton();
  renderSpecifications();
  renderRelatedProducts();
})();
