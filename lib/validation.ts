import type { ContactFormData } from "./types";

export function isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export interface ContactFormInput {
    name?: unknown;
    email?: unknown;
    message?: unknown;
}

export type ContactFormValidationResult =
    | { valid: true; data: ContactFormData }
    | { valid: false; error: string };

export function validateContactForm(input: ContactFormInput): ContactFormValidationResult {
    const name = typeof input.name === "string" ? input.name.trim() : "";
    const email = typeof input.email === "string" ? input.email.trim() : "";
    const message = typeof input.message === "string" ? input.message.trim() : "";

    if (!name || !email || !message) {
        return { valid: false, error: "Name, email and message are required" };
    }
    if (name.length > 200) {
        return { valid: false, error: "Name is too long" };
    }
    if (message.length > 5000) {
        return { valid: false, error: "Message is too long" };
    }
    if (!isValidEmail(email)) {
        return { valid: false, error: "Invalid email address" };
    }

    return { valid: true, data: { name, email, message } };
}
