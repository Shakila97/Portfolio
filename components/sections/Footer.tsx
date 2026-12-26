import { activeSocials, site } from "@/lib/site";

export function Footer() {
    return (
        <footer className="flex flex-wrap items-center justify-between gap-x-10 gap-y-4 border-t border-unlit px-5 py-8 text-dim lg:px-10">
            <p>
                © {new Date().getFullYear()} {site.name}
            </p>
            <ul className="flex flex-wrap gap-6">
                {activeSocials.map(({ label, href }) => (
                    <li key={label}>
                        <a href={href} target="_blank" rel="noopener noreferrer" className="py-1 hover:text-ember">
                            {label}
                        </a>
                    </li>
                ))}
                <li>
                    <a href="#home" className="py-1 hover:text-ember">
                        Back to top
                    </a>
                </li>
            </ul>
        </footer>
    );
}
