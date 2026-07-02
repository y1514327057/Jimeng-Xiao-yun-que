//读取账号信息，加载到内存里面
import fs from "node:fs/promises";
import path from "node:path";
import type { AccountConfig } from "./types";


type AccountFile = {
    accounts: AccountConfig[];
};

const DEFAULT_ACCOUNTS_PATH = path.resolve(process.cwd(), "src", "accounts.json");


export async function loadAccounts(filePath: string = DEFAULT_ACCOUNTS_PATH): Promise<AccountConfig[]> {
    const raw = await fs.readFile(filePath, "utf-8");
    const data = JSON.parse(raw) as Partial<AccountFile>

    if (!data.accounts || !Array.isArray(data.accounts)) {
        throw new Error(`Invalid accounts file: ${filePath}`)
    }

    return data.accounts.filter((item): item is AccountConfig => {
        return (
            typeof item?.id === "string" &&
            typeof item?.storageState === "string" &&
            typeof item?.enabled === "boolean"
        )
    }).map((item) => ({
        id: item.id,
        email: item.email ?? "",
        passwordEnv: item.passwordEnv ?? "",
        storageState: item.storageState,
        enabled: item.enabled,
    }))
        .filter((item) => item.enabled);
}