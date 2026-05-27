/* ══════════════════════════════════════════════════════════
   ELITECOMMERCE — App Logic
   Full E-Commerce Workflow: Auth, Products, Cart, Orders
   ══════════════════════════════════════════════════════════ */

const API = 'http://localhost:3000/api';

// ── State ────────────────────────────────────────────────
let state = {
  token: localStorage.getItem('ec_token') || null,
  user: JSON.parse(localStorage.getItem('ec_user') || 'null'),
  cart: [],
  currentCategory: 'For You',
  slideIndex: 0,
  slideTimer: null
};

// ── API Helpers ──────────────────────────────────────────
async function api(path, method = 'GET', body = null) {
  const opts = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {})
    }
  };
  if (body) opts.body = JSON.stringify(body);
  try {
    const r = await fetch(API + path, opts);
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || 'Request failed');
    return data;
  } catch (err) {
    throw err;
  }
}

// ── Utility: Price Formatter ─────────────────────────────
const fmt = n => '₹' + n.toLocaleString('en-IN');

// ── Stars ────────────────────────────────────────────────
function stars(r) {
  const full = Math.floor(r), half = r % 1 >= 0.5;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - (half ? 1 : 0));
}

// ── Toast ────────────────────────────────────────────────
function toast(msg, dur = 2500) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), dur);
}

// ═══════════════════════════════════════════ INIT
window.addEventListener('DOMContentLoaded', () => {
  if (state.token && state.user) {
    showStorePage();
  } else {
    showAuthPage();
  }
  initAuthForms();
});

function showAuthPage() {
  document.getElementById('auth-page').classList.add('active');
  document.getElementById('store-page').classList.remove('active');
}

function showStorePage() {
  document.getElementById('auth-page').classList.remove('active');
  document.getElementById('store-page').classList.add('active');
  document.getElementById('user-name-display').textContent = state.user.name.split(' ')[0];
  document.getElementById('profile-name-text').textContent = state.user.name;
  document.getElementById('profile-email-text').textContent = state.user.email;
  initSlider();
  initCategories();
  loadCart();
  loadCategory('For You');
}

// ═══════════════════════════════════════════ AUTH
function initAuthForms() {
  const tabs = document.querySelectorAll('.auth-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
      document.getElementById(tab.dataset.tab + '-form').classList.add('active');
    });
  });

  document.getElementById('login-form').addEventListener('submit', async e => {
    e.preventDefault();
    const errEl = document.getElementById('login-error');
    errEl.textContent = '';
    try {
      const data = await api('/auth/login', 'POST', {
        email: document.getElementById('login-email').value,
        password: document.getElementById('login-password').value
      });
      state.token = data.token;
      state.user = data.user;
      localStorage.setItem('ec_token', data.token);
      localStorage.setItem('ec_user', JSON.stringify(data.user));
      showStorePage();
    } catch (err) {
      errEl.textContent = err.message;
    }
  });

  document.getElementById('register-form').addEventListener('submit', async e => {
    e.preventDefault();
    const errEl = document.getElementById('register-error');
    errEl.textContent = '';
    try {
      const data = await api('/auth/register', 'POST', {
        name: document.getElementById('reg-name').value,
        email: document.getElementById('reg-email').value,
        password: document.getElementById('reg-password').value
      });
      state.token = data.token;
      state.user = data.user;
      localStorage.setItem('ec_token', data.token);
      localStorage.setItem('ec_user', JSON.stringify(data.user));
      showStorePage();
    } catch (err) {
      errEl.textContent = err.message;
    }
  });
}

function logout() {
  state.token = null; state.user = null; state.cart = [];
  localStorage.removeItem('ec_token');
  localStorage.removeItem('ec_user');
  updateCartBadge();
  clearInterval(state.slideTimer);
  showAuthPage();
}

// ═══════════════════════════════════════════ HERO SLIDER
function initSlider() {
  const slides = document.querySelectorAll('.slide');
  const dotsEl = document.getElementById('slider-dots');
  dotsEl.innerHTML = '';
  slides.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.onclick = () => goToSlide(i);
    dotsEl.appendChild(dot);
  });
  clearInterval(state.slideTimer);
  state.slideTimer = setInterval(nextSlide, 4500);
}

function goToSlide(idx) {
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.dot');
  slides[state.slideIndex].classList.remove('active');
  dots[state.slideIndex]?.classList.remove('active');
  state.slideIndex = (idx + slides.length) % slides.length;
  slides[state.slideIndex].classList.add('active');
  dots[state.slideIndex]?.classList.add('active');
}
function nextSlide() { goToSlide(state.slideIndex + 1); }
function prevSlide() { goToSlide(state.slideIndex - 1); }

