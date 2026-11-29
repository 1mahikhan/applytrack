import Link from "next/link";
import { db } from "@/lib/db";
import StatusBoard, { type BoardJob } from "@/components/StatusBoard";

// always read fresh data, this page changes every time a job is added
export const dynamic = "force-dynamic";

export default async function Home() {
    const jobs = await db.job.findMany({
        include: { application: true },
        orderBy: { createdAt: "desc" },
    });

    const boardJobs: BoardJob[] = jobs.map((job) => ({
        id: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        status: job.application?.status ?? "SAVED",
        appliedAt: job.application?.appliedAt ?? null,
    }));

    return (
        <main className="min-h-screen bg-gray-50 p-6 flex justify-center">
            <div className="w-full max-w-7xl text-black">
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
                    <StatusBoard jobs={boardJobs} />
                )}
            </div>
        </main>
    );
}
