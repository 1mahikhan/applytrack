import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { countByStatus, daysAgo, isAdmin } from "@/lib/stats";
import { statusLabels } from "@/lib/status";

export const dynamic = "force-dynamic";

// only counts, never another user's jobs. anyone not in ADMIN_EMAILS gets a 404
export default async function StatsPage() {
    const user = await requireUser();
    if (!isAdmin(user.email, process.env.ADMIN_EMAILS)) {
        notFound();
    }

    const [userCount, jobCount, newJobCount, statusRows] = await Promise.all([
        db.user.count(),
        db.job.count(),
        db.job.count({ where: { createdAt: { gte: daysAgo(7, new Date()) } } }),
        db.application.groupBy({ by: ["status"], _count: { _all: true } }),
    ]);
    const statusCounts = countByStatus(statusRows.map((row) => ({ status: row.status, count: row._count._all })));

    const totals = [
        { label: "Users", value: userCount },
        { label: "Saved jobs", value: jobCount },
        { label: "Jobs added in the last 7 days", value: newJobCount },
    ];

    return (
        <main className="min-h-screen bg-gray-50 p-6 flex justify-center">
            <div className="w-full max-w-3xl space-y-4 text-black">
                <Link href="/" className="text-sm text-indigo-600">← Back to jobs</Link>
                <h1 className="text-2xl font-bold">Stats</h1>

                <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {totals.map((total) => (
                        <div key={total.label} className="bg-white rounded-xl p-6">
                            <p className="text-3xl font-bold">{total.value}</p>
                            <p className="text-gray-600 text-sm">{total.label}</p>
                        </div>
                    ))}
                </section>

                <section className="bg-white rounded-xl p-6">
                    <h2 className="text-lg font-semibold mb-2">Jobs per status</h2>
                    <ul className="divide-y">
                        {statusCounts.map((row) => (
                            <li key={row.status} className="flex justify-between py-2">
                                <span>{statusLabels[row.status]}</span>
                                <span className="font-semibold">{row.count}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </main>
    );
}
