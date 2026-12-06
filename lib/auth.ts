import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";

// the cookie can outlive the account, so also check the user still exists
export const getUser = cache(async () => {
    const userId = await getSessionUserId();
    if (!userId) {
        return null;
    }

    return db.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true },
    });
});

export const requireUser = cache(async () => {
    const user = await getUser();
    if (!user) {
        redirect("/login");
    }

    return user;
});
