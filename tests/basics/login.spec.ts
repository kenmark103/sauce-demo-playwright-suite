import {expect, test} from '@playwright/test'

test.describe('Login Page Tests', () => {
    test.beforeEach(async({page}) => {
        await page.goto('/');
    })

    test('login page locators are available', async({page}) =>{
        await expect(page).toHaveURL(/saucedemo\.com/);
        await expect(page.locator('.login_logo')).toHaveText('Swag Labs');
        await expect(page.getByTestId('username')).toBeVisible();
        await expect(page.getByTestId('password')).toBeVisible();
        await expect(page.getByTestId('login-button')).toBeVisible();
})
    test('login with valid credentials is succesful', 
        async({page}) =>{
            await page.getByTestId('username').fill('standard_user');
            await page.getByTestId('password').fill('secret_sauce');
            await page.getByTestId('login-button').click();

            await expect(page).toHaveURL(/inventory\.html/);
            await expect(page.getByTestId('title')).toHaveText('Products');
            await expect(page.getByTestId('inventory-list')).toBeVisible();
})

    test('login with invalid credentials displays error', async({page}) => {
        await page.getByTestId('username').fill('standard_user');
        await page.getByTestId('password').fill('wrong_password');
        await page.getByTestId('login-button').click();

        await expect(page.getByTestId('error')).toContainText('Username and password do not match');
    })

    test('login with empty username displays error', async({page}) => {
        await page.getByTestId('login-button').click();

        await expect(page.getByTestId('error')).toContainText('Username is required');
    })

    test('login with empty password displays error', async({page}) => {
        await page.getByTestId('username').fill('standard_user');
        await page.getByTestId('login-button').click();
        await expect(page.getByTestId('error')).toContainText('Password is required');
    })

    test('login with locked out user displays error', async({page}) => {

        await page.getByTestId('username').fill('locked_out_user');
        await page.getByTestId('password').fill('secret_sauce');
        await page.getByTestId('login-button').click();

        await expect(page.getByTestId('error')).toContainText('Sorry, this user has been locked out.');
        await expect(page).not.toHaveURL(/inventory/);
    })


});
