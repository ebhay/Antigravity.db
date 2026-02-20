"use client";

import { CollabPeer } from "@/hooks/useCollaboration";
import { motion, AnimatePresence } from "framer-motion";

interface PresenceAvatarsProps {
    peers: CollabPeer[];
    myName: string;
    myColor: string;
}

function initials(name: string) {
    return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

export function PresenceAvatars({ peers, myName, myColor }: PresenceAvatarsProps) {
    const all = [{ name: myName, color: myColor, clientId: -1 }, ...peers];

    return (
        <div className="flex items-center">
            <AnimatePresence>
                {all.map((user, i) => (
                    <motion.div
                        key={user.clientId}
                        initial={{ opacity: 0, scale: 0.5, x: 10 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        transition={{ duration: 0.2 }}
                        className="relative group"
                        style={{ marginLeft: i === 0 ? 0 : -8, zIndex: all.length - i }}
                    >
                        {/* Avatar circle */}
                        <div
                            className="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white border-2 border-background shadow-sm cursor-default"
                            style={{ backgroundColor: user.color }}
                        >
                            {initials(user.name)}
                        </div>

                        {/* Tooltip */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-[11px] font-medium text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                            {user.clientId === -1 ? `${user.name} (You)` : user.name}
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}
