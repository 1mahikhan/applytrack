import { findBlockText, findText } from "./text.js";

// logged in pages first, then the public job page you see when logged out
const titleSelectors = [
    ".job-details-jobs-unified-top-card__job-title",
    ".jobs-unified-top-card__job-title",
    "h1.top-card-layout__title",
];
const companySelectors = [
    ".job-details-jobs-unified-top-card__company-name",
    ".jobs-unified-top-card__company-name",
    ".topcard__org-name-link",
];
const locationSelectors = [
    ".job-details-jobs-unified-top-card__primary-description-container .tvm__text",
    ".topcard__flavor--bullet",
];
const descriptionSelectors = ["#job-details", ".jobs-description__content", ".show-more-less-html__markup"];

export function isLinkedInJobPage(pageUrl) {
    const url = new URL(pageUrl);
    return url.hostname.endsWith("linkedin.com") && url.pathname.startsWith("/jobs/");
}

// the search page shows the open job in a side pane and keeps its id in ?currentJobId=
export function linkedInJobUrl(pageUrl) {
    const url = new URL(pageUrl);
    const viewMatch = url.pathname.match(/\/jobs\/view\/(\d+)/);
    const jobId = viewMatch ? viewMatch[1] : url.searchParams.get("currentJobId");
    if (!jobId) {
        return url.origin + url.pathname;
    }
    return `https://www.linkedin.com/jobs/view/${jobId}/`;
}

export function readLinkedInJob(doc, pageUrl) {
    return {
        title: findText(doc, titleSelectors),
        company: findText(doc, companySelectors),
        location: findText(doc, locationSelectors),
        url: linkedInJobUrl(pageUrl),
        description: findBlockText(doc, descriptionSelectors),
    };
}
