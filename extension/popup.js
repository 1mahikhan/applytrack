import { isGreenhouseJobPage, readGreenhouseJob } from "./greenhouse.js";
import { isLinkedInJobPage, readLinkedInJob } from "./linkedin.js";

const jobBox = document.getElementById("job");
const message = document.getElementById("message");

function showMessage(text) {
    message.textContent = text;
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
}

start().catch((error) => showMessage("Something went wrong: " + error.message));
