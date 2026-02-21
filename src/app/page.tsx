"use client";

import { Database } from "lucide-react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState, useEffect } from "react";

import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { AISchema } from "@/components/landing/AISchema";
import { Workflow } from "@/components/landing/Workflow";
import { TrustBar } from "@/components/landing/TrustBar";
import { Interstitial } from "@/components/landing/Interstitial";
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

  return (
    <div ref={containerRef} className="min-h-screen bg-[#09090b] text-white overflow-x-hidden">

      {/* Navigation */}
      <nav className={`fixed top-0 z-50 w-full transition-all duration-500 ${scrolled ? "border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-2xl" : "bg-transparent"}`}>
        <div className="mx-auto flex h-[56px] max-w-6xl items-center justify-between px-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-white shadow-sm transition-transform group-hover:scale-105">
              <Database className="h-3.5 w-3.5 text-black" strokeWidth={2.5} />
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-white">
              Antigravity<span className="text-zinc-500">.db</span>
            </span>
          </Link>

          {/* Links */}
          <div className="hidden md:flex items-center gap-1">
            {["Features", "Workflow", "FAQ"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="px-3 py-1.5 rounded-md text-[13px] font-medium text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition-all duration-150"
              >
                {item}
              </a>
            ))}
            <a
              href="https://github.com/ebhay/Antigravity.db"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-md text-[13px] font-medium text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition-all duration-150"
            >
              GitHub
            </a>
          </div>

          {/* CTA */}
          <div className="flex items-center gap-2">
            <Link href="/dashboard">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="h-8 px-4 rounded-md text-[13px] font-medium bg-white text-black hover:bg-zinc-100 transition-colors shadow-sm"
              >
                Open App
              </motion.button>
            </Link>
          </div>
        </div>
      </nav>

      <Hero opacity={opacity} scale={scale} yTranslate={yTranslate} />
      <AISchema />
      <TrustBar />
      <Features />
      <Interstitial />
      <Workflow />
      <FAQ />
      <Footer />
    </div>
  );
}