// ═══════════════════════════════════════════ CATEGORIES
function initCategories() {
  document.querySelectorAll('.cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      loadCategory(btn.dataset.cat);
    });
  });
}

async function loadCategory(cat) {
  state.currentCategory = cat;
  const container = document.getElementById('dynamic-content');
  container.innerHTML = '<div style="text-align:center;padding:60px;color:rgba(255,255,255,0.4);font-size:24px">Loading...</div>';

  const heroSection = document.getElementById('hero-section');

  if (cat === 'For You') {
    heroSection.style.display = 'block';
    await loadForYou(container);
  } else if (cat === 'Mobiles') {
    heroSection.style.display = 'none';
    await loadMobiles(container);
  } else {
    heroSection.style.display = 'none';
    await loadGenericCategory(cat, container);
  }
}

async function loadForYou(container) {
  const [featured, trending] = await Promise.all([
    api('/products?featured=true'),
    api('/products?trending=true')
  ]);

  container.innerHTML = `
    <section>
      <div class="section-header">
        <h2 class="section-title">⭐ Recommended For You</h2>
        <button class="view-all-btn">View All</button>
      </div>
      <div class="products-grid" id="featured-grid"></div>
    </section>
    <section>
      <div class="section-header">
        <h2 class="section-title">🔥 Best Sellers & Trending</h2>
        <button class="view-all-btn">See More</button>
      </div>
      <div class="products-grid" id="trending-grid"></div>
    </section>
  `;

  renderProducts(featured, 'featured-grid');
  renderProducts(trending, 'trending-grid');
}

