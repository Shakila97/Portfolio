import { SignJWT, jwtVerify } from "jose";
import { NextRequest, NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "admin_session";
export const CSRF_COOKIE_NAME = "admin_csrf";
const SESSION_DURATION = "8h";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

function getSecretKey() {
    const secret = process.env.SESSION_SECRET;
    if (!secret) {
        throw new Error("SESSION_SECRET environment variable is not set");
    }
    return new TextEncoder().encode(secret);
}

export async function createSessionToken(): Promise<string> {
    return new SignJWT({ role: "admin" })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime(SESSION_DURATION)
        .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<boolean> {
    try {
        const { payload } = await jwtVerify(token, getSecretKey());
        return payload.role === "admin";
    } catch {
        return false;
    }
}

export function generateCsrfToken(): string {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

// Constant-time comparison to avoid leaking secret contents via timing.
// Length differences still short-circuit, which only leaks length.
export function timingSafeEqual(a: string, b: string): boolean {
    if (a.length !== b.length) return false;
    let result = 0;
    for (let i = 0; i < a.length; i++) {
        result |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return result === 0;
}

export const ADMIN_SESSION_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
};

export const ADMIN_CSRF_COOKIE_OPTIONS = {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
};

export async function isAdminRequest(request: NextRequest): Promise<boolean> {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return false;
    return verifySessionToken(token);
}

function verifyCsrf(request: NextRequest): boolean {
    const cookieToken = request.cookies.get(CSRF_COOKIE_NAME)?.value;
    const headerToken = request.headers.get("x-csrf-token");
    if (!cookieToken || !headerToken) return false;
    return timingSafeEqual(cookieToken, headerToken);
}

// Call at the top of any mutating admin API route handler. Returns a
// response to short-circuit with if the request isn't authorized, or
// null if the request may proceed.
export async function requireAdmin(request: NextRequest): Promise<NextResponse | null> {
    const authed = await isAdminRequest(request);
    if (!authed) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!verifyCsrf(request)) {
        return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
    }
    return null;
}
