import { describe, expect, it } from "vitest";
import { embeddingSize, isEmbedding, similarityToScore, toVectorText } from "@/lib/vectors";

describe("isEmbedding", () => {
    it("accepts a full list of numbers", () => {
        expect(isEmbedding(new Array(embeddingSize).fill(0.1))).toBe(true);
    });

    it("rejects the wrong size, text and broken numbers", () => {
        expect(isEmbedding([0.1, 0.2])).toBe(false);
        expect(isEmbedding(new Array(embeddingSize).fill("0.1"))).toBe(false);
        expect(isEmbedding(new Array(embeddingSize).fill(Number.NaN))).toBe(false);
        expect(isEmbedding(null)).toBe(false);
    });
});

describe("toVectorText", () => {
    it("writes the pgvector text format", () => {
        expect(toVectorText([0.5, -1, 2])).toBe("[0.5,-1,2]");
    });
});

describe("similarityToScore", () => {
    it("turns a similarity into 0 to 100", () => {
        expect(similarityToScore(0.734)).toBe(73);
        expect(similarityToScore(1)).toBe(100);
    });

    it("never goes below 0 or above 100", () => {
        expect(similarityToScore(-0.4)).toBe(0);
        expect(similarityToScore(1.2)).toBe(100);
    });
});
