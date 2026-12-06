// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { isGreenhouseJobPage, readGreenhouseJob } from "./greenhouse.js";

function makeDoc(html) {
    return new DOMParser().parseFromString(html, "text/html");
}

const newBoardPage = `
<html><head><title>Job Application for Backend Engineer at Initech</title></head>
<body>
  <div class="job__header">
    <div class="job__title"><h1 class="section-header">Backend Engineer</h1></div>
    <div class="job__location"><div>Remote, US</div></div>
  </div>
  <div class="job__description body">
    <p>We move money.</p>
    <p><strong>What you will do</strong></p>
    <ul><li>Design APIs</li></ul>
  </div>
</body></html>`;

const oldBoardPage = `
<div id="header">
  <h1 class="app-title">Product Designer</h1>
  <span class="company-name">at Hooli</span>
  <div class="location">San Francisco, CA</div>
</div>
<div id="content"><p>Design the product.</p></div>`;

describe("isGreenhouseJobPage", () => {
    it("matches job pages on both board sites", () => {
        expect(isGreenhouseJobPage("https://job-boards.greenhouse.io/initech/jobs/123")).toBe(true);
        expect(isGreenhouseJobPage("https://boards.greenhouse.io/hooli/jobs/456?gh_src=abc")).toBe(true);
        expect(isGreenhouseJobPage("https://boards.greenhouse.io/hooli")).toBe(false);
        expect(isGreenhouseJobPage("https://greenhouse.io.example.com/x/jobs/1")).toBe(false);
    });
});

describe("readGreenhouseJob", () => {
    it("reads the newer job-boards layout", () => {
        const job = readGreenhouseJob(makeDoc(newBoardPage), "https://job-boards.greenhouse.io/initech/jobs/123?gh_src=abc");
        expect(job.title).toBe("Backend Engineer");
        expect(job.company).toBe("Initech");
        expect(job.location).toBe("Remote, US");
        expect(job.url).toBe("https://job-boards.greenhouse.io/initech/jobs/123");
        expect(job.description).toBe("We move money.\n\nWhat you will do\n\n- Design APIs");
    });

    it("reads the older boards layout", () => {
        const job = readGreenhouseJob(makeDoc(oldBoardPage), "https://boards.greenhouse.io/hooli/jobs/456");
        expect(job.title).toBe("Product Designer");
        expect(job.company).toBe("Hooli");
        expect(job.location).toBe("San Francisco, CA");
        expect(job.description).toBe("Design the product.");
    });

    it("falls back to the board name in the link for the company", () => {
        const job = readGreenhouseJob(makeDoc("<h1>Intern</h1>"), "https://job-boards.greenhouse.io/umbrella/jobs/9");
        expect(job.company).toBe("umbrella");
    });
});
