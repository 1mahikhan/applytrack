import { normalizeEmail } from "@/lib/credentials";
import { statuses, type Status } from "@/lib/status";

// ADMIN_EMAILS is a comma separated list. when it's empty nobody is an admin
export function isAdmin(email: string, adminEmails: string | undefined) {
    const admins = (adminEmails ?? "")
        .split(",")
        .map(normalizeEmail)
        .filter((admin) => admin !== "");
    return admins.includes(normalizeEmail(email));
}

export function daysAgo(days: number, now: Date) {
    return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
}

// the database only returns statuses that have jobs, so fill in the rest with 0
export function countByStatus(rows: { status: Status; count: number }[]) {
    const counts: Record<Status, number> = {
        SAVED: 0,
        APPLIED: 0,
        INTERVIEW: 0,
        OFFER: 0,
        REJECTED: 0,
    };
    for (const row of rows) {
        counts[row.status] += row.count;
    }
    return statuses.map((status) => ({ status, count: counts[status] }));
}
