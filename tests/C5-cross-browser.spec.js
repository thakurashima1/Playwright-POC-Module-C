
const { test, expect } = require('@playwright/test');

test.describe('C5 - Cross Browser Testing', () => {

  test('Standard user should complete checkout successfully', async ({ page, browserName }) => {

    test.setTimeout(90000);

    console.log('\n====================================');
    console.log(`Browser Under Test: ${browserName}`);
    console.log('====================================');

    // Step 1: Open SauceDemo
    await test.step('Open SauceDemo login page', async () => {

      await page.goto('/');

      await expect(page.getByPlaceholder('Username')).toBeVisible();

      console.log(`${browserName}: Login page opened`);
    });

    // Step 2: Login
    await test.step('Login with standard user', async () => {

      await page.getByPlaceholder('Username').fill('standard_user');
      await page.getByPlaceholder('Password').fill('secret_sauce');

      await page.getByRole('button', { name: 'Login' }).click();

      await expect(page).toHaveURL(/inventory\.html/);

      await expect(
        page.getByText('Products', { exact: true })
      ).toBeVisible();

      console.log(`${browserName}: Login successful`);
    });

    // Step 3: Verify products
    await test.step('Verify product listing', async () => {

      await expect(page.locator('.inventory_item')).toHaveCount(6);

      await expect(
        page.getByText('Sauce Labs Backpack', { exact: true })
      ).toBeVisible();

      console.log(`${browserName}: All 6 products displayed`);
    });

    // Step 4: Add product to cart
    await test.step('Add product to cart', async () => {

      const backpack = page.locator('.inventory_item')
        .filter({ hasText: 'Sauce Labs Backpack' });

      await backpack.getByRole('button', {
        name: 'Add to cart'
      }).click();

      await expect(
        page.locator('.shopping_cart_badge')
      ).toHaveText('1');

      console.log(`${browserName}: Product added to cart`);
    });

    // Step 5: Verify cart
    await test.step('Verify shopping cart', async () => {

      await page.locator('.shopping_cart_link').click();

      await expect(page).toHaveURL(/cart\.html/);

      await expect(
        page.getByText('Sauce Labs Backpack', { exact: true })
      ).toBeVisible();

      await expect(page.locator('.cart_item')).toHaveCount(1);

      console.log(`${browserName}: Shopping cart verified`);
    });

    // Step 6: Start checkout
    await test.step('Start checkout', async () => {

      await page.getByRole('button', { name: 'Checkout' }).click();

      await expect(page).toHaveURL(/checkout-step-one\.html/);

      await expect(
        page.getByText('Checkout: Your Information')
      ).toBeVisible();

      console.log(`${browserName}: Checkout page opened`);
    });

    // Step 7: Enter customer information
    await test.step('Enter customer information', async () => {

      await page.getByPlaceholder('First Name').fill('QA');
      await page.getByPlaceholder('Last Name').fill('Tester');
      await page.getByPlaceholder('Zip/Postal Code').fill('160036');

      await page.getByRole('button', { name: 'Continue' }).click();

      await expect(page).toHaveURL(/checkout-step-two\.html/);

      await expect(
        page.getByText('Checkout: Overview')
      ).toBeVisible();

      console.log(`${browserName}: Customer information submitted`);
    });

    // Step 8: Verify order overview
    await test.step('Verify order overview', async () => {

      await expect(
        page.getByText('Sauce Labs Backpack', { exact: true })
      ).toBeVisible();

      await expect(page.locator('.cart_item')).toHaveCount(1);

      await expect(
        page.locator('.summary_subtotal_label')
      ).toBeVisible();

      await expect(
        page.locator('.summary_tax_label')
      ).toBeVisible();

      await expect(
        page.locator('.summary_total_label')
      ).toBeVisible();

      console.log(`${browserName}: Order overview verified`);
    });

    // Step 9: Finish checkout
    await test.step('Complete checkout', async () => {

      await page.getByRole('button', { name: 'Finish' }).click();

      await expect(page).toHaveURL(/checkout-complete\.html/);

      await expect(
        page.getByText('Thank you for your order!')
      ).toBeVisible();

      console.log(`${browserName}: Order completed successfully`);
    });

    console.log('\n====================================');
    console.log(`${browserName.toUpperCase()} TEST PASSED`);
    console.log('====================================\n');

  });

});
