"use client";

import { motion } from "framer-motion";

const platforms = [
  "PostgreSQL",
  "MySQL",
  "SQLite",
  "Supabase",
  "Prisma",
  "Drizzle",
  "TypeORM",
  "PlanetScale",
];

export function TrustBar() {
  return (
    <section className="px-6 py-10">
      <div className="mx-auto max-w-6xl rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-8 backdrop-blur-sm">
        <p className="mb-6 text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">
          Exports cleanly to your stack
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {platforms.map((platform, index) => (
            <motion.div
              key={platform}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: index * 0.05 }}
              className="rounded-lg border border-white/10 bg-[#121720] px-3 py-2 text-center text-[12px] font-semibold text-white/70"
            >
              {platform}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
