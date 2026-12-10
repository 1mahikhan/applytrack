import Link from "next/link";
import ResumeForm from "@/components/ResumeForm";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getClosestJobs } from "@/lib/embeddings";

export default async function ResumePage() {
    const user = await requireUser();
    const resume = await db.resume.findFirst({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
    });
    const closestJobs = resume ? await getClosestJobs(user.id, resume.id).catch(() => []) : [];

    return (
        <main className="min-h-screen bg-gray-50 p-6 flex justify-center">
            <div className="w-full max-w-xl bg-white rounded-xl p-8 text-black">
                <Link href="/" className="text-sm text-indigo-600">← Back to jobs</Link>
                <h1 className="text-2xl font-bold mt-2 mb-2">Your resume</h1>
                <p className="text-gray-600 mb-6">
                    Each job page compares this resume with the job description and gives a match score.
                </p>

                {resume ? (
                    <div className="bg-gray-50 rounded-lg p-4 mb-6">
                        <p className="font-semibold">{resume.name}</p>
                        <p className="text-sm text-gray-600">
                            Uploaded {resume.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                            {" · "}
                            {resume.text.split(/\s+/).length} words
                        </p>
                    </div>
                ) : (
                    <p className="bg-gray-50 rounded-lg p-4 mb-6 text-gray-600">No resume yet.</p>
                )}

                {closestJobs.length > 0 && (
                    <div className="mb-6">
                        <h2 className="font-semibold mb-2">Saved jobs closest to this resume</h2>
                        <ul className="space-y-1">
                            {closestJobs.map((job) => (
                                <li key={job.id} className="flex justify-between gap-4 text-sm">
                                    <Link href={`/jobs/${job.id}`} className="text-indigo-600 underline">
                                        {job.title} · {job.company}
                                    </Link>
                                    <span className="text-gray-600">{job.score} / 100</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <ResumeForm />
            </div>
        </main>
    );
}
