"use client";

import { useContent } from "@/hooks/useContent";

interface Achievement {
    id: string;
    title: string;
    issuer: string;
    date: string;
    description: string;
    category: string;
    certificateImage?: string;
    certificateUrl?: string;
    credentialUrl?: string;
}

export function Achievements() {
    const { status, data } = useContent<Achievement[]>("/api/achievements");

    return (
        <section id="achievements" className="px-5 py-20 lg:px-10 lg:py-32">
            <h2 className="dot-heading max-w-[14ch]">Achievements and certification</h2>

            {status === "loading" && <p className="mt-10 text-dim">Loading achievements…</p>}
            {status === "error" && (
                <p className="mt-10">The achievements didn&apos;t load. Refresh the page to try again.</p>
            )}
            {data && (
                <ul className="mt-10 lg:mt-14">
                    {data.map((item) => {
                        const link = item.certificateUrl || item.credentialUrl;
                        return (
                            <li
                                key={item.id}
                                className="grid gap-x-10 gap-y-2 border-t border-unlit py-6 lg:grid-cols-[1fr_1.4fr_9rem]"
                            >
                                <div>
                                    <h3 className="text-xl font-semibold text-bright">{item.title}</h3>
                                    <p className="mt-1 text-dim">
                                        {item.issuer}, {item.date}
                                    </p>
                                </div>
                                <p className="max-w-[62ch] leading-relaxed">{item.description}</p>
                                <div className="lg:text-right">
                                    {item.certificateImage && (
                                        // eslint-disable-next-line @next/next/no-img-element -- admin uploads can come from any host
                                        <img
                                            src={item.certificateImage}
                                            alt={`${item.title} certificate`}
                                            loading="lazy"
                                            className="mb-2 h-20 w-auto lg:ml-auto"
                                        />
                                    )}
                                    {link && (
                                        <a
                                            href={link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`View certificate: ${item.title}`}
                                            className="inline-block py-1 font-medium text-ember underline underline-offset-4 hover:text-bright"
                                        >
                                            View certificate
                                        </a>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}
