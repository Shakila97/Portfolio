import { NextRequest, NextResponse } from "next/server";
import {
    createSessionToken,
    generateCsrfToken,
    timingSafeEqual,
    SESSION_COOKIE_NAME,
    CSRF_COOKIE_NAME,
    ADMIN_SESSION_COOKIE_OPTIONS,
    ADMIN_CSRF_COOKIE_OPTIONS,
} from "@/lib/auth";

export async function POST(request: NextRequest) {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) {
        return NextResponse.json(
            { error: "Admin password is not configured on the server" },
            { status: 500 }
        );
    }

    let password: unknown;
    try {
        ({ password } = await request.json());
    } catch {
        return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    if (typeof password !== "string" || !timingSafeEqual(password, adminPassword)) {
        return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
    }

    const token = await createSessionToken();
    const csrfToken = generateCsrfToken();

    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, token, ADMIN_SESSION_COOKIE_OPTIONS);
    response.cookies.set(CSRF_COOKIE_NAME, csrfToken, ADMIN_CSRF_COOKIE_OPTIONS);

    return response;
}
