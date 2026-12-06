import { sendJob } from "./api.js";
import { isGreenhouseJobPage, readGreenhouseJob } from "./greenhouse.js";
import { isLinkedInJobPage, readLinkedInJob } from "./linkedin.js";
import { getAppUrl } from "./settings.js";

const jobBox = document.getElementById("job");
const saveButton = document.getElementById("save");
const message = document.getElementById("message");

function showMessage(text, link) {
    message.textContent = text;
    if (link) {
        const anchor = document.createElement("a");
        anchor.href = link.url;
        anchor.target = "_blank";
        anchor.textContent = link.text;
        message.append(" ", anchor);
    }
}

// copy the page's html into the popup, so the readers only need a Document and can be tested
async function readJobFromTab(tab) {
    const [frame] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => document.documentElement.outerHTML,
    });
    const doc = new DOMParser().parseFromString(frame.result, "text/html");

    if (isLinkedInJobPage(tab.url)) {
        return readLinkedInJob(doc, tab.url);
    }
    return readGreenhouseJob(doc, tab.url);
}

async function saveJob(job) {
    saveButton.disabled = true;
    showMessage("Saving...");

    const appUrl = await getAppUrl();
    const result = await sendJob(appUrl, job);

    if (result.status === "saved") {
        showMessage("Saved to your board.", { url: appUrl, text: "Open ApplyTrack" });
        return;
    }
    if (result.status === "logged-out") {
        showMessage("Log in to ApplyTrack first, then try again.", { url: appUrl + "/login", text: "Log in" });
    } else {
        showMessage(result.error);
    }
    saveButton.disabled = false;
}

async function start() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url || !(isLinkedInJobPage(tab.url) || isGreenhouseJobPage(tab.url))) {
        showMessage("Open a job on LinkedIn or Greenhouse first.");
        return;
    }

    const job = await readJobFromTab(tab);
    if (job.title === "" || job.company === "") {
        showMessage("Couldn't find the job on this page. Wait for it to load and open the popup again.");
        return;
    }

    document.getElementById("job-title").textContent = job.title;
    document.getElementById("job-company").textContent = job.company;
    jobBox.hidden = false;
    saveButton.disabled = false;
    saveButton.addEventListener("click", () => saveJob(job));
}

start().catch((error) => showMessage("Something went wrong: " + error.message));
