// SQLite database of the sample shop: schema and seed data (demo values only).
const { DatabaseSync } = require('node:sqlite');
const { scryptSync } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const hashPassword = (password) => scryptSync(password, 'shopflow-demo-salt', 32).toString('hex');

function createDatabase(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  for (const suffix of ['', '-wal', '-shm']) fs.rmSync(file + suffix, { force: true });
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE users (
      id INTEGER PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL
    );
    CREATE TABLE products (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      price_cents INTEGER NOT NULL CHECK (price_cents > 0),
      stock INTEGER NOT NULL CHECK (stock >= 0)
    );
    CREATE TABLE orders (
      id INTEGER PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id),
      total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE order_items (
      id INTEGER PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES orders(id),
      product_id INTEGER NOT NULL REFERENCES products(id),
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      price_cents INTEGER NOT NULL
    );
  `);
  const user = db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)');
  user.run('alice@shop.test', hashPassword('Alice-demo-123'));
  user.run('bob@shop.test', hashPassword('Bob-demo-123'));
  const product = db.prepare('INSERT INTO products (name, price_cents, stock) VALUES (?, ?, ?)');
  product.run('Keyboard', 4500, 500);
  product.run('Mouse', 1500, 500);
  product.run('Monitor', 18000, 500);
  product.run('Webcam', 6000, 2);
  return db;
}

module.exports = { createDatabase, hashPassword };
