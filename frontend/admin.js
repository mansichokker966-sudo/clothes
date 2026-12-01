const $ = id => document.getElementById(id);
let adminKey = '';
const headers = () => ({ 'Content-Type': 'application/json', 'x-admin-key': adminKey });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function loadDashboard() {
  const ordersRes = await fetch('/api/orders', { headers: headers() });
  if (!ordersRes.ok) {
    $('authMsg').innerHTML = '<div class="msg error">Wrong admin key. Check the ADMIN_KEY in backend/.env.</div>';
    $('dash').hidden = true;
    return;
  }
  $('authMsg').innerHTML = '';
  $('dash').hidden = false;

  const orders = await ordersRes.json();
  $('orderRows').innerHTML = orders.length === 0
    ? '<tr><td colspan="4">No orders yet.</td></tr>'
    : orders.map(o => `<tr>
        <td>${o.id}</td>
        <td>${esc(o.customer_name)}<br>${esc(o.phone)}<br>${esc(o.address)}</td>
        <td>${o.items.map(i => `${esc(i.name)} (${i.size}) × ${i.qty}`).join('<br>')}</td>
        <td>₹${o.total}</td></tr>`).join('');

  const products = await (await fetch('/api/products')).json();
  $('prodRows').innerHTML = products.map(p => `<tr>
      <td>${esc(p.name)}</td><td>${esc(p.category)}</td><td>₹${p.price}</td>
      <td><button class="remove" data-id="${p.id}">Delete</button></td></tr>`).join('');
}

$('login').addEventListener('click', () => { adminKey = $('key').value; loadDashboard(); });

$('addForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const res = await fetch('/api/products', {
    method: 'POST', headers: headers(),
    body: JSON.stringify({
      name: f.get('name'), category: f.get('category'), price: parseInt(f.get('price'), 10),
      color: f.get('color'), description: f.get('description')
    })
  });
  const data = await res.json();
  $('addMsg').innerHTML = res.ok
    ? '<div class="msg ok">Product saved.</div>'
    : `<div class="msg error">${esc(data.error)}</div>`;
  if (res.ok) { e.target.reset(); loadDashboard(); }
});

$('prodRows').addEventListener('click', async e => {
  const id = e.target.dataset.id;
  if (!id || !confirm('Delete this product?')) return;
  await fetch('/api/products/' + id, { method: 'DELETE', headers: headers() });
  loadDashboard();
});
