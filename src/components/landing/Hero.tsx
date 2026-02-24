"use client";

import { motion, MotionValue } from "framer-motion";
import { ArrowRight, Pyramid, Play } from "lucide-react";
import Link from "next/link";
import { ShaderGradientCanvas, ShaderGradient } from '@shadergradient/react';

import WordAnimator from "@/components/ui/WordAnimator";
import ShimmerButton from "@/components/ui/ShimmerButton";

export function Hero({
  opacity,
  scale,
  yTranslate,
}: {
  opacity: MotionValue<number>;
  scale: MotionValue<number>;
  yTranslate: MotionValue<number>;
}) {
  const words = ["Production-Ready", "Instant", "Visual", "Structured "];

  return (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-black">
      {/* Background Shader Layer */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <ShaderGradientCanvas
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
          }}
          lazyLoad={false}
          fov={45}
          pixelDensity={1}
        >
          <ShaderGradient
            animate='on'
            type='sphere'
            wireframe={false}
            shader='defaults'
            uTime={0}
            uSpeed={0.3}
            uStrength={0.3}
            uDensity={0.8}
            uFrequency={5.5}
            uAmplitude={3.2}
            positionX={-0.1}
            positionY={0}
            positionZ={0}
            rotationX={0}
            rotationY={130}
            rotationZ={70}
            color1='#2d4abb'
            color2='#334cec'
            color3='#8da0ce'
            reflection={0.4}
            // View (camera) props
            cAzimuthAngle={270}
            cPolarAngle={180}
            cDistance={0.5}
            cameraZoom={15.1}
            // Effect props
            lightType='env'
            brightness={0.8}
            envPreset='city'
            grain='on'
            // Tool props
            toggleAxis={false}
            zoomOut={false}
            hoverState=''
            // Optional - if using transition features
            enableTransition={false}
          />
        </ShaderGradientCanvas>
      </div>

      {/* Hero Content Layer - High Z-Index and Relative to ensure visibility */}
      <div className="relative z-50 flex w-full max-w-5xl flex-col items-center px-6 text-center pt-24">
        <motion.div
          style={{ scale, y: yTranslate }}
          className="w-full flex flex-col items-center"
        >
          {/* Hero Badge */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#334cec] py-1 px-1 pr-4 shadow-[0_0_20px_rgba(51,76,236,0.5)] transition-all hover:scale-[1.02] pointer-events-auto cursor-pointer group"
          >
            <div className="flex items-center justify-center rounded-full bg-white px-3 py-0.5 text-[10px] font-bold text-[#334cec] uppercase tracking-wider">
              Update
            </div>
            <div className="flex items-center gap-2 ml-0.5">
              <Pyramid className="h-3.5 w-3.5 text-white group-hover:rotate-12 transition-transform" />
              <span className="font-semibold tracking-wide text-white text-[13px]">Arc Bot is Live</span>
              <ArrowRight className="h-3.5 w-3.5 text-white/70 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </motion.div>

          {/* Headline with UI Layouts Typography */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="text-[44px] font-extrabold leading-[1.05] tracking-tighter text-white sm:text-[60px] md:text-[72px] lg:text-[88px] max-w-4xl drop-shadow-xl"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            Don&apos;t Just Design Databases, <br className="hidden sm:block" />
            Ship <WordAnimator words={words} className="mx-2" /> Ones.
          </motion.h1>

          {/* Subheadline centered with specific width */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 mx-auto max-w-[720px] text-[17px] leading-[1.6] text-white/80 md:text-[20px] font-medium drop-shadow-sm"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            Describe your vision  visualize instantly, edit visually, and export production-ready <strong className="text-white">SQL, Prisma, or TypeScript </strong>in seconds.
          </motion.p>

          {/* CTA Buttons strictly centered */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-12 flex flex-col items-center gap-8"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center justify-center">
              <Link href="/dashboard">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-white px-8 text-[16px] font-bold text-black shadow-xl transition-all hover:bg-neutral-100"
                >
                  Start designing
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              </Link>
              <button
                className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-8 text-[16px] font-bold text-white shadow-xl backdrop-blur-md transition-all hover:bg-white/10"
              >
                <Play className="h-4 w-4 fill-white" />
                Watch demo
              </button>
            </div>

            {/* Feature List */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[14px] font-medium text-white/40">
              <div className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-white/20" />
                No account required
              </div>
              <div className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-white/20" />
                Local Storage
              </div>
              <div className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-white/20" />
                MIT licensed
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
