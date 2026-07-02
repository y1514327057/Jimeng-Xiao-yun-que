//worker主循环
import "dotenv/config";
import { loadAccounts } from "./accounts";
import { AccountPool } from "./account-pool";
import { runJimengTask } from "./jimeng-runner";
import type { JimengTask } from "./types";

async function main() {
    const accounts = await loadAccounts();
    const pool = new AccountPool(accounts);
    console.log("账号池", pool.list());
    const account = pool.acquire();
    console.log("拿到账号", accounts);
    if (!account) {
        console.log("没有可用账号");
        return;
    }

    console.log("拿到账号", account.id);



    //MOCK请求模拟
    const task: JimengTask = {
        jobId: "debug-001",
        mode: "image",
        prompt: "生成CSGO的游戏画面",
        model: "GPT Image",
    };
    
    try {
        const result = await runJimengTask(account, task);
        console.log("任务执行成功", result);

        pool.release(account.id);
    } catch (error) {
        console.error("任务执行失败", error);

        pool.markFailed(account.id);
    }

    console.log("执行后账号池", pool.list());
}
main().catch((error) => {
    console.error(error);
    process.exit(1);
});