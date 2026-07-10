import { ApiJob } from "./types";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8080";

type ClaimResponse = {
    job: ApiJob | null;
}

export async function claimJob(): Promise<ApiJob | null> {
    const response = await fetch(`${API_BASE_URL}/worker/jobs/claim`, {
        method: "POST",
        headers: {
            "content-type": "application/json",
        },
    });


    if (!response.ok) {
        const text = await response.text();
        throw new Error(`claim job failed: ${response.status} ${text}`);
    }
    const data = (await response.json()) as ClaimResponse;
    return data.job;
}