import { test, expect } from '@playwright/test';
import { defineConfig } from '@playwright/test';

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

// This test logs into Salesforce, navigates to Sales Console, and creates Account, Contact, and Opportunity

test('Salesforce E2E: Login, Sales Console, Create Account/Contact/Opportunity', async ({ page }) => {
  // Go to Salesforce login
  await page.goto('https://login.salesforce.com/');

  // Fill in credentials and login
  await page.fill('input#username', 'bharani@mrpdev.com');
  await page.fill('input#password', 'Bk@102624');
  await page.click('input#Login');

  // Wait for navigation after login or verification page
  await page.waitForLoadState('networkidle');

  // Handle identity verification if present
  if (await page.locator('text=Verify Your Identity').isVisible({ timeout: 5000 })) {
    console.log('Salesforce is asking for identity verification. Manual intervention required.');
    test.skip(true, 'Salesforce MFA/verification required. Skipping test.');
    return;
  }

  // Navigate to Sales Console (App Launcher > Sales)
  await page.click('button[title="App Launcher"]');
  await page.getByRole('textbox', { name: /Search apps/ }).fill('Sales');
  await page.getByRole('option', { name: /Sales/ }).click();
  await page.waitForURL('**/lightning/page/home');

  // Create Account
  await page.click('a[title="Accounts"]');
  await page.click('div[title="New"]');
  await page.fill('input[placeholder="Account Name"]', 'Test Account');
  await page.click('button[name="SaveEdit"]');
  await expect(page.locator('records-lwc-highlight-panel')).toContainText('Test Account');

  // Create Contact
  await page.click('a[title="Contacts"]');
  await page.click('div[title="New"]');
  await page.fill('input[placeholder="Last Name"]', 'Test Contact');
  await page.click('button[name="SaveEdit"]');
  await expect(page.locator('records-lwc-highlight-panel')).toContainText('Test Contact');

  // Create Opportunity for 10 Laptops
  await page.click('a[title="Opportunities"]');
  await page.click('div[title="New"]');
  await page.fill('input[placeholder="Opportunity Name"]', 'Laptop Deal');
  await page.fill('input[placeholder="Amount"]', '10');
  await page.selectOption('select[placeholder="Stage"]', { label: 'Prospecting' });
  await page.click('button[name="SaveEdit"]');
  await expect(page.locator('records-lwc-highlight-panel')).toContainText('Laptop Deal');
});
