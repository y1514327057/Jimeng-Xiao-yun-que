/* global chrome */
console.log("[Dreamina Worker] content script loaded");



chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log("[Dreamina Worker] received message:", message);

    if (message.type === "RUN_PROMPT") {
        runPromptTask(message.prompt)
            .then((result) => sendResponse(result))
            .catch((error) => {
                sendResponse({
                    ok: false,
                    status: "failed",
                    reason: String(error.message || error),
                });
            });
        return true;
    }
    sendResponse({ ok: false, error: "unknown message type" });
    return true;
})



//输入&&点击生成
function findPromptEditor() {
    return (
        document.querySelector('div.tiptap.ProseMirror[contenteditable="true"]')
    );
}

function fillPrompt(prompt) {
    const editor = findPromptEditor();
    if (!editor) {
        return false;
    }
    editor.focus();

    document.execCommand("selectAll", false);
    document.execCommand("insertText", false, prompt);

    editor.dispatchEvent(
        new InputEvent("input", {
            bubbles: true,
            inputType: "insertText",
            data: prompt,
        }),
    );
    console.log("[Dreamina Worker] prompt filled:", prompt);
    return true;
}

function clickSubmit() {
    const button = document.querySelector('button[class*="submit-button"]');

    if (!button) {
        console.log("[Dreamina Worker] submit button not found");
        return false;
    }

    if (button.disabled) {
        console.log("[Dreamina Worker] submit button disabled");
        return false;
    }

    button.click();
    console.log("[Dreamina Worker] submit clicked");
    return true;
}



//等待逻辑
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}


function getCapcutVideos() {
    return [...document.querySelectorAll("video")]
        .filter((video) => {
            const url = video.currentSrc || video.src;
            return url && url.includes("v16-cc.capcut.com");
        });
}
function isVideoReady(video) {
    const url = video.currentSrc || video.src;

    return (
        url &&
        url.includes("v16-cc.capcut.com") &&
        video.readyState >= 1 &&
        Number.isFinite(video.duration) &&
        video.duration > 0
    );
}


async function waitForNewReadyVideoUrl(beforeUrls, timeoutMs = 10 * 60 * 1000) {
    const startedAt = Date.now();

    while (Date.now() - startedAt < timeoutMs) {
        const videos = getCapcutVideos();

        for (const video of videos.reverse()) {
            const url = video.currentSrc || video.src;

            if (beforeUrls.has(url)) {
                continue;
            }

            if (isVideoReady(video)) {
                console.log("[Dreamina Worker] new ready video url:", url);

                return {
                    ok: true,
                    status: "succeeded",
                    videoUrl: url,
                    duration: video.duration,
                };
            }
        }

        await sleep(3000);
    }

    return {
        ok: false,
        status: "failed",
        reason: "timeout",
    };
}

async function runPromptTask(prompt) {
    console.log("[Dreamina Worker] runPromptTask start:", prompt);
    const beforeUrls = new Set(
        getCapcutVideos().map((video) => video.currentSrc || video.src)
    );
    const filled = fillPrompt(prompt);
    if (!filled) {
        return {
            ok: false,
            status: "failed",
            reason: "prompt_editor_not_found",
        };
    }
    await sleep(500);
    const submitted = clickSubmit();
    if (!submitted) {
        return {
            ok: false,
            status: "failed",
            reason: "submit_button_not_found",
        };
    }

    return await waitForNewReadyVideoUrl(beforeUrls);
}


window.addEventListener("message", async (event) => {
    if (event.source !== window) return;
    if (event.data?.type !== "DREAMINA_RUN_PROMPT") return;
    console.log("[Dreamina Worker] window message:", event.data);
    try {
        const result = await runPromptTask(event.data.prompt);

        window.postMessage({
            type: "DREAMINA_RUN_RESULT",
            result,
        }, "*");
    } catch (error) {
        window.postMessage({
            type: "DREAMINA_RUN_RESULT",
            result: {
                ok: false,
                status: "failed",
                reason: String(error.message || error),
            },
        }, "*");
    }
});