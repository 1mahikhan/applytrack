"use client";

import { useActionState } from "react";
import { createJob, type FormState } from "@/app/jobs/actions";

const inputClass = "w-full border border-gray-300 rounded-lg px-3 py-2 text-black";

export default function JobForm() {
    const [state, formAction, pending] = useActionState<FormState, FormData>(createJob, { error: "" });

    return (
        <form action={formAction} className="space-y-4">
            <div>
                <label htmlFor="title" className="block text-sm font-medium mb-1">Job title *</label>
                <input id="title" name="title" className={inputClass} placeholder="Software Engineering Intern" />
            </div>
            <div>
                <label htmlFor="company" className="block text-sm font-medium mb-1">Company *</label>
                <input id="company" name="company" className={inputClass} placeholder="Acme Corp" />
            </div>
            <div>
                <label htmlFor="location" className="block text-sm font-medium mb-1">Location</label>
                <input id="location" name="location" className={inputClass} placeholder="New York, NY" />
            </div>
            <div>
                <label htmlFor="url" className="block text-sm font-medium mb-1">Job posting link</label>
                <input id="url" name="url" className={inputClass} placeholder="https://..." />
            </div>
            <div>
                <label htmlFor="description" className="block text-sm font-medium mb-1">Job description</label>
                <textarea id="description" name="description" rows={6} className={inputClass} placeholder="Paste the description here" />
            </div>

            {state.error && <p className="text-sm text-red-600">{state.error}</p>}

            <button
                type="submit"
                disabled={pending}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-medium py-2 rounded-lg"
            >
                {pending ? "Saving..." : "Save job"}
            </button>
        </form>
    );
}
