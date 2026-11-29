import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

const cookieName = "session";
const sessionDays = 7;

function getKey() {
    const secret = process.env.SESSION_SECRET;
    if (!secret) {
        throw new Error("SESSION_SECRET is missing. Add it to .env");
    }
    return new TextEncoder().encode(secret);
}

export async function readSessionToken(token: string | undefined) {
    if (!token) {
        return null;
    }
    try {
        const { payload } = await jwtVerify(token, getKey(), { algorithms: ["HS256"] });
        if (typeof payload.userId !== "string") {
            return null;
        }
        return payload.userId;
    } catch {
        return null;
    }
}

export async function createSession(userId: string) {
    const expiresAt = new Date(Date.now() + sessionDays * 24 * 60 * 60 * 1000);
    const token = await new SignJWT({ userId })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime(expiresAt)
        .sign(getKey());

    const cookieStore = await cookies();
    cookieStore.set(cookieName, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        expires: expiresAt,
        path: "/",
    });
}

export async function deleteSession() {
    const cookieStore = await cookies();
    cookieStore.delete(cookieName);
}

export async function getSessionUserId() {
    const cookieStore = await cookies();
    return readSessionToken(cookieStore.get(cookieName)?.value);
}
