/* ==========================================================================
   VERNON — Slide-Out Cart Drawer & Wishlist Store
   File: js/components/cart.js
   Loads on: index.html, catalog.html, product.html, brands.html
   Reads:    window.Store (money, esc)
   Provides: window.Store.addItemToCart, openCart, closeCart, wishlist
   ========================================================================== */
(() => {
  'use strict';

  const { money, esc } = window.Store;
  const CART_KEY = 'store-cart';
  const WISH_KEY = 'store-wishlist';

  const drawer = document.getElementById('drawer');
  const overlay = document.getElementById('overlay');
  const listEl = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  const countEl = document.getElementById('cart-count');

  /* --- 1. Persistent Cart State (localStorage) --- */
  // Each cart line uses a composite key "id|color|size" so different variants stay separate.

  function loadCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      return Array.isArray(raw)
        ? raw.map(item => ({ ...item, key: item.key || [item.id, item.color || '', item.size || ''].join('|') }))
        : [];
    } catch {
      return [];
    }
  }

  let cart = loadCart();

  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* ignore */ }
  }

  /* --- 2. Drawer Open / Close Transitions --- */

  function openCart() {
    if (!drawer || !overlay) return;
    overlay.hidden = false;
    // Wait one frame after un-hiding so CSS opacity & translateX transitions run smoothly
    requestAnimationFrame(() => {
      overlay.classList.add('is-open');
      drawer.classList.add('is-open');
    });
    drawer.setAttribute('aria-hidden', 'false');
  }

  function closeCart() {
    if (!drawer || !overlay) return;
    overlay.classList.remove('is-open');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    setTimeout(() => { overlay.hidden = true; }, 300);
  }

  /* --- 3. Render Cart Lines, Subtotal & Badge --- */

  function renderCart(animateBadge = false) {
    if (!listEl || !countEl || !totalEl) return;

    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.qty * item.price, 0);

    countEl.textContent = totalItems;
    totalEl.textContent = money(subtotal);

    if (animateBadge) {
      countEl.classList.add('bump');
      setTimeout(() => countEl.classList.remove('bump'), 300);
    }

    if (!cart.length) {
      listEl.innerHTML = '<li class="drawer__empty">Your bag is empty.</li>';
      return;
    }

    listEl.innerHTML = cart.map(item => {
      const variantMeta = [item.color, item.size].filter(Boolean).join(' · ');
      const href = `product.html?id=${encodeURIComponent(item.id)}${item.color ? `&color=${encodeURIComponent(item.color)}` : ''}`;
      return `
        <li class="cart-line" data-key="${esc(item.key)}">
          <a href="${href}"><img src="${esc(item.src)}" alt=""></a>
          <div>
            <h3><a href="${href}">${esc(item.name)}</a></h3>
            ${variantMeta ? `<p class="cart-line__meta">${esc(variantMeta)}</p>` : ''}
            <p>${money(item.price)}</p>
            <div class="qty">
              <button data-act="dec" aria-label="Decrease quantity">−</button>
              <span>${item.qty}</span>
              <button data-act="inc" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <button class="cart-line__remove" data-act="remove">Remove</button>
        </li>`;
    }).join('');
  }

  function addItemToCart({ id, name, price, color = '', size = '', src }) {
    const key = [id, color, size].join('|');
    const existing = cart.find(item => item.key === key);

    if (existing) existing.qty += 1;
    else cart.push({ key, id, name, price: Number(price), color, size, src, qty: 1 });

    saveCart();
    renderCart(true);
    openCart();
  }

  /* --- 4. Event Listeners (Quick Add, Quantity Controls, Escape) --- */

  // Delegated Quick Add works for dynamically rendered cards on Home, Catalog & PDP
  document.addEventListener('click', event => {
    const addBtn = event.target.closest('.add-to-cart');
    if (!addBtn) return;

    const card = addBtn.closest('[data-id]');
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

  if (listEl) {
    listEl.addEventListener('click', event => {
      const action = event.target.dataset.act;
      if (!action) return;

      const line = event.target.closest('.cart-line');
      const index = cart.findIndex(item => item.key === line?.dataset.key);
      if (index === -1) return;

      if (action === 'inc') cart[index].qty += 1;
      if (action === 'dec') cart[index].qty -= 1;
      if (action === 'remove' || cart[index].qty < 1) cart.splice(index, 1);

      saveCart();
      renderCart(true);
    });
  }

  document.getElementById('cart-open')?.addEventListener('click', openCart);
  document.getElementById('cart-close')?.addEventListener('click', closeCart);
  overlay?.addEventListener('click', closeCart);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeCart();
  });

  /* --- 5. Wishlist Store (localStorage, used on product.html) --- */

  const wishlist = {
    all() {
      try { return JSON.parse(localStorage.getItem(WISH_KEY) || '[]'); } catch { return []; }
    },
    has(id) {
      return wishlist.all().includes(id);
    },
    toggle(id) {
      const items = wishlist.all();
      const idx = items.indexOf(id);
      if (idx >= 0) items.splice(idx, 1);
      else items.push(id);
      try { localStorage.setItem(WISH_KEY, JSON.stringify(items)); } catch { /* ignore */ }
      return idx < 0;
    },
  };

  renderCart();

  Object.assign(window.Store, {
    addItemToCart,
    openCart,
    closeCart,
    wishlist,
  });
})();
