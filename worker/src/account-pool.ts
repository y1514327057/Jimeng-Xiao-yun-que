//分发账号
import type { AccountConfig, AccountRuntime } from "./types";

export class AccountPool {
    private accounts: AccountRuntime[];
    private cursor = 0;

    constructor(configs: AccountConfig[]) {
        this.accounts = configs.map((account) => ({
            ...account,
            status: account.enabled ? "idle" : "disabled",
            failCount: 0,
        }));
    }
    acquire(): AccountRuntime | null {
        for (let i = 0; i < this.accounts.length; i++) {
            const index = (this.cursor + i) % this.accounts.length;
            const account = this.accounts[index];
            if (account?.status === "idle") {
                account.status = "busy";
                account.lastUsedAt = Date.now();
                this.cursor = (index + 1) % this.accounts.length;
                return account;
            }

        }
        return null;
    }
    release(accountId: string) {
        const account = this.accounts.find((item) => item.id === accountId);
        if (!account) return;
        if (account.status === "busy") {
            account.status = "idle";
        }
    }
    markNeedLogin(accountId: string) {
        const account = this.accounts.find((item) => item.id === accountId);
        if (!account) return;

        account.status = "need_login";
    }
    markFailed(accountId: string) {
        const account = this.accounts.find((item) => item.id === accountId);
        if (!account) return;

        account.failCount += 1;
        account.status = account.failCount >= 3 ? "cooldown" : "idle";
    }
    list() {
        return this.accounts;
    }
}
