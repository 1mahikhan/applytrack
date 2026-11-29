import { NextResponse, type NextRequest } from "next/server";
import { readSessionToken } from "@/lib/session";

const publicPaths = ["/login", "/signup"];

// quick cookie check before the page loads. pages and actions still check the user themselves
export default async function proxy(request: NextRequest) {
    const path = request.nextUrl.pathname;
    const isPublic = publicPaths.includes(path);
    const userId = await readSessionToken(request.cookies.get("session")?.value);

    if (!isPublic && !userId) {
        return NextResponse.redirect(new URL("/login", request.nextUrl));
    }
    if (isPublic && userId) {
        return NextResponse.redirect(new URL("/", request.nextUrl));
    }
    return NextResponse.next();
}

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.svg$).*)"],
};
