/**
 * Details shown in the About section and footer.
 * Links with an empty href stay hidden until you fill them in.
 */
export const site = {
    name: "Shakila Sandun",
    role: "Creative Technologist",
    socials: [
        { label: "GitHub", href: "" },
        { label: "LinkedIn", href: "" },
        { label: "Behance", href: "" },
    ],
};

export const activeSocials = site.socials.filter((social) => social.href);
