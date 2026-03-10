import { test, expect } from '@playwright/test';

test('core supplier workflow', async ({ page }) => {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'ava.owner@supplieros.demo');
  await page.fill('input[name="password"]', 'SupplierOS123!');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/dashboard/);
  await page.goto('/suppliers');
  await page.fill('input[name="legalName"]', 'E2E Test Supplier Ltd');
  await page.fill('input[name="registrationNumber"]', 'E2E-0001');
  await page.fill('input[name="country"]', 'UK');
  await page.click('text=Create supplier');
  await expect(page.locator('h1')).toContainText('E2E Test Supplier Ltd');
  await page.setInputFiles('input[name="file"]', { name: 'sample.txt', mimeType: 'text/plain', buffer: Buffer.from('Certificate of Insurance Policy POL-777 expiry 2026-10-02') });
  await page.click('text=Upload and extract');
  await expect(page.locator('text=Documents')).toBeVisible();
});
