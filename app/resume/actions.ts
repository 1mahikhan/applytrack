"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { readResumeText } from "@/lib/matchservice";
import { checkResumeFile } from "@/lib/resume";

export type ResumeState = {
    error: string;
    message: string;
};

export async function uploadResume(prevState: ResumeState, formData: FormData): Promise<ResumeState> {
    const user = await requireUser();
    const file = formData.get("resume");
    if (!(file instanceof File)) {
        return { error: "Pick your resume PDF first.", message: "" };
    }

    const fileError = checkResumeFile(file.name, file.type, file.size);
    if (fileError !== "") {
        return { error: fileError, message: "" };
    }

    const { text, error } = await readResumeText(file);
    if (error !== "") {
        return { error, message: "" };
    }

    // one resume per user, a new upload replaces the old one
    await db.$transaction([
        db.resume.deleteMany({ where: { userId: user.id } }),
        db.resume.create({ data: { userId: user.id, name: file.name.slice(0, 200), text } }),
    ]);

    revalidatePath("/resume");
    return { error: "", message: "Resume saved." };
}
