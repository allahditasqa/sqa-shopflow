import { test, expect, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { alice } from '../support/shop';

const scan = async (page: Page, disabled: string[] = []) =>
  (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).disableRules(disabled).analyze())
    .violations.map((violation) => violation.id);

test('TC-A11Y-001 sign-in page has no violations apart from contrast @risk-medium', async ({ page }) => {
  await page.goto('/');
  expect(await scan(page, ['color-contrast'])).toEqual([]);
});

test('TC-A11Y-002 sign-in page text has enough contrast (DEF-002) @risk-medium', async ({ page }) => {
  test.fail(true, 'DEF-002: seeded defect, hint text contrast is below WCAG AA');
  await page.goto('/');
  expect(await scan(page)).toEqual([]);
});

test('TC-A11Y-003 sign-in works with the keyboard only @risk-medium', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Email').focus();
  await page.keyboard.type(alice.email);
  await page.keyboard.press('Tab');
  await page.keyboard.type(alice.password);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
  expect(await scan(page)).toEqual([]);
});
