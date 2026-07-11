import { expect, test } from "playwright/test";


test("jimeng", async ({ page }) => {
    
await page.getByRole('button', { name: 'Got it' }).click();
await page.getByLabel('', { exact: true }).getByRole('button').filter({ hasText: /^$/ }).click();
await page.locator('.close-button-tCsEqo > svg > g > path').click();
await page.getByText('AI Agent').nth(3).click();
await page.getByRole('option', { name: 'AI Video' }).click();
})


