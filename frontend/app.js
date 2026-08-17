/* -------------------------------------------------------------
 * STOREFLOW E-COMMERCE APPLICATION CONTROLLER
 * Handles RBAC Auth, Cart Persistence, Product Catalog & Order Steppers
 * ------------------------------------------------------------- */

// --- GLOBAL STATE ---
const state = {
  token: localStorage.getItem('sf_token') || null,
  user: JSON.parse(localStorage.getItem('sf_user')) || null,
  cart: JSON.parse(localStorage.getItem('sf_cart')) || [], // [{ productId, quantity }]
  products: [],
  orders: [],
  adminOrders: [],
  filters: {
    category: 'all',
    search: ''
  },
  currentTab: 'shop',
  adminSubtab: 'products'
};

const API_BASE = window.location.origin;

// --- DOM ELEMENTS ---
const tabShop = document.getElementById('tab-shop');
const tabOrders = document.getElementById('tab-orders');
const tabAdmin = document.getElementById('tab-admin');
const views = {
  shop: document.getElementById('view-shop'),
  orders: document.getElementById('view-orders'),
  admin: document.getElementById('view-admin')
};

// Auth Elements
const authUnlogged = document.getElementById('auth-unlogged');
const authLogged = document.getElementById('auth-logged');
const openAuthBtn = document.getElementById('open-auth-btn');
const logoutBtn = document.getElementById('logout-btn');
const navUsername = document.getElementById('nav-username');
const navUserrole = document.getElementById('nav-userrole');

// Auth Modal
const authModal = document.getElementById('auth-modal');
const authCloseBtn = document.getElementById('auth-close-btn');
const authTabLogin = document.getElementById('auth-tab-login');
const authTabRegister = document.getElementById('auth-tab-register');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginError = document.getElementById('login-error');
const registerError = document.getElementById('register-error');

// Shop & Filter Elements
const productGridContainer = document.getElementById('product-grid-container');
const productSearch = document.getElementById('product-search');
const categoryFilterList = document.getElementById('category-filter-list');
const catalogTitle = document.getElementById('catalog-title');
const productCountLabel = document.getElementById('product-count-label');

// Cart Drawer Elements
const cartTriggerBtn = document.getElementById('cart-trigger-btn');
const cartBadgeCount = document.getElementById('cart-badge-count');
const cartDrawerOverlay = document.getElementById('cart-drawer-overlay');
const cartCloseBtn = document.getElementById('cart-close-btn');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartSubtotal = document.getElementById('cart-subtotal');
const cartTotal = document.getElementById('cart-total');
const cartAuthWarning = document.getElementById('cart-auth-warning');
const cartCheckoutBtn = document.getElementById('cart-checkout-btn');

// Order Tracker Elements
const ordersListContainer = document.getElementById('orders-list-container');

// Admin Elements
const adminSubtabProducts = document.getElementById('admin-subtab-products');
const adminSubtabOrders = document.getElementById('admin-subtab-orders');
const adminPanelProducts = document.getElementById('admin-panel-products');
const adminPanelOrders = document.getElementById('admin-panel-orders');
const adminProductRows = document.getElementById('admin-product-rows');
const adminOrderRows = document.getElementById('admin-order-rows');
const adminAddProductBtn = document.getElementById('admin-add-product-btn');

// Product Modal
const productModal = document.getElementById('product-modal');
const productModalTitle = document.getElementById('product-modal-title');
const productCloseBtn = document.getElementById('product-close-btn');
const productCancelBtn = document.getElementById('product-cancel-btn');
const productForm = document.getElementById('product-form');

// Toast Container
const toastContainer = document.getElementById('toast-container');


// --- TOAST NOTIFICATIONS ---
function showToast(message, type = 'default') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = 'info';
  if (type === 'success') icon = 'check-circle2';
  if (type === 'error') icon = 'alert-circle';

  toast.innerHTML = `
    <i data-lucide="${icon}"></i>
    <span>${message}</span>
  `;

  toastContainer.appendChild(toast);
  lucide.createIcons();

  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.2s forwards';
    setTimeout(() => toast.remove(), 200);
  }, 3500);
}


