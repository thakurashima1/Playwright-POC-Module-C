
const { test, expect } = require('@playwright/test');

test.setTimeout(120000);

test('C1 - Standard user login, add products to cart and complete checkout', async ({ page }) => {

    const baseURL = 'https://www.saucedemo.com';

    const username = 'standard_user';
    const password = 'secret_sauce';

    const firstName = 'QA';
    const lastName = 'Test';
    const postalCode = '160036';

    // Step 1: Open SauceDemo website
    await page.goto(baseURL);

    await expect(page).toHaveURL(baseURL + '/');

    console.log('Step 1 Passed: SauceDemo website opened successfully');

    // Step 2: Enter login credentials
    await page.locator('[data-test="username"]').fill(username);
    await page.locator('[data-test="password"]').fill(password);

    console.log('Step 2 Passed: Login credentials entered successfully');

    // Step 3: Click Login and verify Products page
    await page.locator('[data-test="login-button"]').click();

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.locator('.title')).toHaveText('Products');

    console.log('Step 3 Passed: Login successful and Products page displayed');

    // Step 4: Locate Sauce Labs Onesie product card
    const onesieProduct = page.locator('.inventory_item').filter({
        hasText: 'Sauce Labs Onesie'
    });

    await expect(onesieProduct).toBeVisible();

    console.log('Step 4 Passed: Sauce Labs Onesie product card found');

    // Step 5: Click Add to cart button inside the Onesie product card
    await onesieProduct.getByRole('button', { name: 'Add to cart' }).click();

    await expect(
        onesieProduct.getByRole('button', { name: 'Remove' })
    ).toBeVisible();

    console.log('Step 5 Passed: Sauce Labs Onesie added to cart');

    // Step 6: Locate Test.allTheThings() T-Shirt (Red) product card
    const tShirtProduct = page.locator('.inventory_item').filter({
        hasText: 'Test.allTheThings() T-Shirt (Red)'
    });

    await expect(tShirtProduct).toBeVisible();

    console.log('Step 6 Passed: Test.allTheThings() T-Shirt (Red) product card found');

    // Step 7: Click Add to cart button inside the T-Shirt product card
    await tShirtProduct.getByRole('button', { name: 'Add to cart' }).click();

    await expect(
        tShirtProduct.getByRole('button', { name: 'Remove' })
    ).toBeVisible();

    await expect(
        page.locator('[data-test="shopping-cart-badge"]')
    ).toHaveText('2');

    console.log('Step 7 Passed: Second product added and cart count is 2');

    // Step 8: Open Shopping Cart
    await page.locator('[data-test="shopping-cart-link"]').click();

    await expect(page).toHaveURL(/cart\.html/);

    console.log('Step 8 Passed: Shopping Cart opened');

    // Step 9: Verify both products in cart
    const cartItems = page.locator('.cart_item');

    await expect(cartItems).toHaveCount(2);

    await expect(
        cartItems.filter({ hasText: 'Sauce Labs Onesie' })
    ).toHaveCount(1);

    await expect(
        cartItems.filter({ hasText: 'Test.allTheThings() T-Shirt (Red)' })
    ).toHaveCount(1);

    console.log('Step 9 Passed: Both selected products are visible in cart');

    // Step 10: Click Checkout
    await page.locator('[data-test="checkout"]').click();

    await expect(page).toHaveURL(/checkout-step-one\.html/);

    console.log('Step 10 Passed: Checkout Information page opened');

    // Step 11: Fill checkout information
    await page.locator('[data-test="firstName"]').fill(firstName);
    await page.locator('[data-test="lastName"]').fill(lastName);
    await page.locator('[data-test="postalCode"]').fill(postalCode);

    console.log('Step 11 Passed: Checkout information entered successfully');

    // Step 12: Continue to Checkout Overview
    await page.locator('[data-test="continue"]').click();

    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(page.locator('.title')).toHaveText('Checkout: Overview');

    console.log('Step 12 Passed: Checkout Overview page displayed');

    // Step 13: Verify products and price summary on Overview page
    const overviewItems = page.locator('.cart_item');

    await expect(overviewItems).toHaveCount(2);

    await expect(
        overviewItems.filter({ hasText: 'Sauce Labs Onesie' })
    ).toHaveCount(1);

    await expect(
        overviewItems.filter({ hasText: 'Test.allTheThings() T-Shirt (Red)' })
    ).toHaveCount(1);

    await expect(page.locator('[data-test="subtotal-label"]')).toBeVisible();
    await expect(page.locator('[data-test="tax-label"]')).toBeVisible();
    await expect(page.locator('[data-test="total-label"]')).toBeVisible();

    console.log('Step 13 Passed: Products and price summary verified');

    // Step 14: Click Finish
    await page.locator('[data-test="finish"]').click();

    await expect(page).toHaveURL(/checkout-complete\.html/);

    console.log('Step 14 Passed: Finish button clicked successfully');

    // Step 15: Verify order confirmation
    await expect(page.locator('.complete-header')).toHaveText(
        'Thank you for your order!'
    );

    await expect(page.locator('.complete-text')).toBeVisible();

    console.log('Step 15 Passed: Order confirmation displayed successfully');

    console.log('C1 TEST PASSED: Standard user successfully completed the checkout journey');
});
