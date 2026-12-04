import { test, expect } from '@playwright/test';
import { alice, bob, authHeader, queryDb } from '../support/shop';

// These checks run only against the local sample app of this repository.

test('TC-SEC-001 orders need authentication @smoke @risk-high', async ({ request }) => {
  const response = await request.post('/api/orders', { data: { items: [{ productId: 1, quantity: 1 }] } });
  expect(response.status()).toBe(401);
});

test('TC-SEC-002 a user cannot read the order of another user (IDOR) @risk-high', async ({ request }) => {
  const aliceHeaders = await authHeader(request, alice);
  const order = await (await request.post('/api/orders', { headers: aliceHeaders, data: { items: [{ productId: 1, quantity: 1 }] } })).json();
  expect((await request.get(`/api/orders/${order.id}`, { headers: aliceHeaders })).status()).toBe(200);
  const bobHeaders = await authHeader(request, bob);
  expect((await request.get(`/api/orders/${order.id}`, { headers: bobHeaders })).status()).toBe(404);
});

test('TC-SEC-003 SQL injection in login does not sign in @risk-high', async ({ request }) => {
  const response = await request.post('/api/login', { data: { email: "' OR '1'='1' --", password: 'x' } });
  expect(response.status()).toBe(401);
});

test('TC-SEC-004 SQL injection in search returns nothing and harms nothing @risk-high', async ({ request }) => {
  const response = await request.get(`/api/products?q=${encodeURIComponent("'; DROP TABLE products; --")}`);
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual([]);
  expect(queryDb('SELECT id FROM products')).toHaveLength(4);
});

test('TC-SEC-005 security headers are sent @risk-medium', async ({ request }) => {
  const headers = (await request.get('/')).headers();
  expect(headers['content-security-policy']).toContain("default-src 'self'");
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['x-frame-options']).toBe('DENY');
});

test('TC-SEC-006 login locks after 5 failed attempts @risk-medium', async ({ request }) => {
  const data = { email: 'nobody@shop.test', password: 'wrong' };
  for (let i = 0; i < 5; i++) expect((await request.post('/api/login', { data })).status()).toBe(401);
  expect((await request.post('/api/login', { data })).status()).toBe(429);
});
