/* ==========================================================
   Beta — Shared site script (all pages, Men's Editorial)
   Folder: js/script.js
   1. Mega-menu + mobile menu (21-brand menswear taxonomy)
   2. Slide-out cart drawer (color + size + variant thumb in localStorage)
   3. Shared Bellroy-style product card renderer + real-time swatch switching
   ========================================================== */
(() => {
  'use strict';

  const img = (id, w = 600) =>
    `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;

  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const money = n => `$${Number(n).toFixed(2)}`;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  /* ---------- 0. Theme Engine (Light / Nocturne Dark Mode) ---------- */
  const THEME_KEY = 'vernon-theme';

  function getTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(nextTheme, persist = true) {
    const theme = nextTheme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    if (persist) localStorage.setItem(THEME_KEY, theme);

    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      const isDark = theme === 'dark';
      btn.setAttribute('aria-pressed', isDark);
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      const labelEl = btn.querySelector('[data-theme-label]');
      if (labelEl) labelEl.textContent = isDark ? 'Light' : 'Dark';
    });

    window.dispatchEvent(new CustomEvent('vernon:themechange', { detail: { theme } }));
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-theme-toggle]');
    if (!btn) return;
    applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
  });

  applyTheme(getTheme(), false);

  /* ---------- Exact department taxonomy + top 4 featured brands ---------- */
  const MENU = {
    'new-arrival': {
      label: 'New Arrival',
      href: 'catalog.html',
      subTitle: 'Just In',
      sub: [
        { name: 'All New Arrivals', href: 'catalog.html' },
        { name: 'Clothing', href: 'catalog.html?category=clothing' },
        { name: 'Shoes', href: 'catalog.html?category=shoes' },
        { name: 'Accessories', href: 'catalog.html?category=accessories' },
        { name: 'Bags', href: 'catalog.html?category=bags' },
      ],
      brandTitle: 'Trending Brands',
      brands: ['UNIQLO', 'COS', 'Bellroy', 'New Balance'],
      feature: [
        ['photo-1552374196-1ab2a1c593e8', 'Soft Tailoring'],
        ['photo-1617127365659-c47fa864d8bc', 'After Dark'],
      ],
    },
    brand: {
      label: 'Brand',
      href: 'brands.html',
      subTitle: 'Core Anchor Brands',
      cols: 2,
      sub: [
        { name: 'UNIQLO',            href: 'catalog.html?brand=UNIQLO' },
        { name: 'COS',               href: 'catalog.html?brand=COS' },
        { name: 'Polo Ralph Lauren', href: 'catalog.html?brand=Polo%20Ralph%20Lauren' },
        { name: 'Nike',              href: 'catalog.html?brand=Nike' },
        { name: 'New Balance',       href: 'catalog.html?brand=New%20Balance' },
        { name: "Levi's",            href: "catalog.html?brand=Levi's" },
        { name: 'Carhartt WIP',      href: 'catalog.html?brand=Carhartt%20WIP' },
        { name: 'Calvin Klein',      href: 'catalog.html?brand=Calvin%20Klein' },
        { name: 'Tommy Hilfiger',    href: 'catalog.html?brand=Tommy%20Hilfiger' },
        { name: 'Adidas',            href: 'catalog.html?brand=Adidas' },
      ],
      brandTitle: 'Category Specialists',
      brands: ['Bellroy', 'Seiko', 'Dr. Martens', 'Ray-Ban'],
      cta: { label: 'Full Brand Directory (A–Z) →', href: 'brands.html' },
      feature: [
        ['photo-1441986300917-64674bd600d8', 'Explore All Brands'],
        ['photo-1580657018950-c7f7d6a6d990', 'Core Anchors'],
      ],
    },
    clothing: {
      label: 'Clothing',
      href: 'catalog.html?category=clothing',
      subTitle: 'Clothing',
      cols: 2,
      sub: [
        'Shirts', 'T-shirts', 'Polos', 'Hoodies & sweatshirts', 'Knitwear & cardigans', 'Jackets & coats',
        'Blazers & suits', 'Pants', 'Jeans', 'Shorts', 'Underwear & loungewear', 'Socks',
      ],
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', 'Carhartt WIP'],
      feature: [
        ['photo-1603252109303-2751441dd157', 'The Shirt Shop'],
        ['photo-1591047139829-d91aecb6caea', 'Light Jackets'],
      ],
    },
    shoes: {
      label: 'Shoes',
      href: 'catalog.html?category=shoes',
      subTitle: 'Shoes',
      sub: ['Sneakers', 'Loafers & dress shoes', 'Slip-ons', 'Boots', 'Sandals & flip-flops'],
      brands: ['New Balance', 'Nike', 'Dr. Martens', 'Vans'],
      feature: [
        ['photo-1549298916-b41d501d3772', 'Everyday Sneakers'],
        ['photo-1614252235316-8c857d38b5f4', 'Dress Shoes'],
      ],
    },
    accessories: {
      label: 'Accessories',
      href: 'catalog.html?category=accessories',
      subTitle: 'Accessories',
      sub: ['Watches', 'Wallet & cardholders', 'Leather belts', 'Eyewear', 'Ties', 'Hat & caps', 'Jewelry', 'Scarves'],
      brands: ['Casio', 'Timex', 'Seiko', 'Ray-Ban'],
      feature: [
        ['photo-1622434641406-a158123450f9', 'Chronographs'],
        ['photo-1572635196237-14b3f281503f', 'Classic Sunglasses'],
      ],
    },
    bags: {
      label: 'Bags',
      href: 'catalog.html?category=bags',
      subTitle: 'Bags',
      sub: ['Backpacks', 'Crossbody bags', 'Travel bags', 'Laptop bags', 'Duffel bags'],
      brands: ['Bellroy', 'Herschel Supply Co.', 'Peak Design', 'Carhartt WIP'],
      feature: [
        ['photo-1553062407-98eeb64c6a62', 'Daily Backpacks'],
        ['photo-1622560480605-d83c853bc5c3', 'Leather Carry'],
      ],
    },
  };

  const DEPARTMENTS = ['clothing', 'shoes', 'accessories', 'bags'];

  function subItem(catKey, entry) {
    if (typeof entry === 'string') {
      return { name: entry, href: `catalog.html?category=${catKey}&subcategory=${slug(entry)}` };
    }
    return entry;
  }

  function brandHref(catKey, brandName) {
    const encoded = encodeURIComponent(brandName);
    return DEPARTMENTS.includes(catKey)
      ? `catalog.html?category=${catKey}&brand=${encoded}`
      : `catalog.html?brand=${encoded}`;
  }

  /* ---------- 1. Mega-menu (desktop) + accordion (mobile) ---------- */
  function renderSubLists(key, c) {
    const items = c.sub.map(entry => subItem(key, entry));
    const link = item => `<li><a href="${item.href}">${item.name}</a></li>`;
    if (c.cols === 2) {
      const half = Math.ceil(items.length / 2);
      return `
        <div class="mega__subgrid">
          <ul>${items.slice(0, half).map(link).join('')}</ul>
          <ul>${items.slice(half).map(link).join('')}</ul>
        </div>`;
    }
    return `<ul>${items.map(link).join('')}</ul>`;
  }

  function megaPanel(key) {
    const c = MENU[key];
    const isDept = DEPARTMENTS.includes(key);
    const featureHref = key === 'brand'
      ? 'brands.html'
      : isDept ? `catalog.html?category=${key}` : 'catalog.html';

    return `
      <div class="mega__inner${c.cols === 2 ? ' mega__inner--split' : ''}">
        <div class="mega__col">
          <h3 class="mega__title">${c.subTitle}</h3>
          ${renderSubLists(key, c)}
        </div>
        <div class="mega__col">
          <h3 class="mega__title">${c.brandTitle || 'Featured Brands'}</h3>
          <ul>${c.brands.map(b => `<li><a href="${brandHref(key, b)}">${b}</a></li>`).join('')}</ul>
          ${c.cta ? `<a class="mega__cta" href="${c.cta.href}">${c.cta.label}</a>` : ''}
        </div>
        <div class="mega__features">
          ${c.feature.map(([id, cap]) => `
            <a class="mega__card" href="${featureHref}">
              <img src="${img(id, 500)}" alt="" loading="lazy">
              <span>${cap}</span>
            </a>`).join('')}
        </div>
      </div>`;
  }

  function renderMenus() {
    document.querySelectorAll('[data-mega]').forEach(el => { el.innerHTML = megaPanel(el.dataset.mega); });
    const mobile = document.getElementById('mobile-menu-list');
    if (mobile) {
      mobile.innerHTML = Object.entries(MENU).map(([key, c]) => {
        const items = c.sub.map(entry => subItem(key, entry));
        const extra = c.cta ? `<li><a href="${c.cta.href}"><strong>${c.cta.label}</strong></a></li>` : '';
        return `
          <details>
            <summary>${c.label}</summary>
            <ul>${items.map(i => `<li><a href="${i.href}">${i.name}</a></li>`).join('')}${extra}</ul>
          </details>`;
      }).join('');
    }
  }

  const menuBtn = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', !open);
      mobileMenu.hidden = open;
    });
  }

  renderMenus();

  /* ---------- 3. Cart drawer (supports color + size + variant image) ---------- */
  const CART_KEY = 'store-cart';
  const drawer = document.getElementById('drawer');
  const overlay = document.getElementById('overlay');
  const list = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  const countEl = document.getElementById('cart-count');

  // Normalize any legacy cart items lacking a composite key
  let cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]').map(i => ({
    ...i,
    key: i.key || [i.id, i.color || '', i.size || ''].join('|'),
  }));

  const saveCart = () => localStorage.setItem(CART_KEY, JSON.stringify(cart));

  function openCart() {
    if (!drawer || !overlay) return;
    overlay.hidden = false;
    requestAnimationFrame(() => { overlay.classList.add('is-open'); drawer.classList.add('is-open'); });
    drawer.setAttribute('aria-hidden', 'false');
  }
  function closeCart() {
    if (!drawer || !overlay) return;
    overlay.classList.remove('is-open');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    setTimeout(() => (overlay.hidden = true), 300);
  }

  function renderCart(bump = false) {
    if (!list || !countEl || !totalEl) return;
    const count = cart.reduce((n, i) => n + i.qty, 0);
    countEl.textContent = count;
    totalEl.textContent = money(cart.reduce((n, i) => n + i.qty * i.price, 0));
    if (bump) {
      countEl.classList.add('bump');
      setTimeout(() => countEl.classList.remove('bump'), 300);
    }
    list.innerHTML = cart.length
      ? cart.map(i => {
          const variantMeta = [i.color, i.size].filter(Boolean).join(' · ');
          const href = `product.html?id=${encodeURIComponent(i.id)}${i.color ? `&color=${encodeURIComponent(i.color)}` : ''}`;
          return `
            <li class="cart-line" data-key="${esc(i.key)}">
              <a href="${href}"><img src="${esc(i.src)}" alt=""></a>
              <div>
                <h3><a href="${href}">${esc(i.name)}</a></h3>
                ${variantMeta ? `<p class="cart-line__meta">${esc(variantMeta)}</p>` : ''}
                <p>${money(i.price)}</p>
                <div class="qty">
                  <button data-act="dec" aria-label="Decrease quantity">−</button>
                  <span>${i.qty}</span>
                  <button data-act="inc" aria-label="Increase quantity">+</button>
                </div>
              </div>
              <button class="cart-line__remove" data-act="remove">Remove</button>
            </li>`;
        }).join('')
      : '<li class="drawer__empty">Your bag is empty.</li>';
  }

  function addItemToCart({ id, name, price, color = '', size = '', src }) {
    const key = [id, color, size].join('|');
    const found = cart.find(i => i.key === key);
    if (found) found.qty += 1;
    else cart.push({ key, id, name, price: Number(price), color, size, src, qty: 1 });
    saveCart();
    renderCart(true);
    openCart();
  }

  // Delegated Quick Add on product cards
  document.addEventListener('click', e => {
    const btn = e.target.closest('.add-to-cart');
    if (!btn) return;
    const card = btn.closest('[data-id]');
    if (!card) return;
    addItemToCart({
      id: card.dataset.id,
      name: card.dataset.name,
      price: card.dataset.price,
      color: card.dataset.color || '',
      size: card.dataset.size || '',
      src: card.dataset.src || card.querySelector('img')?.src || '',
    });
  });

  if (list) {
    list.addEventListener('click', e => {
      const act = e.target.dataset.act;
      if (!act) return;
      const line = e.target.closest('.cart-line');
      const idx = cart.findIndex(i => i.key === line.dataset.key);
      if (idx === -1) return;
      if (act === 'inc') cart[idx].qty++;
      if (act === 'dec') cart[idx].qty--;
      if (act === 'remove' || cart[idx].qty < 1) cart.splice(idx, 1);
      saveCart();
      renderCart(true);
    });
  }

  document.getElementById('cart-open')?.addEventListener('click', openCart);
  document.getElementById('cart-close')?.addEventListener('click', closeCart);
  overlay?.addEventListener('click', closeCart);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCart(); });

  renderCart();

  /* ---------- 4. Bellroy-Style Product Card + Real-Time Swatch Switching ---------- */
  function productUrl(id, colorName) {
    return `product.html?id=${encodeURIComponent(id)}${colorName ? `&color=${encodeURIComponent(colorName)}` : ''}`;
  }

  function renderProductCard(p, { metaText = '', showQuickAdd = true } = {}) {
    const variants = p.variants || [{ colorName: p.color || 'Default', hex: '#222', images: [p.image] }];
    const first = variants[0];
    const href = productUrl(p.id, first.colorName);

    const swatchesHtml = variants.length > 1
      ? `<div class="card-swatches" role="group" aria-label="Color options for ${esc(p.name)}">
          ${variants.map((v, idx) => `
            <button
              type="button"
              class="card-swatch${idx === 0 ? ' is-active' : ''}"
              data-swatch-img="${esc(v.images[0])}"
              data-swatch-color="${esc(v.colorName)}"
              data-swatch-tone="${esc(v.toneFilter || 'none')}"
              aria-label="${esc(v.colorName)}"
              aria-pressed="${idx === 0}"
              title="${esc(v.colorName)}"
              style="--swatch-fill:${esc(v.hex)}"
            ></button>`).join('')}
          <span class="card-swatches__name">${esc(first.colorName)}</span>
        </div>`
      : '';

    return `
      <article
        class="product"
        data-id="${esc(p.id)}"
        data-name="${esc(`${p.brand} ${p.name}`)}"
        data-price="${p.price}"
        data-color="${esc(first.colorName)}"
        data-src="${esc(first.images[0])}"
      >
        <a class="product__media product__link" href="${href}">
          <img src="${esc(first.images[0])}" alt="${esc(p.alt || `${p.brand} ${p.name}`)}" loading="lazy" style="filter:${esc(first.toneFilter || 'none')}">
        </a>
        <div class="product__body">
          <p class="product__brand">${esc(p.brand)}</p>
          <h3><a class="product__link" href="${href}">${esc(p.name)}</a></h3>
          <div class="product__row">
            ${swatchesHtml || '<span></span>'}
            <p class="price">${money(p.price)}</p>
          </div>
          ${metaText ? `<p class="product__meta">${esc(metaText)}</p>` : ''}
          ${showQuickAdd ? '<button type="button" class="btn btn--dark add-to-cart">Add to Bag</button>' : ''}
        </div>
      </article>`;
  }

  function activateCardSwatch(btn) {
    const card = btn.closest('.product');
    if (!card) return;
    const nextImg = btn.dataset.swatchImg;
    const nextColor = btn.dataset.swatchColor;
    const nextTone = btn.dataset.swatchTone || 'none';
    const imgEl = card.querySelector('.product__media img');

    if (imgEl) {
      if (imgEl.src !== nextImg) {
        imgEl.classList.add('is-fading');
        imgEl.src = nextImg;
        requestAnimationFrame(() => imgEl.classList.remove('is-fading'));
      }
      imgEl.style.filter = nextTone;
    }

    card.dataset.color = nextColor;
    card.dataset.src = nextImg;

    // Update all product links on the card so clicking opens PDP directly on the previewed color
    const nextHref = productUrl(card.dataset.id, nextColor);
    card.querySelectorAll('.product__link').forEach(a => { a.href = nextHref; });

    // Update active ring & active color name label
    const group = btn.closest('.card-swatches');
    group.querySelectorAll('.card-swatch').forEach(s => {
      const on = s === btn;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-pressed', on);
    });
    const label = group.querySelector('.card-swatches__name');
    if (label) label.textContent = nextColor;
  }

  // Real-time switching on both click and hover (Bellroy style)
  document.addEventListener('click', e => {
    const sw = e.target.closest('.card-swatch');
    if (sw) activateCardSwatch(sw);
  });
  document.addEventListener('mouseover', e => {
    const sw = e.target.closest('.card-swatch');
    if (sw) activateCardSwatch(sw);
  });

  /* ---------- 5. Wishlist store (used by product.html) ---------- */
  const WISH_KEY = 'store-wishlist';
  const wishlist = {
    all: () => JSON.parse(localStorage.getItem(WISH_KEY) || '[]'),
    has: id => wishlist.all().includes(id),
    toggle(id) {
      const list = wishlist.all();
      const idx = list.indexOf(id);
      if (idx >= 0) list.splice(idx, 1);
      else list.push(id);
      localStorage.setItem(WISH_KEY, JSON.stringify(list));
      return idx < 0;
    },
  };

  window.Store = {
    img, money, slug, esc, MENU, DEPARTMENTS,
    addItemToCart, openCart, closeCart,
    renderProductCard, productUrl, wishlist,
  };
})();
