"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { checkJob, type JobInput } from "@/lib/jobinput";
import { addJob } from "@/lib/jobs";
import { getBulletSuggestions, type Bullet } from "@/lib/matchservice";
import { getAppliedAt, isStatus } from "@/lib/status";

export type FormState = {
    error: string;
};

export type BulletState = {
    bullets: Bullet[];
    error: string;
};

function getText(formData: FormData, name: string) {
    const value = formData.get(name);
    return typeof value === "string" ? value.trim() : "";
}

export async function createJob(prevState: FormState, formData: FormData): Promise<FormState> {
    const user = await requireUser();
    const job: JobInput = {
        title: getText(formData, "title"),
        company: getText(formData, "company"),
        location: getText(formData, "location"),
        url: getText(formData, "url"),
        description: getText(formData, "description"),
    };

    const error = checkJob(job);
    if (error !== "") {
        return { error };
    }

    await addJob(user.id, job);

    revalidatePath("/");
    redirect("/");
}

export async function updateStatus(formData: FormData) {
    const user = await requireUser();
    const jobId = getText(formData, "jobId");
    const status = getText(formData, "status");

    if (jobId === "" || !isStatus(status)) {
        return;
    }

    const job = await db.job.findFirst({
        where: { id: jobId, userId: user.id },
        include: { application: true },
    });
    if (!job) {
        return;
    }

    const appliedAt = getAppliedAt(status, job.application?.appliedAt ?? null, new Date());

    await db.application.upsert({
        where: { jobId },
        update: { status, appliedAt },
        create: { jobId, status, appliedAt },
    });

    revalidatePath("/");
}

export async function suggestBullets(prevState: BulletState, formData: FormData): Promise<BulletState> {
    const user = await requireUser();
    const jobId = getText(formData, "jobId");

    const job = await db.job.findFirst({ where: { id: jobId, userId: user.id } });
    const resume = await db.resume.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
    if (!job?.description || !resume) {
        return { bullets: [], error: "This needs your resume and a job description." };
    }

    return getBulletSuggestions(resume.text, job.description);
}
