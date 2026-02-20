"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CollabPeer } from "@/hooks/useCollaboration";

interface RemoteCursorsProps {
    peers: CollabPeer[];
}

export function RemoteCursors({ peers }: RemoteCursorsProps) {
    return (
        <div className="pointer-events-none absolute inset-0 z-50 overflow-hidden">
            <AnimatePresence>
                {peers.map((peer) => {
                    if (!peer.cursor) return null;

                    return (
                        <motion.div
                            key={peer.clientId}
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{
                                opacity: 1,
                                scale: 1,
                                x: peer.cursor.x,
                                y: peer.cursor.y
                            }}
                            exit={{ opacity: 0, scale: 0 }}
                            transition={{
                                type: "spring",
                                stiffness: 250,
                                damping: 30,
                                mass: 0.5,
                                opacity: { duration: 0.2 }
                            }}
                            className="absolute left-0 top-0 flex flex-col gap-1 items-start"
                            style={{ zIndex: 9999 + peer.clientId }}
                        >
                            {/* Cursor Arrow */}
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                                className="drop-shadow-sm"
                            >
                                <path
                                    d="M5.65376 12.3785L17.027 19.3444C18.6678 20.3491 20.7226 19.1678 20.7226 17.2474V3.11181C20.7226 1.19139 18.6678 0.0101344 17.027 1.01485L5.65376 7.98069C4.10306 8.93018 4.10306 11.429 5.65376 12.3785Z"
                                    fill={peer.color}
                                    stroke="white"
                                    strokeWidth="2"
                                />
                            </svg>

                            {/* User Label */}
                            <motion.div
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="px-2 py-1 rounded-md text-[10px] font-bold text-white whitespace-nowrap shadow-sm backdrop-blur-md"
                                style={{ backgroundColor: peer.color }}
                            >
                                {peer.name}
                            </motion.div>
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
}
