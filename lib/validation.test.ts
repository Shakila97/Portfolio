import { describe, it, expect } from "vitest";
import { isValidEmail, validateContactForm } from "./validation";

describe("isValidEmail", () => {
    it("accepts a normal email", () => {
        expect(isValidEmail("jane@example.com")).toBe(true);
    });

    it("rejects a string without an @", () => {
        expect(isValidEmail("not-an-email")).toBe(false);
    });

    it("rejects a string without a domain", () => {
        expect(isValidEmail("jane@")).toBe(false);
    });
});

describe("validateContactForm", () => {
    it("accepts valid input and trims whitespace", () => {
        const result = validateContactForm({
            name: "  Jane  ",
            email: " jane@example.com ",
            message: "  Hello there  ",
        });

        expect(result.valid).toBe(true);
        if (result.valid) {
            expect(result.data).toEqual({
                name: "Jane",
                email: "jane@example.com",
                message: "Hello there",
            });
        }
    });

    it("rejects missing fields", () => {
        const result = validateContactForm({ name: "Jane", email: "", message: "Hi" });
        expect(result.valid).toBe(false);
    });

    it("rejects an invalid email", () => {
        const result = validateContactForm({
            name: "Jane",
            email: "not-an-email",
            message: "Hi",
        });
        expect(result.valid).toBe(false);
        if (!result.valid) {
            expect(result.error).toMatch(/email/i);
        }
    });

    it("rejects a message that is too long", () => {
        const result = validateContactForm({
            name: "Jane",
            email: "jane@example.com",
            message: "a".repeat(5001),
        });
        expect(result.valid).toBe(false);
    });

    it("rejects non-string input types", () => {
        const result = validateContactForm({ name: 123, email: "jane@example.com", message: "Hi" });
        expect(result.valid).toBe(false);
    });
});
