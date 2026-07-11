//worker主循环
import "dotenv/config";
import { loadAccounts } from "./accounts";
import { AccountPool } from "./account-pool";
import { runJimengTask } from "./jimeng-runner";
import type { JimengTask } from "./types";
import { claimJob } from "./job-poller";

function sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
    //加载账号
    const accounts = await loadAccounts();
    const pool = new AccountPool(accounts);
    console.log("账号池", pool.list());
    //todo加锁获取账号

    while (true) {
        const account = pool.acquire();
        if (!account) {
            console.log("没有可用账号");
            await sleep(5000);
            continue;
        }
        try {
            //获取任务
            const job = await claimJob();
            if (!job) {
                pool.release(account.id);
                console.log("没有 pending 任务");
                await sleep(3000);
                continue;
            }
            const prompt = job.jimeng_video?.prompt;
            if (!prompt) {
                pool.release(account.id);
                console.log("任务缺少 prompt", job.id);
                await sleep(1000);
                continue;
            }
            const task: JimengTask = {
                jobId: job.id,
                prompt,
                model: job.jimeng_video?.model,
                ratio: job.jimeng_video?.ratio,
                resolution: job.jimeng_video?.resolution,
                durationSec: job.jimeng_video?.duration_sec,
                referenceImages: job.jimeng_video?.reference_urls,
            };

            console.log("开始执行任务", job.id, account.id);

            const result = await runJimengTask(account, task);
            console.log("任务执行成功", result);
            pool.release(account.id);
        } catch (error) {
            console.error("worker 执行失败", error);
            pool.markFailed(account.id);
            await sleep(3000);
        }
    }

}
main().catch((error) => {
    console.error(error);
    process.exit(1);
});