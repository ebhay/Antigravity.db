"use client";

import { motion } from "framer-motion";

export function Footer() {
    return (
        <footer className="relative z-10 overflow-hidden bg-[#0A0A0A] py-24 md:py-32">
            <div className="mx-auto max-w-[1400px] px-6">
                <div className="relative flex flex-col items-center justify-center">
                    {/* Massive background branding */}
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                        className="pointer-events-none select-none text-center font-black tracking-[-0.05em] leading-none"
                        style={{
                            fontSize: 'clamp(80px, 18vw, 240px)',
                            color: 'rgba(255, 255, 255, 0.03)'
                        }}
                    >
                        Antigravity<span className="opacity-50">.db</span>
                    </motion.h2>

                    {/* Contributors PFPs */}
                    <div className="absolute inset-x-0 flex flex-col items-center justify-center gap-6">
                        <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-white">
                            made with love
                        </p>
                        <div className="flex items-center justify-center -space-x-3">
                            {[
                                { username: "ebhay", name: "Abhay" },
                                { username: "adarshabhishek", name: "Adarsh" },
                                { username: "Sthakur729", name: "Sthakur" },
                                { username: "soumyajit069", name: "Soumyajit" },
                                { username: "itsabhinavism", name: "Abhinav" },
                                { username: "ALOK0078", name: "Alok" },
                            ].map(({ username, name }, i) => (
                                <motion.a
                                    key={username}
                                    href={`https://github.com/${username}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.4, delay: i * 0.1 }}
                                    whileHover={{
                                        scale: 1.2,
                                        zIndex: 50,
                                        transition: { duration: 0.2 }
                                    }}
                                    className="relative h-12 w-12 rounded-full border-2 border-[#0A0A0A] bg-zinc-900 shadow-2xl transition-all"
                                >
                                    <img
                                        src={`https://github.com/${username}.png?size=96`}
                                        alt={name}
                                        className="h-full w-full rounded-full object-cover opacity-80 transition-opacity hover:opacity-100"
                                        loading="lazy"
                                    />
                                </motion.a>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Subtle bottom line */}
            <div className="absolute bottom-0 left-0 h-[1px] w-full bg-gradient-to-r from-transparent via-white/5 to-transparent" />
        </footer>
    );
}
