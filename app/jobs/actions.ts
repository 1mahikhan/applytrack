"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export type FormState = {
    error: string;
};

function getText(formData: FormData, name: string) {
    const value = formData.get(name);
    return typeof value === "string" ? value.trim() : "";
}

export async function createJob(prevState: FormState, formData: FormData): Promise<FormState> {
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
