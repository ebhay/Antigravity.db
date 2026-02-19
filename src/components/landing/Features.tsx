"use client";

import { motion } from "framer-motion";
import { Layout, Zap, Lock, Globe, MousePointer, Code2 } from "lucide-react";

const features = [
    {
        icon: Layout,
        label: "Visual Designer",
        title: "Infinite canvas for your data model.",
        description:
            "Drag, drop, and connect entities on an infinite canvas. Build even the most complex multi-tier schemas without losing clarity.",
        highlight: true,
        tag: "Core",
        tagColor: "text-blue-400 bg-blue-500/10 border-blue-500/20",
        iconColor: "text-blue-400",
        size: "large",
    },
    {
        icon: Zap,
        label: "Real-time Codegen",
        title: "Code appears as you design.",
        description:
            "Every relationship and entity you create instantly becomes production-ready SQL, Prisma schema, or TypeScript types — no manual writing.",
        highlight: false,
        tag: "Zero latency",
        tagColor: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
        iconColor: "text-yellow-400",
        size: "medium",
        code: true,
    },
    {
        icon: Lock,
        label: "Privacy First",
        title: "Your schema stays on your machine.",
        description:
            "Everything runs locally in your browser. No accounts, no servers, no telemetry. Your data architecture belongs to you.",
        highlight: false,
        tag: "Local-first",
        tagColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
        iconColor: "text-emerald-400",
        size: "small",
    },
    {
        icon: Globe,
        label: "Cloud Sync",
        title: "Share schemas with your team.",
        description:
            "Optional end-to-end encrypted sync for teams. Collaborate on the same schema in real time.",
        highlight: false,
        tag: "Coming soon",
        tagColor: "text-purple-400 bg-purple-500/10 border-purple-500/20",
        iconColor: "text-purple-400",
        size: "small",
    },
];

