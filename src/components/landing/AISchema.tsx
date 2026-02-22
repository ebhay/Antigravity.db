"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { Brain, Code2, Zap, Cpu, MousePointer2, Pyramid, Terminal, ShieldCheck } from "lucide-react";
import { useRef } from "react";
import Image from "next/image";

export function AISchema() {
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start end", "end start"]
    });

    return (
        <section ref={containerRef} id="ai" className="py-40 px-6 relative overflow-hidden bg-[#09090b]">
            {/* ── Background Patterns ── */}
            <div className="pointer-events-none absolute inset-0 -z-10">
                <div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[1000px] w-[1000px] opacity-[0.1]"
                    style={{
                        background: "radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 70%)",
                    }}
                />
            </div>

            <div className="mx-auto max-w-7xl">
                {/* ── Section Header ── */}
                <div className="relative mb-24 flex flex-col items-center text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="mb-8"
                    >
                        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-blue-500/20 bg-blue-500/5 text-blue-400 text-[12px] font-bold uppercase tracking-[0.2em] backdrop-blur-md">
                            <Cpu className="h-3.5 w-3.5" />
                            Arc AI Architect
                        </div>
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="text-[48px] md:text-[72px] font-bold tracking-tight leading-[1.1] text-white max-w-4xl"
                    >
                        Design systems that
                        <br />
                        <span className="text-zinc-600">scale without limit.</span>
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="mt-8 text-zinc-500 text-[18px] md:text-[20px] max-w-2xl leading-relaxed"
                    >
                        Brief your vision, partner with intelligence, and export production-ready
                        infrastructure in milliseconds.
                    </motion.p>
                </div>

                {/* ── Premium Bento Grid ── */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 auto-rows-fr">

                    {/* 1. The Logic Engine (The Prompt Card) */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="lg:col-span-4 rounded-[32px] border border-white/[0.05] bg-[#0c0c0e] p-8 flex flex-col justify-between group overflow-hidden relative"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Terminal className="h-24 w-24 text-white -rotate-12" />
                        </div>

                        <div>
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 border border-blue-500/20 mb-8">
                                <Brain className="h-6 w-6 text-blue-400" />
                            </div>
                            <h3 className="text-[24px] font-bold text-white mb-4">Logic-to-Schema</h3>
                            <p className="text-zinc-500 text-[15px] leading-relaxed mb-8">
                                Simply describe your business logic. Arc handles normalized joins and performance indexing.
                            </p>
                        </div>

                        <div className="relative rounded-2xl bg-black/40 border border-white/[0.08] p-5 backdrop-blur-sm">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                                <span className="text-[10px] uppercase font-bold text-zinc-600 tracking-widest leading-none">Your Request</span>
                            </div>
                            <p className="text-[13px] text-zinc-100 font-medium leading-relaxed italic">
                                &quot;Design Bank DB for account and kyc related stuff&quot;
                            </p>
                            <div className="mt-4 flex flex-wrap gap-2">
                                <span className="text-[9px] px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono">FINTECH</span>
                                <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono">KYC-ENABLED</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* 2. The Main Visual (Banking Schema Card) */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="lg:col-span-8 relative overflow-hidden rounded-[32px] border border-white/[0.05] bg-black shadow-2xl group min-h-[440px]"
                    >
                        <Image
                            src="https://ik.imagekit.io/mc4gxcm0a/image.png"
                            alt="Arc Bot Banking Schema"
                            fill
                            className="object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-1000"
                        />

                        {/* Overlay Gradient */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />

                        {/* Branding Overlay */}
                        <div className="absolute top-10 left-10 flex items-center gap-4 z-20 backdrop-blur-md bg-white/[0.02] border border-white/[0.08] px-6 py-3 rounded-2xl shadow-2xl">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/20 border border-blue-500/30">
                                <Pyramid className="h-6 w-6 text-blue-400 fill-blue-400/20" />
                            </div>
                            <div>
                                <span className="text-[16px] font-bold text-white block leading-tight">Arc Bot</span>
                                <span className="text-[10px] text-blue-400/60 font-medium uppercase tracking-[0.1em]">Lead Architect</span>
                            </div>
                        </div>

                        {/* Hover Badge */}
                        <div className="absolute bottom-10 right-10 flex items-center gap-2 group-hover:translate-y-[-5px] transition-transform duration-500">
                            <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xl text-white/40 text-[11px] font-bold uppercase tracking-widest">
                                High Fidelity View
                            </div>
                        </div>
                    </motion.div>

                    {/* 3. The Output (SQL Code Card) */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="lg:col-span-7 rounded-[32px] border border-white/[0.05] bg-[#0c0c0e] p-1 shadow-2xl relative overflow-hidden"
                    >
                        <div className="h-full w-full bg-[#0d0d10] rounded-[30px] p-10 flex flex-col">
                            <div className="flex items-center justify-between mb-10">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 rounded-xl bg-zinc-800/50 border border-white/[0.08]">
                                        <Code2 className="h-5 w-5 text-blue-400" />
                                    </div>
                                    <p className="text-[18px] font-bold text-white tracking-tight">Structured Performance</p>
                                </div>
                                <div className="flex gap-1.5">
                                    <div className="h-2 w-2 rounded-full bg-zinc-800" />
                                    <div className="h-2 w-2 rounded-full bg-zinc-800" />
                                </div>
                            </div>

                            <div className="flex-grow rounded-2xl bg-black/50 border border-white/[0.05] p-8 font-mono text-[13px] relative overflow-hidden">
                                <div className="space-y-1.5 opacity-90">
                                    <p className="text-blue-400/80">CREATE TABLE <span className="text-zinc-200">transactions</span> (</p>
                                    <p className="pl-6 text-zinc-400">id <span className="text-purple-400/80">UUID</span> <span className="text-blue-400/60">PRIMARY KEY</span>,</p>
                                    <p className="pl-6 text-zinc-400">account_id <span className="text-purple-400/80">UUID</span> <span className="text-blue-400/60">REFERENCES</span> accounts(id),</p>
                                    <p className="pl-6 text-zinc-400">amount <span className="text-purple-400/80">DECIMAL(12,2)</span> <span className="text-blue-400/60">NOT NULL</span>,</p>
                                    <p className="pl-6 text-zinc-400">created_at <span className="text-purple-400/80">TIMESTAMP</span> <span className="text-blue-400/60">DEFAULT</span> NOW()</p>
                                    <p className="text-zinc-600">);</p>
                                </div>

                                {/* Animated Cursor */}
                                <motion.div
                                    animate={{
                                        x: [20, 250, 100, 20],
                                        y: [80, 20, 120, 80],
                                        opacity: [0, 1, 1, 0]
                                    }}
                                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                                    className="absolute pointer-events-none"
                                >
                                    <div className="flex items-center gap-2">
                                        <MousePointer2 className="h-4 w-4 text-blue-500 fill-blue-500" />
                                        <div className="px-2 py-1 rounded bg-blue-600 text-white text-[9px] font-bold border border-white/20">Arc Bot</div>
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </motion.div>

                    {/* 4. Connectivity (Sync Card) */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="lg:col-span-5 rounded-[32px] border border-white/[0.05] bg-[#0c0c0e] p-10 flex flex-col items-center justify-center text-center relative group"
                    >
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.03),transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

                        <div className="relative mb-8">
                            <div className="h-20 w-20 rounded-3xl bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                                <Zap className="h-10 w-10 text-emerald-400/80" />
                            </div>
                            <div className="absolute -bottom-1 -right-1 h-5 w-5 bg-[#0c0c0e] rounded-lg p-0.5">
                                <div className="h-full w-full rounded bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                            </div>
                        </div>

                        <h3 className="text-[20px] font-bold text-white mb-2 tracking-tight">Zero-Latency Sync</h3>
                        <p className="text-zinc-500 text-[14px] leading-relaxed max-w-[240px]">
                            Collaborate in real-time. Your partner Arc reflects changes as fast as you type them.
                        </p>

                        <div className="mt-10 flex items-center gap-2 px-6 py-2 rounded-full bg-emerald-500/5 border border-emerald-500/10 backdrop-blur-md">
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400/50" />
                            <span className="text-[10px] uppercase font-bold text-emerald-400/60 tracking-[0.2em]">Verified Secure</span>
                        </div>
                    </motion.div>

                </div>
            </div>
        </section>
    );
}
