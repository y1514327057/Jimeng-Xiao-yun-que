import { chromium, Page } from "playwright";
import * as path from "node:path";
import * as fs from "node:fs/promises";
import type { AccountRuntime, JimengResult, JimengTask } from "./types";
import { ensureAccountStorageState } from "./login-account";
import { url } from "node:inspector";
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
        await page.waitForTimeout(3_000);
        await closeOptionalPopup(page);
        await page.getByText('AI Agent').nth(3).click();
        await page.locator('.lv-select-view').first().click();
        await page.locator('.lv-select-view').first().click();
        await page.locator('span').filter({ hasText: 'AI Image' }).nth(2).click();
        await page.getByText('Image 5.0 Lite').first().click();
        await page.getByText('GPT Image').click();
        await page.getByRole('textbox').first().click();
        await page.getByRole('textbox').first().fill(task.prompt);
        //首先提交已经生成的图片
        const beforeImageUrls = new Set(await getGenerateImageUrls(page));
        await page.getByRole('button').nth(3).click();
        //等待新增图
        const imageUrls = await waitForCurrentTaskImages(page, beforeImageUrls);
        console.log("本次生成的图片数量", imageUrls.length);
        //DownLoad逻辑
        const filePaths = await downloadImageUrls(page, imageUrls, downloadDir, task.jobId);

        return {
            jobId: task.jobId,
            accountId: account.id,
            localFilePath: filePaths[0],
            localFilePaths: filePaths,
        };
    } finally {
        await context.close();
        await browser.close();
    }
}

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


async function getGenerateImageUrls(page: Page) {
    return page.locator('img[data-apm-action="ai-generated-image-record-card"]')
        .evaluateAll((imgs) => {
            const urls = imgs.map((img) => {
                const el = img as HTMLImageElement;
                const src = el.currentSrc || el.src;
                if (!src) return "";
                if (src.startsWith("data:")) return "";
                if (src.startsWith("blob:")) return "";
                if (el.naturalWidth < 256 || el.naturalHeight < 256) return "";

                return new URL(src, window.location.href).href;
            })
                .filter(Boolean);
            return Array.from(new Set(urls));
        });
}

async function downloadImageUrls(
    page: Page,
    urls: string[],
    downloadDir: string,
    jobId: string,
) {
    const filePaths: string[] = [];
    for (let i = 0; i < urls.length; i++) {
        const response = await page.request.get(urls[i]);
        if (!response.ok()) {
            console.log("图片下载失败", urls[i], response.status());
            continue;
        }
        const contentType = response.headers()["content-type"] ?? "";
        const ext = contentType.includes("jpeg")
            ? "jpg"
            : contentType.includes("webp")
                ? "webp"
                : "png";
        const filePath = path.join(downloadDir, `${jobId}-${i + 1}.${ext}`);
        //TODO写入OSS
        await fs.writeFile(filePath, await response.body());

        filePaths.push(filePath);
    }
    return filePaths;
}

async function waitForCurrentTaskImages(page: Page, beforeUrls: Set<string>) {
    const timeoutAt = Date.now() + 5 * 60 * 1000;
    let lastUrls: string[] = [];
    let lastChangedAt = Date.now();
    while (Date.now() < timeoutAt) {
        const currentUrls = await getGenerateImageUrls(page);
        const newUrls = currentUrls.filter((url) => !beforeUrls.has(url));
        if (newUrls.length !== lastUrls.length) {
            lastUrls = newUrls;
            lastChangedAt = Date.now();
            console.log("新增图片", lastUrls.length);
        }
        if (lastUrls.length > 0 && Date.now() - lastChangedAt > 20000) {
            return lastUrls;
        }
        await page.waitForTimeout(2_000);
    }
    if (lastUrls.length > 0) {
        return lastUrls;
    }
    throw new Error("没有成功生成图片");
}