// --- API CLIENT ---
async function apiCall(endpoint, method = 'GET', body = null) {
  const headers = { 'Content-Type': 'application/json' };

  if (state.token) {
    headers['Authorization'] = `Bearer ${state.token}`;
  }

  const options = { method, headers };
  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, options);
    const data = await res.json();

    if (!res.ok) {
      if (res.status === 401) {
        logout();
      }
      throw new Error(data.error || 'API Request failed');
    }

    return data;
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    throw error;
  }
}


// --- AUTHENTICATION & RBAC ---
function updateAuthUI() {
  if (state.token && state.user) {
    authUnlogged.style.display = 'none';
    authLogged.style.display = 'flex';

    navUsername.textContent = state.user.username;
    navUserrole.textContent = state.user.role;
    navUserrole.className = `role-tag ${state.user.role.toLowerCase()}`;

    tabOrders.style.display = 'inline-block';

    if (state.user.role === 'Admin') {
      tabAdmin.style.display = 'inline-block';
    } else {
      tabAdmin.style.display = 'none';
      if (state.currentTab === 'admin') {
        switchToTab('shop');
      }
    }

    cartAuthWarning.style.display = 'none';
  } else {
    authUnlogged.style.display = 'flex';
    authLogged.style.display = 'none';

    tabOrders.style.display = 'none';
    tabAdmin.style.display = 'none';

    if (state.currentTab === 'orders' || state.currentTab === 'admin') {
      switchToTab('shop');
    }

    cartAuthWarning.style.display = 'block';
  }

  renderCart();
  lucide.createIcons();
}

async function login(username, password) {
  try {
    const data = await apiCall('/api/auth/login', 'POST', { username, password });
    state.token = data.token;
    state.user = data.user;
    localStorage.setItem('sf_token', data.token);
    localStorage.setItem('sf_user', JSON.stringify(data.user));

    loginError.textContent = '';
    loginForm.reset();
    closeAuthModal();

    updateAuthUI();
    showToast(`Welcome back, ${state.user.username}!`, 'success');
  } catch (err) {
    loginError.textContent = err.message;
  }
}

async function register(username, password, role) {
  try {
    const data = await apiCall('/api/auth/register', 'POST', { username, password, role });
    state.token = data.token;
    state.user = data.user;
    localStorage.setItem('sf_token', data.token);
    localStorage.setItem('sf_user', JSON.stringify(data.user));

    registerError.textContent = '';
    registerForm.reset();
    closeAuthModal();

    updateAuthUI();
    showToast(`Account created as ${state.user.role}!`, 'success');
  } catch (err) {
    registerError.textContent = err.message;
  }
}

function logout() {
  state.token = null;
  state.user = null;
  localStorage.removeItem('sf_token');
  localStorage.removeItem('sf_user');

  updateAuthUI();
  showToast('Logged out successfully');
}


// --- TAB SWITCHING ---
function switchToTab(tabName) {
  state.currentTab = tabName;

  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  const activeTabBtn = document.getElementById(`tab-${tabName}`);
  if (activeTabBtn) activeTabBtn.classList.add('active');

  Object.keys(views).forEach(vKey => {
    if (vKey === tabName) {
      views[vKey].classList.add('active');
    } else {
      views[vKey].classList.remove('active');
    }
  });

  if (tabName === 'orders') {
    loadOrders();
  } else if (tabName === 'admin') {
    loadAdminData();
  }

  lucide.createIcons();
}


// --- PRODUCT CATALOG & RENDERING ---
async function loadProducts() {
  try {
    state.products = await apiCall('/api/products');
    renderProducts();
    if (state.currentTab === 'admin') renderAdminProducts();
  } catch (err) {
    console.error('Failed to load products:', err);
  }
}

function getFilteredProducts() {
  return state.products.filter(p => {
    if (state.filters.category !== 'all' && p.category !== state.filters.category) {
      return false;
    }
    if (state.filters.search) {
      const q = state.filters.search.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchDesc = p.description && p.description.toLowerCase().includes(q);
      if (!matchName && !matchDesc) return false;
    }
    return true;
  });
}

