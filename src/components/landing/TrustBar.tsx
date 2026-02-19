"use client";

import { motion } from "framer-motion";

const brands = [
    { name: "PostgreSQL", icon: "https://cdn.simpleicons.org/postgresql" },
    { name: "MySQL", icon: "https://cdn.simpleicons.org/mysql" },
    { name: "Supabase", icon: "https://cdn.simpleicons.org/supabase" },
    { name: "MongoDB", icon: "https://cdn.simpleicons.org/mongodb" },
    { name: "PlanetScale", icon: "https://cdn.simpleicons.org/planetscale" },
    { name: "Vercel", icon: "https://cdn.simpleicons.org/vercel" },
    { name: "Railway", icon: "https://cdn.simpleicons.org/railway" },
    { name: "Prisma", icon: "https://cdn.simpleicons.org/prisma" },
    { name: "Neon", icon: "https://cdn.simpleicons.org/neon" },
    { name: "Turso", icon: "https://cdn.simpleicons.org/turso" },
    { name: "Drizzle", icon: "https://cdn.simpleicons.org/drizzle" },
];

function BrandLogo({ name, icon }: { name: string; icon: string }) {
    return (
        <div className="flex items-center gap-2.5 group cursor-default shrink-0">
            {/* Logo image — white-filtered for uniform monochrome look */}
            <img
                src={icon}
                alt={name}
                width={20}
                height={20}
                className="h-5 w-5 opacity-40 group-hover:opacity-70 transition-opacity duration-300"
                style={{ filter: "brightness(0) invert(1)" }}
                onError={(e) => {
                    // fallback: hide img if CDN fails, show initials only
                    (e.target as HTMLImageElement).style.display = "none";
                }}
            />
            <span className="text-[13px] font-semibold text-zinc-600 group-hover:text-zinc-400 transition-colors duration-300 tracking-tight whitespace-nowrap">
                {name}
            </span>
        </div>
    );
}

export function TrustBar() {
    return (
        <section className="relative border-y border-zinc-800/60 py-10 overflow-hidden">
            {/* Edge fades */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-28 z-10 bg-gradient-to-r from-[#09090b] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-28 z-10 bg-gradient-to-l from-[#09090b] to-transparent" />

            <p className="mb-7 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-700">
                Exports to every major platform
            </p>

            {/* Marquee track */}
            <div className="flex overflow-hidden select-none">
                <motion.div
                    animate={{ x: ["0%", "-50%"] }}
                    transition={{ repeat: Infinity, duration: 28, ease: "linear" }}
                    className="flex shrink-0 items-center gap-10 pr-10"
                >
                    {/* Duplicate list for seamless loop */}
                    {[...brands, ...brands].map((brand, i) => (
                        <BrandLogo key={`${brand.name}-${i}`} name={brand.name} icon={brand.icon} />
                    ))}
                </motion.div>
            </div>
        </section>
    );
}
