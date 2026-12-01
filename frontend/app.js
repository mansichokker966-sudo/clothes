const CATEGORIES = ['All', 'Men', 'Women', 'Kids', 'Accessories'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

let products = [];
let activeCategory = 'All';
let cart = JSON.parse(localStorage.getItem('cart') || '[]'); // [{id, name, price, qty, size}]

const $ = id => document.getElementById(id);
const rupee = n => '₹' + n.toLocaleString('en-IN');

// ---------- Products ----------
async function loadProducts() {
  const params = new URLSearchParams({ category: activeCategory, q: $('search').value.trim() });
  const res = await fetch('/api/products?' + params);
  products = await res.json();
  renderProducts();
}

function renderProducts() {
  $('grid').innerHTML = products.map(p => `
    <article class="card">
      <div class="tile" style="background:${p.color}">${p.name.charAt(0)}</div>
      <h3>${escapeHtml(p.name)}</h3>
      <div class="cat">${escapeHtml(p.category)}</div>
      <div class="row">
        <span class="price">${rupee(p.price)}</span>
        <button class="add" data-id="${p.id}">Add to cart</button>
      </div>
    </article>`).join('');
  $('empty').hidden = products.length > 0;
}

function renderFilters() {
  $('filters').innerHTML = CATEGORIES.map(c =>
    `<button class="chip ${c === activeCategory ? 'active' : ''}" data-cat="${c}">${c}</button>`).join(' ');
}

// ---------- Cart ----------
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();
}

function addToCart(id) {
  const p = products.find(x => x.id === id);
  const existing = cart.find(i => i.id === id && i.size === 'M');
  if (existing) existing.qty++;
  else cart.push({ id: p.id, name: p.name, price: p.price, qty: 1, size: 'M' });
  saveCart();
  openCart();
}

function renderCart() {
  $('cartCount').textContent = cart.reduce((n, i) => n + i.qty, 0);
  $('cartTotal').textContent = rupee(cart.reduce((n, i) => n + i.price * i.qty, 0));
  $('cartItems').innerHTML = cart.length === 0
    ? '<p>Your cart is empty. Add something you like.</p>'
    : cart.map((i, idx) => `
      <div class="line-item">
        <strong>${escapeHtml(i.name)}</strong><span>${rupee(i.price * i.qty)}</span>
        <div class="qty">
          <button data-act="dec" data-idx="${idx}" aria-label="Decrease quantity">−</button>
          <span>${i.qty}</span>
          <button data-act="inc" data-idx="${idx}" aria-label="Increase quantity">+</button>
          <select data-act="size" data-idx="${idx}" aria-label="Size">
            ${SIZES.map(s => `<option ${s === i.size ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <button class="remove" data-act="remove" data-idx="${idx}">Remove</button>
      </div>`).join('');
}

function openCart() { $('drawer').classList.add('open'); $('overlay').classList.add('open'); }
function closeCart() { $('drawer').classList.remove('open'); $('overlay').classList.remove('open'); }

// ---------- Checkout ----------
$('checkoutForm').addEventListener('submit', async e => {
  e.preventDefault();
  const msg = $('checkoutMsg');
  if (cart.length === 0) {
    msg.innerHTML = '<div class="msg error">Add at least one item before placing an order.</div>';
    return;
  }
  const form = new FormData(e.target);
  const body = {
    name: form.get('name'), phone: form.get('phone'), address: form.get('address'),
    items: cart.map(i => ({ id: i.id, qty: i.qty, size: i.size }))
  };
  const res = await fetch('/api/orders', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) {
    msg.innerHTML = `<div class="msg error">${escapeHtml(data.error)}</div>`;
    return;
  }
  msg.innerHTML = `<div class="msg ok">Order #${data.orderId} placed. Total ${rupee(data.total)}, pay on delivery.</div>`;
  cart = [];
  saveCart();
  e.target.reset();
});

// ---------- Events ----------
$('grid').addEventListener('click', e => {
  const btn = e.target.closest('.add');
  if (btn) addToCart(Number(btn.dataset.id));
});
$('filters').addEventListener('click', e => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  activeCategory = btn.dataset.cat;
  renderFilters();
  loadProducts();
});
let searchTimer;
$('search').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadProducts, 250);
});
$('cartItems').addEventListener('click', e => {
  const { act, idx } = e.target.dataset;
  if (!act) return;
  const item = cart[idx];
  if (act === 'inc') item.qty++;
  if (act === 'dec') item.qty = Math.max(1, item.qty - 1);
  if (act === 'remove') cart.splice(idx, 1);
  saveCart();
});
$('cartItems').addEventListener('change', e => {
  if (e.target.dataset.act === 'size') { cart[e.target.dataset.idx].size = e.target.value; saveCart(); }
});
$('openCart').addEventListener('click', openCart);
$('closeCart').addEventListener('click', closeCart);
$('overlay').addEventListener('click', closeCart);

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

renderFilters();
renderCart();
loadProducts();
