import Link from "next/link";
import { notFound } from "next/navigation";
import StatusSelect from "@/components/StatusSelect";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getMatchScore } from "@/lib/matchservice";

const methodLabels = {
    gemini: "Gemini embeddings",
    tfidf: "TF-IDF keyword match",
};

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
    const user = await requireUser();
    const { id } = await params;

    const job = await db.job.findFirst({
        where: { id, userId: user.id },
        include: { application: true },
    });
    if (!job) {
        notFound();
    }

    const resume = await db.resume.findFirst({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
    });
    const description = job.description ?? "";
    const canCompare = resume !== null && description !== "";
    const match = canCompare ? await getMatchScore(resume.text, description) : null;

    return (
        <main className="min-h-screen bg-gray-50 p-6 flex justify-center">
            <div className="w-full max-w-3xl space-y-4 text-black">
                <Link href="/" className="text-sm text-indigo-600">← Back to jobs</Link>

                <section className="bg-white rounded-xl p-6 space-y-3">
                    <div>
                        <h1 className="text-2xl font-bold">{job.title}</h1>
                        <p className="text-gray-600">
                            {job.company}{job.location && ` · ${job.location}`}
                        </p>
                        {job.url && (
                            <a href={job.url} target="_blank" rel="noreferrer" className="text-sm text-indigo-600 underline">
                                Open the posting
                            </a>
                        )}
                    </div>
                    <div className="max-w-xs">
                        <StatusSelect jobId={job.id} status={job.application?.status ?? "SAVED"} />
                    </div>
                </section>

                <section className="bg-white rounded-xl p-6 space-y-4">
                    <h2 className="text-lg font-semibold">Resume match</h2>

                    {!resume && (
                        <p className="text-gray-600">
                            <Link href="/resume" className="text-indigo-600 underline">Upload your resume</Link> to see a match score.
                        </p>
                    )}
                    {resume && description === "" && (
                        <p className="text-gray-600">This job has no description, so there is nothing to compare.</p>
                    )}

                    {canCompare && (match ? (
                        <p>
                            <span className="text-3xl font-bold">{match.score}</span>
                            <span className="text-gray-600"> / 100 · {methodLabels[match.method]}</span>
                        </p>
                    ) : (
                        <p className="text-gray-600">Score unavailable. The match service isn&apos;t running.</p>
                    ))}
                </section>

                {description !== "" && (
                    <section className="bg-white rounded-xl p-6">
                        <h2 className="text-lg font-semibold mb-2">Description</h2>
                        <p className="whitespace-pre-wrap text-sm text-gray-700">{description}</p>
                    </section>
                )}
            </div>
        </main>
    );
}
