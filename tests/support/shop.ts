import { APIRequestContext, expect } from '@playwright/test';
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';

// Demo accounts that only exist in the local sample database (app/db.js).
export const alice = { email: 'alice@shop.test', password: 'Alice-demo-123' };
export const bob = { email: 'bob@shop.test', password: 'Bob-demo-123' };

export async function authHeader(request: APIRequestContext, user = alice) {
  const response = await request.post('/api/login', { data: user });
  expect(response.status()).toBe(200);
  const { token } = await response.json();
  return { Authorization: `Bearer ${token}` };
}

export function queryDb<T>(sql: string, ...params: (string | number)[]): T[] {
  const db = new DatabaseSync(path.join(__dirname, '..', '..', '.data', 'shop.db'), { readOnly: true });
  try {
    return db.prepare(sql).all(...params) as T[];
  } finally {
    db.close();
  }
}
