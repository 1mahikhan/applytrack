"use client";

import { useRef } from "react";
import { updateStatus } from "@/app/jobs/actions";
import { statuses, statusLabels, type Status } from "@/lib/status";

type Props = {
    jobId: string;
    status: Status;
};

export default function StatusSelect({ jobId, status }: Props) {
    const formRef = useRef<HTMLFormElement>(null);

    return (
        <form ref={formRef} action={updateStatus}>
            <input type="hidden" name="jobId" value={jobId} />
            <select
                name="status"
                defaultValue={status}
                onChange={() => formRef.current?.requestSubmit()}
                aria-label="Move to"
                className="w-full text-sm border border-gray-300 rounded-lg px-2 py-1 bg-white"
            >
                {statuses.map((option) => (
                    <option key={option} value={option}>{statusLabels[option]}</option>
                ))}
            </select>
        </form>
    );
}
