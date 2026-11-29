import { describe, expect, it } from "vitest";
import { getAppliedAt, groupByStatus, isStatus } from "@/lib/status";

describe("isStatus", () => {
    it("accepts the five statuses", () => {
        expect(isStatus("SAVED")).toBe(true);
        expect(isStatus("REJECTED")).toBe(true);
    });

    it("rejects anything else", () => {
        expect(isStatus("saved")).toBe(false);
        expect(isStatus("HIRED")).toBe(false);
        expect(isStatus(null)).toBe(false);
    });
});

describe("getAppliedAt", () => {
    const now = new Date("2026-11-29T12:00:00Z");
    const earlier = new Date("2026-11-20T12:00:00Z");

    it("sets the date the first time a job leaves Saved", () => {
        expect(getAppliedAt("APPLIED", null, now)).toEqual(now);
        expect(getAppliedAt("INTERVIEW", null, now)).toEqual(now);
    });

    it("keeps the old date when the job moves again", () => {
        expect(getAppliedAt("INTERVIEW", earlier, now)).toEqual(earlier);
        expect(getAppliedAt("SAVED", earlier, now)).toEqual(earlier);
    });

    it("stays empty while the job is only saved", () => {
        expect(getAppliedAt("SAVED", null, now)).toBeNull();
    });
});

describe("groupByStatus", () => {
    it("puts every job in its column and keeps the order", () => {
        const jobs = [
            { id: "a", status: "APPLIED" as const },
            { id: "b", status: "SAVED" as const },
            { id: "c", status: "APPLIED" as const },
        ];
        const groups = groupByStatus(jobs);

        expect(groups.APPLIED.map((job) => job.id)).toEqual(["a", "c"]);
        expect(groups.SAVED.map((job) => job.id)).toEqual(["b"]);
        expect(groups.OFFER).toEqual([]);
    });
});
