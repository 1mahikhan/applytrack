// the popup is an extension page with host permission for the app, so this fetch skips CORS
// and chrome sends the app's login cookie with it
export async function sendJob(appUrl, job) {
    let response;
    try {
        response = await fetch(appUrl + "/api/jobs", {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(job),
        });
    } catch {
        return { status: "error", error: `Couldn't reach ApplyTrack at ${appUrl}. Is it running?` };
    }

    if (response.status === 401) {
        return { status: "logged-out" };
    }
    if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        return { status: "error", error: data.error || `Saving failed (error ${response.status}).` };
    }
    return { status: "saved" };
}
