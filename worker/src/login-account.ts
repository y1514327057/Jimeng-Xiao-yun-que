import { chromium } from "playwright";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import type { AccountRuntime } from "./types";




export async function ensureAccountStorageState(account: AccountRuntime) {
    const storageStatePath = path.resolve(process.cwd(), account.storageState);

    const exists = await fs
        .access(storageStatePath)
        .then(() => true)
        .catch(() => false);

    if (exists) {
        return storageStatePath;
    }
    const password = account.passwordEnv
        ? process.env[account.passwordEnv]
        : undefined;
    if (!account.email || !password) {
        throw new Error(`账号 ${account.id} 缺少 email 或 passwordEnv`);
    }
    await fs.mkdir(path.dirname(storageStatePath), {
        recursive: true,
    });
    const browser = await chromium.launch({
        headless: false,
    });

    const context = await browser.newContext({
        viewport: {
            width: 1440,
            height: 900,
        },
    });

    const page = await context.newPage();

    await page.goto("https://dreamina.capcut.com/", {
        waitUntil: "domcontentloaded",
        timeout: 60_000,
    });
    console.log(`账号 ${account.id} 没有登录态，请在浏览器中手动登录。`);
    console.log("登录成功后，回到终端按 Enter 保存登录态。");
    await page.getByRole("link", { name: "Start creating with AI" }).click();
    await page.getByText("Continue with email").click();

    await page.getByRole("textbox", { name: "Enter email" }).fill(account.email);
    await page.getByRole("textbox", { name: "Enter password" }).fill(password);

    await page.getByRole("button", { name: "Continue" }).click();

    // 这里等登录成功，先用一个你页面里登录后一定会出现的元素
    await page.waitForTimeout(10_000);
    await context.storageState({
        path: storageStatePath,
    });

    await browser.close();

    console.log(`账号 ${account.id} 登录态已保存：${storageStatePath}`);

    return storageStatePath;
}