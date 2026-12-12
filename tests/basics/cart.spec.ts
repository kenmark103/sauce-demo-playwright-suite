import {expect, test} from '@playwright/test'

const users = [{type: 'standard_user', details: {username: 'standard_user' , password: 'secret_sauce' } }, {type: 'problem_user', details: {username: 'problem_user' , password: 'secret_sauce' } }]

for (const user of users){
test.describe(`shopping cart tests for ${user.details.username}`, () => {
    test.beforeEach(async({page}) => {
        await page.goto('/');
        await page.getByTestId('username').fill(user.details.username);
        await page.getByTestId('password').fill(user.details.password);
        await page.getByTestId('login-button').click();

        await expect(page.getByTestId('title')).toHaveText('Products');
    })

    test('adding and removing a product updates its button', async({page}) => {
        await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
        await expect(page.getByTestId('remove-sauce-labs-backpack')).toBeVisible();

        await page.getByTestId('remove-sauce-labs-backpack').click();
        await expect(page.getByTestId('add-to-cart-sauce-labs-backpack')).toBeVisible();
        await expect(page.getByTestId('remove-sauce-labs-backpack')).toBeHidden();
    })

    test('cart shows selected products and retains them after returning to inventory', async({page}) => {
        const productNamesToAdd = [
            'Sauce Labs Backpack',
            'Sauce Labs Bike Light',
            'Sauce Labs Bolt T-Shirt',
        ];
        const selectedProducts: {name: string; price: string}[] = [];
        const inventoryItems = page.getByTestId('inventory-item');

        for (let i = 0; i < await inventoryItems.count(); i++) {
            const item = inventoryItems.nth(i);
            const name = await item.getByTestId('inventory-item-name').innerText();

            if (productNamesToAdd.includes(name)) {
                selectedProducts.push({
                    name,
                    price: await item.getByTestId('inventory-item-price').innerText(),
                });
                await item.getByRole('button', {name: 'Add to cart'}).click();
            }
        }

        expect(selectedProducts.map(product => product.name)).toEqual(productNamesToAdd);

        const openCart = async() => {
            await page.getByTestId('shopping-cart-link').click();
            await expect(page.getByTestId('inventory-item-name')).toHaveText(
                selectedProducts.map(product => product.name)
            );
            await expect(page.getByTestId('inventory-item-price')).toHaveText(
                selectedProducts.map(product => product.price)
            );
        };

        await openCart();
        await page.getByTestId('continue-shopping').click();

        for (const product of selectedProducts) {
            const item = inventoryItems.filter({
                has: page.getByTestId('inventory-item-name').getByText(product.name, {exact: true}),
            });
            await expect(item.getByRole('button', {name: 'Remove'})).toBeVisible();
        }

        await openCart();
    })
})
}