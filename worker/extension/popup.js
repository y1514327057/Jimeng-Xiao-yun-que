/* global chrome */

const promptInput = document.getElementById("prompt");
const runButton = document.getElementById("run");
const status = document.getElementById("status");


runButton.addEventListener("click", async () => {
    status.textContent = "发送中...";
    const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
    });
    if (!tab?.id) {
        status.textContent = "没有找到当前页面";
        return;
    }
    chrome.tabs.sendMessage(
        tab.id,
        {
            type: "RUN_PROMPT",
            prompt: promptInput.value.trim(),
        },
        (response) => {
            if (chrome.runtime.lastError) {
                status.textContent = chrome.runtime.lastError.message;
                return;
            }
            status.textContent = response?.ok ? "page received" : "send failed";
        },
    )
})