import { cookies } from "next/headers";

import { AUTH_COOKIE, CART_COOKIE } from "@/utils/security/cookieNames";
import { deleteSessionCookie } from "@/utils/security/sessionCookieOptions";

export async function POST() {
    const cookieStore = await cookies();

    deleteSessionCookie(cookieStore, AUTH_COOKIE);
    deleteSessionCookie(cookieStore, CART_COOKIE);

    return Response.json({
        success: true,
    });
}