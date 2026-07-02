//定义任务、账号、结果、状态
export type JimengMode = "image" | "video";

export type JimengTask = {
    jobId: string;
    mode: JimengMode;
    prompt: string;
    model?: string;
    ratio?: string;
    resolution?: string;
    referenceImages?: string[];
};

export type AccountConfig = {
    id: string;
    email: string;
    passwordEnv?: string;
    storageState: string;
    enabled: boolean;
};

export type AccountRuntime = AccountConfig & {
    status: "idle" | "busy" | "need_login" | "cooldown" | "disabled";
    failCount: number;
    lastUsedAt?: number;
};

export type JimengResult = {
    jobId: string;
    accountId: string;
    localFilePath?: string;
    localFilePaths?: string[];
    resultUrl?: string;
};
export type Provider = "jimeng" | "xiaoyunque";

export type JobStatus =
    | "pending"
    | "running"
    | "succeeded"
    | "failed";


export type ApiJob = {
    id: string;
    provider: Provider;
    mode: JimengMode;
    jimeng_image?: {
        prompt: string;
        reference_urls?: string[];
        model?: string;
        ratio?: string;
        resolution?: string;
        width?: number;
        height?: number;
        mention_elements?: string[];
        auto_submit?: boolean;
    };
    jimeng_video?: {
        prompt: string;
        reference_urls?: string[];
        reference_mode?: string;
        model?: string;
        ratio?: string;
        resolution?: string;
        duration_sec?: number;
        mention_elements?: string[];
        auto_submit?: boolean;
    };
    status: JobStatus;
};