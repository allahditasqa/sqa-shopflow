// Small shop app used as the system under test. Runs only on localhost.
// Two defects are seeded on purpose (see docs/DEFECT_LOG.md).
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { createDatabase, hashPassword } = require('./db');

const PORT = Number(process.env.PORT || 3100);
const db = createDatabase(process.env.DB_FILE || path.join(__dirname, '..', '.data', 'shop.db'));
const sessions = new Map();
const failedLogins = new Map();
const MAX_FAILED = 5;

const SECURITY_HEADERS = {
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
};

function send(res, status, body, type = 'application/json') {
  res.writeHead(status, { ...SECURITY_HEADERS, 'Content-Type': `${type}; charset=utf-8` });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
}

async function readJson(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 10_000) throw new Error('Body too large');
  }
  const body = JSON.parse(raw || '{}');
  if (!body || typeof body !== 'object') throw new Error('Body must be an object');
  return body;
}

const currentUser = (req) => sessions.get((req.headers.authorization || '').replace('Bearer ', ''));

function login(res, { email, password }) {
  if (typeof email !== 'string' || typeof password !== 'string') return send(res, 400, { error: 'Email and password are required' });
  if ((failedLogins.get(email) || 0) >= MAX_FAILED) return send(res, 429, { error: 'Too many failed attempts' });
  const user = db.prepare('SELECT id, password_hash FROM users WHERE email = ?').get(email);
  if (!user || user.password_hash !== hashPassword(password)) {
    failedLogins.set(email, (failedLogins.get(email) || 0) + 1);
    return send(res, 401, { error: 'Incorrect email or password' });
  }
  failedLogins.delete(email);
  const token = randomBytes(24).toString('hex');
  sessions.set(token, user.id);
  return send(res, 200, { token });
}

function createOrder(res, userId, { items }) {
  const valid = Array.isArray(items) && items.length > 0 &&
    items.every((i) => Number.isInteger(i?.productId) && Number.isInteger(i?.quantity) && i.quantity > 0);
  if (!valid) return send(res, 400, { error: 'Items must have a productId and a positive quantity' });

  db.exec('BEGIN');
  try {
    const orderId = Number(db.prepare('INSERT INTO orders (user_id, total_cents) VALUES (?, 0)').run(userId).lastInsertRowid);
    let total = 0;
    for (const { productId, quantity } of items) {
      const product = db.prepare('SELECT price_cents, stock FROM products WHERE id = ?').get(productId);
      if (!product || product.stock < quantity) {
        db.exec('ROLLBACK');
        return send(res, 409, { error: 'Product is not available in this quantity' });
      }
      db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(quantity, productId);
      db.prepare('INSERT INTO order_items (order_id, product_id, quantity, price_cents) VALUES (?, ?, ?, ?)')
        .run(orderId, productId, quantity, product.price_cents);
      total += product.price_cents * quantity;
    }
    db.prepare('UPDATE orders SET total_cents = ? WHERE id = ?').run(total, orderId);
    db.exec('COMMIT');
    return send(res, 201, { id: orderId, totalCents: total });
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const route = `${req.method} ${url.pathname}`;

    if (route === 'GET /') return send(res, 200, fs.readFileSync(path.join(__dirname, 'index.html')), 'text/html');
    if (route === 'GET /app.js') return send(res, 200, fs.readFileSync(path.join(__dirname, 'client.js')), 'text/javascript');
    if (route === 'POST /api/login') return login(res, await readJson(req));

    if (route === 'GET /api/products') {
      // Seeded defect DEF-001: the search text is not trimmed.
      const q = url.searchParams.get('q') || '';
      return send(res, 200, db.prepare("SELECT id, name, price_cents, stock FROM products WHERE name LIKE '%' || ? || '%' ORDER BY id").all(q));
    }

    const userId = currentUser(req);
    if (route === 'POST /api/orders') {
      if (!userId) return send(res, 401, { error: 'Login required' });
      return createOrder(res, userId, await readJson(req));
    }
    const match = url.pathname.match(/^\/api\/orders\/(\d+)$/);
    if (req.method === 'GET' && match) {
      if (!userId) return send(res, 401, { error: 'Login required' });
      // Another user's order answers 404, so order ids cannot be probed.
      const order = db.prepare('SELECT id, total_cents FROM orders WHERE id = ? AND user_id = ?').get(Number(match[1]), userId);
      return order ? send(res, 200, order) : send(res, 404, { error: 'Not found' });
    }
    return send(res, 404, { error: 'Not found' });
  } catch {
    return send(res, 400, { error: 'Bad request' });
  }
});

server.listen(PORT, '127.0.0.1', () => console.log(`ShopFlow on http://127.0.0.1:${PORT}`));
