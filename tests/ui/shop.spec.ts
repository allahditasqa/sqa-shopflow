import { test, expect, Page } from '@playwright/test';
import { alice } from '../support/shop';

async function signIn(page: Page, password = alice.password) {
  await page.goto('/');
  await page.getByLabel('Email').fill(alice.email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

test('TC-UI-001 user signs in and sees the products @smoke @risk-high', async ({ page }) => {
  await signIn(page);
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(4);
});

test('TC-UI-002 wrong password shows an error @risk-medium', async ({ page }) => {
  await signIn(page, 'wrong-password');
  await expect(page.getByRole('status')).toHaveText('Incorrect email or password');
});

test('TC-UI-003 user places an order @smoke @risk-high', async ({ page }) => {
  await signIn(page);
  await page.getByRole('button', { name: 'Buy Keyboard' }).click();
  await expect(page.getByRole('status')).toHaveText('Order placed. Total $45.00');
});
