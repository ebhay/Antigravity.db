"use client";

import { Database, Play, Github } from "lucide-react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState, useEffect } from "react";

import { Hero } from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import ExportShowcase from "@/components/landing/ExportShowcase";
import { Interstitial } from "@/components/landing/Interstitial";
import { Workflow } from "@/components/landing/Workflow";
import { FAQ } from "@/components/landing/FAQ";
import { Footer } from "@/components/landing/Footer";

export default function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });

  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const opacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.15], [1, 0.97]);
  const yTranslate = useTransform(scrollYProgress, [0, 0.15], [0, -30]);
  const navItems = [
    { label: "Features", href: "#features" },
    { label: "Workflow", href: "#workflow" },
    { label: "FAQ", href: "#faq" },
  ];

  return (
    <div ref={containerRef} className="landing-page min-h-screen overflow-x-hidden bg-[#0A0A0A] text-white selection:bg-[#334cec]/30 selection:text-white">
      {/* Dynamic Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 top-[-180px] h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(0,75,255,0.15),transparent_70%)] opacity-30" />
        <div className="absolute -right-24 top-[200px] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(0,75,255,0.12),transparent_70%)] opacity-30" />
      </div>

      <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-32px)] max-w-5xl transition-all duration-500">
        <div className={`mx-auto flex h-[58px] items-center justify-between px-6 rounded-2xl border border-white/10 transition-all duration-500 ${scrolled ? "bg-black/60 shadow-[0_8px_32px_rgba(0,0,0,0.4)]" : "bg-black/30"
          } backdrop-blur-xl`}>
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-white shadow-sm transition-transform group-hover:scale-105">
              <Database className="h-4 w-4 text-black" strokeWidth={3} />
            </div>
            <span className="text-[16px] font-bold tracking-tight text-white">
              Antigravity<span className="text-white/30">.db</span>
            </span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="rounded-full px-4 py-2 text-[13px] font-bold text-white/50 transition-all duration-150 hover:bg-white/5 hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </div>

          <Link href="/dashboard">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="h-10 rounded-xl bg-[#334cec] px-6 text-[13px] font-bold text-white shadow-[0_8px_24px_-8px_rgba(51,76,236,0.6)] transition-all hover:bg-[#2a3eb8]"
            >
              Open App
            </motion.button>
          </Link>
        </div>
      </nav>

      <Hero opacity={opacity} scale={scale} yTranslate={yTranslate} />

      {/* Video Thumbnail Section */}
      <section className="relative z-20 mx-auto max-w-6xl px-6 -mt-32 pb-24">
        <div className="relative rounded-[48px] border border-white/10 bg-white/[0.02] p-4 backdrop-blur-3xl shadow-[0_0_50px_rgba(0,0,0,0.5)]">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="relative group cursor-pointer"
          >
            <a
              href="https://www.youtube.com/watch?v=your-video-id"
              target="_blank"
              rel="noopener noreferrer"
              className="block relative overflow-hidden rounded-[36px] border border-white/10 bg-black/40 shadow-2xl transition-all duration-500 group-hover:scale-[1.002] group-hover:border-white/20"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10 opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
              <img
                src="https://ik.imagekit.io/mc4gxcm0a/antigravity.png?updatedAt=1771771779025"
                alt="Antigravity Demo"
                className="w-full h-auto object-cover opacity-90 transition-opacity group-hover:opacity-100"
              />
              {/* Play Button Overlay */}
              <div className="absolute inset-0 flex items-center justify-center z-20">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-xl transition-all duration-500 group-hover:scale-110 group-hover:bg-white/20 group-hover:border-white/40">
                  <Play className="h-7 w-7 text-white fill-white ml-1" />
                </div>
              </div>
            </a>

            {/* Decorative Glow */}
            <div className="absolute -inset-4 -z-10 animate-pulse rounded-[40px] bg-gradient-to-r from-[#334cec]/20 via-transparent to-[#334cec]/20 blur-3xl opacity-30" />
          </motion.div>
        </div>
      </section>

      <Features />
      <ExportShowcase />
      <div className="py-12" />
      <Interstitial />
      <Workflow />
      <FAQ />
      <Footer />

      {/* Floating GitHub Button */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
        className="fixed bottom-8 right-8 z-[60]"
      >
        <a
          href="https://github.com/ebhay/Antigravity.db"
          target="_blank"
          rel="noopener noreferrer"
          className="group relative flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-black/40 backdrop-blur-xl transition-all duration-300 hover:scale-110 hover:border-[#334cec]/50 hover:bg-[#334cec]/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
        >
          <Github className="h-6 w-6 text-white transition-colors group-hover:text-[#334cec]" />

          {/* Tooltip */}
          <div className="absolute right-full mr-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 whitespace-nowrap">
            <div className="rounded-lg border border-white/10 bg-black/80 px-3 py-1.5 text-[12px] font-bold text-white backdrop-blur-md">
              Contribute on GitHub
            </div>
          </div>

          {/* Glow Effect */}
          <div className="absolute inset-0 -z-10 rounded-2xl bg-[#334cec]/20 blur-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </a>
      </motion.div>
    </div>
  );
}
