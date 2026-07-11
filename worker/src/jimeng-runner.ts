import { chromium, Page, Locator } from "playwright";
import * as path from "node:path";
import * as fs from "node:fs/promises";
import type { AccountRuntime, JimengResult, JimengTask } from "./types";
import { ensureAccountProfile } from "./login-account";
const JIMENG_URL =
    process.env.JIMENG_URL ?? "https://dreamina.capcut.com/ai-tool/home";


export async function runJimengTask(
    account: AccountRuntime,
    task: JimengTask,
): Promise<JimengResult> {
    //JS拓展脚本
    const extensionPath = path.resolve(process.cwd(), "extension");
    const userDataDir = await ensureAccountProfile(account);


    const context = await chromium.launchPersistentContext(userDataDir, {
        headless: false,
        viewport: {
            width: 1440,
            height: 900,
        },
        acceptDownloads: true,
        args: [
            `--disable-extensions-except=${extensionPath}`,
            `--load-extension=${extensionPath}`,
        ],
    });

    context.setDefaultTimeout(5 * 60 * 1000);
    context.setDefaultNavigationTimeout(5 * 60 * 1000);

    const page = context.pages()[0] ?? await context.newPage();

    try {
        page.on("console", (msg) => {
            console.log("[page console]", msg.type(), msg.text());
        });
        await page.goto("https://dreamina.capcut.com/ai-tool/home", {
            waitUntil: "domcontentloaded",
            timeout: 60_000,
        })

        await page.waitForTimeout(5_000);

        await closeOptionalPopup(page);
        await page.getByText('AI Agent').nth(3).click();
        await page.getByRole('option', { name: 'AI Video' }).click();
        //TODO选择Video
        //模型分辨率
        //比
        const result = await page.evaluate((prompt) => {
            return new Promise<any>((resolve, reject) => {
                const timeout = setTimeout(() => {
                    
                    window.removeEventListener("message", onMessage);
                    
                    reject(new Error("dreamina task timeout"));
                }, 10 * 60 * 1000);

                function onMessage(event: MessageEvent) {
                    if (event.source !== window) return;
                    if (event.data?.type !== "DREAMINA_RUN_RESULT") return;

                    window.removeEventListener("message", onMessage);
                    clearTimeout(timeout);
                    resolve(event.data.result);
                }

                window.addEventListener("message", onMessage);

                window.postMessage({
                    type: "DREAMINA_RUN_PROMPT",
                    prompt,
                }, "*");
            });
        }, task.prompt);

        if (!result.ok) {
            throw new Error(result.reason || "dreamina task failed");
        }
        return {
            jobId: task.jobId,
            accountId: account.id,
            resultUrl: result.videoUrl,
        };
    } finally {
        await context.close();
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
    if (await closeModelPromotionPopup(page)) return true;
    return false;
}


async function closeModelPromotionPopup(page: Page) {
    const gotItButton = page.getByRole("button", { name: "Got it" });

    const visible = await gotItButton
        .isVisible({ timeout: 3_000 })
        .catch(() => false);

    if (!visible) {
        return false;
    }

    await gotItButton.click({ force: true });
    await page.waitForTimeout(500);

    return true;
}

