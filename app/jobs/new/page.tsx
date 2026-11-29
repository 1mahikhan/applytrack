import Link from "next/link";
import JobForm from "@/components/JobForm";
import { requireUser } from "@/lib/auth";

export default async function NewJobPage() {
    await requireUser();

    return (
        <main className="min-h-screen bg-gray-50 p-6 flex justify-center">
            <div className="w-full max-w-xl bg-white rounded-xl p-8 text-black">
                <Link href="/" className="text-sm text-indigo-600">← Back to jobs</Link>
                <h1 className="text-2xl font-bold mt-2 mb-6">Add a job</h1>
                <JobForm />
            </div>
        </main>
    );
}
