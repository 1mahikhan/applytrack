import Link from "next/link";
import StatusSelect from "@/components/StatusSelect";
import { groupByStatus, statuses, statusLabels, type Status } from "@/lib/status";

export type BoardJob = {
    id: string;
    title: string;
    company: string;
    location: string | null;
    status: Status;
    appliedAt: Date | null;
};

const columnColors: Record<Status, string> = {
    SAVED: "border-gray-300",
    APPLIED: "border-blue-400",
    INTERVIEW: "border-yellow-400",
    OFFER: "border-green-500",
    REJECTED: "border-red-400",
};

function formatDate(date: Date) {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function StatusBoard({ jobs }: { jobs: BoardJob[] }) {
    const columns = groupByStatus(jobs);

    return (
        <div className="grid gap-4 md:grid-cols-5">
            {statuses.map((status) => (
                <section key={status} className={`bg-gray-100 rounded-xl p-3 border-t-4 ${columnColors[status]}`}>
                    <h2 className="font-semibold mb-3">
                        {statusLabels[status]} <span className="text-gray-500">{columns[status].length}</span>
                    </h2>

                    <ul className="space-y-3">
                        {columns[status].map((job) => (
                            <li key={job.id} className="bg-white rounded-lg p-3 shadow-sm space-y-2">
                                <div>
                                    <Link href={`/jobs/${job.id}`} className="font-semibold hover:text-indigo-600 hover:underline">
                                        {job.title}
                                    </Link>
                                    <p className="text-sm text-gray-600">
                                        {job.company}{job.location && ` · ${job.location}`}
                                    </p>
                                    {job.appliedAt && (
                                        <p className="text-xs text-gray-500">Applied {formatDate(job.appliedAt)}</p>
                                    )}
                                </div>
                                <StatusSelect jobId={job.id} status={job.status} />
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}
