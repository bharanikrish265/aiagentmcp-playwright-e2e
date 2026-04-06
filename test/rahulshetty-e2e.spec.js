import { test, expect, defineConfig } from '@playwright/test';

// Configure Playwright to use only Chromium and run in headed mode
export const config = defineConfig({
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        headless: false,
      },
    },
  ],
});


test('E2E: Login, Add iPhone X to Cart, Checkout and Verify', async ({ page }) => {
  // Go to the login page
  await page.goto('https://rahulshettyacademy.com/loginpagePractise/');

  // Login
  await page.fill('#username', 'rahulshettyacademy');
  await page.fill('#password', 'Learning@830$3mK2');
  await page.click('#signInBtn');

  // Wait for navigation to the shop page
  await page.waitForURL('**/angularpractice/shop', { timeout: 15000 });

  // Add iPhone X to cart
  const productCards = page.locator('.card.h-100');
  const count = await productCards.count();
  let found = false;
  for (let i = 0; i < count; ++i) {
    const title = await productCards.nth(i).locator('h4 a').textContent();
    if (title && title.toLowerCase().includes('iphone x')) {
      await productCards.nth(i).locator('button:has-text("Add")').click();
      found = true;
      break;
    }
  }
  expect(found).toBeTruthy();

  // Go to cart
  await page.click('a.nav-link.btn.btn-primary');

  // Verify iPhone X is in the cart
  await expect(page.locator('tr td h4 a')).toContainText('iphone X');

  // Checkout
  await page.click('button.btn.btn-success');
});
