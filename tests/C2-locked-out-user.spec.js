
const { test, expect } = require('@playwright/test');

test('C2 - Verify locked-out user error validation message', async ({ page }) => {

    // Test Data
    const username = 'locked_out_user';
    const password = 'secret_sauce';

    // Step 1: Open SauceDemo and enter login credentials
    await page.goto('/');

    await page.locator('[data-test="username"]').fill(username);
    await page.locator('[data-test="password"]').fill(password);

    console.log('Step 1 Passed: Locked-out user credentials entered successfully');

    // Step 2: Click Login
    await page.locator('[data-test="login-button"]').click();

    console.log('Step 2 Passed: Login button clicked successfully');

    // Step 3: Verify error validation message
    const errorMessage = page.locator('[data-test="error"]');

    await expect(errorMessage).toBeVisible();

    await expect(errorMessage).toHaveText(
        'Epic sadface: Sorry, this user has been locked out.'
    );

    console.log('Step 3 Passed: Correct locked-out error message displayed');

    console.log('C2 TEST PASSED: Locked-out user validation successful');
});
