"use client";

import { motion } from "framer-motion";

const steps = [
    {
        number: "01",
        title: "Ask Arc Bot",
        description:
            "Describe your business requirements in plain English. Arc Bot understands complex relations, multi-tenant hierarchies, and polymorphic structures instinctively.",
        accent: "#3b82f6",
        detail: "Natural Language · Schema Prompt · AI Driven",
    },
    {
        number: "02",
        title: "Visualize & Edit",
        description:
            "Watch as Arc Bot visualizes your schema instantly on an infinite canvas. Refine the architecture visually, add indices, or tweak relations with ease.",
        accent: "#8b5cf6",
        detail: "Real-time Visualization · Visual Editor · Canvas",
    },
    {
        number: "03",
        title: "Copy & Paste",
        description:
            "Once satisfied, simply copy the generated SQL, Prisma schema, or TypeScript types and paste them into your project. It's production-ready infrastructure in seconds.",
        accent: "#10b981",
        detail: "SQL · Prisma · TypeScript · One-click Copy",
    },
];

export function Workflow() {
    return (
        <section id="workflow" className="py-32 px-6">
            <div className="mx-auto max-w-6xl">

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="mb-20"
                >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-600 mb-4">
                        How it works
                    </p>
                    <h2 className="text-[40px] md:text-[52px] font-bold tracking-[-0.03em] leading-[1.08] text-white max-w-lg">
                        From idea to schema
                        <br />
                        <span className="text-zinc-500">in three steps.</span>
                    </h2>
                </motion.div>

                {/* Steps */}
                <div className="relative">
                    {/* Connecting line */}
                    <div className="absolute left-[23px] top-8 bottom-8 w-px bg-zinc-800 hidden md:block" />

                    <div className="space-y-6">
                        {steps.map((step, i) => (
                            <motion.div
                                key={step.number}
                                initial={{ opacity: 0, x: -20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: i * 0.1 }}
                                className="group relative flex gap-8 rounded-2xl border border-zinc-800 bg-zinc-900/30 p-8 hover:border-zinc-700 hover:bg-zinc-900/50 transition-all duration-300"
                            >
                                {/* Step number bubble */}
                                <div
                                    className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-[13px] font-bold text-zinc-400 group-hover:border-zinc-600 transition-colors"
                                >
                                    {step.number}
                                    {/* Color dot */}
                                    <div
                                        className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#09090b] opacity-60 group-hover:opacity-100 transition-opacity"
                                        style={{ background: step.accent }}
                                    />
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                        <div className="flex-1">
                                            <h3 className="text-[20px] font-bold tracking-tight text-white mb-2">
                                                {step.title}
                                            </h3>
                                            <p className="text-[14px] text-zinc-500 leading-relaxed max-w-lg">
                                                {step.description}
                                            </p>
                                        </div>
                                        <div
                                            className="shrink-0 self-start rounded-lg border px-3 py-2 text-[11px] font-medium tracking-wide opacity-60 group-hover:opacity-100 transition-opacity"
                                            style={{
                                                color: step.accent,
                                                borderColor: step.accent + "30",
                                                background: step.accent + "10",
                                            }}
                                        >
                                            {step.detail}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
