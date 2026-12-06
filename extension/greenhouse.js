import { cleanText, findBlockText, findText } from "./text.js";

// job-boards.greenhouse.io is the newer layout, boards.greenhouse.io the older one
const titleSelectors = [".job__title h1", "h1.app-title", "h1"];
const companySelectors = ["#header .company-name"];
const locationSelectors = [".job__location", "#header .location"];
const descriptionSelectors = [".job__description", "#content"];

export function isGreenhouseJobPage(pageUrl) {
    const url = new URL(pageUrl);
    const isBoard = url.hostname === "boards.greenhouse.io" || url.hostname === "job-boards.greenhouse.io";
    return isBoard && url.pathname.includes("/jobs/");
}

// the newer layout has no company text, but the tab title is "Job Application for X at Company"
function companyFromTitle(doc) {
    const match = doc.title.match(/^Job Application for .+ at (.+)$/);
    return match ? cleanText(match[1]) : "";
}

// last resort: the board name in the link, like /acme/jobs/123
function companyFromUrl(url) {
    return url.pathname.split("/")[1] ?? "";
}

export function readGreenhouseJob(doc, pageUrl) {
    const url = new URL(pageUrl);
    const companyText = findText(doc, companySelectors).replace(/^at\s+/i, "");

    return {
        title: findText(doc, titleSelectors),
        company: companyText || companyFromTitle(doc) || companyFromUrl(url),
        location: findText(doc, locationSelectors),
        url: url.origin + url.pathname,
        description: findBlockText(doc, descriptionSelectors),
    };
}
