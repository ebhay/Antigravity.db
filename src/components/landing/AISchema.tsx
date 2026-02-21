"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { Sparkles, Brain, Code2, Database, Zap, Cpu, MousePointer2 } from "lucide-react";
import { useRef } from "react";

export function AISchema() {
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start end", "end start"]
    });

    const y1 = useTransform(scrollYProgress, [0, 1], [0, -40]);
    const y2 = useTransform(scrollYProgress, [0, 1], [0, 40]);
    const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

    return (
        <section ref={containerRef} id="ai" className="py-40 px-6 relative overflow-hidden bg-[#09090b]">
            {/* ── Advanced Background System ── */}
            <div className="pointer-events-none absolute inset-0 -z-10">
                {/* Central "Core" Glow */}
                <div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[1000px] w-[1000px] opacity-[0.12]"
                    style={{
                        background: "radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)",
                    }}
                />

                {/* Animated Beam */}
                <motion.div
                    animate={{
                        opacity: [0.1, 0.3, 0.1],
                        scaleX: [1, 1.2, 1],
                    }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-1/2 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"
                />

                {/* Grid with perspective skew */}
                <div
                    className="absolute inset-0 opacity-[0.1]"
                    style={{
                        backgroundImage: `linear-gradient(rgba(59,130,246,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.1) 1px, transparent 1px)`,
                        backgroundSize: '100px 100px',
                        maskImage: 'radial-gradient(ellipse at center, black, transparent 80%)'
                    }}
                />
            </div>

            <div className="mx-auto max-w-7xl">
                {/* ── Header Area ── */}
                <div className="relative mb-32 flex flex-col items-center text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="group relative mb-8"
                    >
                        <div className="absolute inset-0 blur-2xl bg-blue-500/20 group-hover:bg-blue-500/40 transition-all duration-700" />
                        <div className="relative inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-blue-500/30 bg-blue-950/20 text-blue-400 text-[13px] font-bold uppercase tracking-widest backdrop-blur-xl">
                            <Cpu className="h-4 w-4 animate-pulse" />
                            Arc Bot Engine
                        </div>
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                        className="text-[44px] md:text-[72px] font-bold tracking-[-0.04em] leading-[1.05] text-white max-w-4xl"
                    >
                        Don’t even think about the
                        <br />
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-white to-zinc-500">
                            boilerplate schema code.
                        </span>
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                        className="mt-10 text-zinc-500 text-[18px] md:text-[20px] max-w-2xl leading-relaxed font-light"
                    >
                        Give Arc Bot a prompt, watch it visualize your schema, and
                        <span className="text-zinc-200 font-medium"> just copy-paste </span>
                        production-ready code. It also generates complex queries on demand.
                    </motion.p>
                </div>

                {/* ── Main Feature Showcase ── */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                    {/* Left Panel: The Natural Logic */}
                    <motion.div
                        style={{ y: y1 }}
                        className="lg:col-span-5 space-y-6"
                    >
                        <div className="group relative rounded-[32px] border border-zinc-800/50 bg-zinc-900/20 p-8 backdrop-blur-md hover:border-blue-500/30 transition-all duration-500">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 border border-blue-500/20 mb-8">
                                <Brain className="h-6 w-6 text-blue-400" />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-4">Mental Model Parsing</h3>
                            <p className="text-zinc-500 text-[16px] leading-relaxed">
                                Describe complex business logic. The AI understands hierarchies,
                                polymorphic relations, and many-to-many bridges instinctively.
                            </p>

                            {/* Prompt Visualizer */}
                            <div className="mt-10 relative overflow-hidden rounded-2xl border border-zinc-800 bg-black/60 p-6">
                                <div className="flex items-center justify-between mb-4 border-b border-zinc-800/80 pb-3">
                                    <div className="flex gap-1.5">
                                        <div className="h-2 w-2 rounded-full bg-zinc-700" />
                                        <div className="h-2 w-2 rounded-full bg-zinc-700" />
                                    </div>
                                    <div className="text-[10px] font-mono text-zinc-600 uppercase tracking-tighter">Human input</div>
                                </div>
                                <div className="space-y-3">
                                    <p className="text-[14px] text-blue-100/80 italic font-medium leading-relaxed">
                                        &quot;Build an enterprise SaaS backend for a workspace tool with permissions,
                                        unlimited organizations, and shared project billing...&quot;
                                    </p>
                                    <div className="flex flex-wrap gap-2 pt-2">
                                        {['Org', 'RBAC', 'Stripe', 'Workspace'].map(cat => (
                                            <span key={cat} className="text-[10px] px-2 py-0.5 rounded-full border border-blue-500/20 bg-blue-500/5 text-blue-400/80 font-mono">
                                                {cat}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Integration Micro-Card */}
                        <div className="rounded-3xl border border-zinc-800/50 bg-zinc-900/10 p-6 flex items-center justify-between group cursor-default">
                            <div className="flex items-center gap-4">
                                <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                                    <Zap className="h-4 w-4 text-emerald-400" />
                                </div>
                                <div>
                                    <p className="text-[13px] font-bold text-white">Live Compilation</p>
                                    <p className="text-[11px] text-zinc-600">Zero-latency generation</p>
                                </div>
                            </div>
                            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        </div>
                    </motion.div>

                    {/* Right Panel: The Structural Result */}
                    <motion.div
                        style={{ y: y2 }}
                        className="lg:col-span-7"
                    >
                        <div className="group relative rounded-[40px] border border-zinc-800/50 bg-gradient-to-br from-zinc-900/40 to-black/20 p-1 lg:p-1.5 overflow-hidden shadow-2xl">
                            {/* Moving Border Effect */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-500/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />

                            <div className="relative rounded-[36px] bg-[#0d0d10] p-10 lg:p-12 overflow-hidden">
                                {/* Large background icon */}
                                <Code2 className="absolute -top-12 -right-12 h-64 w-64 text-white opacity-[0.02] rotate-12" />

                                <div className="relative z-10">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/10 border border-purple-500/20 mb-8">
                                        <Cpu className="h-6 w-6 text-purple-400" />
                                    </div>
                                    <h3 className="text-3xl font-bold text-white mb-6">Autonomous Structuring</h3>
                                    <p className="text-zinc-500 text-[18px] leading-relaxed mb-12 max-w-md">
                                        Arc Bot doesn&apos;t just write SQL—it architectures the entire data flow based on
                                        industry best practices and normalization rules.
                                    </p>

                                    {/* Code/Graph Interface Mockup */}
                                    <div className="relative group/code">
                                        <div className="absolute -inset-4 rounded-[2rem] bg-blue-500/5 blur-xl opacity-0 group-hover/code:opacity-100 transition-opacity" />
                                        <div className="relative rounded-2xl border border-zinc-800 bg-zinc-950/80 p-6 font-mono text-[13px] shadow-2xl">
                                            <div className="flex items-center justify-between mb-6">
                                                <div className="flex gap-2">
                                                    <div className="h-3 w-3 rounded-full bg-zinc-800" />
                                                    <div className="h-3 w-3 rounded-full bg-zinc-800" />
                                                </div>
                                                <div className="px-3 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-500 text-[10px] tracking-widest uppercase">
                                                    PostgreSQL / Edge Runtime
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                <div className="flex gap-4">
                                                    <span className="text-zinc-700 select-none">01</span>
                                                    <span className="text-blue-400">CREATE TYPE</span>
                                                    <span className="text-zinc-400"> user_role </span>
                                                    <span className="text-purple-400">AS ENUM </span>
                                                    <span className="text-zinc-500">(&apos;OWNER&apos;, &apos;ADMIN&apos;, &apos;MEMBER&apos;);</span>
                                                </div>
                                                <div className="flex gap-4">
                                                    <span className="text-zinc-700 select-none">02</span>
                                                    <span className="text-blue-400">CREATE TABLE</span>
                                                    <span className="text-zinc-400"> organizations </span>
                                                    <span className="text-zinc-500">(</span>
                                                </div>
                                                <div className="flex gap-4 pl-4">
                                                    <span className="text-zinc-700 select-none">03</span>
                                                    <span className="text-zinc-300">id </span>
                                                    <span className="text-purple-400">UUID </span>
                                                    <span className="text-blue-400">PRIMARY KEY </span>
                                                    <span className="text-zinc-500">DEFAULT </span>
                                                    <span className="text-zinc-300">gen_random_uuid(),</span>
                                                </div>
                                                <div className="flex gap-4 pl-4">
                                                    <span className="text-zinc-700 select-none">04</span>
                                                    <span className="text-zinc-300">settings </span>
                                                    <span className="text-purple-400">JSONB </span>
                                                    <span className="text-zinc-500">NOT NULL,</span>
                                                </div>
                                                <div className="flex gap-4 pl-4">
                                                    <span className="text-zinc-700 select-none">05</span>
                                                    <span className="text-zinc-300">stripe_id </span>
                                                    <span className="text-purple-400">TEXT </span>
                                                    <span className="text-zinc-500">UNIQUE</span>
                                                </div>
                                                <div className="flex gap-4">
                                                    <span className="text-zinc-700 select-none">06</span>
                                                    <span className="text-zinc-500">);</span>
                                                </div>
                                            </div>

                                            {/* Interactive Cursor Overlay */}
                                            <motion.div
                                                animate={{
                                                    x: [40, 400, 200, 40],
                                                    y: [100, 20, 150, 100],
                                                    opacity: [0, 1, 1, 0]
                                                }}
                                                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                                                className="absolute pointer-events-none"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <MousePointer2 className="h-5 w-5 text-blue-500 fill-blue-500" />
                                                    <div className="px-2 py-1 rounded bg-blue-500 text-white text-[10px] font-bold shadow-lg">Arc Bot</div>
                                                </div>
                                            </motion.div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                </div>

                {/* ── Footer Stats ── */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    className="mt-32 pt-16 border-t border-zinc-800/80 flex flex-wrap justify-center md:justify-between items-center gap-12"
                >
                    <div className="flex items-center gap-10">
                        <div>
                            <p className="text-[24px] font-bold text-white mb-1">99.9%</p>
                            <p className="text-[12px] text-zinc-600 font-medium uppercase tracking-wider">Dialect Accuracy</p>
                        </div>
                        <div className="h-8 w-[1px] bg-zinc-800" />
                        <div>
                            <p className="text-[24px] font-bold text-white mb-1">&lt;200ms</p>
                            <p className="text-[12px] text-zinc-600 font-medium uppercase tracking-wider">Sync Latency</p>
                        </div>
                    </div>

                </motion.div>
            </div>
        </section>
    );
}
