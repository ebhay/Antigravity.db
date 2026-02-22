"use client";

import { motion } from "framer-motion";
import { MessageSquare, Eye, Share2, ArrowRight } from "lucide-react";

const steps = [
    {
        number: "01",
        title: "Brief Arc AI",
        description:
            "Describe your business logic in plain English. Arc AI understands complex relations and hierarchies instinctively.",
        icon: MessageSquare,
        accent: "#3b82f6",
    },
    {
        number: "02",
        title: "Visualize & Partner",
        description:
            "Watch as Arc AI visualizes your schema instantly. Refine the architecture as partners with ease.",
        icon: Eye,
        accent: "#8b5cf6",
    },
    {
        number: "03",
        title: "Export & Ship",
        description:
            "Once satisfied, export generated SQL, Prisma, or TypeScript. It's production-ready in seconds.",
        icon: Share2,
        accent: "#10b981",
    },
];

export function Workflow() {
    return (
        <section id="workflow" className="py-40 px-6 relative overflow-hidden">
            <div className="mx-auto max-w-7xl">

                {/* Header Area */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-24">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="max-w-2xl"
                    >
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-600 mb-6">
                            The Experience
                        </p>
                        <h2 className="text-[44px] md:text-[60px] font-bold tracking-[-0.04em] leading-[1.05] text-white">
                            From initial idea to
                            <br />
                            <span className="text-zinc-500">production-ready schema.</span>
                        </h2>
                    </motion.div>
                </div>

                {/* Steps Horizontal Layout */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
                    {steps.map((step, i) => (
                        <motion.div
                            key={step.number}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                            className="group relative flex flex-col items-start p-10 rounded-[32px] bg-white/[0.01] border border-white/[0.04] hover:border-white/[0.08] hover:bg-white/[0.02] transition-all duration-500 overflow-hidden"
                        >
                            {/* Background Glow */}
                            <div
                                className="absolute -top-24 -right-24 h-48 w-48 rounded-full blur-[80px] opacity-0 group-hover:opacity-20 transition-opacity duration-700 pointer-events-none"
                                style={{ backgroundColor: step.accent }}
                            />

                            {/* Step Header */}
                            <div className="flex items-center justify-between w-full mb-10 relative z-10">
                                <div
                                    className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900 border border-white/[0.05] shadow-xl group-hover:scale-110 group-hover:border-zinc-700 transition-all duration-500"
                                >
                                    <step.icon className="h-6 w-6 text-zinc-400 group-hover:text-white transition-colors" />
                                </div>
                                <span className="text-[32px] font-bold text-zinc-900 group-hover:text-zinc-800 transition-colors pointer-events-none">
                                    {step.number}
                                </span>
                            </div>

                            {/* Content */}
                            <div className="relative z-10">
                                <h3 className="text-[22px] font-bold text-white mb-4 tracking-tight group-hover:text-white transition-colors">
                                    {step.title}
                                </h3>
                                <p className="text-zinc-500 text-[15px] leading-relaxed group-hover:text-zinc-400 transition-colors">
                                    {step.description}
                                </p>
                            </div>

                            {/* Footer Arrow (Decorative) */}
                            <div className="mt-12 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-700 group-hover:text-white/40 transition-colors">
                                Learn More
                                <ArrowRight className="h-3 w-3" />
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Workflow Footer */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    className="mt-24 flex justify-center"
                >
                    <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-zinc-950 border border-white/[0.05] text-[13px] text-zinc-500">
                        <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
                        Average time from prompt to export: <span className="text-white font-bold">45 Seconds</span>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
