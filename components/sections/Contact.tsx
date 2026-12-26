"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const fieldStyles =
    "w-full border-b border-dim bg-transparent py-2 text-lg text-bright transition-colors focus:border-ember focus:outline-none";

export function Contact() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        message: "",
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitStatus("idle");

        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error("Request failed");
            }

            setSubmitStatus("success");
            setFormData({ name: "", email: "", message: "" });
        } catch (error) {
            console.error("Failed to send message:", error);
            setSubmitStatus("error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    return (
        <section id="contact" className="grid gap-10 px-5 py-20 lg:grid-cols-2 lg:px-10 lg:py-32">
            <div>
                <h2 className="dot-heading">Contact</h2>
                <p className="mt-6 max-w-[40ch] text-lg leading-relaxed">
                    Have something in mind that needs both design and code? Tell me about it.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-7">
                <div>
                    <label htmlFor="name" className="block text-dim">
                        Name
                    </label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        autoComplete="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className={fieldStyles}
                    />
                </div>

                <div>
                    <label htmlFor="email" className="block text-dim">
                        Email
                    </label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        autoComplete="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className={fieldStyles}
                    />
                </div>

                <div>
                    <label htmlFor="message" className="block text-dim">
                        Message
                    </label>
                    <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={4}
                        className={cn(fieldStyles, "resize-y")}
                    />
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-full bg-ember px-7 py-3 font-semibold text-night transition-colors hover:bg-bright disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSubmitting ? "Sending…" : "Send message"}
                </button>

                <p aria-live="polite" className="min-h-7 text-bright">
                    {submitStatus === "success" && "Message sent. I'll get back to you soon."}
                    {submitStatus === "error" && "Your message didn't send. Please try again in a moment."}
                </p>
            </form>
        </section>
    );
}
