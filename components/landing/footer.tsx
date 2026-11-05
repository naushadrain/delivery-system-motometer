import Link from "next/link";

const columns = [
    {
        title: "Company",
        links: [
            { label: "About Us", href: "#about" },
            { label: "Careers", href: "#" },
            { label: "Contact", href: "#contact" },
        ],
    },
    {
        title: "Solutions",
        links: [
            { label: "Vendor Solutions", href: "#for-vendors" },
            { label: "Rider Solutions", href: "#for-riders" },
            { label: "Delivery Management", href: "#solutions" },
            { label: "Tracking", href: "#solutions" },
        ],
    },
    {
        title: "Resources",
        links: [
            { label: "Help Center", href: "#" },
            { label: "Documentation", href: "#" },
            { label: "Reports", href: "#" },
        ],
    },
    {
        title: "Legal",
        links: [
            { label: "Privacy Policy", href: "#" },
            { label: "Terms & Conditions", href: "#" },
        ],
    },
];

// Lucide has no brand/social icons (dropped for licensing), so these four
// are minimal hand-drawn marks — the one deliberate exception to "use
// Lucide, not custom SVGs" since there's no Lucide equivalent to reach for.
const socialLinks = [
    {
        label: "Facebook",
        href: "#",
        path: "M13.5 21v-7.5h2.5l.5-3H13.5V8.5c0-.9.25-1.5 1.6-1.5H16.5V4.3C16.2 4.26 15.2 4.17 14 4.17c-2.4 0-4 1.46-4 4.15V10.5H7.5v3H10V21h3.5Z",
    },
    {
        label: "Instagram",
        href: "#",
        path: "M12 8.5A3.5 3.5 0 1 0 12 15.5 3.5 3.5 0 0 0 12 8.5Zm0 5.7a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4ZM16.1 8.35a.85.85 0 1 1 0-1.7.85.85 0 0 1 0 1.7ZM20 8.2c-.06-1.2-.33-2.26-1.2-3.13-.87-.87-1.93-1.14-3.13-1.2C14.5 3.8 9.5 3.8 8.33 3.87c-1.2.06-2.26.33-3.13 1.2-.87.87-1.14 1.93-1.2 3.13C3.93 9.5 3.93 14.5 4 15.67c.06 1.2.33 2.26 1.2 3.13.87.87 1.93 1.14 3.13 1.2 1.17.07 6.17.07 7.34 0 1.2-.06 2.26-.33 3.13-1.2.87-.87 1.14-1.93 1.2-3.13.07-1.17.07-6.16 0-7.47ZM18.5 17c-.26.66-.77 1.17-1.43 1.44-1 .4-3.35.3-4.4.55h-1.33c-1.05-.25-3.4-.15-4.4-.55A2.5 2.5 0 0 1 5.5 17c-.4-1-.3-3.35-.55-4.4v-1.33c.25-1.05.15-3.4.55-4.4a2.5 2.5 0 0 1 1.43-1.44c1-.4 3.35-.3 4.4-.55h1.33c1.05.25 3.4.15 4.4.55A2.5 2.5 0 0 1 18.5 6.87c.4 1 .3 3.35.55 4.4v1.33c-.25 1.05-.15 3.4-.55 4.4Z",
    },
    {
        label: "LinkedIn",
        href: "#",
        path: "M6.94 8.5H4.06V20h2.88V8.5ZM5.5 4a1.67 1.67 0 1 0 0 3.34A1.67 1.67 0 0 0 5.5 4ZM20 13.4c0-3.3-1.76-4.84-4.11-4.84-1.9 0-2.74 1.04-3.21 1.78V8.5H9.8c.04.83 0 11.5 0 11.5h2.88v-6.42c0-.34.03-.69.13-.94.28-.69.92-1.42 2-1.42 1.4 0 1.97 1.07 1.97 2.63V20H20v-6.6Z",
    },
    {
        label: "YouTube",
        href: "#",
        path: "M21.5 8.2a2.9 2.9 0 0 0-2.05-2.06C17.68 5.6 12 5.6 12 5.6s-5.68 0-7.45.54A2.9 2.9 0 0 0 2.5 8.2 30 30 0 0 0 2 12a30 30 0 0 0 .5 3.8 2.9 2.9 0 0 0 2.05 2.06C6.32 18.4 12 18.4 12 18.4s5.68 0 7.45-.54a2.9 2.9 0 0 0 2.05-2.06A30 30 0 0 0 22 12a30 30 0 0 0-.5-3.8ZM10 14.7V9.3l5 2.7-5 2.7Z",
    },
];

export function Footer() {
    return (
        <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#07111F]">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1fr]">
                    <div>
                        <div className="flex flex-col leading-none">
                            <span className="text-lg font-extrabold tracking-tight text-[#123A9C] dark:text-white">
                                MOTOMETER
                            </span>
                            <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.28em] text-[#2A6CE7] dark:text-[#26D9F0]">
                                Nepal
                            </span>
                        </div>

                        <p className="mt-4 max-w-xs text-sm leading-6 text-slate-500 dark:text-slate-400">
                            Smart delivery management for modern businesses
                            in Nepal.
                        </p>

                        <div className="mt-5 flex items-center gap-2">
                            {socialLinks.map((social) => (
                                <a
                                    key={social.label}
                                    href={social.href}
                                    aria-label={social.label}
                                    className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:border-[#2A6CE7] hover:text-[#2A6CE7] dark:border-slate-800 dark:text-slate-400 dark:hover:border-[#26D9F0] dark:hover:text-[#26D9F0]"
                                >
                                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                                        <path d={social.path} />
                                    </svg>
                                </a>
                            ))}
                        </div>
                    </div>

                    {columns.map((column) => (
                        <div key={column.title}>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                {column.title}
                            </p>

                            <ul className="mt-4 space-y-3">
                                {column.links.map((link) => (
                                    <li key={link.label}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-slate-500 transition-colors hover:text-[#2A6CE7] dark:text-slate-400 dark:hover:text-[#26D9F0]"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="mt-12 border-t border-slate-100 pt-6 text-center text-xs text-slate-400 dark:border-slate-800">
                    &copy; 2026 BAK Capitals Nepal. All rights reserved.
                </div>
            </div>
        </footer>
    );
}
