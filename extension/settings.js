export const defaultAppUrl = "http://localhost:3000";

export async function getAppUrl() {
    const saved = await chrome.storage.sync.get("appUrl");
    return saved.appUrl || defaultAppUrl;
}
