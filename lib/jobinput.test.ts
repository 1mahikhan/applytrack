import { describe, expect, it } from "vitest";
import { checkJob, maxLengths, readJob } from "@/lib/jobinput";

const goodJob = {
    title: "Software Engineering Intern",
    company: "Acme Corp",
    url: "https://boards.greenhouse.io/acme/jobs/123",
    description: "Build things.",
};

describe("readJob", () => {
    it("accepts a normal job and trims the text", () => {
        const { job, error } = readJob({ ...goodJob, title: "  Intern  " });
        expect(error).toBe("");
        expect(job.title).toBe("Intern");
        expect(job.location).toBe("");
    });

    it("rejects a body that isn't an object", () => {
        expect(readJob(null).error).not.toBe("");
        expect(readJob("a job").error).not.toBe("");
        expect(readJob([goodJob]).error).not.toBe("");
    });

    it("rejects fields that aren't text", () => {
        expect(readJob({ ...goodJob, title: 42 }).error).toBe("The title must be text.");
        expect(readJob({ ...goodJob, description: { html: "<p>" } }).error).not.toBe("");
    });

    it("needs a title and a company", () => {
        expect(readJob({ ...goodJob, title: "" }).error).not.toBe("");
        expect(readJob({ ...goodJob, company: "   " }).error).not.toBe("");
    });

    it("only allows http and https links", () => {
        expect(readJob({ ...goodJob, url: "http://example.com/job" }).error).toBe("");
        expect(readJob({ ...goodJob, url: "javascript:alert(1)" }).error).not.toBe("");
        expect(readJob({ ...goodJob, url: "not a link" }).error).not.toBe("");
        expect(readJob({ ...goodJob, url: "" }).error).toBe("");
    });
});

describe("checkJob", () => {
    it("rejects text that is too long", () => {
        const job = { ...goodJob, location: "", title: "x".repeat(maxLengths.title + 1) };
        expect(checkJob(job)).not.toBe("");
        expect(checkJob({ ...job, title: "x".repeat(maxLengths.title) })).toBe("");
    });
});