async function loadMobiles(container) {
  const subcats = ['All', 'Flagship', 'Mid-Range', 'Budget'];
  let activeSub = 'All';

  async function renderMobiles(sub) {
    const url = sub === 'All' ? '/products?category=Mobiles' : `/products?category=Mobiles&subcategory=${sub}`;
    const products = await api(url);
    const grid = document.getElementById('mobiles-grid');
    if (grid) renderProducts(products, 'mobiles-grid');
  }

  container.innerHTML = `
    <div style="margin-bottom:28px">
      <div class="section-header">
        <h2 class="section-title">📱 Smartphones & More</h2>
      </div>
      <div class="subcategory-bar">
        ${subcats.map(s => `<button class="sub-pill ${s === activeSub ? 'active' : ''}" data-sub="${s}">${s === 'All' ? '📱 All Phones' : s === 'Flagship' ? '👑 Flagship' : s === 'Mid-Range' ? '⚡ Mid-Range' : '💰 Budget'}</button>`).join('')}
      </div>
      <div class="products-grid" id="mobiles-grid"></div>
    </div>
  `;

  await renderMobiles('All');

  document.querySelectorAll('.sub-pill').forEach(pill => {
    pill.addEventListener('click', async () => {
      document.querySelectorAll('.sub-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeSub = pill.dataset.sub;
      document.getElementById('mobiles-grid').innerHTML = '<div style="padding:40px;text-align:center;color:rgba(255,255,255,0.4)">Loading...</div>';
      await renderMobiles(activeSub);
    });
  });
}

async function loadGenericCategory(cat, container) {
  let products = await api(`/products?category=${encodeURIComponent(cat)}`);

  if (!products.length) {
    // Show placeholder for empty categories
    container.innerHTML = `
      <div style="text-align:center;padding:100px 20px">
        <div style="font-size:80px;margin-bottom:24px">🛍️</div>
        <h2 style="font-size:28px;margin-bottom:12px">${cat}</h2>
        <p style="color:rgba(255,255,255,0.5);font-size:16px">Amazing products are arriving soon!</p>
        <br>
        <button class="btn-primary" style="margin:0 auto;display:inline-block" onclick="loadCategory('For You')">← Back to Home</button>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div>
      <div class="section-header">
        <h2 class="section-title">${cat}</h2>
        <span style="color:rgba(255,255,255,0.5);font-size:14px">${products.length} products</span>
      </div>
      <div class="products-grid" id="cat-grid"></div>
    </div>
  `;
  renderProducts(products, 'cat-grid');
}

// ═══════════════════════════════════════════ PRODUCT CARDS
function renderProducts(products, gridId) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  if (!products.length) {
    grid.innerHTML = '<div style="padding:40px;color:rgba(255,255,255,0.4);text-align:center;grid-column:1/-1">No products found.</div>';
    return;
  }
  grid.innerHTML = products.map((p, i) => `
    <div class="product-card" style="animation-delay:${i * 60}ms" onclick="openProduct(${p.id})">
      <div class="product-img-wrap">
        <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='https://via.placeholder.com/300x300/0d1b4b/ffffff?text=📦'" />
        <span class="product-badge">${p.badge}</span>
        <span class="product-discount">${p.discount}% OFF</span>
      </div>
      <div class="product-info">
        <div class="product-brand">${p.brand}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-rating">
          <span class="stars">${stars(p.rating)}</span>
          <span class="rating-count">(${p.reviews.toLocaleString()})</span>
        </div>
        <div class="product-pricing">
          <span class="product-price">${fmt(p.price)}</span>
          <span class="product-original">${fmt(p.originalPrice)}</span>
        </div>
        <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${p.id})">+ Add to Cart</button>
      </div>
    </div>
  `).join('');
}

// ═══════════════════════════════════════════ PRODUCT MODAL
async function openProduct(id) {
  const p = await api(`/products/${id}`);
  const saving = p.originalPrice - p.price;

  document.getElementById('modal-content').innerHTML = `
    <div class="modal-product-layout">
      <img src="${p.image}" alt="${p.name}" class="modal-product-img" onerror="this.src='https://via.placeholder.com/400x400/0d1b4b/ffffff?text=📦'" />
      <div class="modal-product-info">
        <span class="modal-product-badge">${p.badge}</span>
        <div class="modal-brand">${p.brand}</div>
        <h2 class="modal-name">${p.name}</h2>
        <div class="modal-rating">
          <span class="modal-stars">${stars(p.rating)}</span>
          <span style="color:rgba(255,255,255,0.5);font-size:14px">${p.rating} · ${p.reviews.toLocaleString()} reviews</span>
        </div>
        <div class="modal-price-section">
          <span class="modal-price">${fmt(p.price)}</span>
          <span class="modal-original">${fmt(p.originalPrice)}</span>
          <span class="modal-saving">Save ${fmt(saving)}</span>
        </div>
        <div style="color:rgba(255,255,255,0.6);font-size:14px;line-height:1.7">
          ✅ In Stock &nbsp;|&nbsp; 🚚 Free Delivery &nbsp;|&nbsp; ↩️ 10-Day Returns<br>
          📦 Sold by <b>EliteCommerce Official</b><br>
          🛡️ 1 Year Brand Warranty
        </div>
        <button class="btn-primary modal-add-btn" onclick="addToCart(${p.id}); closeModal()">🛒 Add to Cart</button>
        <button class="view-all-btn" style="margin-top:8px;width:100%" onclick="addToCart(${p.id}); closeModal(); setTimeout(openCart,300)">⚡ Buy Now</button>
      </div>
    </div>
  `;

  document.getElementById('modal-overlay').classList.add('open');
  document.getElementById('product-modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  document.getElementById('product-modal').classList.remove('open');
  document.body.style.overflow = '';
}

// ═══════════════════════════════════════════ CART
async function loadCart() {
  if (!state.token) return;
  try {
    state.cart = await api('/cart');
    updateCartBadge();
  } catch {}
}

function updateCartBadge() {
  const total = state.cart.reduce((s, i) => s + i.quantity, 0);
  document.getElementById('cart-count').textContent = total;
}

async function addToCart(productId) {
  try {
    state.cart = await api('/cart', 'POST', { productId, quantity: 1 });
    updateCartBadge();
    toast('✅ Added to cart!');
    renderCartItems();
  } catch (err) {
    toast('❌ ' + err.message);
  }
}

async function removeFromCart(productId) {
  state.cart = await api(`/cart/${productId}`, 'DELETE');
  updateCartBadge();
  renderCartItems();
}

async function updateQty(productId, qty) {
  if (qty < 1) return removeFromCart(productId);
  state.cart = await api(`/cart/${productId}`, 'PUT', { quantity: qty });
  updateCartBadge();
  renderCartItems();
}

function openCart() {
  renderCartItems();
  document.getElementById('cart-overlay').classList.add('open');
  document.getElementById('cart-sidebar').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cart-overlay').classList.remove('open');
  document.getElementById('cart-sidebar').classList.remove('open');
  document.body.style.overflow = '';
}

function renderCartItems() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total-price');

  if (!state.cart.length) {
    container.innerHTML = `<div class="empty-cart"><span class="empty-cart-icon">🛒</span><p>Your cart is empty</p><br><button class="view-all-btn" onclick="closeCart()">Start Shopping →</button></div>`;
    totalEl.textContent = '₹0';
    return;
  }

  let total = 0;
  container.innerHTML = state.cart.map(item => {
    const p = item.product;
    const subtotal = p.price * item.quantity;
    total += subtotal;
    return `
      <div class="cart-item">
        <img class="cart-item-img" src="${p.image}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/80x80/0d1b4b/ffffff?text=📦'" />
        <div class="cart-item-info">
          <div class="cart-item-name">${p.name}</div>
          <div class="cart-item-price">${fmt(subtotal)}</div>
          <div class="cart-item-controls">
            <button class="qty-btn" onclick="updateQty(${p.id}, ${item.quantity - 1})">−</button>
            <span class="qty-display">${item.quantity}</span>
            <button class="qty-btn" onclick="updateQty(${p.id}, ${item.quantity + 1})">+</button>
            <button class="remove-btn" onclick="removeFromCart(${p.id})">🗑</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  totalEl.textContent = fmt(total);
}

// ═══════════════════════════════════════════ CHECKOUT
function openCheckout() {
  if (!state.cart.length) { toast('❌ Cart is empty!'); return; }
  closeCart();
  const summary = document.getElementById('checkout-summary');
  let total = 0;
  const itemsHtml = state.cart.map(i => {
    const sub = i.product.price * i.quantity;
    total += sub;
    return `<div class="checkout-summary-item"><span>${i.product.name} ×${i.quantity}</span><span>${fmt(sub)}</span></div>`;
  }).join('');
  summary.innerHTML = itemsHtml + `<div class="checkout-total"><span>Total Payable</span><span>${fmt(total)}</span></div>`;
  document.getElementById('checkout-modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCheckout() {
  document.getElementById('checkout-modal').classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('checkout-form').addEventListener('submit', async e => {
  e.preventDefault();
  try {
    const order = await api('/orders', 'POST', {
      address: document.getElementById('checkout-address').value,
      paymentMethod: document.getElementById('payment-method').value
    });
    state.cart = [];
    updateCartBadge();
    closeCheckout();
    toast(`🎉 Order ${order.id} placed successfully!`, 4000);
  } catch (err) {
    toast('❌ ' + err.message);
  }
});

// ═══════════════════════════════════════════ PROFILE
function toggleProfile() {
  const panel = document.getElementById('profile-panel');
  panel.classList.toggle('open');
}
function closeProfile() {
  document.getElementById('profile-panel').classList.remove('open');
}
document.addEventListener('click', e => {
  const panel = document.getElementById('profile-panel');
  if (panel.classList.contains('open') && !panel.contains(e.target) && !e.target.closest('.action-item')) {
    closeProfile();
  }
});

async function showOrders() {
  const ordersEl = document.getElementById('orders-list');
  try {
    const orders = await api('/orders');
    if (!orders.length) {
      ordersEl.innerHTML = '<div style="color:rgba(255,255,255,0.5);font-size:13px;padding:10px">No orders yet.</div>';
      return;
    }
    ordersEl.innerHTML = orders.map(o => `
      <div class="order-item">
        <div class="order-id">Order #${o.id}</div>
        <div style="color:rgba(255,255,255,0.6);margin:4px 0">${o.items.length} item(s) · ${fmt(o.total)}</div>
        <div class="order-status">✅ ${o.status}</div>
      </div>
    `).join('');
  } catch {
    ordersEl.innerHTML = '<div style="color:#ff6b6b;font-size:13px">Could not load orders.</div>';
  }
}

// ═══════════════════════════════════════════ SEARCH
async function doSearch() {
  const q = document.getElementById('search-input').value.trim();
  if (!q) return;
  const container = document.getElementById('dynamic-content');
  document.getElementById('hero-section').style.display = 'none';
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  container.innerHTML = '<div style="text-align:center;padding:60px;color:rgba(255,255,255,0.4);font-size:24px">Searching...</div>';

  const products = await api(`/products?search=${encodeURIComponent(q)}`);
  container.innerHTML = `
    <div>
      <div class="section-header">
        <h2 class="section-title">🔍 Results for "${q}"</h2>
        <span style="color:rgba(255,255,255,0.5);font-size:14px">${products.length} found</span>
      </div>
      <div class="products-grid" id="search-grid"></div>
    </div>
  `;
  renderProducts(products, 'search-grid');
}

document.getElementById('search-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') doSearch();
});

function navigateTo(page) {
  if (page === 'home') {
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('[data-cat="For You"]')?.classList.add('active');
    loadCategory('For You');
  }
}
