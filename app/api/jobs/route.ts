import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth";
import { readJob } from "@/lib/jobinput";
import { addJob } from "@/lib/jobs";

// the chrome extension posts here. proxy.ts skips /api, so a logged out request gets a 401
// instead of being redirected to the login page
export async function POST(request: Request) {
    const user = await getUser();
    if (!user) {
        return Response.json({ error: "Log in to ApplyTrack first." }, { status: 401 });
    }

    // a normal website can't send a JSON post to another site without a CORS preflight,
    // and this route never answers one, so only the app and the extension can call it
    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.startsWith("application/json")) {
        return Response.json({ error: "Send the job as JSON." }, { status: 415 });
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return Response.json({ error: "The request body isn't valid JSON." }, { status: 400 });
    }

    const { job, error } = readJob(body);
    if (error !== "") {
        return Response.json({ error }, { status: 400 });
    }

    const saved = await addJob(user.id, job);
    revalidatePath("/");
    return Response.json({ id: saved.id }, { status: 201 });
}
