import { expect, test } from "playwright/test";


test("jimeng", async ({ page }) => {
    await page.goto('https://dreamina.capcut.com/');
    await page.getByRole('link', { name: 'Start creating with AI' }).click();
    await page.getByText('Continue with email').click();
    await page.getByRole('textbox', { name: 'Enter email' }).click();
    await page.getByRole('textbox', { name: 'Enter email' }).fill('EMail');
    await page.getByRole('textbox', { name: 'Enter password' }).click();
    await page.getByRole('textbox', { name: 'Enter password' }).fill('Secret');
    await page.getByRole('textbox', { name: 'Enter password' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByLabel('', { exact: true }).getByRole('button').filter({ hasText: /^$/ }).click();
    await page.locator('.close-button-tCsEqo > svg').click();
    await page.locator('.lv-select-arrow-icon > svg').first().click();
    await page.locator('span').filter({ hasText: 'AI Image' }).nth(2).click();
    await page.getByText('Image 5.0 Lite').first().click();
    await page.getByText('GPT Image').click();
    await page.getByRole('textbox').first().click();
    await page.getByRole('textbox').first().fill('生成一个动漫女角色，海边，泳装');
    await page.getByRole('button').nth(3).click();
    const downloadPromise = page.waitForEvent('download');
    await page.locator('.operation-button-WiIfbA.card-icon-view-TXb0Vu > .icon-Z7RwLe > svg').click();
    const download = await downloadPromise;
    await page.locator('.close-button-tCsEqo > svg').click();
    await page.locator('.operation-button-WiIfbA.card-icon-view-TXb0Vu > .icon-Z7RwLe > svg').click();
    const download1Promise = page.waitForEvent('download');
    await page.locator('.operation-button-WiIfbA.card-icon-view-TXb0Vu > .icon-Z7RwLe > svg').click();
    const download1 = await download1Promise;
    const download2Promise = page.waitForEvent('download');
    await page.locator('.close-button-tCsEqo > svg').click();
    const download2 = await download2Promise;
    await page.getByRole('button', { name: 'Copy link' }).click();
})

test("jimeng2", async ({ page }) => {
    await page.goto('https://dreamina.capcut.com/');
    await page.getByRole('link', { name: 'Start creating with AI' }).click();
    await page.getByText('Continue with email').click();
    await page.getByRole('textbox', { name: 'Enter email' }).click();
    await page.getByRole('textbox', { name: 'Enter email' }).fill('TroianCash0854@hotmail.com');
    await page.getByRole('textbox', { name: 'Enter password' }).click();
    await page.getByRole('textbox', { name: 'Enter password' }).fill('qw287455');
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByLabel('', { exact: true }).getByRole('button').filter({ hasText: /^$/ }).click();
    await page.locator('.close-button-tCsEqo > svg').click();
    await page.getByText('AI Agent').nth(3).click();
    await page.locator('span').filter({ hasText: 'AI Image' }).nth(2).click();
    await page.getByText('Image 5.0 Lite').first().click();
    await page.getByText('Image 4.6').click();
    await page.getByRole('paragraph').first().click();
    await page.getByRole('textbox').first().fill('生成一张“”');
    await page.getByRole('textbox').first().press('ArrowLeft');
    await page.getByRole('textbox').first().fill('生成一张“”');
    await page.getByRole('textbox').first().press('ArrowRight');
    await page.getByRole('textbox').first().fill('生成一张异环的图片');
    await page.getByRole('button').nth(3).click();
})