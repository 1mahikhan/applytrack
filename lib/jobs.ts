import "server-only";
import { after } from "next/server";
import { db } from "@/lib/db";
import { saveJobEmbedding } from "@/lib/embeddings";
import type { JobInput } from "@/lib/jobinput";

// used by the add-job form and the extension api, so both save jobs the same way
export async function addJob(userId: string, job: JobInput) {
    const saved = await db.job.create({
        data: {
            userId,
            title: job.title,
            company: job.company,
            location: job.location || null,
            url: job.url || null,
            description: job.description || null,
            application: { create: { status: "SAVED" } },
        },
    });

    // the embedding waits on the match service, which can be asleep, so it runs after the reply
    // instead of making the extension wait. the job page makes it later if this one fails
    const description = job.description;
    if (description) {
        after(() => saveJobEmbedding(saved.id, description).catch(() => false));
    }
    return saved;
}
