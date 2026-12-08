import Link from "next/link";
import ResumeForm from "@/components/ResumeForm";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function ResumePage() {
    const user = await requireUser();
    const resume = await db.resume.findFirst({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
    });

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

                <ResumeForm />
            </div>
        </main>
    );
}
