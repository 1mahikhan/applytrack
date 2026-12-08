// talks to the python service in service/. every function returns null or an error message
// instead of throwing, so a page still loads when the service is down
const timeoutMs = 15000;

export type MatchScore = {
    score: number;
    method: "gemini" | "tfidf";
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
        return { data: null, error: "The match service isn't running." };
    }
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

export async function getMatchScore(resumeText: string, jobDescription: string): Promise<MatchScore | null> {
    const { data } = await callService("/match", { resume_text: resumeText, job_description: jobDescription });
    if (typeof data?.score !== "number" || (data.method !== "gemini" && data.method !== "tfidf")) {
        return null;
    }
    return { score: data.score, method: data.method };
}
