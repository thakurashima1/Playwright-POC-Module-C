
const { test, expect } = require('@playwright/test');

test.describe('C4 - Performance Glitch User', () => {

  test('Performance glitch user should complete checkout successfully', async ({ page }) => {

    // Allow sufficient time for slower application responses.
    test.setTimeout(90000);

    page.setDefaultTimeout(20000);
    page.setDefaultNavigationTimeout(30000);

    // Step 1: Open SauceDemo login page
    await test.step('Open SauceDemo login page', async () => {
      await page.goto('https://www.saucedemo.com', {
        waitUntil: 'domcontentloaded'
      });

      await expect(page).toHaveURL('https://www.saucedemo.com/');
      await expect(page.getByPlaceholder('Username')).toBeVisible();
      console.log('Step 1 Passed: Login page opened');
    });

    // Step 2: Login with performance_glitch_user
    await test.step('Login with performance glitch user', async () => {
      await page.getByPlaceholder('Username')
        .fill('performance_glitch_user');

      await page.getByPlaceholder('Password')
        .fill('secret_sauce');

      await page.getByRole('button', { name: 'Login' }).click();

      await expect(page).toHaveURL(/inventory\.html/);
      await expect(
        page.getByText('Products', { exact: true })
      ).toBeVisible({ timeout: 30000 });

      console.log('Step 2 Passed: Logged in successfully');
    });

    // Step 3: Verify products are loaded
    await test.step('Verify product listing', async () => {
      const products = page.locator('.inventory_item');

      await expect(products).toHaveCount(6, { timeout: 30000 });

      await expect(
        page.getByText('Sauce Labs Backpack', { exact: true })
      ).toBeVisible();

      console.log('Step 3 Passed: All 6 products are displayed');
    });

    // Step 4: Add Sauce Labs Backpack to cart
    await test.step('Add product to cart', async () => {
      const backpack = page.locator('.inventory_item')
        .filter({ hasText: 'Sauce Labs Backpack' });

      await expect(backpack).toBeVisible();

      await backpack.getByRole('button', {
        name: 'Add to cart'
      }).click();

      await expect(
        page.locator('.shopping_cart_badge')
      ).toHaveText('1');

      console.log('Step 4 Passed: Backpack added to cart');
    });

    // Step 5: Open shopping cart
    await test.step('Verify shopping cart', async () => {
      await page.locator('.shopping_cart_link').click();

      await expect(page).toHaveURL(/cart\.html/);

      await expect(
        page.getByText('Sauce Labs Backpack', { exact: true })
      ).toBeVisible();

      console.log('Step 5 Passed: Cart contains the selected product');
    });

    // Step 6: Start checkout
    await test.step('Start checkout', async () => {
      await page.getByRole('button', { name: 'Checkout' }).click();

      await expect(page).toHaveURL(/checkout-step-one\.html/);

      await expect(
        page.getByText('Checkout: Your Information')
      ).toBeVisible();

      console.log('Step 6 Passed: Checkout information page opened');
    });

    // Step 7: Enter checkout information
    await test.step('Enter customer information', async () => {
      await page.getByPlaceholder('First Name').fill('QA');
      await page.getByPlaceholder('Last Name').fill('Tester');
      await page.getByPlaceholder('Zip/Postal Code').fill('160036');

      await page.getByRole('button', { name: 'Continue' }).click();

      await expect(page).toHaveURL(/checkout-step-two\.html/);

      await expect(
        page.getByText('Checkout: Overview')
      ).toBeVisible();

      console.log('Step 7 Passed: Checkout information submitted');
    });

    // Step 8: Verify order overview
    await test.step('Verify checkout overview', async () => {
      await expect(
        page.getByText('Sauce Labs Backpack', { exact: true })
      ).toBeVisible();

      await expect(
        page.locator('.cart_item')
      ).toHaveCount(1);

      await expect(
        page.locator('.summary_subtotal_label')
      ).toBeVisible();

      await expect(
        page.locator('.summary_tax_label')
      ).toBeVisible();

      await expect(
        page.locator('.summary_total_label')
      ).toBeVisible();

      console.log('Step 8 Passed: Order overview verified');
    });

    // Step 9: Finish checkout
    await test.step('Complete the order', async () => {
      await page.getByRole('button', { name: 'Finish' }).click();

      await expect(page).toHaveURL(/checkout-complete\.html/);

      await expect(
        page.getByText('Thank you for your order!')
      ).toBeVisible({ timeout: 30000 });

      console.log('Step 9 Passed: Order completed successfully');
    });

  });

});
