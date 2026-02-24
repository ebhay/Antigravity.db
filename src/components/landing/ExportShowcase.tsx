"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

type Platform = {
    name: string;
    logoUrl: string;
};

const exportPlatforms: Platform[] = [
    { name: "PostgreSQL", logoUrl: "https://cdn.simpleicons.org/postgresql" },
    { name: "MySQL", logoUrl: "https://cdn.simpleicons.org/mysql" },
    { name: "SQLite", logoUrl: "https://cdn.simpleicons.org/sqlite" },
    { name: "Supabase", logoUrl: "https://cdn.simpleicons.org/supabase" },
    { name: "Neon DB", logoUrl: "https://svgl.app/library/neon.svg" },
    { name: "PlanetScale", logoUrl: "https://cdn.simpleicons.org/planetscale/white" },
    { name: "Turso", logoUrl: "https://cdn.simpleicons.org/turso" },
    { name: "MongoDB", logoUrl: "https://cdn.simpleicons.org/mongodb" },
    { name: "Redis", logoUrl: "https://cdn.simpleicons.org/redis" },
    { name: "Prisma", logoUrl: "https://cdn.simpleicons.org/prisma" },
    { name: "Drizzle", logoUrl: "https://cdn.simpleicons.org/drizzle" },
    { name: "Convex", logoUrl: "https://svgl.app/library/convex.svg" },
    { name: "TypeScript", logoUrl: "https://cdn.simpleicons.org/typescript" },
    { name: "Vercel", logoUrl: "https://cdn.simpleicons.org/vercel/white" },
    { name: "Railway", logoUrl: "https://cdn.simpleicons.org/railway/white" },
];

function PlatformLogo({ platform }: { platform: Platform }) {
    const [hasError, setHasError] = useState(false);

    if (hasError) {
        return (
            <div className="flex h-8 w-8 items-center justify-center text-[11px] font-semibold text-white/70">
                {platform.name.slice(0, 2).toUpperCase()}
            </div>
        );
    }

    return (
        <Image
            src={platform.logoUrl}
            alt={platform.name}
            width={32}
            height={32}
            unoptimized
            className="h-8 w-8 object-contain opacity-90 transition-opacity duration-300 group-hover:opacity-100"
            onError={() => setHasError(true)}
        />
    );
}

export default function ExportShowcase() {
    return (
        <section className="px-6 py-24 md:py-32">
            <div className="mx-auto max-w-6xl">
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="mb-12 md:mb-16"
                >
                    <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">
                        Exports
                    </p>
                    <h2 className="max-w-3xl text-[36px] font-semibold leading-[1.04] tracking-[-0.03em] text-white md:text-[52px]">
                        Ship schema output to the tools your team already runs.
                    </h2>
                    <p className="mt-4 max-w-3xl text-[14px] leading-relaxed text-white/60 md:text-[15px]">
                        Clean SQL, NoSQL, ORM models, and typed definitions that are easy to review and safe to version.
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-white/55">
                        {["Deterministic output", "Migration-friendly", "Team-ready"].map((item) => (
                            <div key={item} className="inline-flex items-center gap-2">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400/90" />
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>

            </div>
            <div className="relative left-1/2 h-[92px] w-screen -translate-x-1/2 overflow-hidden">
                <div className="logo-tilt-band absolute left-1/2 top-1/2 w-[102vw] -translate-x-1/2 -translate-y-1/2 bg-[#070d1f] py-2">
                    <div className="noise-overlay pointer-events-none absolute inset-0 -z-10 opacity-45" />
                    <div className="export-marquee flex w-max items-center gap-8 hover:[animation-play-state:paused]">
                        {[...exportPlatforms, ...exportPlatforms].map((platform, index) => (
                            <div
                                key={`${platform.name}-${index}`}
                                className="group inline-flex items-center gap-3 px-2 py-2"
                            >
                                <PlatformLogo platform={platform} />
                                <span className="whitespace-nowrap text-[15px] font-medium tracking-tight text-white/80">
                                    {platform.name}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <style jsx>{`
        .logo-tilt-band {
          transform: rotate(0deg);
          transform-origin: center;
        }

        .noise-overlay {
          background-image:
            radial-gradient(ellipse at 18% 78%, rgba(88, 116, 188, 0.22), transparent 48%),
            radial-gradient(ellipse at 82% 24%, rgba(104, 132, 204, 0.18), transparent 44%),
            linear-gradient(135deg, rgba(130, 155, 225, 0.06) 25%, transparent 25%, transparent 50%, rgba(130, 155, 225, 0.06) 50%, rgba(130, 155, 225, 0.06) 75%, transparent 75%, transparent),
            url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.95' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.35'/%3E%3C/svg%3E"),
            url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cg fill='none' stroke='rgba(166,186,240,0.08)' stroke-width='1'%3E%3Cpath d='M0 32h64M32 0v64'/%3E%3C/g%3E%3C/svg%3E");
          background-size: auto, auto, 24px 24px, 150px 150px, 64px 64px;
          background-repeat: no-repeat, no-repeat, repeat, repeat, repeat;
          background-position: left 0 bottom -18px, right 0 top -14px, 0 0, center, center;
          mix-blend-mode: screen;
        }

        @keyframes export-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .export-marquee {
          animation: export-marquee 36s linear infinite;
          will-change: transform;
        }
        @media (max-width: 768px) {
          .export-marquee {
            animation-duration: 26s;
          }
        }
      `}</style>
        </section>
    );
}
