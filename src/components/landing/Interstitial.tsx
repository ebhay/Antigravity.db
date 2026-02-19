"use client";

import { motion } from "framer-motion";

export function Interstitial() {
    return (
        <section className="py-24 px-6">
            <div className="mx-auto max-w-6xl">
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50 px-10 py-20 flex items-center justify-center"
                >
                    {/* Subtle top glow */}
                    <div
                        className="pointer-events-none absolute inset-x-0 top-0 h-48"
                        style={{
                            background:
                                "radial-gradient(ellipse 50% 60% at 50% 0%, rgba(59,130,246,0.10), transparent 100%)",
                        }}
                    />

                    {/* Grid overlay */}
                    <div
                        className="pointer-events-none absolute inset-0 opacity-[0.03]"
                        style={{
                            backgroundImage:
                                "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
                            backgroundSize: "32px 32px",
                        }}
                    />

                    {/* Content */}
                    <div className="relative z-10 flex items-center gap-4 flex-wrap justify-center text-center">
                        <span className="text-[32px] md:text-[44px] lg:text-[52px] font-bold tracking-[-0.03em] text-white">
                            It&apos;s like
                        </span>

                        {/* Figma icon + wordmark */}
                        <span className="inline-flex items-center gap-2.5 rounded-xl border border-zinc-700/60 bg-zinc-800/80 px-4 py-2.5 backdrop-blur-sm">
                            {/* Figma logo SVG */}
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 38 57"
                                className="h-7 w-auto"
                                aria-label="Figma"
                            >
                                <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1ABCFE" />
                                <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 0 1-19 0z" fill="#0ACF83" />
                                <path d="M19 0v19h9.5a9.5 9.5 0 0 0 0-19H19z" fill="#FF7262" />
                                <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#F24E1E" />
                                <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#A259FF" />
                            </svg>
                            <span className="text-[22px] md:text-[28px] font-bold text-white tracking-tight leading-none">
                                Figma
                            </span>
                        </span>

                        <span className="text-[32px] md:text-[44px] lg:text-[52px] font-bold tracking-[-0.03em] text-zinc-500">
                            for databases.
                        </span>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
