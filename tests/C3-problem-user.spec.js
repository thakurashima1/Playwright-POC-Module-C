
const { test, expect } = require('@playwright/test');
const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

test.setTimeout(120000);

test('C3 - Problem user: identify defects and generate Excel report', async ({ page }) => {

    const username = 'problem_user';
    const password = 'secret_sauce';

    const defects = [];
    let totalChecks = 0;
    let passedChecks = 0;

    // Helper: Record a detected defect
    function addDefect(summary, description, steps, expected, actual, impact, module) {

        const bugId = `C3-${String(defects.length + 1).padStart(3, '0')}`;

        defects.push({
            bugId,
            summary,
            description,
            steps,
            expected,
            actual,
            impact,
            module,
            severity: 'To be assessed',
            priority: 'To be assessed',
            scenario: 'C3 - Problem User',
            environment: 'SauceDemo'
        });

        console.log(`DEFECT DETECTED: ${bugId} - ${summary}`);
    }

    // Helper: Compare actual and expected values
    function checkResult(condition, defectDetails, successMessage) {

        totalChecks++;

        if (condition) {
            passedChecks++;
            console.log(`CHECK PASSED: ${successMessage}`);
        } else {
            addDefect(...defectDetails);
        }
    }

    // Step 1: Open SauceDemo
    await page.goto('/');

    await expect(page.locator('[data-test="username"]')).toBeVisible();

    console.log('Step 1 Passed: Login page opened');

    // Step 2: Login as problem_user
    await page.locator('[data-test="username"]').fill(username);
    await page.locator('[data-test="password"]').fill(password);
    await page.locator('[data-test="login-button"]').click();

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.locator('.title')).toHaveText('Products');

    console.log('Step 2 Passed: Logged in as problem_user');

    // Step 3: Inspect product cards
    const productCards = page.locator('.inventory_item');

    await expect(productCards.first()).toBeVisible();

    const products = await productCards.evaluateAll(cards =>
        cards.map(card => ({
            name: card.querySelector('.inventory_item_name')?.innerText.trim(),
            price: card.querySelector('.inventory_item_price')?.innerText.trim(),
            image: card.querySelector('.inventory_item_img img')?.getAttribute('src')
        }))
    );

    console.log(`Step 3: ${products.length} products found`);

    // Step 4: Detect repeated product images
    const imageGroups = {};

    for (const product of products) {
        if (!product.image) continue;

        if (!imageGroups[product.image]) {
            imageGroups[product.image] = [];
        }

        imageGroups[product.image].push(product.name);
    }

    for (const [image, names] of Object.entries(imageGroups)) {

        if (names.length > 1) {

            totalChecks++;

            addDefect(
                'Multiple products display the same product image',
                'Multiple product cards are using the same image source.',
                '1. Login as problem_user.\n2. Open the Products page.\n3. Compare the images displayed for all products.',
                'Each product should display its respective product image.',
                `The following products share the same image source: ${names.join(', ')}. Image source: ${image}`,
                'Users may be unable to visually distinguish products.',
                'Product Listing'
            );
        } else {
            passedChecks++;
        }
    }

    console.log('Step 4 Completed: Product image inspection');

    // Step 5: Verify Name A to Z sorting
    const sortDropdown = page.locator('[data-test="product-sort-container"]');

    await sortDropdown.selectOption('az');

    const namesAZ = await page.locator('.inventory_item_name').allTextContents();

    const expectedAZ = [...namesAZ].sort((a, b) => a.localeCompare(b));

    checkResult(
        JSON.stringify(namesAZ) === JSON.stringify(expectedAZ),
        [
            'Product sorting by Name A to Z is incorrect',
            'Products are not displayed in ascending alphabetical order.',
            '1. Login as problem_user.\n2. Open Products page.\n3. Select Name (A to Z).',
            `Products should appear in ascending alphabetical order: ${expectedAZ.join(', ')}`,
            `Actual order: ${namesAZ.join(', ')}`,
            'Users may have difficulty finding products alphabetically.',
            'Product Sorting'
        ],
        'Name A to Z sorting works correctly'
    );

    // Step 6: Verify Name Z to A sorting
    await sortDropdown.selectOption('za');

    const namesZA = await page.locator('.inventory_item_name').allTextContents();

    const expectedZA = [...namesAZ].sort((a, b) => b.localeCompare(a));

    checkResult(
        JSON.stringify(namesZA) === JSON.stringify(expectedZA),
        [
            'Product sorting by Name Z to A is not working',
            'Products are not rearranged in descending alphabetical order.',
            '1. Login as problem_user.\n2. Open Products page.\n3. Select Name (Z to A).',
            `Products should appear in descending alphabetical order: ${expectedZA.join(', ')}`,
            `Actual order: ${namesZA.join(', ')}`,
            'Users cannot sort products in descending alphabetical order.',
            'Product Sorting'
        ],
        'Name Z to A sorting works correctly'
    );

    // Step 7: Verify Price Low to High sorting
    await sortDropdown.selectOption('lohi');

    const pricesLow = await page.locator('.inventory_item_price').allTextContents();

    const numericLow = pricesLow.map(price =>
        Number(price.replace('$', '').trim())
    );

    const expectedLow = [...numericLow].sort((a, b) => a - b);

    checkResult(
        JSON.stringify(numericLow) === JSON.stringify(expectedLow),
        [
            'Product sorting by Price Low to High is not working',
            'Products are not arranged from lowest price to highest price.',
            '1. Login as problem_user.\n2. Open Products page.\n3. Select Price (low to high).',
            `Prices should appear in ascending order: ${expectedLow.join(', ')}`,
            `Actual prices: ${numericLow.join(', ')}`,
            'Users cannot arrange products according to ascending price.',
            'Product Sorting'
        ],
        'Price Low to High sorting works correctly'
    );

    // Step 8: Verify Price High to Low sorting
    await sortDropdown.selectOption('hilo');

    const pricesHigh = await page.locator('.inventory_item_price').allTextContents();

    const numericHigh = pricesHigh.map(price =>
        Number(price.replace('$', '').trim())
    );

    const expectedHigh = [...numericHigh].sort((a, b) => b - a);

    checkResult(
        JSON.stringify(numericHigh) === JSON.stringify(expectedHigh),
        [
            'Product sorting by Price High to Low is not working',
            'Products are not arranged from highest price to lowest price.',
            '1. Login as problem_user.\n2. Open Products page.\n3. Select Price (high to low).',
            `Prices should appear in descending order: ${expectedHigh.join(', ')}`,
            `Actual prices: ${numericHigh.join(', ')}`,
            'Users cannot arrange products according to descending price.',
            'Product Sorting'
        ],
        'Price High to Low sorting works correctly'
    );

    // Step 9: Add the first product to cart
    await sortDropdown.selectOption('az');

    const firstProduct = productCards.first();

    const firstProductName = await firstProduct
        .locator('.inventory_item_name')
        .innerText();

    await firstProduct.getByRole('button', { name: 'Add to cart' }).click();

    console.log(`Step 9: Add to cart clicked for ${firstProductName}`);

    // Step 10: Verify cart badge
    const cartBadge = page.locator('[data-test="shopping-cart-badge"]');

    const badgeVisible = await cartBadge.isVisible();

    const badgeText = badgeVisible ? await cartBadge.innerText() : '';

    checkResult(
        badgeText === '1',
        [
            'Cart badge does not display the correct product count',
            'The cart badge count does not match the number of products added.',
            '1. Login as problem_user.\n2. Add a product to the cart.\n3. Observe the cart badge.',
            'Cart badge should display 1.',
            `Actual cart badge value: ${badgeText || 'Not visible'}`,
            'Users may receive incorrect information about their cart contents.',
            'Shopping Cart'
        ],
        'Cart badge displays 1'
    );

    // Step 11: Open Shopping Cart
    await page.locator('[data-test="shopping-cart-link"]').click();

    await expect(page).toHaveURL(/cart\.html/);

    console.log('Step 11 Passed: Shopping cart opened');

    // Step 12: Verify selected product in cart
    const cartItems = page.locator('.cart_item');

    const cartCount = await cartItems.count();

    let cartProductName = '';

    if (cartCount > 0) {
        cartProductName = await cartItems.first()
            .locator('.inventory_item_name')
            .innerText();
    }

    checkResult(
        cartCount === 1 && cartProductName === firstProductName,
        [
            'Shopping cart displays an incorrect product',
            'The product displayed in the cart does not match the selected product.',
            `1. Login as problem_user.\n2. Add ${firstProductName} to the cart.\n3. Open Shopping Cart.`,
            `Cart should contain ${firstProductName}.`,
            `Cart contains: ${cartProductName || 'No product found'}. Total cart items: ${cartCount}`,
            'Users may see incorrect cart contents.',
            'Shopping Cart'
        ],
        'Correct product displayed in cart'
    );

    console.log('C3 inspection completed');

    // Step 13: Generate Excel report
    const workbook = new ExcelJS.Workbook();

    workbook.creator = 'Playwright Automation';
    workbook.created = new Date();

    // Defect Report Sheet
    const defectSheet = workbook.addWorksheet('Defect Report');

    defectSheet.columns = [
        { header: 'Bug ID', key: 'bugId', width: 15 },
        { header: 'Summary', key: 'summary', width: 45 },
        { header: 'Description', key: 'description', width: 55 },
        { header: 'Steps to Reproduce', key: 'steps', width: 55 },
        { header: 'Expected Result', key: 'expected', width: 45 },
        { header: 'Actual Result', key: 'actual', width: 55 },
        { header: 'Impact', key: 'impact', width: 45 },
        { header: 'Module', key: 'module', width: 22 },
        { header: 'Severity', key: 'severity', width: 18 },
        { header: 'Priority', key: 'priority', width: 18 },
        { header: 'Test Scenario', key: 'scenario', width: 25 },
        { header: 'Environment', key: 'environment', width: 20 }
    ];

    defectSheet.addRows(defects);

    defectSheet.getRow(1).font = {
        bold: true,
        color: { argb: 'FFFFFFFF' }
    };

    defectSheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF1F4E78' }
    };

    defectSheet.getRow(1).alignment = {
        vertical: 'middle',
        horizontal: 'center',
        wrapText: true
    };

    defectSheet.eachRow((row, rowNumber) => {
        row.alignment = {
            vertical: 'top',
            wrapText: true
        };

        if (rowNumber > 1) {
            row.height = 65;
        }
    });

    defectSheet.views = [{ state: 'frozen', ySplit: 1 }];
    defectSheet.autoFilter = 'A1:L1';

    // Execution Summary Sheet
    const summarySheet = workbook.addWorksheet('Execution Summary');

    summarySheet.addRows([
        ['C3 - Problem User Execution Report', ''],
        ['Execution Date', new Date().toLocaleString()],
        ['Test User', username],
        ['Total Checks', totalChecks],
        ['Passed Checks', passedChecks],
        ['Detected Defects', defects.length],
        ['Execution Status', 'Completed']
    ]);

    summarySheet.mergeCells('A1:B1');

    summarySheet.getCell('A1').font = {
        bold: true,
        size: 16,
        color: { argb: 'FFFFFFFF' }
    };

    summarySheet.getCell('A1').fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF1F4E78' }
    };

    summarySheet.getColumn(1).width = 28;
    summarySheet.getColumn(2).width = 35;

    summarySheet.eachRow(row => {
        row.alignment = {
            vertical: 'middle',
            wrapText: true
        };
    });

    // Create reports directory
    const reportDirectory = path.join(process.cwd(), 'reports');

    fs.mkdirSync(reportDirectory, { recursive: true });

    // Generate unique Excel filename
    const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, '-');

    const reportPath = path.join(
        reportDirectory,
        `C3-Defect-Report-${timestamp}.xlsx`
    );

    await workbook.xlsx.writeFile(reportPath);

    console.log('------------------------------------');
    console.log('C3 EXECUTION SUMMARY');
    console.log(`Total Checks: ${totalChecks}`);
    console.log(`Passed Checks: ${passedChecks}`);
    console.log(`Detected Defects: ${defects.length}`);
    console.log(`Excel Report: ${reportPath}`);
    console.log('------------------------------------');

    console.log('C3 TEST COMPLETED: Excel defect report generated successfully');
});
