"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, signup, type AuthState } from "@/app/auth/actions";

const inputClass = "w-full border border-gray-300 rounded-lg px-3 py-2 text-black";

type Props = {
    mode: "login" | "signup";
};

export default function AuthForm({ mode }: Props) {
    const action = mode === "login" ? login : signup;
    const [state, formAction, pending] = useActionState<AuthState, FormData>(action, { error: "" });

    let buttonText = mode === "login" ? "Log in" : "Create account";
    if (pending) {
        buttonText = "Please wait...";
    }

    return (
        <form action={formAction} className="space-y-4">
            <div>
                <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
                <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
            </div>
            <div>
                <label htmlFor="password" className="block text-sm font-medium mb-1">Password</label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    required
                    className={inputClass}
                />
            </div>

            {state.error && <p className="text-sm text-red-600">{state.error}</p>}

            <button
                type="submit"
                disabled={pending}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-medium py-2 rounded-lg"
            >
                {buttonText}
            </button>

            {mode === "login" ? (
                <p className="text-sm text-center text-gray-600">
                    New here? <Link href="/signup" className="text-indigo-600">Create an account</Link>
                </p>
            ) : (
                <p className="text-sm text-center text-gray-600">
                    Already have an account? <Link href="/login" className="text-indigo-600">Log in</Link>
                </p>
            )}
        </form>
    );
}
