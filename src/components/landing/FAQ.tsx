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
            className="border-b border-white/5 last:border-b-0"
        >
            <button
                onClick={() => setOpen(!open)}
                className="flex w-full items-center justify-between gap-6 py-6 text-left group"
                aria-expanded={open}
            >
                <span className="text-[16px] font-semibold text-white/80 group-hover:text-white transition-colors">
                    {q}
                </span>
                <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${open
                        ? "border-[#334cec]/40 bg-[#334cec]/10 rotate-45"
                        : "border-white/10 bg-transparent"
                        }`}
                >
                    <Plus className={`h-3 w-3 transition-colors ${open ? "text-[#334cec]" : "text-white/20"}`} />
                </div>
            </button>
            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        key="answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                    >
                        <p className="pb-6 text-[15px] leading-relaxed text-white/40 max-w-2xl">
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
        <section id="faq" className="relative z-10 py-24 px-6 md:py-32">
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
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45 mb-4">
                                FAQ
                            </p>
                            <h2 className="text-[42px] md:text-[52px] font-semibold tracking-[-0.04em] leading-[1.02] text-white mb-6">
                                Questions &<br />
                                <span className="text-white/20">answers.</span>
                            </h2>
                            <p className="text-[15px] text-white/40 leading-relaxed max-w-xs">
                                Everything you need to know about Antigravity.db. Can&apos;t find the answer you&apos;re looking for?
                            </p>
                            <a
                                href="https://github.com/ebhay/Antigravity.db"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-6 inline-flex items-center gap-2 text-[14px] font-medium text-[#4285f4] hover:text-[#4285f4]/80 transition-colors"
                            >
                                Ask on GitHub <ArrowRight className="h-3.5 w-3.5" />
                            </a>
                        </div>

                        {/* CTA card */}
                        <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.02] p-8 backdrop-blur-3xl">
                            <div className="relative z-10">
                                <p className="text-[16px] font-semibold text-white mb-2">Ready to start?</p>
                                <p className="text-[14px] text-white/40 mb-6">No account required. Open the app and start designing.</p>
                                <Link href="/dashboard">
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white text-[14px] font-bold text-black hover:bg-white/90 transition-colors shadow-xl"
                                    >
                                        Open Antigravity.db <ArrowRight className="h-4 w-4" />
                                    </motion.button>
                                </Link>
                            </div>
                            <div className="absolute -right-8 -bottom-8 h-32 w-32 rounded-full bg-[#334cec]/5 blur-3xl" />
                        </div>
                    </motion.div>

                    {/* Right — FAQ list */}
                    <div className="divide-y divide-transparent">
                        {faqs.map((item, i) => (
                            <FAQItem key={i} q={item.q} a={item.a} index={i} />
                        ))}
                    </div>
                </div>

            </div>
        </section>
    );
}

