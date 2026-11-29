"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { checkSignup, normalizeEmail } from "@/lib/credentials";
import { createSession, deleteSession } from "@/lib/session";

export type AuthState = {
    error: string;
};

function getText(formData: FormData, name: string) {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
}

export async function signup(prevState: AuthState, formData: FormData): Promise<AuthState> {
    const email = normalizeEmail(getText(formData, "email"));
    const password = getText(formData, "password");

    const error = checkSignup(email, password);
    if (error !== "") {
        return { error };
    }

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
        return { error: "An account with that email already exists." };
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await db.user.create({ data: { email, passwordHash } });

    await createSession(user.id);
    redirect("/");
}

export async function login(prevState: AuthState, formData: FormData): Promise<AuthState> {
    const email = normalizeEmail(getText(formData, "email"));
    const password = getText(formData, "password");

    if (email === "" || password === "") {
        return { error: "Enter your email and password." };
    }

    const user = await db.user.findUnique({ where: { email } });
    const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;

    // same message either way so the form doesn't reveal which emails have accounts
    if (!user || !passwordMatches) {
        return { error: "Wrong email or password." };
    }

    await createSession(user.id);
    redirect("/");
}

export async function logout() {
    await deleteSession();
    redirect("/login");
}
