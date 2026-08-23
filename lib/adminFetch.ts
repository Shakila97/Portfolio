function getCsrfToken(): string {
    if (typeof document === "undefined") return "";
    const match = document.cookie.match(/(?:^|; )admin_csrf=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : "";
}

// Wraps fetch for admin CMS API calls: attaches the CSRF header on
// mutating requests, and bounces to the login screen if the session
// has expired or was rejected.
export async function adminFetch(input: string, init: RequestInit = {}): Promise<Response> {
    const method = (init.method || "GET").toUpperCase();
    const headers = new Headers(init.headers);

    if (method !== "GET" && method !== "HEAD") {
        headers.set("x-csrf-token", getCsrfToken());
    }

    const response = await fetch(input, { ...init, headers });

    if (response.status === 401 || response.status === 403) {
        alert("Your admin session has expired. Please log in again.");
        window.location.href = "/admin";
    }

    return response;
}
