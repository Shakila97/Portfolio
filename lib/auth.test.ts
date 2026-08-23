// @vitest-environment node
// jsdom doesn't implement crypto.subtle, which jose's HS256 signing needs.
import { describe, it, expect } from "vitest";
import {
    createSessionToken,
    verifySessionToken,
    generateCsrfToken,
    timingSafeEqual,
} from "./auth";

describe("session tokens", () => {
    it("creates a token that verifies as an admin session", async () => {
        const token = await createSessionToken();
        await expect(verifySessionToken(token)).resolves.toBe(true);
    });

    it("rejects garbage tokens", async () => {
        await expect(verifySessionToken("not-a-real-token")).resolves.toBe(false);
    });
});

describe("generateCsrfToken", () => {
    it("generates a 64-character hex string", () => {
        const token = generateCsrfToken();
        expect(token).toMatch(/^[0-9a-f]{64}$/);
    });

    it("generates a different token each call", () => {
        expect(generateCsrfToken()).not.toBe(generateCsrfToken());
    });
});

describe("timingSafeEqual", () => {
    it("returns true for identical strings", () => {
        expect(timingSafeEqual("secret123", "secret123")).toBe(true);
    });

    it("returns false for different strings of the same length", () => {
        expect(timingSafeEqual("secret123", "secret456")).toBe(false);
    });

    it("returns false for strings of different lengths", () => {
        expect(timingSafeEqual("short", "muchlongerstring")).toBe(false);
    });
});
