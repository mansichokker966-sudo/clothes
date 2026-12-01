require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || 'admin123';

app.use(cors());
app.use(express.json());

// Only the admin routes use this check
function requireAdmin(req, res, next) {
  if (req.get('x-admin-key') !== ADMIN_KEY) {
    return res.status(401).json({ error: 'Wrong admin key.' });
  }
  next();
}

// ---------- Products ----------
app.get('/api/products', (req, res) => {
  const { category, q } = req.query;
  let sql = 'SELECT * FROM products WHERE 1=1';
  const params = [];
  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }
  if (q) {
    sql += ' AND name LIKE ?';
    params.push(`%${q}%`);
  }
  sql += ' ORDER BY id DESC';
  res.json(db.prepare(sql).all(...params));
});

app.get('/api/products/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found.' });
  res.json(product);
});

app.post('/api/products', requireAdmin, (req, res) => {
  const { name, category, price, color, description } = req.body;
  if (!name || !category || !Number.isInteger(price) || price <= 0) {
    return res.status(400).json({ error: 'Name, category and a positive price are required.' });
  }
  const info = db
    .prepare('INSERT INTO products (name, category, price, color, description) VALUES (?, ?, ?, ?, ?)')
    .run(name.trim(), category, price, color || '#cccccc', description || '');
  res.status(201).json({ id: info.lastInsertRowid });
});

app.put('/api/products/:id', requireAdmin, (req, res) => {
  const { name, category, price, color, description } = req.body;
  const info = db
    .prepare('UPDATE products SET name=?, category=?, price=?, color=?, description=? WHERE id=?')
    .run(name, category, price, color, description, req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Product not found.' });
  res.json({ ok: true });
});

app.delete('/api/products/:id', requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Product not found.' });
  res.json({ ok: true });
});

// ---------- Orders ----------
app.post('/api/orders', (req, res) => {
  const { name, phone, address, items } = req.body;
  if (!name || !phone || !address || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Name, phone, address and at least one item are required.' });
  }
  if (!/^\d{10}$/.test(phone)) {
    return res.status(400).json({ error: 'Phone number must be 10 digits.' });
  }

  // Calculate total on the server using real prices, not what the browser sent
  let total = 0;
  const lines = [];
  for (const item of items) {
    const p = db.prepare('SELECT id, name, price FROM products WHERE id = ?').get(item.id);
    if (!p) return res.status(400).json({ error: `Product ${item.id} no longer exists.` });
    const qty = Math.max(1, parseInt(item.qty, 10) || 1);
    total += p.price * qty;
    lines.push({ id: p.id, name: p.name, price: p.price, qty, size: item.size || 'M' });
  }

  const info = db
    .prepare('INSERT INTO orders (customer_name, phone, address, total, items) VALUES (?, ?, ?, ?, ?)')
    .run(name.trim(), phone, address.trim(), total, JSON.stringify(lines));
  res.status(201).json({ orderId: info.lastInsertRowid, total });
});

app.get('/api/orders', requireAdmin, (req, res) => {
  const rows = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  res.json(rows.map(r => ({ ...r, items: JSON.parse(r.items) })));
});

// ---------- Serve the frontend ----------
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.listen(PORT, () => {
  console.log(`Store running at http://localhost:${PORT}`);
});
