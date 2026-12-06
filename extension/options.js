import { getAppUrl } from "./settings.js";

const form = document.getElementById("settings");
const input = document.getElementById("app-url");
const status = document.getElementById("status");

function readOrigin(text) {
    try {
        const url = new URL(text.trim());
        if (url.protocol !== "http:" && url.protocol !== "https:") {
            return "";
        }
        return url.origin;
    } catch {
        return "";
    }
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const origin = readOrigin(input.value);
    if (origin === "") {
        status.textContent = "Enter a full address like http://localhost:3000";
        return;
    }

    // chrome only sends the login cookie to sites the extension has permission for
    const allowed = await chrome.permissions.request({ origins: [origin + "/*"] });
    if (!allowed) {
        status.textContent = "Chrome didn't give the extension access to that site.";
        return;
    }

    await chrome.storage.sync.set({ appUrl: origin });
    input.value = origin;
    status.textContent = "Saved.";
});

input.value = await getAppUrl();
