"use client";

import { motion, MotionValue } from "framer-motion";
import { ArrowRight, Play, Terminal, Zap } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export function Hero({
    opacity,
    scale,
    yTranslate,
}: {
    opacity: MotionValue<number>;
    scale: MotionValue<number>;
    yTranslate: MotionValue<number>;
}) {
    return (
        <section className="relative flex min-h-screen flex-col items-center justify-center px-6 pt-24 pb-0 overflow-hidden">

            {/* ── Background ── */}
            <div className="pointer-events-none absolute inset-0 -z-10">
                {/* Radial blue glow at top */}
                <div
                    className="absolute inset-x-0 top-0 h-[800px]"
                    style={{
                        background:
                            "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(59,130,246,0.18) 0%, transparent 100%)",
                    }}
                />
                {/* Secondary teal glow for depth */}
                <div
                    className="absolute inset-x-0 top-[20%] h-[400px] opacity-[0.4]"
                    style={{
                        background:
                            "radial-gradient(ellipse 60% 40% at 80% 0%, rgba(20,184,166,0.08) 0%, transparent 100%)",
                    }}
                />

                {/* Fine dot grid with parallax effect hint */}
                <div
                    className="absolute inset-0 opacity-[0.25]"
                    style={{
                        backgroundImage:
                            "radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)",
                        backgroundSize: "32px 32px",
                    }}
                />
                {/* Vignette */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#09090b_100%)]" />
            </div>

            <motion.div
                style={{ opacity, scale, y: yTranslate }}
                className="relative z-10 flex flex-col items-center text-center w-full max-w-5xl"
            >
                {/* ── Badge ── */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="mb-10 inline-flex items-center gap-3 rounded-full border border-zinc-700/50 bg-zinc-900/60 px-4 py-1.5 backdrop-blur-md shadow-2xl"
                >
                    <div className="flex items-center gap-2">
                        <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500" />
                        </span>
                        <span className="text-[11px] font-bold text-blue-400 uppercase tracking-[0.1em]">Cloud Live</span>
                    </div>
                    <div className="h-3 w-[1px] bg-zinc-700/60" />
                    <span className="text-[12px] font-medium text-zinc-400 tracking-wide">
                        Free forever · No account needed
                    </span>
                </motion.div>

                {/* ── Headline ── */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className="text-[60px] md:text-[84px] lg:text-[102px] font-bold tracking-[-0.05em] leading-[0.9] text-white"
                >
                    Design schemas with
                    <br />
                    <span
                        className="bg-clip-text text-transparent pb-2"
                        style={{
                            backgroundImage:
                                "linear-gradient(135deg, #3b82f6 20%, #ffffff 100%)",
                        }}
                    >
                        Arc AI.
                    </span>
                </motion.h1>

                {/* ── Subheadline ── */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-8 max-w-[650px] text-[18px] md:text-[20px] leading-[1.6] text-zinc-400 font-normal"
                >
                    <span className="text-blue-400 font-bold">Arc AI</span> is your intelligent database partner. Describe your vision,
                    visualize instantly, edit visually, and <span className="text-zinc-100 font-semibold underline decoration-blue-500/50 underline-offset-4">export</span> production-ready SQL,
                    Prisma, or TypeScript in seconds.
                </motion.p>

                {/* ── CTAs ── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-12 flex flex-col sm:flex-row items-center gap-4"
                >
                    <Link href="/dashboard">
                        <motion.button
                            whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(59,130,246,0.3)" }}
                            whileTap={{ scale: 0.98 }}
                            className="group relative inline-flex h-12 items-center gap-2 rounded-xl bg-white px-8 text-[15px] font-bold text-black shadow-xl transition-all"
                        >
                            Start designing
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </motion.button>
                    </Link>
                    <motion.a
                        href="https://youtu.be/bgJ_1WuhUig?si=oXv6ElM80-uUAlVI"
                        target="_blank"
                        rel="noopener noreferrer"
                        whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.05)" }}
                        whileTap={{ scale: 0.98 }}
                        className="inline-flex h-12 items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/40 px-8 text-[15px] font-semibold text-zinc-300 backdrop-blur-xl transition-all"
                    >
                        <Play className="h-3.5 w-3.5 fill-current opacity-80" />
                        Watch demo
                    </motion.a>
                </motion.div>

                {/* ── Microcopy ── */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2"
                >
                    {["No account required", "Cloud sync", "MIT licensed"].map((t) => (
                        <span key={t} className="flex items-center gap-2 text-[12px] font-medium text-zinc-600">
                            <div className="h-[4px] w-[4px] rounded-full bg-zinc-800" />
                            {t}
                        </span>
                    ))}
                </motion.div>
            </motion.div>

            {/* ── Product Preview ── */}
            <motion.div
                initial={{ opacity: 0, y: 48, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
                className="relative z-10 mt-20 w-full max-w-5xl px-4 pb-0"
            >
                {/* Window chrome */}
                <div className="rounded-t-2xl border border-b-0 border-zinc-800 bg-zinc-900/80 backdrop-blur-sm px-4 py-3 flex items-center gap-2">
                    <div className="flex gap-1.5">
                        <div className="h-3 w-3 rounded-full bg-zinc-700" />
                        <div className="h-3 w-3 rounded-full bg-zinc-700" />
                        <div className="h-3 w-3 rounded-full bg-zinc-700" />
                    </div>
                    <div className="flex-1 flex justify-center">
                        <div className="flex items-center gap-2 rounded-md border border-zinc-700/60 bg-zinc-800/60 px-3 py-1 text-[11px] text-zinc-500">
                            <Terminal className="h-3 w-3" />
                            antigravity.db — schema designer
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-zinc-600">
                        <Zap className="h-3 w-3 text-blue-500" />
                        Live Preview
                    </div>
                </div>

                {/* Screenshot */}
                <a
                    href="https://youtu.be/bgJ_1WuhUig?si=oXv6ElM80-uUAlVI"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block w-full overflow-hidden rounded-b-2xl border border-zinc-800 bg-zinc-950 aspect-[16/9]"
                >
                    {/* Screen glow on hover */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-10 pointer-events-none"
                        style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(59,130,246,0.06), transparent 70%)" }} />

                    <Image
                        src="https://ik.imagekit.io/mc4gxcm0a/antigravity.png"
                        alt="Antigravity.db — Database Schema Designer"
                        fill
                        className="object-cover opacity-80 group-hover:opacity-100 group-hover:scale-[1.01] transition-all duration-700"
                        unoptimized
                    />

                    {/* Play overlay */}
                    <div className="absolute inset-0 flex items-center justify-center z-20">
                        <motion.div
                            whileHover={{ scale: 1.08 }}
                            whileTap={{ scale: 0.94 }}
                            className="flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-xl shadow-2xl"
                        >
                            <Play className="h-5 w-5 fill-white text-white ml-0.5" />
                        </motion.div>
                    </div>

                    {/* Bottom bar */}
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent h-16 z-10 flex items-end px-6 pb-4">
                        <div className="flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
                            <span className="text-[11px] font-medium text-white/50 tracking-wide uppercase">Live demo · 2:45</span>
                        </div>
                    </div>
                </a>

                {/* Reflection fade */}
                <div className="h-32 w-full bg-gradient-to-b from-zinc-900/20 to-[#09090b]" />
            </motion.div>
        </section>
    );
}
