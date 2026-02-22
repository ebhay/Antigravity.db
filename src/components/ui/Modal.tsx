"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "./Button";

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    description?: string;
    children: React.ReactNode;
    className?: string;
}

export function Modal({
    isOpen,
    onClose,
    title,
    description,
    children,
    className,
}: ModalProps) {
    React.useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleEsc);
        return () => window.removeEventListener("keydown", handleEsc);
    }, [onClose]);

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98, y: 10 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className={cn(
                            "relative z-50 w-full max-w-2xl overflow-hidden rounded-xl border border-border/40 bg-card shadow-[0_32px_64px_-12px_rgba(0,0,0,0.1)]",
                            className
                        )}
                    >
                        <div className="flex items-center justify-between p-5 pb-0">
                            <div>
                                {title && (
                                    <h2 className="text-[17px] font-semibold text-foreground tracking-tight">
                                        {title}
                                    </h2>
                                )}
                                {description && (
                                    <p className="mt-0.5 text-[13px] text-muted-foreground/70">
                                        {description}
                                    </p>
                                )}
                            </div>
                            <button
                                onClick={onClose}
                                className="rounded-full p-2 text-muted-foreground/40 transition-all hover:bg-secondary hover:text-foreground"
                            >
                                <X className="h-4 w-4" strokeWidth={2.5} />
                            </button>
                        </div>
                        <div className="p-5 max-h-[80vh] overflow-y-auto no-scrollbar">{children}</div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
