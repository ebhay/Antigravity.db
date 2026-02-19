"use client";

import { motion } from "framer-motion";

const steps = [
    {
        number: "01",
        title: "Ideate visually",
        description:
            "Forget whiteboards. Drop entities onto an infinite canvas and draw connections between them. Your schema takes shape before you write a single line of SQL.",
        accent: "#3b82f6",
        detail: "Infinite canvas · Multi-select · Smart alignment",
    },
    {
        number: "02",
        title: "Generate instantly",
        description:
            "As you design, Antigravity generates normalized, production-ready SQL, Prisma schema, and TypeScript types in real-time. Zero manual scripting.",
        accent: "#8b5cf6",
        detail: "SQL · Prisma · TypeORM · Drizzle · TypeScript",
    },
    {
        number: "03",
        title: "Integrate anywhere",
        description:
            "Copy generated code directly to your terminal or push a migration file to GitHub. From whiteboard to deployed schema in minutes.",
        accent: "#10b981",
        detail: "GitHub · Clipboard · Migration files · CI/CD",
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
