// must match EMBED_DIMENSIONS in service/gemini.py and vector(768) in the schema
export const embeddingSize = 768;

export function isEmbedding(value: unknown): value is number[] {
    return Array.isArray(value)
        && value.length === embeddingSize
        && value.every((item) => typeof item === "number" && Number.isFinite(item));
}

// pgvector reads a vector from text like [0.1,0.2,0.3]
export function toVectorText(vector: number[]) {
    return `[${vector.join(",")}]`;
}

// cosine similarity is -1 to 1, the page shows 0 to 100 like the python service does
export function similarityToScore(similarity: number) {
    return Math.round(Math.max(0, Math.min(1, similarity)) * 100);
}
