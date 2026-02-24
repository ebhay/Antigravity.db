"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { Database, Bolt, Brain, Lock, Users, Upload } from "lucide-react";

export default function Features() {
  return (
    <section id="features" className="relative z-10 bg-[#0A0A0A] px-6 py-24 md:py-32">
      <div className="mx-auto max-w-6xl">
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12 md:mb-16"
        >
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#334cec]">
            SaaS Ready
          </p>
          <h2 className="max-w-2xl text-[36px] font-semibold leading-[1.04] tracking-[-0.03em] text-white md:text-[52px]">
            The architecture foundation<br />for your next 10M users.
          </h2>
        </motion.header>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-6">
          <FeatureCard
            className="md:col-span-8 min-h-[300px]"
            icon={<Database className="h-4.5 w-4.5 text-[#4285f4]" />}
            badge="Canvas"
            title="Infinite canvas for your data model."
            description="Drag, connect, and structure your schema visually. Stay in flow while relationships stay clear and documented automatically."
            footer="Support for One-to-One, One-to-Many, Many-to-Many"
          />

          <FeatureCard
            className="md:col-span-4 min-h-[300px]"
            icon={<Bolt className="h-4.5 w-4.5 text-[#fbbc05]" />}
            badge="Real-time"
            title="Code appears as you design."
            description="Every canvas update instantly reflects in SQL, Prisma, and TypeScript exports without a single click."
            codeSnippet
          />

          <FeatureCard
            className="md:col-span-6 min-h-[220px]"
            icon={<Brain className="h-4.5 w-4.5 text-[#34a853]" />}
            badge="Arc AI"
            title="Intelligent Architecture Partner."
            description="Arc understands your business intent and proposes normalized patterns you can adopt or edit immediately."
          />

          <FeatureCard
            className="md:col-span-6 min-h-[220px]"
            icon={<Users className="h-4.5 w-4.5 text-[#ea4335]" />}
            badge="Collab"
            title="Real-time collaboration."
            description="Co-edit with your team using presence and cursor awareness. Built for modern engineering teams."
          />

          <FeatureCard
            className="md:col-span-4 min-h-[320px]"
            icon={<Lock className="h-4.5 w-4.5 text-emerald-400" />}
            badge="Secure"
            title="Your schema is safe and synced."
            description="Stay in control. No account required to start. Share links for live collaboration and keep ownership of your data."
            security
          />

          <FeatureCard
            className="md:col-span-8 min-h-[320px]"
            icon={<Upload className="h-4.5 w-4.5 text-white/70" />}
            badge="Import"
            title="Import existing SQL schemas."
            description="Paste your existing PostgreSQL, MySQL, or SQLite DDL and watch Antigravity visualize your entire database structure instantly."
            footer="SQL DDL • Prisma Schema • More coming soon"
          />
        </div>
      </div>
    </section>
  );
}

function FeatureCard({
  className,
  icon,
  badge,
  title,
  description,
  footer,
  codeSnippet,
  security,
}: {
  className: string;
  icon: ReactNode;
  badge: string;
  title: string;
  description: string;
  footer?: string;
  codeSnippet?: boolean;
  security?: boolean;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, scale: 0.98 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className={`group relative overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.02] p-8 backdrop-blur-3xl transition-all duration-500 hover:border-white/20 hover:bg-white/[0.04] ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.03),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative z-10 mb-8 flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition-transform duration-500 group-hover:scale-110">
          {icon}
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white/50">
          {badge}
        </span>
      </div>

      <div className="relative z-10">
        <h3 className="max-w-[320px] text-[28px] font-bold leading-[1.05] tracking-[-0.03em] text-white md:text-[34px]">
          {title}
        </h3>
        <p className="mt-5 max-w-[340px] text-[16px] leading-relaxed text-white/40">
          {description}
        </p>
      </div>

      {codeSnippet && (
        <div className="relative z-10 mt-8 overflow-hidden rounded-2xl border border-white/10 bg-black/40 p-4">
          <pre className="text-[12px] leading-relaxed text-[#4285f4]/80 font-mono">
            {`CREATE TABLE users (
  id uuid PRIMARY KEY,
  email text UNIQUE
);`}
          </pre>
          <div className="absolute top-3 right-3 h-1.5 w-1.5 rounded-full bg-emerald-500/50" />
        </div>
      )}

      {security && (
        <div className="relative z-10 mt-8 space-y-3">
          <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/5 px-4 py-3 text-[13px] text-white/70">
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            End-to-end encrypted
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/5 px-4 py-3 text-[13px] text-white/50">
            <div className="h-1.5 w-1.5 rounded-full bg-white/20" />
            No account required
          </div>
        </div>
      )}

      {footer && (
        <div className="relative z-10 mt-auto pt-8">
          <p className="text-[11px] font-medium uppercase tracking-widest text-white/25">
            {footer}
          </p>
        </div>
      )}
    </motion.article>
  );
}
