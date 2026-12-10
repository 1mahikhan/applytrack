import "server-only";
import { db } from "@/lib/db";
import { getEmbedding } from "@/lib/matchservice";
import { similarityToScore, toVectorText } from "@/lib/vectors";

export type ClosestJob = {
    id: string;
    title: string;
    company: string;
    score: number;
};

// all of these give up quietly when the service or the gemini key is missing,
// the job page then falls back to the tf-idf score from the service
export async function saveJobEmbedding(jobId: string, description: string) {
    const vector = await getEmbedding(description);
    if (!vector) {
        return false;
    }
    await db.$executeRaw`UPDATE "Job" SET "embedding" = ${toVectorText(vector)}::vector WHERE "id" = ${jobId}`;
    return true;
}

export async function saveResumeEmbedding(resumeId: string, text: string) {
    const vector = await getEmbedding(text);
    if (!vector) {
        return false;
    }
    await db.$executeRaw`UPDATE "Resume" SET "embedding" = ${toVectorText(vector)}::vector WHERE "id" = ${resumeId}`;
    return true;
}

async function hasEmbeddings(jobId: string, resumeId: string) {
    const rows = await db.$queryRaw<{ job: boolean | null; resume: boolean | null }[]>`
        SELECT
            (SELECT "embedding" IS NOT NULL FROM "Job" WHERE "id" = ${jobId}) AS "job",
            (SELECT "embedding" IS NOT NULL FROM "Resume" WHERE "id" = ${resumeId}) AS "resume"`;
    return { job: rows[0]?.job === true, resume: rows[0]?.resume === true };
}

// <=> is pgvector's cosine distance, so 1 minus it is the cosine similarity
export async function getVectorScore(
    job: { id: string; description: string },
    resume: { id: string; text: string },
) {
    const ready = await hasEmbeddings(job.id, resume.id);
    const jobReady = ready.job || await saveJobEmbedding(job.id, job.description);
    const resumeReady = ready.resume || await saveResumeEmbedding(resume.id, resume.text);
    if (!jobReady || !resumeReady) {
        return null;
    }

    const rows = await db.$queryRaw<{ similarity: number }[]>`
        SELECT 1 - (j."embedding" <=> r."embedding") AS "similarity"
        FROM "Job" j, "Resume" r
        WHERE j."id" = ${job.id} AND r."id" = ${resume.id}`;
    if (rows.length === 0) {
        return null;
    }
    return similarityToScore(Number(rows[0].similarity));
}

// nearest neighbour search over the user's saved jobs, closest to the resume first
export async function getClosestJobs(userId: string, resumeId: string, limit = 5): Promise<ClosestJob[]> {
    const rows = await db.$queryRaw<{ id: string; title: string; company: string; similarity: number }[]>`
        SELECT j."id", j."title", j."company", 1 - (j."embedding" <=> r."embedding") AS "similarity"
        FROM "Job" j
        JOIN "Resume" r ON r."id" = ${resumeId} AND r."userId" = ${userId}
        WHERE j."userId" = ${userId} AND j."embedding" IS NOT NULL AND r."embedding" IS NOT NULL
        ORDER BY j."embedding" <=> r."embedding"
        LIMIT ${limit}`;
    return rows.map((row) => ({
        id: row.id,
        title: row.title,
        company: row.company,
        score: similarityToScore(Number(row.similarity)),
    }));
}