function renderProducts() {
  const filtered = getFilteredProducts();
  productCountLabel.textContent = `${filtered.length} item${filtered.length !== 1 ? 's' : ''} found`;
  catalogTitle.textContent = state.filters.category === 'all' ? 'All Products' : `${state.filters.category}`;

  productGridContainer.innerHTML = '';

  if (filtered.length === 0) {
    productGridContainer.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 60px 0; color: var(--text-muted);">
        <i data-lucide="package-search" style="width: 48px; height: 48px; margin-bottom: 12px; stroke-width: 1.5;"></i>
        <p>No products match your criteria.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  filtered.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';

    const inStock = product.stock > 0;
    const stockText = inStock ? `${product.stock} in stock` : 'Out of Stock';
    const stockClass = inStock ? 'in-stock' : 'out-stock';

    card.innerHTML = `
      <div class="product-img-wrapper">
        <img src="${product.imageUrl}" alt="${escapeHTML(product.name)}" loading="lazy">
        <span class="product-tag">${escapeHTML(product.category)}</span>
      </div>
      <div class="product-info">
        <h3 class="product-title">${escapeHTML(product.name)}</h3>
        <p class="product-desc">${escapeHTML(product.description)}</p>
        <div class="product-footer">
          <div>
            <div class="product-price">$${product.price.toFixed(2)}</div>
            <div class="stock-badge ${stockClass}">${stockText}</div>
          </div>
          <button class="btn btn-primary add-to-cart-btn" data-id="${product.id}" ${!inStock ? 'disabled' : ''}>
            <i data-lucide="shopping-cart"></i>
            <span>Add</span>
          </button>
        </div>
      </div>
    `;

    card.querySelector('.add-to-cart-btn').addEventListener('click', () => addToCart(product.id));
    productGridContainer.appendChild(card);
  });

  lucide.createIcons();
}


// --- CART DRAWER LOGIC ---
function addToCart(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product || product.stock <= 0) return;

  const existing = state.cart.find(item => item.productId === productId);
  if (existing) {
    if (existing.quantity + 1 > product.stock) {
      showToast(`Cannot add more than ${product.stock} items of ${product.name}`, 'error');
      return;
    }
    existing.quantity++;
  } else {
    state.cart.push({ productId, quantity: 1 });
  }

  saveCart();
  renderCart();
  showToast(`Added ${product.name} to cart`, 'success');
}

function updateCartQuantity(productId, delta) {
  const item = state.cart.find(i => i.productId === productId);
  if (!item) return;

  const product = state.products.find(p => p.id === productId);
  const newQty = item.quantity + delta;

  if (newQty <= 0) {
    removeFromCart(productId);
    return;
  }

  if (product && newQty > product.stock) {
    showToast(`Only ${product.stock} items available in stock`, 'error');
    return;
  }

  item.quantity = newQty;
  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  state.cart = state.cart.filter(i => i.productId !== productId);
  saveCart();
  renderCart();
}

function saveCart() {
  localStorage.setItem('sf_cart', JSON.stringify(state.cart));
}

