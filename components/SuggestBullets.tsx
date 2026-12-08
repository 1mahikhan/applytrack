"use client";

import { useActionState } from "react";
import { suggestBullets, type BulletState } from "@/app/jobs/actions";

export default function SuggestBullets({ jobId }: { jobId: string }) {
    const [state, formAction, pending] = useActionState<BulletState, FormData>(suggestBullets, { bullets: [], error: "" });

    return (
        <div className="space-y-3">
            <form action={formAction}>
                <input type="hidden" name="jobId" value={jobId} />
                <button
                    type="submit"
                    disabled={pending}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-4 py-2 rounded-lg"
                >
                    {pending ? "Thinking..." : "Suggest bullets"}
                </button>
            </form>

            {state.error && <p className="text-sm text-red-600">{state.error}</p>}

            {state.bullets.length > 0 && (
                <ul className="space-y-2">
                    {state.bullets.map((bullet) => (
                        <li key={bullet.text} className="bg-gray-50 rounded-lg p-3">
                            <p>• {bullet.text}</p>
                            {bullet.reason && <p className="text-sm text-gray-500">{bullet.reason}</p>}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
