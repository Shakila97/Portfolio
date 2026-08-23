"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ProjectsManager } from "./ProjectsManager";
import { AchievementsManager } from "./AchievementsManager";
import { TestimonialsManager } from "./TestimonialsManager";

type Tab = "projects" | "achievements" | "testimonials";

export function AdminDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<Tab>("projects");

    const handleLogout = async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        router.refresh();
    };

    return (
        <div className="min-h-screen bg-surface">
            {/* Header */}
            <header className="bg-surface-elevated border-b border-border sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
                    <h1 className="text-2xl font-bold">Portfolio CMS</h1>
                    <button
                        onClick={handleLogout}
                        className="px-4 py-2 text-sm bg-surface border border-border rounded-lg hover:bg-accent hover:border-accent transition-colors"
                    >
                        Logout
                    </button>
                </div>
            </header>

            {/* Navigation Tabs */}
            <div className="bg-surface-elevated border-b border-border">
                <div className="max-w-7xl mx-auto px-4">
                    <nav className="flex gap-4">
                        <button
                            onClick={() => setActiveTab("projects")}
                            className={`px-6 py-4 font-medium border-b-2 transition-colors ${activeTab === "projects"
                                    ? "border-accent text-accent"
                                    : "border-transparent text-secondary hover:text-primary"
                                }`}
                        >
                            Projects
                        </button>
                        <button
                            onClick={() => setActiveTab("achievements")}
                            className={`px-6 py-4 font-medium border-b-2 transition-colors ${activeTab === "achievements"
                                    ? "border-accent text-accent"
                                    : "border-transparent text-secondary hover:text-primary"
                                }`}
                        >
                            Achievements
                        </button>
                        <button
                            onClick={() => setActiveTab("testimonials")}
                            className={`px-6 py-4 font-medium border-b-2 transition-colors ${activeTab === "testimonials"
                                    ? "border-accent text-accent"
                                    : "border-transparent text-secondary hover:text-primary"
                                }`}
                        >
                            Testimonials
                        </button>
                    </nav>
                </div>
            </div>

            {/* Content */}
            <main className="max-w-7xl mx-auto px-4 py-8">
                {activeTab === "projects" && <ProjectsManager />}
                {activeTab === "achievements" && <AchievementsManager />}
                {activeTab === "testimonials" && <TestimonialsManager />}
            </main>
        </div>
    );
}
