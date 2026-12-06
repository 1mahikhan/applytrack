import "server-only";
import { db } from "@/lib/db";
import type { JobInput } from "@/lib/jobinput";

// used by the add-job form and the extension api, so both save jobs the same way
export function addJob(userId: string, job: JobInput) {
    return db.job.create({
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
}
