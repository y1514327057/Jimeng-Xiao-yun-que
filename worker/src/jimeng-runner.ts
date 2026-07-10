import { chromium, Page, Locator } from "playwright";
import * as path from "node:path";
import * as fs from "node:fs/promises";
import type { AccountRuntime, JimengResult, JimengTask } from "./types";
import { ensureAccountStorageState } from "./login-account";
const JIMENG_URL =
    process.env.JIMENG_URL ?? "https://dreamina.capcut.com/ai-tool/home";


export async function runJimengTask(
    account: AccountRuntime,
    task: JimengTask,
): Promise<JimengResult> {

    const storageStatePath = await ensureAccountStorageState(account);

    const downloadDir = path.resolve(process.cwd(), "downloads", task.jobId);
    await fs.mkdir(downloadDir, { recursive: true });
    
    const browser = await chromium.launch({
        headless: false,
    });

    const context = await browser.newContext({
        storageState: storageStatePath,
        viewport: {
            width: 1440,
            height: 900,
        },
        acceptDownloads: true,

    });

    context.setDefaultTimeout(5 * 60 * 1000);
    context.setDefaultNavigationTimeout(5 * 60 * 1000);

    const page = await context.newPage();
    try {
        await page.goto("https://dreamina.capcut.com/ai-tool/home", {
            waitUntil: "domcontentloaded",
            timeout: 60_000,
        })
        await page.waitForTimeout(5_000);
        await closeOptionalPopup(page);
        

        
        //模式选择

        //模型选择

        //等待新增图
     
        //DownLoad逻辑
      

        return {
            jobId: task.jobId,
            accountId: account.id,
        };
    } finally {
        await context.close();
        await browser.close();
    }
}


//广告
async function closeMobilePopup(page: Page) {
    const title = page.getByText("Hello, Dreamina AI for mobile");
    const visible = await title
        .isVisible({ timeout: 5_000 })
        .catch(() => false);

    if (!visible) {
        return false;
    }
    await page.locator(".app-download-container-vTAWIo .close-button-tCsEqo")
        .click({ force: true });

    await title.waitFor({
        state: "hidden",
        timeout: 10_000,
    }).catch(() => { });

    return true;
}

async function closeOctoPopup(page: Page) {
    const title = page.getByText("Dreamina Octo is officially in beta");

    const visible = await title
        .isVisible({ timeout: 5_000 })
        .catch(() => false);

    if (!visible) {
        return false;
    }
    const closeButton = page.locator('button[class^="close-icon-wrapper-"]').first();
    await closeButton.click({ force: true });
    await title.waitFor({
        state: "hidden",
        timeout: 10_000,
    }).catch(() => { });

    return true;
}

async function closeOptionalPopup(page: Page) {
    if (await closeMobilePopup(page)) return true;
    if (await closeOctoPopup(page)) return true;
    return false;
}

async function clickWithPopupRetry(page: Page, action: () => Promise<void>) {
    try {
        await action();
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (
            message.includes("intercepts pointer events") ||
            message.includes("element was detached") ||
            message.includes("not stable")
        ) {
            await closeOptionalPopup(page);
            await page.waitForTimeout(1_000);
            await action();
            return;
        }
        throw error;
    }
}


async function closeOptionalPopupEventually(page: Page, timeout = 8000) {
    const endAt = Date.now() + timeout;

    while (Date.now() < endAt) {
        if (await closeOptionalPopup(page)) {
            return true;
        }

        await page.waitForTimeout(500);
    }

    return false;
}



