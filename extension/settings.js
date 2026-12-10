// the live app. to use a local copy, enter http://localhost:3000 on the options page
export const defaultAppUrl = "https://applytrack-phi-smoky.vercel.app";

export async function getAppUrl() {
    const saved = await chrome.storage.sync.get("appUrl");
    return saved.appUrl || defaultAppUrl;
}
