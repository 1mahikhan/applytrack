"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAppliedAt, isStatus } from "@/lib/status";

export type FormState = {
    error: string;
};

function getText(formData: FormData, name: string) {
    const value = formData.get(name);
    return typeof value === "string" ? value.trim() : "";
}

export async function createJob(prevState: FormState, formData: FormData): Promise<FormState> {
    const user = await requireUser();
    const title = getText(formData, "title");
    const company = getText(formData, "company");
    const location = getText(formData, "location");
    const url = getText(formData, "url");
    const description = getText(formData, "description");

    if (title === "" || company === "") {
        return { error: "Job title and company are required." };
    }
    if (url !== "" && !url.startsWith("http")) {
        return { error: "The job link should start with http:// or https://" };
    }

    await db.job.create({
        data: {
            userId: user.id,
            title,
            company,
            location: location || null,
            url: url || null,
            description: description || null,
            application: { create: { status: "SAVED" } },
        },
    });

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
