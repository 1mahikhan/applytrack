import { describe, expect, it } from "vitest";
import { countByStatus, daysAgo, isAdmin } from "@/lib/stats";

describe("isAdmin", () => {
    it("finds the email in the list", () => {
        expect(isAdmin("me@school.edu", "me@school.edu")).toBe(true);
        expect(isAdmin("me@school.edu", "friend@school.edu, me@school.edu")).toBe(true);
    });

    it("ignores case and spaces", () => {
        expect(isAdmin("Me@School.edu", " me@school.edu ")).toBe(true);
    });

    it("says no for anyone else", () => {
        expect(isAdmin("other@school.edu", "me@school.edu")).toBe(false);
        expect(isAdmin("me@school.edu.au", "me@school.edu")).toBe(false);
    });

    it("says no when the list is empty or missing", () => {
        expect(isAdmin("me@school.edu", undefined)).toBe(false);
        expect(isAdmin("me@school.edu", "")).toBe(false);
        expect(isAdmin("", " , ")).toBe(false);
    });
});

describe("daysAgo", () => {
    it("goes back whole days", () => {
        const now = new Date("2026-12-07T12:00:00Z");
        expect(daysAgo(7, now)).toEqual(new Date("2026-11-30T12:00:00Z"));
    });
});

describe("countByStatus", () => {
    it("lists every status in board order, with 0 for missing ones", () => {
        const counts = countByStatus([
            { status: "OFFER", count: 1 },
            { status: "SAVED", count: 4 },
        ]);

        expect(counts).toEqual([
            { status: "SAVED", count: 4 },
            { status: "APPLIED", count: 0 },
            { status: "INTERVIEW", count: 0 },
            { status: "OFFER", count: 1 },
            { status: "REJECTED", count: 0 },
        ]);
    });

    it("works with no jobs at all", () => {
        expect(countByStatus([]).every((row) => row.count === 0)).toBe(true);
    });
});