function renderCart() {
  // Update badge count
  const totalCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  cartBadgeCount.textContent = totalCount;

  cartItemsContainer.innerHTML = '';
  let subtotal = 0;

  if (state.cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); padding: 40px 0;">
        <i data-lucide="shopping-bag" style="width: 48px; height: 48px; margin-bottom: 12px; opacity: 0.5;"></i>
        <p>Your shopping cart is empty.</p>
      </div>
    `;
    cartSubtotal.textContent = '$0.00';
    cartTotal.textContent = '$0.00';
    cartCheckoutBtn.disabled = true;
    lucide.createIcons();
    return;
  }

  state.cart.forEach(item => {
    const product = state.products.find(p => p.id === item.productId);
    if (!product) return;

    const itemTotal = product.price * item.quantity;
    subtotal += itemTotal;

    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <img src="${product.imageUrl}" alt="${escapeHTML(product.name)}" class="cart-item-img">
      <div class="cart-item-details">
        <div class="cart-item-title">${escapeHTML(product.name)}</div>
        <div class="cart-item-price">$${product.price.toFixed(2)}</div>
        <div class="cart-qty-controls">
          <button class="qty-btn qty-minus" data-id="${product.id}">-</button>
          <span class="qty-num">${item.quantity}</span>
          <button class="qty-btn qty-plus" data-id="${product.id}">+</button>
        </div>
      </div>
      <button class="btn-icon-only remove-item-btn" data-id="${product.id}">
        <i data-lucide="trash-2"></i>
      </button>
    `;

    row.querySelector('.qty-minus').addEventListener('click', () => updateCartQuantity(product.id, -1));
    row.querySelector('.qty-plus').addEventListener('click', () => updateCartQuantity(product.id, 1));
    row.querySelector('.remove-item-btn').addEventListener('click', () => removeFromCart(product.id));

    cartItemsContainer.appendChild(row);
  });

  cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
  cartTotal.textContent = `$${subtotal.toFixed(2)}`;

  // Checkout button requirement: logged in AND cart not empty
  cartCheckoutBtn.disabled = !state.token;
  lucide.createIcons();
}

function checkout() {
  openCheckoutModal();
}

// --- CHECKOUT & PAYMENT GATEWAY CONTROLLER ---
const checkoutModal = document.getElementById('checkout-modal');
const checkoutCloseBtn = document.getElementById('checkout-close-btn');
const checkoutForm = document.getElementById('checkout-form');

const chkStep1 = document.getElementById('chk-step-1');
const chkStep2 = document.getElementById('chk-step-2');
const chkStep3 = document.getElementById('chk-step-3');

const chkStep1Ind = document.getElementById('chk-step-1-indicator');
const chkStep2Ind = document.getElementById('chk-step-2-indicator');
const chkStep3Ind = document.getElementById('chk-step-3-indicator');

const chkToStep2Btn = document.getElementById('chk-to-step2-btn');
const chkBackToStep1Btn = document.getElementById('chk-back-to-step1-btn');
const chkFinishBtn = document.getElementById('chk-finish-btn');

// Live Mock Card Inputs & Displays
const chkCardNum = document.getElementById('chk-card-num');
const chkCardExp = document.getElementById('chk-card-exp');
const chkName = document.getElementById('chk-name');

const cardNumDisplay = document.getElementById('card-num-display');
const cardNameDisplay = document.getElementById('card-name-display');
const cardExpDisplay = document.getElementById('card-exp-display');

function openCheckoutModal() {
  if (!state.token) {
    showToast('Please login to place an order', 'error');
    openAuthModal();
    return;
  }
  if (state.cart.length === 0) return;

  closeCartDrawer();

  // Reset steps to Step 1
  chkStep1.style.display = 'block';
  chkStep2.style.display = 'none';
  chkStep3.style.display = 'none';

  chkStep1Ind.className = 'chk-step active';
  chkStep2Ind.className = 'chk-step';
  chkStep3Ind.className = 'chk-step';

  // Pre-fill user name if available
  if (state.user && state.user.username) {
    chkName.value = state.user.username;
    cardNameDisplay.textContent = state.user.username.toUpperCase();
  }

  checkoutModal.classList.add('active');
  lucide.createIcons();
}

function closeCheckoutModal() {
  checkoutModal.classList.remove('active');
}

// Live Card Input Formatting & Preview Sync
chkCardNum.addEventListener('input', (e) => {
  let val = e.target.value.replace(/\D/g, '');
  if (val.length > 16) val = val.slice(0, 16);
  const formatted = val.match(/.{1,4}/g)?.join(' ') || '';
  e.target.value = formatted;
  cardNumDisplay.textContent = formatted || '•••• •••• •••• ••••';
});

