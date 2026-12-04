import { test, expect } from '@playwright/test';
import { alice, authHeader } from '../support/shop';

test('TC-API-001 valid login returns a token @smoke @risk-high', async ({ request }) => {
  const response = await request.post('/api/login', { data: alice });
  expect(response.status()).toBe(200);
  expect((await response.json()).token).toMatch(/^[0-9a-f]{48}$/);
});

test('TC-API-002 wrong password is rejected @risk-high', async ({ request }) => {
  const response = await request.post('/api/login', { data: { email: alice.email, password: 'wrong' } });
  expect(response.status()).toBe(401);
});

test('TC-API-003 order total is calculated by the server @smoke @risk-high', async ({ request }) => {
  const headers = await authHeader(request);
  const response = await request.post('/api/orders', {
    headers,
    data: { items: [{ productId: 1, quantity: 2 }, { productId: 2, quantity: 1 }], totalCents: 1 },
  });
  expect(response.status()).toBe(201);
  expect((await response.json()).totalCents).toBe(2 * 4500 + 1500);
});

for (const [id, quantity] of [['TC-API-004', 0], ['TC-API-005', -1], ['TC-API-006', 1.5]] as const) {
  test(`${id} quantity ${quantity} is rejected @risk-medium`, async ({ request }) => {
    const headers = await authHeader(request);
    const response = await request.post('/api/orders', { headers, data: { items: [{ productId: 1, quantity }] } });
    expect(response.status()).toBe(400);
  });
}

test('TC-API-007 product search filters by name @risk-low', async ({ request }) => {
  const products = await (await request.get('/api/products?q=Mouse')).json();
  expect(products.map((p: { name: string }) => p.name)).toEqual(['Mouse']);
});

test('TC-API-008 search ignores surrounding spaces (DEF-001) @risk-low', async ({ request }) => {
  test.fail(true, 'DEF-001: seeded defect, search text is not trimmed');
  const products = await (await request.get('/api/products?q=%20Mouse%20')).json();
  expect(products).toHaveLength(1);
});
