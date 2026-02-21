"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Plus, ArrowRight } from "lucide-react";
import Link from "next/link";

const faqs = [
    {
        q: "Is it really free?",
        a: "Yes — completely free, forever, for individuals. Antigravity.db is MIT licensed and open source. No credit card, no trial period, no limits.",
    },
    {
        q: "How does cloud sync work?",
        a: "Your schemas are automatically synced to our secure cloud. You can access your designs from any device and collaborate with your team in real-time.",
    },
    {
        q: "Can I import my existing SQL schema?",
        a: "Yes. Paste any PostgreSQL or MySQL DDL and Antigravity will parse and render it as an interactive diagram instantly. MySQL, PostgreSQL, and SQLite are supported.",
    },
    {
        q: "What can I export to?",
        a: "You can export to raw SQL (PostgreSQL, MySQL, SQLite), Prisma schema, Drizzle ORM, TypeORM entities, and plain TypeScript interface definitions.",
    },
    {
        q: "How do I contribute?",
        a: "The project is on GitHub under the MIT license. Check the issues for 'good first issue' tags or open a discussion to propose a feature.",
    },
];

function FAQItem({ q, a, index }: { q: string; a: string; index: number }) {
    const [open, setOpen] = useState(false);
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: index * 0.06 }}
            className="border-b border-zinc-800/80 last:border-b-0"
        >
            <button
                onClick={() => setOpen(!open)}
                className="flex w-full items-center justify-between gap-6 py-5 text-left group"
                aria-expanded={open}
            >
                <span className="text-[15px] font-semibold text-white group-hover:text-zinc-200 transition-colors">
                    {q}
                </span>
                <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${open
                        ? "border-blue-500/40 bg-blue-500/10 rotate-45"
                        : "border-zinc-700 bg-transparent"
                        }`}
                >
                    <Plus className="h-3 w-3 text-zinc-400" />
                </div>
            </button>
            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        key="answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="overflow-hidden"
                    >
                        <p className="pb-5 text-[14px] leading-relaxed text-zinc-500 max-w-2xl">
                            {a}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

export function FAQ() {
    return (
        <section id="faq" className="py-32 px-6">
            <div className="mx-auto max-w-6xl">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-16 lg:gap-24">

                    {/* Left — header + CTA */}
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="flex flex-col justify-between gap-12"
                    >
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-600 mb-4">
                                FAQ
                            </p>
                            <h2 className="text-[40px] font-bold tracking-[-0.03em] leading-[1.1] text-white mb-4">
                                Questions &<br />
                                <span className="text-zinc-500">answers.</span>
                            </h2>
                            <p className="text-[14px] text-zinc-500 leading-relaxed max-w-xs">
                                Everything you need to know about Antigravity.db. Can&apos;t find the answer you&apos;re looking for?
                            </p>
                            <a
                                href="https://github.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-blue-400 hover:text-blue-300 transition-colors"
                            >
                                Ask on GitHub <ArrowRight className="h-3 w-3" />
                            </a>
                        </div>

                        {/* CTA card */}
                        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
                            <p className="text-[13px] font-semibold text-white mb-1">Ready to start?</p>
                            <p className="text-[13px] text-zinc-500 mb-4">No account required. Open the app and start designing.</p>
                            <Link href="/dashboard">
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-white text-[13px] font-semibold text-black hover:bg-zinc-100 transition-colors"
                                >
                                    Open Antigravity.db <ArrowRight className="h-3.5 w-3.5" />
                                </motion.button>
                            </Link>
                        </div>
                    </motion.div>

                    {/* Right — FAQ list */}
                    <div className="divide-y divide-transparent">
                        {faqs.map((item, i) => (
                            <FAQItem key={i} q={item.q} a={item.a} index={i} />
                        ))}
                    </div>
                </div>

                {/* Bottom CTA banner */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mt-24 relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/40 px-10 py-14 text-center"
                >
                    <div
                        className="pointer-events-none absolute inset-x-0 top-0 h-48"
                        style={{
                            background:
                                "radial-gradient(ellipse 60% 80% at 50% -10%, rgba(59,130,246,0.12), transparent 100%)",
                        }}
                    />
                    <div className="relative z-10">
                        <h2 className="text-[32px] md:text-[44px] font-bold tracking-[-0.03em] text-white mb-3">
                            Start designing your schema today.
                        </h2>
                        <p className="text-zinc-500 text-[15px] mb-8 max-w-md mx-auto">
                            Free forever. No signup. Cloud powered. Join thousands of engineers who build schemas visually.
                        </p>
                        <Link href="/dashboard">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-8 text-[14px] font-semibold text-black hover:bg-zinc-100 transition-colors shadow-lg"
                            >
                                Try Antigravity.db free <ArrowRight className="h-4 w-4" />
                            </motion.button>
                        </Link>
                        <p className="mt-4 text-[12px] text-zinc-700">No account · MIT licensed · Cloud sync</p>

                        {/* Contributors */}
                        <div className="mt-10 pt-8 border-t border-zinc-800/60">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-700 mb-5">
                                Built by
                            </p>
                            <div className="flex items-center justify-center gap-3 flex-wrap">
                                {[
                                    { username: "ebhay", name: "Abhay" },
                                    { username: "adarshabhishek", name: "Adarsh" },
                                    { username: "Sthakur729", name: "Sthakur" },
                                    { username: "soumyajit069", name: "Soumyajit" },
                                    { username: "itsabhinavism", name: "Abhinav" },
                                    { username: "ALOK0078", name: "Alok" },
                                ].map(({ username, name }) => (
                                    <motion.a
                                        key={username}
                                        href={`https://github.com/${username}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title={`${name} (@${username})`}
                                        whileHover={{ scale: 1.08, y: -2 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="group relative flex flex-col items-center gap-2"
                                    >
                                        {/* Avatar */}
                                        <div className="relative h-11 w-11 rounded-full border-2 border-zinc-800 group-hover:border-zinc-600 transition-colors overflow-hidden shadow-lg">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={`https://github.com/${username}.png?size=88`}
                                                alt={name}
                                                width={44}
                                                height={44}
                                                className="h-full w-full object-cover"
                                                loading="lazy"
                                            />
                                            {/* Hover overlay */}
                                            <div className="absolute inset-0 bg-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </div>
                                        {/* Name tooltip */}
                                        <span className="text-[11px] font-medium text-zinc-700 group-hover:text-zinc-400 transition-colors">
                                            {name}
                                        </span>
                                    </motion.a>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}

