// ========================================
// Nafter Perú — App logic
// Carrito en localStorage, render compartido,
// handlers de navegación e interacción
// ========================================

(function () {
  'use strict';

  const CART_KEY = 'nafter_cart_v1';
  const FAVS_KEY = 'nafter_favs_v1';
  const ORDER_KEY = 'nafter_last_order';

  // =====================
  //  CART STATE
  // =====================
  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function setCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    updateCartBadge();
  }

  function cartCount() {
    return getCart().reduce((s, i) => s + i.qty, 0);
  }

  function cartSubtotal() {
    return getCart().reduce((s, i) => s + i.price * i.qty, 0);
  }

  function addToCart(productId, opts = {}) {
    const product = findProduct(productId);
    if (!product) return;
    const cart = getCart();
    const ribbon = opts.ribbon || 'gold';
    const message = opts.message || '';
    const sig = productId + '|' + ribbon + '|' + message.slice(0, 50);
    const existing = cart.find((i) => i.sig === sig);
    if (existing) {
      existing.qty += opts.qty || 1;
    } else {
      cart.push({
        id: productId,
        sig,
        name: product.name,
        price: product.price,
        img: product.img,
        ribbon,
        message,
        qty: opts.qty || 1,
      });
    }
    setCart(cart);
    showToast(`${product.name} agregado al carrito`, 'success');
  }

  function removeFromCart(index) {
    const cart = getCart();
    cart.splice(index, 1);
    setCart(cart);
  }

  function updateQty(index, qty) {
    const cart = getCart();
    if (!cart[index]) return;
    cart[index].qty = Math.max(1, qty);
    setCart(cart);
  }

  function clearCart() {
    localStorage.removeItem(CART_KEY);
    updateCartBadge();
  }

  // =====================
  //  FAVORITES
  // =====================
  function getFavs() {
    try { return JSON.parse(localStorage.getItem(FAVS_KEY) || '[]'); }
    catch (e) { return []; }
  }
  function toggleFav(id) {
    const favs = getFavs();
    const i = favs.indexOf(id);
    if (i >= 0) favs.splice(i, 1);
    else favs.push(id);
    localStorage.setItem(FAVS_KEY, JSON.stringify(favs));
    return favs.includes(id);
  }
  function isFav(id) { return getFavs().includes(id); }

  // =====================
  //  PRODUCT LOOKUP
  // =====================
  function findProduct(id) {
    return (window.NAFTER_PRODUCTS || []).find((p) => p.id === id);
  }

  function getQueryParam(name) {
    const u = new URL(window.location.href);
    return u.searchParams.get(name);
  }

  // =====================
  //  FORMAT
  // =====================
  function fmtPrice(n) {
    return 'S/ ' + n.toFixed(n % 1 === 0 ? 0 : 2);
  }

  function fmtPriceDecimal(n) {
    return 'S/ ' + n.toFixed(2);
  }

  // =====================
  //  HEADER / FOOTER
  // =====================
  function renderHeader(activePage) {
    const wrap = document.getElementById('site-header');
    if (!wrap) return;
    const links = [
      ['index.html', 'Inicio', 'home'],
      ['catalogo.html', 'Catálogo', 'catalogo'],
      ['corporativo.html', 'Corporativo', 'corporativo'],
      ['nosotros.html', 'Nosotros', 'nosotros'],
      ['seguimiento.html', 'Seguimiento', 'seguimiento'],
      ['atencion.html', 'Atención', 'atencion'],
    ];
    const navHtml = links
      .map(
        ([href, label, key]) =>
          `<a href="${href}" class="${key === activePage ? 'active' : ''}">${label}</a>`
      )
      .join('');

    wrap.innerHTML = `
      <header class="site-header">
        <div class="bar">
          <a href="index.html" class="logo">nafter<span class="heart"></span></a>
          <nav class="nav" id="main-nav">${navHtml}</nav>
          <div class="grow"></div>
          <div class="search-bar" id="search-bar">
            <span>🔍</span>
            <input placeholder="Buscar regalos, flores, joyas…" id="search-input" />
          </div>
          <div class="icon-stack">
            <button class="icon-btn mobile-menu-btn" id="mobile-search-toggle" aria-label="Buscar">🔍</button>
            <button class="icon-btn mobile-menu-btn" id="mobile-menu-toggle" aria-label="Menú">☰</button>
            <a href="#" class="icon-btn" id="fav-icon" aria-label="Favoritos">♡</a>
            <a href="carrito.html" class="icon-btn" id="cart-icon" aria-label="Carrito">
              🛍<span class="cart-badge" data-count="0">0</span>
            </a>
          </div>
        </div>
      </header>
    `;

    // mobile toggles
    const navEl = document.getElementById('main-nav');
    const searchEl = document.getElementById('search-bar');
    document.getElementById('mobile-menu-toggle')?.addEventListener('click', () => {
      navEl.classList.toggle('open');
      searchEl.classList.remove('open');
    });
    document.getElementById('mobile-search-toggle')?.addEventListener('click', () => {
      searchEl.classList.toggle('open');
      navEl.classList.remove('open');
      if (searchEl.classList.contains('open')) {
        setTimeout(() => document.getElementById('search-input')?.focus(), 50);
      }
    });

    // search submit
    const input = document.getElementById('search-input');
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && input.value.trim()) {
        window.location.href = 'catalogo.html?q=' + encodeURIComponent(input.value.trim());
      }
    });
  }

  function renderFooter() {
    const wrap = document.getElementById('site-footer');
    if (!wrap) return;
    wrap.innerHTML = `
      <footer class="site-footer">
        <div class="inner">
          <div>
            <a href="index.html" class="logo" style="color: var(--gold); font-size: 38px;">nafter<span class="heart"></span></a>
            <p style="margin-top: 14px;">Detalles que conectan. Tienda peruana de regalos personalizados, flores y joyas. Hecho con cuidado, entregado con emoción.</p>
            <div class="pay-row">
              <span class="pay-chip">VISA</span>
              <span class="pay-chip">MC</span>
              <span class="pay-chip">AMEX</span>
              <span class="pay-chip alt">Yape</span>
              <span class="pay-chip">Plin</span>
              <span class="pay-chip dark">PagoEfectivo</span>
              <span class="pay-chip">PayPal</span>
            </div>
            <a href="libro-reclamaciones.html" class="lib-rec-btn" aria-label="Libro de Reclamaciones">
              <span class="lib-rec-ico">📓</span>
              <div>
                <div class="lib-rec-t">Libro de Reclamaciones</div>
                <div class="lib-rec-s">Conforme a INDECOPI · D.S. 011-2011-PCM</div>
              </div>
            </a>
          </div>
          <div>
            <h4>Tienda</h4>
            <ul>
              <li><a href="catalogo.html">Catálogo completo</a></li>
              <li><a href="catalogo.html?cat=flores">Flores</a></li>
              <li><a href="catalogo.html?cat=joyas">Joyas</a></li>
              <li><a href="catalogo.html?cat=cumpleanos">Cumpleaños</a></li>
              <li><a href="catalogo.html?cat=aniversarios">Aniversarios</a></li>
              <li><a href="corporativo.html">Corporativo</a></li>
            </ul>
          </div>
          <div>
            <h4>Empresa & Ayuda</h4>
            <ul>
              <li><a href="nosotros.html">Nosotros</a></li>
              <li><a href="seguimiento.html">Seguimiento de pedido</a></li>
              <li><a href="atencion.html">Centro de atención</a></li>
              <li><a href="atencion.html#faq">Preguntas frecuentes</a></li>
              <li>📱 +51 999 999 999</li>
              <li>📧 hola@nafter.pe</li>
            </ul>
          </div>
          <div>
            <h4>Legal & Confianza</h4>
            <ul>
              <li><a href="privacidad.html">Política de privacidad</a></li>
              <li><a href="terminos.html">Términos y condiciones</a></li>
              <li><a href="devoluciones.html">Cambios y devoluciones</a></li>
              <li><a href="libro-reclamaciones.html">Libro de Reclamaciones</a></li>
              <li><a href="antifraude.html">Alertas antifraude</a></li>
            </ul>
          </div>
        </div>
        <div class="bottom">
          © 2026 Nafter Perú · RUC 20XXXXXXXXX · Av. Pardo 1234, Miraflores, Lima · Detalles que conectan
        </div>
      </footer>
    `;
  }

  function updateCartBadge() {
    const badge = document.querySelector('.cart-badge');
    if (!badge) return;
    const count = cartCount();
    badge.textContent = count;
    badge.setAttribute('data-count', count);
  }

  // =====================
  //  PRODUCT CARD RENDER
  // =====================
  function renderProductCard(p) {
    const badgeHtml = p.badge
      ? `<span class="badge ${p.badge.style === 'brown' ? 'brown' : p.badge.style === 'cream' ? 'cream' : ''}">${p.badge.label}</span>`
      : '';
    const fav = isFav(p.id);
    const starsStr = '★'.repeat(p.stars) + '☆'.repeat(5 - p.stars);
    const oldPrice = p.priceOld ? `<span class="price-old">${fmtPrice(p.priceOld)}</span>` : '';
    return `
      <a href="producto.html?id=${p.id}" class="pcard" data-id="${p.id}">
        <div class="img ${p.img}">
          ${badgeHtml}
          <button class="fav-btn ${fav ? 'active' : ''}" data-fav="${p.id}" aria-label="Favorito">${fav ? '♥' : '♡'}</button>
        </div>
        <div class="body">
          <div class="name">${p.name}</div>
          <div class="stars">${starsStr} <span class="count">${p.reviews}</span></div>
          <div class="price-row"><span class="price">${fmtPrice(p.price)}</span>${oldPrice}</div>
        </div>
      </a>
    `;
  }

  function bindFavButtons(root = document) {
    root.querySelectorAll('[data-fav]').forEach((btn) => {
      if (btn.__bound) return;
      btn.__bound = true;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.dataset.fav;
        const active = toggleFav(id);
        btn.classList.toggle('active', active);
        btn.textContent = active ? '♥' : '♡';
        showToast(active ? 'Agregado a favoritos' : 'Quitado de favoritos');
      });
    });
  }

  // =====================
  //  TOAST
  // =====================
  function ensureToastStack() {
    let stack = document.getElementById('toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      stack.id = 'toast-stack';
      document.body.appendChild(stack);
    }
    return stack;
  }

  function showToast(msg, kind = '') {
    const stack = ensureToastStack();
    const t = document.createElement('div');
    t.className = 'toast' + (kind ? ' ' + kind : '');
    t.innerHTML = `<span class="ico">✓</span><span>${msg}</span>`;
    stack.appendChild(t);
    setTimeout(() => {
      t.classList.add('leaving');
      setTimeout(() => t.remove(), 300);
    }, 2600);
  }

  // =====================
  //  MODAL
  // =====================
  function showModal(html) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `<div class="modal">${html}</div>`;
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });
    document.body.appendChild(overlay);
    return overlay;
  }

  // =====================
  //  ORDER (last completed)
  // =====================
  function saveLastOrder(orderData) {
    localStorage.setItem(ORDER_KEY, JSON.stringify(orderData));
  }

  // =====================
  //  PUBLIC API
  // =====================
  window.NafterApp = {
    getCart, setCart, addToCart, removeFromCart, updateQty, clearCart,
    cartCount, cartSubtotal,
    findProduct, getQueryParam,
    fmtPrice, fmtPriceDecimal,
    renderHeader, renderFooter, updateCartBadge,
    renderProductCard, bindFavButtons,
    showToast, showModal,
    getFavs, toggleFav, isFav,
    saveLastOrder,
  };
})();
