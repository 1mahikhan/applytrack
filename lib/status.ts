export const statuses = ["SAVED", "APPLIED", "INTERVIEW", "OFFER", "REJECTED"] as const;

export type Status = (typeof statuses)[number];

export const statusLabels: Record<Status, string> = {
    SAVED: "Saved",
    APPLIED: "Applied",
    INTERVIEW: "Interview",
    OFFER: "Offer",
    REJECTED: "Rejected",
};

export function isStatus(value: unknown): value is Status {
    return typeof value === "string" && statuses.includes(value as Status);
}

// keep the first applied date, so moving a job to Interview and back doesn't reset it
export function getAppliedAt(newStatus: Status, oldAppliedAt: Date | null, now: Date) {
    if (oldAppliedAt) {
        return oldAppliedAt;
    }
    if (newStatus === "SAVED") {
        return null;
    }
    return now;
}

export function groupByStatus<T extends { status: Status }>(items: T[]) {
    const groups: Record<Status, T[]> = {
        SAVED: [],
        APPLIED: [],
        INTERVIEW: [],
        OFFER: [],
        REJECTED: [],
    };
    for (let i = 0; i < items.length; i++) {
        groups[items[i].status].push(items[i]);
    }
    return groups;
}
