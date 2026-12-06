// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { isLinkedInJobPage, linkedInJobUrl, readLinkedInJob } from "./linkedin.js";

function makeDoc(html) {
    return new DOMParser().parseFromString(html, "text/html");
}

const jobViewPage = `
<main>
  <div class="job-details-jobs-unified-top-card__company-name"><a href="/company/acme">Acme Corp</a></div>
  <div class="job-details-jobs-unified-top-card__job-title"><h1><a href="/jobs/view/4012345678/">Software Engineering Intern</a></h1></div>
  <div class="job-details-jobs-unified-top-card__primary-description-container">
    <span class="tvm__text">New York, NY</span> <span class="tvm__text">2 days ago</span>
  </div>
  <article class="jobs-description__container">
    <div id="job-details">
      <h2>About the job</h2>
      <p>You will build   tools for our users.</p>
      <ul><li>Write TypeScript</li><li>Ship features</li></ul>
    </div>
  </article>
</main>`;

const publicPage = `
<section class="top-card-layout">
  <h1 class="top-card-layout__title">Data Analyst</h1>
  <a class="topcard__org-name-link" href="#">  Globex  </a>
  <span class="topcard__flavor--bullet">Boston, MA</span>
</section>
<div class="show-more-less-html__markup"><p>Analyze data.</p></div>`;

describe("isLinkedInJobPage", () => {
    it("matches job pages only", () => {
        expect(isLinkedInJobPage("https://www.linkedin.com/jobs/view/4012345678/")).toBe(true);
        expect(isLinkedInJobPage("https://www.linkedin.com/jobs/search/?currentJobId=1")).toBe(true);
        expect(isLinkedInJobPage("https://www.linkedin.com/feed/")).toBe(false);
        expect(isLinkedInJobPage("https://example.com/jobs/view/1")).toBe(false);
    });
});

describe("linkedInJobUrl", () => {
    it("drops tracking parameters from a job link", () => {
        expect(linkedInJobUrl("https://www.linkedin.com/jobs/view/4012345678/?refId=abc&trk=xyz"))
            .toBe("https://www.linkedin.com/jobs/view/4012345678/");
    });

    it("uses the open job in the search side pane", () => {
        expect(linkedInJobUrl("https://www.linkedin.com/jobs/search/?currentJobId=4099&keywords=intern"))
            .toBe("https://www.linkedin.com/jobs/view/4099/");
        expect(linkedInJobUrl("https://www.linkedin.com/jobs/collections/recommended/?currentJobId=55"))
            .toBe("https://www.linkedin.com/jobs/view/55/");
    });
});

describe("readLinkedInJob", () => {
    it("reads a job view page", () => {
        const job = readLinkedInJob(makeDoc(jobViewPage), "https://www.linkedin.com/jobs/view/4012345678/");
        expect(job.title).toBe("Software Engineering Intern");
        expect(job.company).toBe("Acme Corp");
        expect(job.location).toBe("New York, NY");
        expect(job.url).toBe("https://www.linkedin.com/jobs/view/4012345678/");
        expect(job.description).toBe(
            "About the job\n\nYou will build tools for our users.\n\n- Write TypeScript\n- Ship features",
        );
    });

    it("reads the search page side pane", () => {
        const job = readLinkedInJob(makeDoc(jobViewPage), "https://www.linkedin.com/jobs/search/?currentJobId=4012345678");
        expect(job.title).toBe("Software Engineering Intern");
        expect(job.url).toBe("https://www.linkedin.com/jobs/view/4012345678/");
    });

    it("reads the public page you see when logged out", () => {
        const job = readLinkedInJob(makeDoc(publicPage), "https://www.linkedin.com/jobs/view/data-analyst-at-globex-777/");
        expect(job.title).toBe("Data Analyst");
        expect(job.company).toBe("Globex");
        expect(job.location).toBe("Boston, MA");
        expect(job.description).toBe("Analyze data.");
    });

    it("returns empty text when the page has no job", () => {
        const job = readLinkedInJob(makeDoc("<p>Loading...</p>"), "https://www.linkedin.com/jobs/search/");
        expect(job.title).toBe("");
        expect(job.company).toBe("");
    });
});
