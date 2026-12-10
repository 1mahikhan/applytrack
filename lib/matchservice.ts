import { isEmbedding } from "@/lib/vectors";

// talks to the python service in service/. every function returns null or an error message
// instead of throwing, so a page still loads when the service is down.
// a sleeping free Render service takes about a minute to wake up, longer than a page should hang,
// so the first call after a quiet spell can time out and the next one works
const timeoutMs = 15000;

export type MatchScore = {
    score: number;
    method: "pgvector" | "gemini" | "tfidf";
};

export type Bullet = {
    text: string;
    reason: string;
};

type Reply = {
    data: Record<string, unknown> | null;
    error: string;
};

async function callService(path: string, body: FormData | object): Promise<Reply> {
    const baseUrl = process.env.MATCH_SERVICE_URL;
    if (!baseUrl) {
        return { data: null, error: "The match service isn't set up (MATCH_SERVICE_URL is missing)." };
    }

    const isForm = body instanceof FormData;
    try {
        const response = await fetch(new URL(path, baseUrl), {
            method: "POST",
            headers: isForm ? undefined : { "Content-Type": "application/json" },
            body: isForm ? body : JSON.stringify(body),
            signal: AbortSignal.timeout(timeoutMs),
            cache: "no-store",
        });
        const data = await response.json().catch(() => null);

        if (!response.ok) {
            const detail = data?.detail;
            return { data: null, error: typeof detail === "string" ? detail : "The match service couldn't handle that." };
        }
        return { data, error: "" };
    } catch {
        return { data: null, error: "The match service didn't answer. If it was asleep, try again in a minute." };
    }
}

function isStringList(value: unknown): value is string[] {
    return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export async function readResumeText(file: File) {
    const form = new FormData();
    form.append("file", file);

    const { data, error } = await callService("/resume", form);
    if (error !== "") {
        return { text: "", error };
    }
    if (typeof data?.text !== "string") {
        return { text: "", error: "The match service sent back something unexpected." };
    }
    return { text: data.text, error: "" };
}

export async function getEmbedding(text: string): Promise<number[] | null> {
    const { data } = await callService("/embed", { text });
    return isEmbedding(data?.vector) ? data.vector : null;
}

export async function getMatchScore(resumeText: string, jobDescription: string): Promise<MatchScore | null> {
    const { data } = await callService("/match", { resume_text: resumeText, job_description: jobDescription });
    if (typeof data?.score !== "number" || (data.method !== "gemini" && data.method !== "tfidf")) {
        return null;
    }
    return { score: data.score, method: data.method };
}

export async function getMissingSkills(resumeText: string, jobDescription: string) {
    const { data } = await callService("/missing-skills", { resume_text: resumeText, job_description: jobDescription });
    if (!isStringList(data?.missing) || !isStringList(data?.matched)) {
        return null;
    }
    return { matched: data.matched, missing: data.missing };
}

export async function getBulletSuggestions(resumeText: string, jobDescription: string) {
    const { data, error } = await callService("/suggest-bullets", { resume_text: resumeText, job_description: jobDescription });
    if (error !== "") {
        return { bullets: [], error };
    }
    if (!Array.isArray(data?.bullets)) {
        return { bullets: [], error: "The match service sent back something unexpected." };
    }

    const bullets: Bullet[] = data.bullets
        .filter((bullet) => typeof bullet?.text === "string")
        .map((bullet) => ({ text: bullet.text, reason: typeof bullet.reason === "string" ? bullet.reason : "" }));
    return { bullets, error: "" };
}
