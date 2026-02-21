"use client";

import { motion } from "framer-motion";
import { Layout, Zap, Lock, Globe, Code2, Sparkles } from "lucide-react";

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

                    {/* Card 6 — AI Query Intelligence (Moved up to fill row 2) */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.12 }}
                        className="lg:col-span-2 group relative flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 overflow-hidden hover:border-zinc-700 transition-colors duration-300"
                    >
                        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full blur-3xl bg-blue-500/10 group-hover:bg-blue-500/20 transition-all duration-700" />
                        <div className="relative z-10">
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/5">
                                    <Sparkles className="h-5 w-5 text-blue-400" />
                                </div>
                                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full border border-blue-500/20 bg-blue-500/10 text-blue-400">
                                    Arc Bot Power
                                </span>
                            </div>
                            <div className="flex flex-col md:flex-row md:items-end gap-8">
                                <div className="flex-1">
                                    <h3 className="text-[22px] font-bold tracking-tight text-white leading-snug mb-3">
                                        Natural Query<br />Intelligence.
                                    </h3>
                                    <p className="text-[14px] text-zinc-500 leading-relaxed max-w-sm">
                                        Ask Arc Bot for any complex SQL query. No more manual join debugging or syntax hunting. It understands your schema context perfectly.
                                    </p>
                                </div>
                                <div className="flex-1 rounded-xl border border-zinc-800 bg-black/40 p-4 font-mono text-[11px]">
                                    <div className="text-zinc-600 mb-2">{"// user: total revenue by month"}</div>
                                    <div>
                                        <span className="text-purple-400">SELECT </span>
                                        <span className="text-zinc-300">DATE_TRUNC(</span>
                                        <span className="text-emerald-400">&apos;month&apos;</span>
                                        <span className="text-zinc-300">...</span>
                                    </div>
                                    <div className="mt-1 text-blue-400/80">-- Generated in 140ms</div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Card 3 — Privacy (Tall card across row 2 & 3) */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.16 }}
                        className="lg:row-span-2 group relative flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 overflow-hidden hover:border-zinc-700 transition-colors duration-300"
                    >
                        <div className="pointer-events-none absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-emerald-500/5 to-transparent" />

                        <div className="relative z-10">
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
                                    <Lock className="h-5 w-5 text-emerald-400" />
                                </div>
                                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full border text-emerald-400 bg-emerald-500/10 border-emerald-500/20">
                                    Secure
                                </span>
                            </div>
                            <h3 className="text-[20px] font-bold tracking-tight text-white leading-snug mb-3">
                                Your schema is<br />safe and synced.
                            </h3>
                            <p className="text-[14px] text-zinc-500 leading-relaxed">
                                No accounts required, but your work is automatically saved and synced to the cloud securely using end-to-end encryption.
                            </p>
                        </div>

                        <div className="relative z-10 mt-6 flex flex-col gap-3">
                            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-3">
                                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/15">
                                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                </div>
                                <span className="text-[11px] font-medium text-emerald-400/80">Cloud synced</span>
                            </div>
                            <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/50 p-3">
                                <span className="text-[10px] font-mono text-zinc-600">KEY: AES-256-GCM</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Card 4 — Collaboration */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="group relative flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 overflow-hidden hover:border-zinc-700 transition-colors duration-300"
                    >
                        <div className="pointer-events-none absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-purple-500/5 to-transparent" />

                        <div className="relative z-10">
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
                                    <Globe className="h-5 w-5 text-purple-400" />
                                </div>
                                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full border text-purple-400 bg-purple-500/10 border-purple-500/20">
                                    Live
                                </span>
                            </div>
                            <h3 className="text-[20px] font-bold tracking-tight text-white leading-snug mb-3">
                                Real-time<br />Collaboration.
                            </h3>
                            <p className="text-[14px] text-zinc-500 leading-relaxed">
                                High-performance P2P sync so distributed teams can architect schemas together.
                            </p>
                        </div>
                    </motion.div>

                    {/* Card 5 — Import SQL */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.24 }}
                        className="group relative flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 overflow-hidden hover:border-zinc-700 transition-colors duration-300"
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
                                Paste PostgreSQL/MySQL DDL and render visually instantly.
                            </p>
                        </div>
                    </motion.div>

                </div>
            </div>
        </section>
    );
}
