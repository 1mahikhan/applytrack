import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getBulletSuggestions, getEmbedding, getMatchScore, getMissingSkills, readResumeText } from "@/lib/matchservice";
import { embeddingSize } from "@/lib/vectors";

function answerWith(status: number, body: unknown) {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(body, { status })));
}

beforeEach(() => {
    vi.stubEnv("MATCH_SERVICE_URL", "http://localhost:8000");
});

afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
});

describe("getMatchScore", () => {
    it("returns the score and the method", async () => {
        answerWith(200, { score: 72, method: "tfidf" });
        expect(await getMatchScore("resume", "job")).toEqual({ score: 72, method: "tfidf" });
    });

    it("returns null when the service is down", async () => {
        vi.stubGlobal("fetch", vi.fn(async () => {
            throw new TypeError("fetch failed");
        }));
        expect(await getMatchScore("resume", "job")).toBeNull();
    });

    it("returns null when the url isn't set", async () => {
        vi.stubEnv("MATCH_SERVICE_URL", "");
        answerWith(200, { score: 72, method: "tfidf" });
        expect(await getMatchScore("resume", "job")).toBeNull();
    });

    it("returns null for an error or a strange answer", async () => {
        answerWith(500, { detail: "Internal Server Error" });
        expect(await getMatchScore("resume", "job")).toBeNull();
        answerWith(200, { score: "high" });
        expect(await getMatchScore("resume", "job")).toBeNull();
    });
});

describe("readResumeText", () => {
    const file = new File(["%PDF-1.4"], "resume.pdf", { type: "application/pdf" });

    it("returns the text from the service", async () => {
        answerWith(200, { text: "Python developer" });
        expect(await readResumeText(file)).toEqual({ text: "Python developer", error: "" });
    });

    it("passes on the service's error message", async () => {
        answerWith(422, { detail: "Could not read that PDF." });
        expect(await readResumeText(file)).toEqual({ text: "", error: "Could not read that PDF." });
    });
});

describe("getMissingSkills", () => {
    it("returns matched and missing skills", async () => {
        answerWith(200, { matched: ["Python"], missing: ["Docker"] });
        expect(await getMissingSkills("resume", "job")).toEqual({ matched: ["Python"], missing: ["Docker"] });
    });

    it("returns null when the service is down", async () => {
        answerWith(502, null);
        expect(await getMissingSkills("resume", "job")).toBeNull();
    });
});

describe("getBulletSuggestions", () => {
    it("returns the bullets", async () => {
        answerWith(200, { bullets: [{ text: "Built an API", reason: "Shows APIs" }, { bad: true }] });
        expect(await getBulletSuggestions("resume", "job")).toEqual({
            bullets: [{ text: "Built an API", reason: "Shows APIs" }],
            error: "",
        });
    });

    it("explains when there is no Gemini key", async () => {
        answerWith(503, { detail: "Bullet suggestions need GEMINI_API_KEY." });
        expect(await getBulletSuggestions("resume", "job")).toEqual({
            bullets: [],
            error: "Bullet suggestions need GEMINI_API_KEY.",
        });
    });
});

describe("getEmbedding", () => {
    it("returns the vector", async () => {
        const vector = new Array(embeddingSize).fill(0.25);
        answerWith(200, { vector });
        expect(await getEmbedding("Python developer")).toEqual(vector);
    });

    it("returns null without a gemini key or for a vector of the wrong size", async () => {
        answerWith(503, { detail: "Embeddings need GEMINI_API_KEY." });
        expect(await getEmbedding("Python developer")).toBeNull();
        answerWith(200, { vector: [0.1, 0.2] });
        expect(await getEmbedding("Python developer")).toBeNull();
    });
});
