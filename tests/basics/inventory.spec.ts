import {test, expect} from '@playwright/test'

test.describe('inventory page tests', () =>{
    test.beforeEach(async({page}) => {
        await page.goto('/');
        await page.getByTestId('username').fill('standard_user');
        await page.getByTestId('password').fill('secret_sauce');
        await page.getByTestId('login-button').click();

        await expect(page).toHaveURL(/inventory\.html/);
    })

    test('inventory displays all products', async({page}) => {
        await expect(page.getByTestId('inventory-item')).toHaveCount(6);
    })

    test('sort by price low to high orders prices ascending', async({page}) => {
        await page.getByTestId('product-sort-container').selectOption('lohi');

        const prices = await page.getByTestId('inventory-item-price').allTextContents();
        const priceNumeric = prices.map(price => Number(price.replace('$', '')));
        const sortedPrices = [...priceNumeric].sort((a, b) => a - b);

        expect(priceNumeric).toEqual(sortedPrices);
    })

    test('sort by name Z to A orders names descending', async({page}) => {
        await page.getByTestId('product-sort-container').selectOption('za');

        const names = await page.getByTestId('inventory-item-name').allTextContents();

        expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
    })

    test('sort by price high to low orders prices descending', async({page}) => {
        await page.getByTestId('product-sort-container').selectOption('hilo');

        const prices = await page.getByTestId('inventory-item-price').allTextContents();
        const priceNumeric = prices.map(price => Number(price.replace('$', '')));

        expect(priceNumeric).toEqual([...priceNumeric].sort((a, b) => b - a));
    })

    test('product details match the product list', async({page}) => {
        const items = page.getByTestId('inventory-item');
        const itemCount = await items.count();
        const expectedProducts: { name: string; price: string }[] = [];
        for (let i = 0; i < itemCount; i++){
            const item = items.nth(i);
            expectedProducts.push({
                name: await item.getByTestId('inventory-item-name').innerText(),
                price: await item.getByTestId('inventory-item-price').innerText(),
            })
        }
        
        for (const [index, product] of expectedProducts.entries()){
            await test.step(`check ${product.name}`, async() => {
                await items.nth(index).getByTestId('inventory-item-name').click();
                await expect(page).toHaveURL(/inventory-item\.html/);
                await expect(page.getByTestId('inventory-item-name')).toHaveText(product.name);
                await expect(page.getByTestId('inventory-item-price')).toHaveText(product.price);

                await page.goBack();
                await expect(page).toHaveURL(/inventory\.html/);
                await expect(items).toHaveCount(itemCount);
            });
        }
    })

    test('logout returns to login and blocks direct inventory access', async({page}) => {
        await page.getByRole('button', { name: 'Open Menu' }).click();
        await page.getByTestId('logout-sidebar-link').click();

        await expect(page.getByTestId('login-button')).toBeVisible();

        await page.goto('/inventory.html');
        await expect(page.getByTestId('error')).toContainText('when you are logged in');
    })
});