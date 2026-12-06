export type JobInput = {
    title: string;
    company: string;
    location: string;
    url: string;
    description: string;
};

export const maxLengths: Record<keyof JobInput, number> = {
    title: 200,
    company: 200,
    location: 200,
    url: 2000,
    description: 50000,
};

const fields = Object.keys(maxLengths) as (keyof JobInput)[];

function isWebLink(url: string) {
    try {
        const protocol = new URL(url).protocol;
        return protocol === "http:" || protocol === "https:";
    } catch {
        return false;
    }
}

export function checkJob(job: JobInput) {
    if (job.title === "" || job.company === "") {
        return "Job title and company are required.";
    }
    if (job.url !== "" && !isWebLink(job.url)) {
        return "The job link should start with http:// or https://";
    }
    for (const field of fields) {
        if (job[field].length > maxLengths[field]) {
            return `The ${field} is too long (max ${maxLengths[field]} characters).`;
        }
    }
    return "";
}

// for the JSON api: every field is optional text, anything else is an error
export function readJob(body: unknown): { job: JobInput; error: string } {
    const job: JobInput = { title: "", company: "", location: "", url: "", description: "" };
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
        return { job, error: "Send the job as a JSON object." };
    }

    const values = body as Record<string, unknown>;
    for (const field of fields) {
        const value = values[field];
        if (typeof value === "string") {
            job[field] = value.trim();
        } else if (value !== undefined && value !== null) {
            return { job, error: `The ${field} must be text.` };
        }
    }

    return { job, error: checkJob(job) };
}