chkCardExp.addEventListener('input', (e) => {
  let val = e.target.value.replace(/\D/g, '');
  if (val.length > 4) val = val.slice(0, 4);
  if (val.length >= 3) {
    val = val.slice(0, 2) + '/' + val.slice(2);
  }
  e.target.value = val;
  cardExpDisplay.textContent = val || 'MM/YY';
});

chkName.addEventListener('input', (e) => {
  cardNameDisplay.textContent = e.target.value.trim().toUpperCase() || 'YOUR NAME';
});

// Step 1 -> Step 2
chkToStep2Btn.addEventListener('click', () => {
  const name = document.getElementById('chk-name').value.trim();
  const address = document.getElementById('chk-address').value.trim();
  const city = document.getElementById('chk-city').value.trim();
  const zip = document.getElementById('chk-zip').value.trim();

  if (!name || !address || !city || !zip) {
    showToast('Please fill out all shipping address fields', 'error');
    return;
  }

  // Calculate order totals for payment summary
  let subtotal = 0;
  state.cart.forEach(item => {
    const prod = state.products.find(p => p.id === item.productId);
    if (prod) subtotal += prod.price * item.quantity;
  });

  const tax = subtotal * 0.08;
  const grandTotal = subtotal + tax;

  document.getElementById('chk-summary-subtotal').textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById('chk-summary-tax').textContent = `$${tax.toFixed(2)}`;
  document.getElementById('chk-summary-total').textContent = `$${grandTotal.toFixed(2)}`;

  // Switch to Step 2
  chkStep1.style.display = 'none';
  chkStep2.style.display = 'block';
  chkStep1Ind.className = 'chk-step';
  chkStep2Ind.className = 'chk-step active';
  lucide.createIcons();
});

chkBackToStep1Btn.addEventListener('click', () => {
  chkStep2.style.display = 'none';
  chkStep1.style.display = 'block';
  chkStep2Ind.className = 'chk-step';
  chkStep1Ind.className = 'chk-step active';
});

// Submit Payment & Complete Order
checkoutForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const cardNum = chkCardNum.value.trim();
  const cardExp = chkCardExp.value.trim();
  const cardCvc = document.getElementById('chk-card-cvc').value.trim();

  if (cardNum.length < 19 || cardExp.length < 5 || cardCvc.length < 3) {
    showToast('Please enter valid credit card details', 'error');
    return;
  }

  const payloadItems = state.cart.map(item => ({
    productId: item.productId,
    quantity: item.quantity
  }));

  const shippingAddress = {
    name: document.getElementById('chk-name').value.trim(),
    address: document.getElementById('chk-address').value.trim(),
    city: document.getElementById('chk-city').value.trim(),
    zip: document.getElementById('chk-zip').value.trim()
  };

  const cardLast4 = cardNum.slice(-4);
  const paymentInfo = {
    cardMasked: `•••• ${cardLast4}`
  };

  try {
    const newOrder = await apiCall('/api/orders', 'POST', {
      items: payloadItems,
      shippingAddress,
      paymentInfo
    });

    // Populate receipt in Step 3
    document.getElementById('rcpt-txn-id').textContent = newOrder.transactionId || 'TXN-98412';
    document.getElementById('rcpt-order-id').textContent = `#${newOrder.id}`;
    document.getElementById('rcpt-amount').textContent = `$${newOrder.totalAmount.toFixed(2)}`;

    // Clear Cart
    state.cart = [];
    saveCart();
    renderCart();
    loadProducts(); // Refresh stock numbers

    // Switch to Step 3 (Success)
    chkStep2.style.display = 'none';
    chkStep3.style.display = 'block';
    chkStep2Ind.className = 'chk-step';
    chkStep3Ind.className = 'chk-step active';
    lucide.createIcons();
  } catch (err) {
    showToast(err.message, 'error');
  }
});

chkFinishBtn.addEventListener('click', () => {
  closeCheckoutModal();
  switchToTab('orders');
});

checkoutCloseBtn.addEventListener('click', closeCheckoutModal);


// --- ORDER TRACKING & STEPPER RENDERING ---
async function loadOrders() {
  try {
    state.orders = await apiCall('/api/orders');
    renderOrders();
  } catch (err) {
    console.error('Failed to load orders:', err);
  }
}

