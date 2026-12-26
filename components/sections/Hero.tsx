"use client";

import { useEffect, useRef, useState } from "react";
import { DotCanvas } from "@/components/dots/DotCanvas";
import { site } from "@/lib/site";

const INTRO = ["code", "design", "make"];
const RESTING_WORD = INTRO[INTRO.length - 1];

/**
 * A wall of dots that spells code, design, make, then waits for the visitor.
 */
export function Hero() {
    const [word, setWord] = useState(INTRO[0]);
    const [typed, setTyped] = useState("");
    const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

    useEffect(() => {
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const pending = still
            ? [setTimeout(() => setWord(RESTING_WORD), 0)]
            : INTRO.slice(1).map((next, i) => setTimeout(() => setWord(next), 2400 * (i + 1)));
        timers.current = pending;
        return () => pending.forEach(clearTimeout);
    }, []);

    const handleType = (value: string) => {
        timers.current.forEach(clearTimeout);
        setTyped(value);
        setWord(value.trim() || RESTING_WORD);
    };

    return (
        <section id="home" className="flex min-h-[calc(100svh-4rem)] flex-col">
            <div className="relative min-h-[260px] flex-1">
                <DotCanvas
                    text={word}
                    cell={12}
                    label={`Wall of dots spelling "${word}"`}
                    className="absolute inset-0"
                />
            </div>

            <div className="grid gap-8 px-5 py-8 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16 lg:px-10 lg:py-10">
                <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-bright sm:text-5xl xl:text-6xl">
                    {site.name} is a creative technologist
                </h1>

                <div>
                    <p className="max-w-[46ch] text-lg leading-relaxed">
                        I design things, then write the code that makes them work.
                    </p>
                    <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-5">
                        <a
                            href="#projects"
                            className="rounded-full bg-ember px-6 py-3 font-semibold text-night transition-colors hover:bg-bright"
                        >
                            See the work
                        </a>
                        <label className="min-w-[180px] flex-1">
                            <span className="block text-sm text-dim">Write on the wall</span>
                            <input
                                type="text"
                                value={typed}
                                onChange={(event) => handleType(event.target.value)}
                                maxLength={10}
                                autoComplete="off"
                                spellCheck={false}
                                placeholder={RESTING_WORD}
                                className="w-full border-b border-dim bg-transparent py-2 text-lg text-bright placeholder:text-dim focus:border-ember focus:outline-none"
                            />
                        </label>
                    </div>
                </div>
            </div>
        </section>
    );
}
