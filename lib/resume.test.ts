import { describe, expect, it } from "vitest";
import { checkResumeFile, maxResumeBytes } from "@/lib/resume";

describe("checkResumeFile", () => {
    it("accepts a normal PDF", () => {
        expect(checkResumeFile("resume.pdf", "application/pdf", 50000)).toBe("");
        expect(checkResumeFile("Resume.PDF", "", 50000)).toBe("");
    });

    it("needs a file", () => {
        expect(checkResumeFile("", "", 0)).not.toBe("");
    });

    it("rejects other file types", () => {
        expect(checkResumeFile("resume.docx", "application/msword", 50000)).toBe("Upload your resume as a PDF.");
    });

    it("rejects files over the limit", () => {
        expect(checkResumeFile("resume.pdf", "application/pdf", maxResumeBytes + 1)).not.toBe("");
        expect(checkResumeFile("resume.pdf", "application/pdf", maxResumeBytes)).toBe("");
    });
});