export function Features() {
    return (
        <section id="features" className="py-32 px-6">
            <div className="mx-auto max-w-6xl">

                {/* Section label */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="mb-16"
                >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-600 mb-4">
                        Features
                    </p>
                    <h2 className="text-[40px] md:text-[52px] font-bold tracking-[-0.03em] leading-[1.08] text-white max-w-2xl">
                        Everything you need to
                        <br />
                        <span className="text-zinc-500">design with confidence.</span>
                    </h2>
                </motion.div>

                {/* Bento grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">

                    {/* Card 1 — Large (spans 2 cols) */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0 }}
                        className="lg:col-span-2 group relative flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 overflow-hidden hover:border-zinc-700 transition-colors duration-300"
                    >
                        {/* Subtle blue glow corner */}
                        <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full blur-3xl bg-blue-500/8 group-hover:bg-blue-500/14 transition-all duration-700" />

                        <div className="relative z-10">
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
                                    <Layout className="h-5 w-5 text-blue-400" />
                                </div>
                                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full border text-blue-400 bg-blue-500/10 border-blue-500/20">
                                    Core
                                </span>
                            </div>
                            <h3 className="text-[22px] font-bold tracking-tight text-white leading-snug mb-3">
                                Infinite canvas for<br />your data model.
                            </h3>
                            <p className="text-[14px] text-zinc-500 leading-relaxed max-w-sm">
                                Drag, drop, and connect entities on an infinite canvas. Build even the most complex
                                multi-tier schemas without losing clarity or control.
                            </p>
                        </div>

                        {/* Visual element */}
                        <div className="relative z-10 mt-8 flex gap-2">
                            {["users", "posts", "comments", "likes"].map((t, i) => (
                                <div key={t} className="flex items-center gap-1.5 rounded-lg border border-zinc-700/60 bg-zinc-800/60 px-3 py-2"
                                    style={{ opacity: 1 - i * 0.18 }}>
                                    <div className="h-2 w-2 rounded-full bg-blue-500" />
                                    <span className="text-[12px] font-mono text-zinc-400">{t}</span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 flex gap-2 text-[11px] font-medium text-zinc-700">
                            <span>WebGL-accelerated</span>
                            <span>·</span>
                            <span>10,000+ entities</span>
                            <span>·</span>
                            <span>Real-time</span>
                        </div>
                    </motion.div>

                    {/* Card 2 — Code preview */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.08 }}
                        className="group relative flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 overflow-hidden hover:border-zinc-700 transition-colors duration-300"
                    >
                        <div className="pointer-events-none absolute -bottom-12 -right-12 h-40 w-40 rounded-full blur-3xl bg-yellow-500/6 group-hover:bg-yellow-500/10 transition-all duration-700" />

                        <div className="relative z-10">
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
                                    <Zap className="h-5 w-5 text-yellow-400" />
                                </div>
                                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full border text-yellow-400 bg-yellow-500/10 border-yellow-500/20">
                                    Zero latency
                                </span>
                            </div>
                            <h3 className="text-[20px] font-bold tracking-tight text-white leading-snug mb-3">
                                Code appears as<br />you design.
                            </h3>
                            <p className="text-[14px] text-zinc-500 leading-relaxed">
                                Every entity you create instantly becomes production-ready SQL and TypeScript types.
                            </p>
                        </div>

                        {/* Code snippet */}
                        <div className="relative z-10 mt-6 rounded-xl border border-zinc-800 bg-[#0d0d0f] p-4 font-mono text-[12px] leading-relaxed">
                            <div className="text-zinc-600 mb-1">-- generated automatically</div>
                            <div>
                                <span className="text-blue-400">CREATE TABLE</span>
                                <span className="text-white"> users </span>
                                <span className="text-zinc-500">{'('}</span>
                            </div>
                            <div className="pl-4">
                                <span className="text-zinc-400">id </span>
                                <span className="text-purple-400">UUID</span>
                                <span className="text-zinc-500"> PRIMARY KEY,</span>
                            </div>
                            <div className="pl-4">
                                <span className="text-zinc-400">email </span>
                                <span className="text-purple-400">TEXT</span>
                                <span className="text-zinc-500"> UNIQUE NOT NULL</span>
                            </div>
                            <div className="text-zinc-500">{')'}</div>
                        </div>
                    </motion.div>

                    {/* Card 3 — Privacy */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.16 }}
                        className="group relative flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 overflow-hidden hover:border-zinc-700 transition-colors duration-300"
                    >
                        <div className="pointer-events-none absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-emerald-500/5 to-transparent" />

                        <div className="relative z-10">
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
                                    <Lock className="h-5 w-5 text-emerald-400" />
                                </div>
                                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full border text-emerald-400 bg-emerald-500/10 border-emerald-500/20">
                                    Local-first
                                </span>
                            </div>
                            <h3 className="text-[20px] font-bold tracking-tight text-white leading-snug mb-3">
                                Your schema stays<br />on your machine.
                            </h3>
                            <p className="text-[14px] text-zinc-500 leading-relaxed">
                                No accounts, no servers, no telemetry. Everything runs in your browser.
                            </p>
                        </div>

                        <div className="relative z-10 mt-6 flex items-center gap-2 rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-3">
                            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/15">
                                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                            </div>
                            <span className="text-[12px] font-medium text-emerald-400/80">Stored locally · Never leaves your device</span>
                        </div>
                    </motion.div>

                    {/* Card 4 — Cloud sync */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.24 }}
                        className="group relative flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 overflow-hidden hover:border-zinc-700 transition-colors duration-300 md:col-span-1 lg:col-span-1"
                    >
                        <div className="pointer-events-none absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-purple-500/5 to-transparent" />

                        <div className="relative z-10">
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
                                    <Globe className="h-5 w-5 text-purple-400" />
                                </div>
                                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full border text-purple-400 bg-purple-500/10 border-purple-500/20">
                                    Coming soon
                                </span>
                            </div>
                            <h3 className="text-[20px] font-bold tracking-tight text-white leading-snug mb-3">
                                Share with<br />your team.
                            </h3>
                            <p className="text-[14px] text-zinc-500 leading-relaxed">
                                Optional E2E encrypted sync so distributed teams can collaborate on schemas in real time.
                            </p>
                        </div>
                    </motion.div>

                    {/* Card 5 — Import SQL */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.32 }}
                        className="group relative flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 overflow-hidden hover:border-zinc-700 transition-colors duration-300 md:col-span-2 lg:col-span-1"
                    >
                        <div className="relative z-10">
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
                                    <Code2 className="h-5 w-5 text-zinc-400" />
                                </div>
                                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full border text-zinc-400 bg-zinc-800 border-zinc-700">
                                    Import
                                </span>
                            </div>
                            <h3 className="text-[20px] font-bold tracking-tight text-white leading-snug mb-3">
                                Import existing<br />SQL schemas.
                            </h3>
                            <p className="text-[14px] text-zinc-500 leading-relaxed">
                                Paste your PostgreSQL or MySQL DDL and we&apos;ll render it as a visual diagram instantly.
                            </p>
                        </div>
                    </motion.div>

                </div>
            </div>
        </section>
    );
}
