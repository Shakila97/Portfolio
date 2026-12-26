"use client";

import { useState } from "react";
import { useContent } from "@/hooks/useContent";
import { cn } from "@/lib/utils";

interface Testimonial {
    id: string;
    name: string;
    role: string;
    company: string;
    content: string;
    rating: number;
}

export function Testimonials() {
    const { data } = useContent<Testimonial[]>("/api/testimonials");
    const [index, setIndex] = useState(0);

    // Nothing to say is better than an empty frame
    if (!data || data.length === 0) return null;

    const current = data[index];
    const move = (by: number) => setIndex((index + by + data.length) % data.length);

    return (
        <section id="testimonials" aria-label="Testimonials" className="bg-lilac px-5 py-20 text-night lg:px-10 lg:py-28">
            <figure aria-live="polite" className="min-h-[19rem] sm:min-h-[15rem]">
                <div role="img" aria-label={`Rated ${current.rating} out of 5`} className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((dot) => (
                        <span
                            key={dot}
                            className={cn("size-3 rounded-full", dot <= current.rating ? "bg-night" : "bg-night/20")}
                        />
                    ))}
                </div>
                <blockquote className="mt-6 max-w-[32ch] text-balance text-2xl font-medium leading-snug sm:text-3xl lg:text-5xl lg:leading-tight">
                    “{current.content}”
                </blockquote>
                <figcaption className="mt-6 text-lg">
                    <span className="font-semibold">{current.name}</span>, {current.role} at {current.company}
                </figcaption>
            </figure>

            {data.length > 1 && (
                <div className="mt-8 flex gap-3">
                    {[
                        { label: "Previous", by: -1 },
                        { label: "Next", by: 1 },
                    ].map(({ label, by }) => (
                        <button
                            key={label}
                            type="button"
                            onClick={() => move(by)}
                            aria-label={`${label} testimonial`}
                            className="rounded-full border border-night px-5 py-2.5 font-medium transition-colors hover:bg-night hover:text-bright focus-visible:outline-night!"
                        >
                            {label}
                        </button>
                    ))}
                </div>
            )}
        </section>
    );
}
