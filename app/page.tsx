import Link from "next/link";
import { db } from "@/lib/db";

// always read fresh data, this page changes every time a job is added
export const dynamic = "force-dynamic";

const statusColors: Record<string, string> = {
    SAVED: "bg-gray-100 text-gray-700",
    APPLIED: "bg-blue-100 text-blue-700",
    INTERVIEW: "bg-yellow-100 text-yellow-800",
    OFFER: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
};

export default async function Home() {
    const jobs = await db.job.findMany({
        include: { application: true },
        orderBy: { createdAt: "desc" },
    });

    return (
        <main className="min-h-screen bg-gray-50 p-6 flex justify-center">
            <div className="w-full max-w-3xl text-black">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold">ApplyTrack</h1>
                        <p className="text-gray-600">{jobs.length} jobs tracked</p>
                    </div>
                    <Link href="/jobs/new" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg">
                        + Add job
                    </Link>
                </div>

                {jobs.length === 0 ? (
                    <p className="bg-white rounded-xl p-8 text-center text-gray-600">
                        No jobs yet. Add the first one you want to apply to.
                    </p>
                ) : (
                    <ul className="space-y-3">
                        {jobs.map((job) => {
                            const status = job.application?.status ?? "SAVED";
                            return (
                                <li key={job.id} className="bg-white rounded-xl p-4 flex justify-between items-center">
                                    <div>
                                        <p className="font-semibold">{job.title}</p>
                                        <p className="text-sm text-gray-600">
                                            {job.company}{job.location && ` · ${job.location}`}
                                        </p>
                                    </div>
                                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusColors[status]}`}>
                                        {status}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </main>
    );
}