function renderOrders() {
  ordersListContainer.innerHTML = '';

  if (state.orders.length === 0) {
    ordersListContainer.innerHTML = `
      <div class="no-orders-message">
        <i data-lucide="package-open" style="width: 56px; height: 56px; stroke-width: 1.5;"></i>
        <p>You have no active or previous orders.</p>
        <button class="btn btn-primary" onclick="switchToTab('shop')">Browse Store</button>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  // Render newest orders first
  const sortedOrders = [...state.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  sortedOrders.forEach(order => {
    const dateFormatted = new Date(order.createdAt).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    const card = document.createElement('div');
    card.className = 'order-card';

    // Item line html
    const itemsHtml = order.items.map(i => `
      <div class="order-item-line">
        <span>${escapeHTML(i.name)} × ${i.quantity}</span>
        <strong>$${(i.price * i.quantity).toFixed(2)}</strong>
      </div>
    `).join('');

    // Extra receipt lines if available
    const addressStr = order.shippingAddress ? `${order.shippingAddress.address}, ${order.shippingAddress.city} ${order.shippingAddress.zip}` : null;
    const txnStr = order.transactionId || (order.paymentInfo ? order.paymentInfo.txnId : null);

    // Determine status stepper steps
    const statusMap = { Pending: 1, Shipped: 2, Delivered: 3 };
    const currentStepNum = statusMap[order.status] || 1;

    card.innerHTML = `
      <div class="order-header">
        <div>
          <div class="order-id-label">Order #${order.id} ${txnStr ? `<span style="font-size: 0.75rem; font-weight: normal; color: var(--text-muted);">(${txnStr})</span>` : ''}</div>
          <div class="order-date">${dateFormatted} ${addressStr ? `• Ship to: ${escapeHTML(addressStr)}` : ''}</div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 1.2rem; font-weight: 800; color: var(--primary);">$${order.totalAmount.toFixed(2)}</div>
          ${order.tax ? `<div style="font-size: 0.75rem; color: var(--text-muted);">(Includes $${order.tax.toFixed(2)} tax)</div>` : ''}
        </div>
      </div>

      <div class="order-items-summary">
        ${itemsHtml}
      </div>

      <!-- VISUAL SHIPMENT STEPPER -->
      <div class="order-stepper">
        <div class="step-node ${currentStepNum >= 1 ? (currentStepNum > 1 ? 'completed' : 'active') : ''}">
          <div class="step-icon">
            <i data-lucide="${currentStepNum > 1 ? 'check' : 'clock'}"></i>
          </div>
          <span class="step-label">Order Placed</span>
        </div>

        <div class="step-node ${currentStepNum >= 2 ? (currentStepNum > 2 ? 'completed' : 'active') : ''}">
          <div class="step-icon">
            <i data-lucide="${currentStepNum > 2 ? 'check' : 'truck'}"></i>
          </div>
          <span class="step-label">Shipped</span>
        </div>

        <div class="step-node ${currentStepNum === 3 ? 'completed' : ''}">
          <div class="step-icon">
            <i data-lucide="${currentStepNum === 3 ? 'check' : 'package-check'}"></i>
          </div>
          <span class="step-label">Delivered</span>
        </div>
      </div>
    `;

    ordersListContainer.appendChild(card);
  });

  lucide.createIcons();
}


// --- ADMIN MANAGEMENT PANEL ---
async function loadAdminData() {
  if (!state.user || state.user.role !== 'Admin') return;

  try {
    const [products, orders] = await Promise.all([
      apiCall('/api/products'),
      apiCall('/api/orders/all')
    ]);

    state.products = products;
    state.adminOrders = orders;

    renderAdminProducts();
    renderAdminOrders();
  } catch (err) {
    showToast('Failed to fetch admin data: ' + err.message, 'error');
  }
}

function renderAdminProducts() {
  adminProductRows.innerHTML = '';

  state.products.forEach(p => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>
        <div style="display: flex; align-items: center; gap: 12px;">
          <img src="${p.imageUrl}" style="width: 40px; height: 40px; border-radius: 6px; object-fit: cover;">
          <div>
            <strong style="display: block;">${escapeHTML(p.name)}</strong>
            <span style="font-size: 0.75rem; color: var(--text-muted);">${p.id}</span>
          </div>
        </div>
      </td>
      <td>${escapeHTML(p.category)}</td>
      <td>$${p.price.toFixed(2)}</td>
      <td>
        <span style="font-weight: 700; color: ${p.stock > 0 ? 'var(--green)' : 'var(--red)'};">
          ${p.stock} units
        </span>
      </td>
      <td style="text-align: center;">
        <div style="display: flex; gap: 6px; justify-content: center;">
          <button class="btn-icon-only edit-prod-btn" data-id="${p.id}"><i data-lucide="edit-3"></i></button>
          <button class="btn-icon-only del-prod-btn" data-id="${p.id}"><i data-lucide="trash-2"></i></button>
        </div>
      </td>
    `;

    row.querySelector('.edit-prod-btn').addEventListener('click', () => openProductModal(p.id));
    row.querySelector('.del-prod-btn').addEventListener('click', () => deleteProduct(p.id));

    adminProductRows.appendChild(row);
  });

  lucide.createIcons();
}

