"use client";

import { useEffect, useRef, useState } from "react";
import { DotCanvas } from "@/components/dots/DotCanvas";
import { useContent } from "@/hooks/useContent";
import { cn } from "@/lib/utils";

interface Project {
    id: string;
    title: string;
    category: string;
    layout: string;
    description: string;
    technologies?: string[];
    image?: string;
    liveUrl?: string;
    githubUrl?: string;
}

type Discipline = "developer" | "designer";
type Filter = "all" | Discipline;

const filters: { value: Filter; label: string }[] = [
    { value: "all", label: "Everything" },
    { value: "developer", label: "Code" },
    { value: "designer", label: "Design" },
];

/** The layout set in the admin decides how tall each picture is */
const pictureShape: Record<string, string> = {
    tall: "aspect-[4/5]",
    medium: "aspect-[4/3]",
    short: "aspect-[16/9]",
};

/** Alternates the two lists so code and design sit side by side */
function interleave(developer: Project[], designer: Project[]) {
    const mixed: Project[] = [];
    for (let i = 0; i < Math.max(developer.length, designer.length); i++) {
        if (developer[i]) mixed.push(developer[i]);
        if (designer[i]) mixed.push(designer[i]);
    }
    return mixed;
}

/**
 * Halftone that resolves into the real picture: on hover with a mouse,
 * or as it reaches the middle of the screen on touch devices.
 */
function ProjectPicture({ project }: { project: Project }) {
    const ref = useRef<HTMLDivElement>(null);
    const [isCentred, setIsCentred] = useState(false);
    const [failed, setFailed] = useState(false);
    const image = project.image || undefined;

    useEffect(() => {
        const element = ref.current;
        if (!element || !image || window.matchMedia("(hover: hover)").matches) return;
        const observer = new IntersectionObserver(([entry]) => setIsCentred(entry.isIntersecting), {
            rootMargin: "-35% 0px -35% 0px",
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, [image]);

    const showPhoto = isCentred || failed;

    return (
        <div
            ref={ref}
            className={cn("relative overflow-hidden bg-night-raised", pictureShape[project.layout] ?? "aspect-[4/3]")}
        >
            {(!image || !failed) && (
                <DotCanvas
                    src={image}
                    text={project.title}
                    cell={image ? 6 : 7}
                    cellSmall={image ? 5 : 6}
                    interactive={!image}
                    onError={() => setFailed(true)}
                    label={image ? `${project.title} preview` : `${project.title}, drawn in dots`}
                />
            )}
            {image && (
                <div
                    aria-hidden="true"
                    className={cn(
                        "absolute inset-0 bg-cover bg-center transition-opacity duration-500 group-hover:opacity-100 group-focus-within:opacity-100",
                        showPhoto ? "opacity-100" : "opacity-0"
                    )}
                    style={{ backgroundImage: `url("${image}")` }}
                />
            )}
        </div>
    );
}

function ProjectItem({ project }: { project: Project }) {
    const links = [
        { label: "Visit site", href: project.liveUrl },
        { label: "View code", href: project.githubUrl },
    ].filter((link) => link.href);

    return (
        <li className="group mb-12 break-inside-avoid">
            <ProjectPicture project={project} />
            <h3 className="mt-4 text-xl font-semibold text-bright">{project.title}</h3>
            <p className="mt-1 leading-relaxed">{project.description}</p>
            {project.technologies && project.technologies.length > 0 && (
                <p className="mt-2 text-sm text-dim">{project.technologies.join(", ")}</p>
            )}
            {links.length > 0 && (
                <p className="mt-2 flex gap-5">
                    {links.map((link) => (
                        <a
                            key={link.label}
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${link.label}: ${project.title}`}
                            className="py-1 font-medium text-ember underline underline-offset-4 hover:text-bright"
                        >
                            {link.label}
                        </a>
                    ))}
                </p>
            )}
        </li>
    );
}

export function Projects() {
    const { status, data } = useContent<Record<Discipline, Project[]>>("/api/projects");
    const [filter, setFilter] = useState<Filter>("all");

    const developer = data?.developer ?? [];
    const designer = data?.designer ?? [];
    const projects = filter === "all" ? interleave(developer, designer) : filter === "developer" ? developer : designer;

    return (
        <section id="projects" className="px-5 py-20 lg:px-10 lg:py-32">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6 lg:mb-14">
                <h2 className="dot-heading">Work</h2>
                <div role="group" aria-label="Filter work" className="flex gap-6">
                    {filters.map(({ value, label }) => (
                        <button
                            key={value}
                            type="button"
                            onClick={() => setFilter(value)}
                            aria-pressed={filter === value}
                            className={cn(
                                "border-b-2 py-2 text-lg transition-colors",
                                filter === value
                                    ? "border-ember text-bright"
                                    : "border-transparent text-dim hover:text-bright"
                            )}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {status === "loading" && <p className="min-h-[60vh] text-dim">Loading projects…</p>}
            {status === "error" && <p>The projects didn&apos;t load. Refresh the page to try again.</p>}
            {status === "ready" && projects.length === 0 && <p className="text-dim">No projects here yet.</p>}
            {projects.length > 0 && (
                <ul className="gap-x-8 sm:columns-2 xl:columns-3">
                    {projects.map((project) => (
                        <ProjectItem key={project.id} project={project} />
                    ))}
                </ul>
            )}
        </section>
    );
}
