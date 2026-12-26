"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

const links = [
    { href: "#projects", label: "Work" },
    { href: "#about", label: "About" },
    { href: "#achievements", label: "Achievements" },
    { href: "#contact", label: "Contact" },
];

export function Navigation() {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setIsOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [isOpen]);

    return (
        <nav aria-label="Main" className="sticky top-0 z-50 bg-night">
            <div className="flex h-16 items-center justify-between px-5 lg:px-10">
                <a href="#home" className="py-2 text-lg font-semibold text-bright">
                    {site.name}
                </a>

                <div className="hidden gap-8 md:flex">
                    {links.map((link) => (
                        <a key={link.href} href={link.href} className="py-2 transition-colors hover:text-ember">
                            {link.label}
                        </a>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-expanded={isOpen}
                    aria-controls="mobile-menu"
                    className="-mr-3 px-3 py-2.5 font-medium text-bright md:hidden"
                >
                    {isOpen ? "Close" : "Menu"}
                </button>
            </div>

            <div
                id="mobile-menu"
                className={cn(
                    "absolute inset-x-0 top-16 h-[calc(100dvh-4rem)] flex-col gap-2 bg-night px-5 pt-8 md:hidden",
                    isOpen ? "flex" : "hidden"
                )}
            >
                {links.map((link) => (
                    <a
                        key={link.href}
                        href={link.href}
                        onClick={() => setIsOpen(false)}
                        className="dot-heading py-3"
                    >
                        {link.label}
                    </a>
                ))}
            </div>
        </nav>
    );
}
