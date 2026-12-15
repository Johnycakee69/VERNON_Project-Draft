/* ==========================================================================
   VERNON — Shared Product Card Renderer & Real-Time Color Swatch Swapping
   File: js/components/product-card.js
   Loads on: index.html, catalog.html, product.html, brands.html
   Reads:    window.Store (money, esc)
   Provides: window.Store.renderProductCard, window.Store.productUrl
   ========================================================================== */
(() => {
  'use strict';

  const { money, esc } = window.Store;

  /* --- 1. Product URL & Card HTML Template --- */

  function productUrl(id, colorName = '') {
    const query = colorName ? `&color=${encodeURIComponent(colorName)}` : '';
    return `product.html?id=${encodeURIComponent(id)}${query}`;
  }

  // Single shared card template used across Home, Catalog, and PDP "You May Also Like"
  function renderProductCard(product, { metaText = '', showQuickAdd = true } = {}) {
    const variants = product.variants || [{ colorName: product.color || 'Default', hex: '#222', images: [product.image] }];
    const first = variants[0];
    const href = productUrl(product.id, first.colorName);

    const swatchesHtml = variants.length > 1
      ? `<div class="card-swatches" role="group" aria-label="Color options for ${esc(product.name)}">
          ${variants.map((variant, idx) => `
            <button
              type="button"
              class="card-swatch${idx === 0 ? ' is-active' : ''}"
              data-swatch-img="${esc(variant.images[0])}"
              data-swatch-color="${esc(variant.colorName)}"
              data-swatch-tone="${esc(variant.toneFilter || 'none')}"
              aria-label="${esc(variant.colorName)}"
              aria-pressed="${idx === 0}"
              title="${esc(variant.colorName)}"
              style="--swatch-fill:${esc(variant.hex)}"
            ></button>`).join('')}
          <span class="card-swatches__name">${esc(first.colorName)}</span>
        </div>`
      : '';

    return `
      <article
        class="product"
        data-id="${esc(product.id)}"
        data-name="${esc(`${product.brand} ${product.name}`)}"
        data-price="${product.price}"
        data-color="${esc(first.colorName)}"
        data-src="${esc(first.images[0])}"
      >
        <a class="product__media product__link" href="${href}">
          <img src="${esc(first.images[0])}" alt="${esc(product.alt || `${product.brand} ${product.name}`)}" loading="lazy" style="filter:${esc(first.toneFilter || 'none')}">
        </a>
        <div class="product__body">
          <p class="product__brand">${esc(product.brand)}</p>
          <h3><a class="product__link" href="${href}">${esc(product.name)}</a></h3>
          <div class="product__row">
            ${swatchesHtml || '<span></span>'}
            <p class="price">${money(product.price)}</p>
          </div>
          ${metaText ? `<p class="product__meta">${esc(metaText)}</p>` : ''}
          ${showQuickAdd ? '<button type="button" class="btn btn--dark add-to-cart">Add to Bag</button>' : ''}
        </div>
      </article>`;
  }

  /* --- 2. Real-Time Color Swatch Swapping (Hover & Click) --- */

  function activateCardSwatch(swatchBtn) {
    const card = swatchBtn.closest('.product');
    if (!card) return;

    const nextImg = swatchBtn.dataset.swatchImg;
    const nextColor = swatchBtn.dataset.swatchColor;
    const nextTone = swatchBtn.dataset.swatchTone || 'none';
    const imgEl = card.querySelector('.product__media img');

    if (imgEl) {
      if (imgEl.src !== nextImg) {
        imgEl.classList.add('is-fading');
        imgEl.src = nextImg;
        requestAnimationFrame(() => imgEl.classList.remove('is-fading'));
      }
      imgEl.style.filter = nextTone;
    }

    // Keep card data-* and product links in sync so Quick Add and PDP open the previewed color
    card.dataset.color = nextColor;
    card.dataset.src = nextImg;
    const nextHref = productUrl(card.dataset.id, nextColor);
    card.querySelectorAll('.product__link').forEach(link => { link.href = nextHref; });

    const swatchGroup = swatchBtn.closest('.card-swatches');
    swatchGroup.querySelectorAll('.card-swatch').forEach(btn => {
      const isSelected = btn === swatchBtn;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', isSelected);
    });

    const labelEl = swatchGroup.querySelector('.card-swatches__name');
    if (labelEl) labelEl.textContent = nextColor;
  }

  // Event delegation handles dynamically rendered cards without re-binding listeners
  function handleSwatchEvent(event) {
    const swatchBtn = event.target.closest('.card-swatch');
    if (swatchBtn) activateCardSwatch(swatchBtn);
  }

  document.addEventListener('click', handleSwatchEvent);
  document.addEventListener('mouseover', handleSwatchEvent);

  Object.assign(window.Store, {
    productUrl,
    renderProductCard,
  });
})();
