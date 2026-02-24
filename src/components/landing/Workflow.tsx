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
  },
  {
    number: "02",
    title: "Visualize & Partner",
    description:
      "Watch as Arc AI visualizes your schema instantly. Refine the architecture as partners with ease.",
    icon: Eye,
  },
  {
    number: "03",
    title: "Export & Ship",
    description:
      "Once satisfied, export generated SQL, Prisma, or TypeScript. It's production-ready in seconds.",
    icon: Share2,
  },
];

export function Workflow() {
  return (
    <section id="workflow" className="relative z-10 px-6 py-24 md:py-32">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <h2 className="text-[28px] font-bold tracking-tight text-white md:text-[32px] leading-tight">
            From initial idea to<br />
            <span className="text-white/30">production-ready schema.</span>
          </h2>
        </motion.div>

        <div className="grid gap-4 md:grid-cols-3 md:gap-6">
          {steps.map((step, index) => (
            <motion.article
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group relative flex flex-col rounded-[40px] border border-white/5 bg-[#0F0F0F] p-8 md:p-10 transition-all duration-300 hover:border-white/10"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03]">
                  <step.icon className="h-5 w-5 text-white/70" />
                </div>
                <span className="text-[32px] font-bold tracking-tighter text-white/[0.03] transition-colors group-hover:text-white/[0.05]">
                  {step.number}
                </span>
              </div>

              <div className="mt-12 flex-grow">
                <h3 className="text-[20px] font-bold tracking-tight text-white md:text-[22px]">
                  {step.title}
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-white/40">
                  {step.description}
                </p>
              </div>

              <div className="mt-12">
                <button className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-white/30 transition-colors group-hover:text-white/60">
                  Learn More <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
