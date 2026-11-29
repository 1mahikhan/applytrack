import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";

// the cookie can outlive the account, so also check the user still exists
export const requireUser = cache(async () => {
    const userId = await getSessionUserId();
    if (!userId) {
        redirect("/login");
    }

    const user = await db.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true },
    });
    if (!user) {
        redirect("/login");
    }

    return user;
});
