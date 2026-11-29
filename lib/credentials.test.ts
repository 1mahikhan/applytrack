import { describe, expect, it } from "vitest";
import { checkSignup, normalizeEmail } from "@/lib/credentials";

describe("normalizeEmail", () => {
    it("trims and lowercases", () => {
        expect(normalizeEmail("  Mahi@Example.COM ")).toBe("mahi@example.com");
    });
});

describe("checkSignup", () => {
    it("accepts a normal email and password", () => {
        expect(checkSignup("student@school.edu", "goodpassword")).toBe("");
    });

    it("rejects a bad email", () => {
        expect(checkSignup("not-an-email", "goodpassword")).not.toBe("");
        expect(checkSignup("a@b", "goodpassword")).not.toBe("");
    });

    it("rejects short and very long passwords", () => {
        expect(checkSignup("student@school.edu", "short")).not.toBe("");
        expect(checkSignup("student@school.edu", "x".repeat(73))).not.toBe("");
    });
});
