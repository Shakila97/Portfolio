import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { validateContactForm } from "@/lib/validation";

export async function POST(request: NextRequest) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const result = validateContactForm(body as Record<string, unknown>);
    if (!result.valid) {
        return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL;
    if (!apiKey || !toEmail) {
        console.error("Contact form is not configured: missing RESEND_API_KEY or CONTACT_TO_EMAIL");
        return NextResponse.json({ error: "Contact form is not configured" }, { status: 500 });
    }

    const fromEmail = process.env.CONTACT_FROM_EMAIL || "onboarding@resend.dev";
    const { name, email, message } = result.data;

    try {
        const resend = new Resend(apiKey);
        const { error } = await resend.emails.send({
            from: `Portfolio Contact <${fromEmail}>`,
            to: toEmail,
            replyTo: email,
            subject: `New message from ${name}`,
            text: `From: ${name} <${email}>\n\n${message}`,
        });

        if (error) {
            console.error("Resend error:", error);
            return NextResponse.json({ error: "Failed to send message" }, { status: 502 });
        }

        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("Contact form error:", error);
        return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
    }
}
