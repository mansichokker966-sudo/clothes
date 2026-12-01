# Threadline: Clothes Store

A full-stack online clothes store. Customers can browse clothes by category, search, add items to a cart, choose sizes and place a cash-on-delivery order. The owner can use an admin page to add or delete products and see all orders.

## Features

- Product listing with category filter and search
- Shopping cart (saved in the browser), quantity and size selection
- Checkout form with validation, orders stored in a database
- Order total is calculated on the server, so prices cannot be changed from the browser
- Admin page (protected by a key) to add and delete products and view orders
- Responsive layout for mobile and desktop

## Tech stack

| Part | Technology |
|------|-----------|
| Frontend | HTML, CSS, JavaScript (no framework) |
| Backend | Node.js, Express |
| Database | SQLite (via better-sqlite3) |

## Project structure

```
clothes-store/
├── backend/
│   ├── server.js      # API routes and static file server
│   ├── db.js          # database tables and sample products
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── index.html     # shop page
│   ├── app.js
│   ├── admin.html     # admin dashboard
│   ├── admin.js
│   └── style.css
└── README.md
```

## How to run

You need [Node.js](https://nodejs.org) (version 18 or newer).

```bash
# 1. Go into the backend folder
cd backend

# 2. Install packages
npm install

# 3. Create your .env file (copy the example) and set your own ADMIN_KEY
cp .env.example .env

# 4. Start the server
npm start
```

Open **http://localhost:3000** for the shop and **http://localhost:3000/admin.html** for the admin page.
The database file is created automatically on first run with 12 sample products.

## API

| Method | Route | Description | Admin key needed |
|--------|-------|-------------|:---:|
| GET | `/api/products?category=&q=` | List or search products | No |
| GET | `/api/products/:id` | One product | No |
| POST | `/api/products` | Add a product | Yes |
| PUT | `/api/products/:id` | Update a product | Yes |
| DELETE | `/api/products/:id` | Delete a product | Yes |
| POST | `/api/orders` | Place an order | No |
| GET | `/api/orders` | List all orders | Yes |

The admin key is sent in the `x-admin-key` header.

## Screenshots

_Add screenshots of the shop page, cart and admin page here._

## Author

Mansi, B.Sc. Forensic Science, Geeta University
