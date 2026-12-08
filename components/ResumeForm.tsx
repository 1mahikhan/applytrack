"use client";

import { useActionState } from "react";
import { uploadResume, type ResumeState } from "@/app/resume/actions";

export default function ResumeForm() {
    const [state, formAction, pending] = useActionState<ResumeState, FormData>(uploadResume, { error: "", message: "" });

    return (
        <form action={formAction} className="space-y-4">
            <div>
                <label htmlFor="resume" className="block text-sm font-medium mb-1">Resume (PDF, max 2 MB)</label>
                <input
                    id="resume"
                    name="resume"
                    type="file"
                    accept="application/pdf,.pdf"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-black"
                />
            </div>

            {state.error && <p className="text-sm text-red-600">{state.error}</p>}
            {state.message && <p className="text-sm text-green-700">{state.message}</p>}

            <button
                type="submit"
                disabled={pending}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-medium py-2 rounded-lg"
            >
                {pending ? "Uploading..." : "Upload resume"}
            </button>
        </form>
    );
}
