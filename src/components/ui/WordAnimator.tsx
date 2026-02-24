"use client";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion"; // Defaulting to framer-motion as it is standard and in package.json
import React from "react";

interface WordAnimatorProps {
    words: string[];
    duration?: number;
    className?: string;
}

const WordAnimator: React.FC<WordAnimatorProps> = ({
    words,
    duration = 2,
    className = "",
}) => {
    const [currentIndex, setCurrentIndex] = React.useState(0);

    React.useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % words.length);
        }, duration * 1000);

        return () => clearInterval(interval);
    }, [words.length, duration]);

    return (
        <span
            style={{
                display: "inline-block",
                position: "relative",
                verticalAlign: "bottom",
            }}
            className={cn("text-left overflow-hidden border border-white/20 rounded-2xl px-5 py-1.5 bg-black shadow-2xl backdrop-blur-md", className)}
        >
            {/* Black background is inherent to the container now, noise on top */}
            <span className="absolute inset-0 z-10 pointer-events-none opacity-30 animate-noise-jitter mix-blend-screen"
                style={{
                    backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=\"0 0 200 200\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cfilter id=\"noiseFilter\"%3E%3CfeTurbulence type=\"fractalNoise\" baseFrequency=\"0.65\" numOctaves=\"3\" stitchTiles=\"stitch\"/%3E%3C/filter%3E%3Crect width=\"100%25\" height=\"100%25\" filter=\"url(%23noiseFilter)\"/%3E%3C/svg%3E')",
                    backgroundSize: '150px 150px'
                }}
            ></span>

            <AnimatePresence mode="popLayout">
                <motion.span
                    key={currentIndex}
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -40, opacity: 0 }}
                    transition={{
                        duration: 0.5,
                        ease: [0.4, 0.0, 0.2, 1],
                    }}
                    style={{
                        position: "absolute",
                        display: "block",
                        left: 0,
                        right: 0,
                        textAlign: "center",
                        zIndex: 20
                    }}
                    className="bg-gradient-to-b from-white via-[#a2b6fa] to-[#334cec] bg-clip-text text-transparent italic font-black"
                >
                    {words[currentIndex]}
                </motion.span>
            </AnimatePresence>
            {/* Invisible text to maintain correct spacing */}
            <span className="invisible italic font-black" style={{ visibility: "hidden" }}>{words[currentIndex]}</span>
        </span>
    );
};

export default WordAnimator;
