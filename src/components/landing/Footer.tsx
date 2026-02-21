"use client";

import { Database, Github, Twitter } from "lucide-react";
import Link from "next/link";

const links: Record<string, { label: string; href: string }[]> = {
    Product: [
        { label: "Designer", href: "/dashboard" },
        { label: "Changelog", href: "#" },
        { label: "Roadmap", href: "#" },
    ],
    Resources: [
        { label: "Documentation", href: "#" },
        { label: "GitHub", href: "https://github.com/ebhay/Antigravity.db" },
        { label: "Community", href: "#" },
    ],
    Legal: [
        { label: "Privacy", href: "#" },
        { label: "License (MIT)", href: "#" },
        { label: "Terms", href: "#" },
    ],
};

export function Footer() {
    return (
        <footer className="border-t border-zinc-800/60 bg-zinc-950/40 px-6 pt-16 pb-10">
            <div className="mx-auto max-w-6xl">

                {/* Top row */}
                <div className="flex flex-col lg:flex-row gap-16 justify-between mb-16">

                    {/* Brand */}
                    <div className="max-w-xs">
                        <Link href="/" className="inline-flex items-center gap-2.5 mb-5 group">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
                                <Database className="h-4 w-4 text-black" strokeWidth={2.5} />
                            </div>
                            <span className="text-[15px] font-semibold tracking-tight text-white">
                                Antigravity<span className="text-zinc-600">.db</span>
                            </span>
                        </Link>
                        <p className="text-[13px] text-zinc-500 leading-relaxed">
                            A free, cloud-powered visual database schema designer for modern engineers.
                            Built for speed with Arc Bot. Just prompt, visualize, and copy-paste.
                        </p>

                        {/* Social */}
                        <div className="mt-6 flex gap-3">
                            {[
                                { icon: Github, label: "GitHub", href: "https://github.com/ebhay/Antigravity.db" },
                                { icon: Twitter, label: "Twitter", href: "https://twitter.com" },
                            ].map(({ icon: Icon, label, href }) => (
                                <a
                                    key={label}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={label}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-500 hover:text-white hover:border-zinc-700 transition-colors"
                                >
                                    <Icon className="h-3.5 w-3.5" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Links */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-10">
                        {Object.entries(links).map(([category, items]) => (
                            <div key={category}>
                                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-600 mb-4">
                                    {category}
                                </p>
                                <ul className="space-y-3">
                                    {items.map(({ label, href }) => (
                                        <li key={label}>
                                            <Link
                                                href={href}
                                                className="text-[13px] text-zinc-500 hover:text-zinc-300 transition-colors"
                                            >
                                                {label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-800/60 pt-8">
                    <p className="text-[12px] text-zinc-700">
                        © 2026 Antigravity Projects. All rights reserved.
                    </p>
                    <div className="flex items-center gap-2">
                        <div className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[12px] text-zinc-700">All systems operational</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
