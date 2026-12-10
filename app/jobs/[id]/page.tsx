import Link from "next/link";
import { notFound } from "next/navigation";
import StatusSelect from "@/components/StatusSelect";
import SuggestBullets from "@/components/SuggestBullets";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getVectorScore } from "@/lib/embeddings";
import { getMatchScore, getMissingSkills, type MatchScore } from "@/lib/matchservice";

const methodLabels = {
    pgvector: "Gemini embeddings, pgvector cosine similarity",
    gemini: "Gemini embeddings",
    tfidf: "TF-IDF keyword match",
};

// pgvector first, then the service's own score (tf-idf when there is no gemini key)
async function findMatch(jobId: string, description: string, resume: { id: string; text: string }): Promise<MatchScore | null> {
    const vectorScore = await getVectorScore({ id: jobId, description }, resume).catch(() => null);
    if (vectorScore !== null) {
        return { score: vectorScore, method: "pgvector" };
    }
    return getMatchScore(resume.text, description);
}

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
    const [match, skills] = canCompare
        ? await Promise.all([findMatch(job.id, description, resume), getMissingSkills(resume.text, description)])
        : [null, null];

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

                    {canCompare && (
                        <>
                            {match ? (
                                <p>
                                    <span className="text-3xl font-bold">{match.score}</span>
                                    <span className="text-gray-600"> / 100 · {methodLabels[match.method]}</span>
                                </p>
                            ) : (
                                <p className="text-gray-600">
                                    Score unavailable. The match service didn&apos;t answer. If it was asleep, reload in a minute.
                                </p>
                            )}

                            <div>
                                <h3 className="font-medium mb-2">Skills in the posting you don&apos;t mention</h3>
                                {!skills && <p className="text-gray-600">Skills unavailable.</p>}
                                {skills && skills.missing.length === 0 && (
                                    <p className="text-gray-600">None. Your resume covers every skill we found in the posting.</p>
                                )}
                                {skills && skills.missing.length > 0 && (
                                    <ul className="flex flex-wrap gap-2">
                                        {skills.missing.map((skill) => (
                                            <li key={skill} className="bg-red-50 text-red-700 text-sm px-2 py-1 rounded">{skill}</li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            <div>
                                <h3 className="font-medium mb-2">Resume bullet ideas</h3>
                                <SuggestBullets jobId={job.id} />
                            </div>
                        </>
                    )}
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
