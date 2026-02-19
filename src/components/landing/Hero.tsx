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
                    className="absolute inset-x-0 top-0 h-[600px]"
                    style={{
                        background:
                            "radial-gradient(ellipse 70% 50% at 50% -10%, rgba(59,130,246,0.15) 0%, transparent 100%)",
                    }}
                />
                {/* Fine dot grid */}
                <div
                    className="absolute inset-0 opacity-[0.35]"
                    style={{
                        backgroundImage:
                            "radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)",
                        backgroundSize: "28px 28px",
                    }}
                />
                {/* Vignette */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#09090b_100%)]" />
            </div>

            <motion.div
                style={{ opacity, scale, y: yTranslate }}
                className="relative z-10 flex flex-col items-center text-center w-full max-w-4xl"
            >
                {/* ── Badge ── */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-zinc-700/60 bg-zinc-900/80 px-4 py-1.5 backdrop-blur-sm"
                >
                    <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-blue-500" />
                    </span>
                    <span className="text-[12px] font-medium text-zinc-400 tracking-wide">
                        Free forever · No login required
                    </span>
                </motion.div>

                {/* ── Headline ── */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.08, ease: "easeOut" }}
                    className="text-[52px] md:text-[72px] lg:text-[84px] font-bold tracking-[-0.04em] leading-[1.0] text-white"
                >
                    Stop writing SQL
                    <br />
                    <span
                        className="bg-clip-text text-transparent"
                        style={{
                            backgroundImage:
                                "linear-gradient(135deg, #ffffff 0%, #71717a 100%)",
                        }}
                    >
                        by hand.
                    </span>
                </motion.h1>

                {/* ── Subheadline ── */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.16, ease: "easeOut" }}
                    className="mt-6 max-w-[520px] text-[17px] leading-[1.65] text-zinc-400 font-normal"
                >
                    Draw tables, drag relationships, and watch production-ready{" "}
                    <span className="text-zinc-200 font-medium">SQL, Prisma, and TypeScript</span>{" "}
                    appear instantly —<br></br> no account, no setup, runs offline.
                </motion.p>

                {/* ── CTAs ── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.24, ease: "easeOut" }}
                    className="mt-10 flex flex-col sm:flex-row items-center gap-3"
                >
                    <Link href="/dashboard">
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 text-[14px] font-semibold text-black shadow-[0_1px_2px_rgba(0,0,0,0.3)] hover:bg-zinc-100 transition-colors"
                        >
                            Start designing
                            <ArrowRight className="h-4 w-4" />
                        </motion.button>
                    </Link>
                    <motion.a
                        href="https://youtu.be/bgJ_1WuhUig?si=oXv6ElM80-uUAlVI"
                        target="_blank"
                        rel="noopener noreferrer"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="inline-flex h-11 items-center gap-2 rounded-lg border border-zinc-700/80 bg-zinc-900/60 px-6 text-[14px] font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors backdrop-blur-sm"
                    >
                        <Play className="h-3.5 w-3.5 fill-current opacity-80" />
                        Watch demo
                    </motion.a>
                </motion.div>

                {/* ── Microcopy ── */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.65, delay: 0.36 }}
                    className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-1"
                >
                    {["No account needed", "Runs offline", "MIT licensed"].map((t) => (
                        <span key={t} className="flex items-center gap-1.5 text-[12px] text-zinc-600">
                            <span className="h-[3px] w-[3px] rounded-full bg-zinc-700" />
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
                        src="https://ik.imagekit.io/mc4gxcm0a/antigravity.db.png"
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
