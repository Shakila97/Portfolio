import { DotCanvas } from "@/components/dots/DotCanvas";
import { activeSocials, site } from "@/lib/site";

export function AboutMe() {
    return (
        <section id="about" className="bg-night-raised">
            <div className="grid items-end lg:grid-cols-2">
                <div className="mx-auto w-full max-w-[720px] px-5 pt-16 lg:px-10">
                    <DotCanvas
                        src="/images/about-me.png"
                        cell={3}
                        cellSmall={2.5}
                        label={`Portrait of ${site.name} drawn in dots`}
                        className="aspect-[9/10] h-auto"
                    />
                </div>

                <div className="px-5 py-16 lg:px-10 lg:py-32">
                    <h2 className="dot-heading">About</h2>
                    <div className="mt-8 max-w-[58ch] space-y-5 text-lg leading-relaxed">
                        <p>
                            I&apos;m a creative technologist: part developer, part designer. I bring ideas to life with
                            modern web technologies, clean code and careful design.
                        </p>
                        <p>
                            My approach combines technical skill with creative thinking, so a project works properly and
                            feels good to use.
                        </p>
                        <p>
                            When I&apos;m not coding, I&apos;m exploring new design trends, contributing to open-source
                            projects or sharing what I know with other developers.
                        </p>
                    </div>
                    {activeSocials.length > 0 && (
                        <ul className="mt-8 flex flex-wrap gap-6">
                            {activeSocials.map(({ label, href }) => (
                                <li key={label}>
                                    <a
                                        href={href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="py-1 font-medium text-ember underline underline-offset-4 hover:text-bright"
                                    >
                                        {label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </section>
    );
}