function renderAdminOrders() {
  adminOrderRows.innerHTML = '';

  if (state.adminOrders.length === 0) {
    adminOrderRows.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 24px; color: var(--text-muted);">No customer orders logged.</td></tr>`;
    return;
  }

  state.adminOrders.forEach(o => {
    const row = document.createElement('tr');
    const dateStr = new Date(o.createdAt).toLocaleDateString();

    const itemsSummary = o.items.map(i => `${i.name} (x${i.quantity})`).join(', ');

    row.innerHTML = `
      <td><strong>#${o.id}</strong></td>
      <td>${dateStr}</td>
      <td>${escapeHTML(o.username || o.userId)}</td>
      <td style="max-width: 200px; font-size: 0.825rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHTML(itemsSummary)}</td>
      <td>$${o.totalAmount.toFixed(2)}</td>
      <td>
        <span class="role-tag ${o.status.toLowerCase()}">${o.status}</span>
      </td>
      <td style="text-align: center;">
        <select class="status-select" data-id="${o.id}">
          <option value="Pending" ${o.status === 'Pending' ? 'selected' : ''}>Pending</option>
          <option value="Shipped" ${o.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
          <option value="Delivered" ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
        </select>
      </td>
    `;

    row.querySelector('.status-select').addEventListener('change', (e) => {
      updateOrderStatus(o.id, e.target.value);
    });

    adminOrderRows.appendChild(row);
  });

  lucide.createIcons();
}

async function updateOrderStatus(orderId, newStatus) {
  try {
    await apiCall(`/api/orders/${orderId}/status`, 'PUT', { status: newStatus });
    showToast(`Order #${orderId} updated to ${newStatus}`, 'success');
    loadAdminData();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteProduct(productId) {
  const prod = state.products.find(p => p.id === productId);
  if (!confirm(`Delete product "${prod ? prod.name : productId}"?`)) return;

  try {
    await apiCall(`/api/products/${productId}`, 'DELETE');
    showToast('Product removed from store catalog', 'success');
    loadProducts();
  } catch (err) {
    showToast(err.message, 'error');
  }
}


// --- MODALS & DIALOG CONTROLLERS ---

// Auth Modal Controls
function openAuthModal() { authModal.classList.add('active'); }
function closeAuthModal() { authModal.classList.remove('active'); }

authTabLogin.addEventListener('click', () => {
  authTabLogin.classList.add('active');
  authTabRegister.classList.remove('active');
  loginForm.classList.add('active');
  registerForm.classList.remove('active');
});

authTabRegister.addEventListener('click', () => {
  authTabRegister.classList.add('active');
  authTabLogin.classList.remove('active');
  registerForm.classList.add('active');
  loginForm.classList.remove('active');
});

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const u = document.getElementById('login-username').value.trim();
  const p = document.getElementById('login-password').value;
  login(u, p);
});

registerForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const u = document.getElementById('register-username').value.trim();
  const p = document.getElementById('register-password').value;
  const r = document.getElementById('register-role').value;
  register(u, p, r);
});

openAuthBtn.addEventListener('click', openAuthModal);
authCloseBtn.addEventListener('click', closeAuthModal);
logoutBtn.addEventListener('click', logout);

// Product Modal Controls
function openProductModal(productId = null) {
  productForm.reset();
  document.getElementById('product-id').value = '';

  if (productId) {
    productModalTitle.textContent = 'Edit Product';
    const prod = state.products.find(p => p.id === productId);
    if (prod) {
      document.getElementById('product-id').value = prod.id;
      document.getElementById('product-name').value = prod.name;
      document.getElementById('product-description').value = prod.description;
      document.getElementById('product-price').value = prod.price;
      document.getElementById('product-stock').value = prod.stock;
      document.getElementById('product-category').value = prod.category;
      document.getElementById('product-image').value = prod.imageUrl;
    }
  } else {
    productModalTitle.textContent = 'Add Product';
  }

  productModal.classList.add('active');
}

function closeProductModal() { productModal.classList.remove('active'); }

adminAddProductBtn.addEventListener('click', () => openProductModal());
productCloseBtn.addEventListener('click', closeProductModal);
productCancelBtn.addEventListener('click', closeProductModal);

productForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('product-id').value;
  const name = document.getElementById('product-name').value.trim();
  const description = document.getElementById('product-description').value.trim();
  const price = parseFloat(document.getElementById('product-price').value);
  const stock = parseInt(document.getElementById('product-stock').value);
  const category = document.getElementById('product-category').value;
  const imageUrl = document.getElementById('product-image').value.trim();

  const payload = { name, description, price, stock, category };
  if (imageUrl) payload.imageUrl = imageUrl;

  try {
    if (id) {
      await apiCall(`/api/products/${id}`, 'PUT', payload);
      showToast('Product updated successfully', 'success');
    } else {
      await apiCall('/api/products', 'POST', payload);
      showToast('New product added to catalog', 'success');
    }

    closeProductModal();
    loadProducts();
  } catch (err) {
    showToast(err.message, 'error');
  }
});

// Cart Drawer open/close
function openCartDrawer() { cartDrawerOverlay.classList.add('active'); }
function closeCartDrawer() { cartDrawerOverlay.classList.remove('active'); }

cartTriggerBtn.addEventListener('click', openCartDrawer);
cartCloseBtn.addEventListener('click', closeCartDrawer);
cartCheckoutBtn.addEventListener('click', checkout);

cartDrawerOverlay.addEventListener('click', (e) => {
  if (e.target === cartDrawerOverlay) closeCartDrawer();
});

// Navigation Bar triggers
tabShop.addEventListener('click', () => switchToTab('shop'));
tabOrders.addEventListener('click', () => switchToTab('orders'));
tabAdmin.addEventListener('click', () => switchToTab('admin'));

// Admin Subtabs
adminSubtabProducts.addEventListener('click', () => {
  adminSubtabProducts.classList.add('active');
  adminSubtabOrders.classList.remove('active');
  adminPanelProducts.classList.add('active');
  adminPanelOrders.classList.remove('active');
});

adminSubtabOrders.addEventListener('click', () => {
  adminSubtabOrders.classList.add('active');
  adminSubtabProducts.classList.remove('active');
  adminPanelOrders.classList.add('active');
  adminPanelProducts.classList.remove('active');
});

// Search & Filter listeners
productSearch.addEventListener('input', (e) => {
  state.filters.search = e.target.value.trim();
  renderProducts();
});

categoryFilterList.addEventListener('click', (e) => {
  if (e.target.classList.contains('cat-btn')) {
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    state.filters.category = e.target.dataset.category;
    renderProducts();
  }
});


// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  updateAuthUI();
  loadProducts();
});
