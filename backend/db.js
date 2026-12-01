const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'store.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price INTEGER NOT NULL,
    color TEXT NOT NULL DEFAULT '#cccccc',
    description TEXT DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    total INTEGER NOT NULL,
    items TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

// Put some sample products in the first time
if (db.prepare('SELECT COUNT(*) AS n FROM products').get().n === 0) {
  const add = db.prepare(
    'INSERT INTO products (name, category, price, color, description) VALUES (?, ?, ?, ?, ?)'
  );
  const sample = [
    ['Classic White Tee', 'Men', 499, '#f1efe8', '100% cotton, regular fit.'],
    ['Denim Jacket', 'Men', 1899, '#4a6a8a', 'Mid-wash denim with brass buttons.'],
    ['Linen Shirt', 'Men', 1299, '#c9b68a', 'Light linen, perfect for summer.'],
    ['Cargo Joggers', 'Men', 999, '#5c6b4f', 'Relaxed fit with side pockets.'],
    ['Floral Kurti', 'Women', 899, '#d98aa0', 'Printed rayon, straight cut.'],
    ['High-Waist Jeans', 'Women', 1499, '#2f3e5c', 'Stretch denim, ankle length.'],
    ['Pleated Midi Skirt', 'Women', 1099, '#7a3b4a', 'Flowy pleats, elastic waist.'],
    ['Oversized Hoodie', 'Women', 1399, '#b7a9d6', 'Fleece lined, kangaroo pocket.'],
    ['Cotton Dungarees', 'Kids', 799, '#e8b44a', 'Soft cotton, adjustable straps.'],
    ['Graphic Tee', 'Kids', 399, '#6fb3a2', 'Fun print, easy wash.'],
    ['Silk Dupatta', 'Accessories', 699, '#c8453d', 'Hand-dyed, 2.25 m long.'],
    ['Canvas Tote Bag', 'Accessories', 349, '#d8cfb8', 'Sturdy canvas with inner pocket.']
  ];
  const insertAll = db.transaction(rows => rows.forEach(r => add.run(...r)));
  insertAll(sample);
}

module.exports = db;
