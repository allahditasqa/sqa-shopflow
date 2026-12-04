import { test, expect } from '@playwright/test';
import { authHeader, queryDb } from '../support/shop';

const stockOf = (id: number) => queryDb<{ stock: number }>('SELECT stock FROM products WHERE id = ?', id)[0].stock;
const orderCount = () => queryDb<{ n: number }>('SELECT COUNT(*) AS n FROM orders')[0].n;

test('TC-DB-001 an order is stored with its items (JOIN) @smoke @risk-high', async ({ request }) => {
  const headers = await authHeader(request);
  const created = await (await request.post('/api/orders', { headers, data: { items: [{ productId: 3, quantity: 2 }] } })).json();

  const rows = queryDb(
    `SELECT u.email, p.name, i.quantity, o.total_cents
       FROM orders o
       JOIN users u ON u.id = o.user_id
       JOIN order_items i ON i.order_id = o.id
       JOIN products p ON p.id = i.product_id
      WHERE o.id = ?`,
    created.id,
  );
  expect(rows).toEqual([{ email: 'alice@shop.test', name: 'Monitor', quantity: 2, total_cents: 36000 }]);
});

test('TC-DB-002 stock goes down by the ordered quantity @risk-high', async ({ request }) => {
  const headers = await authHeader(request);
  const before = stockOf(2);
  await request.post('/api/orders', { headers, data: { items: [{ productId: 2, quantity: 3 }] } });
  expect(stockOf(2)).toBe(before - 3);
});

test('TC-DB-003 a failed order is rolled back completely @risk-high', async ({ request }) => {
  const headers = await authHeader(request);
  const before = { keyboard: stockOf(1), orders: orderCount() };
  const response = await request.post('/api/orders', {
    headers,
    data: { items: [{ productId: 1, quantity: 1 }, { productId: 4, quantity: 99 }] },
  });
  expect(response.status()).toBe(409);
  expect({ keyboard: stockOf(1), orders: orderCount() }).toEqual(before);
});

test('TC-DB-004 every order total equals the sum of its items (GROUP BY) @risk-high', async () => {
  const mismatches = queryDb(
    `SELECT o.id, o.total_cents, SUM(i.quantity * i.price_cents) AS items_total
       FROM orders o JOIN order_items i ON i.order_id = o.id
      GROUP BY o.id
     HAVING o.total_cents <> items_total`,
  );
  expect(mismatches).toEqual([]);
});

test('TC-DB-005 there are no orphan order items and no negative stock @risk-medium', async () => {
  expect(queryDb('SELECT i.id FROM order_items i LEFT JOIN orders o ON o.id = i.order_id WHERE o.id IS NULL')).toEqual([]);
  expect(queryDb('SELECT id FROM products WHERE stock < 0')).toEqual([]);
});

test('TC-DB-006 passwords are not stored as plain text @risk-high', async () => {
  const users = queryDb<{ password_hash: string }>('SELECT password_hash FROM users');
  expect(users.length).toBeGreaterThan(0);
  for (const user of users) expect(user.password_hash).toMatch(/^[0-9a-f]{64}$/);
});
