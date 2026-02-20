"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Link2, Copy, Check, Users, Wifi, WifiOff, Share2, Pencil } from "lucide-react";
import { CollabPeer, CollabStatus } from "@/hooks/useCollaboration";

const NAME_KEY = "ag-collab-name";

interface ShareModalProps {
    isOpen: boolean;
    onClose: () => void;
    isCollabActive: boolean;
    isConnected: boolean;
    status: CollabStatus;
    statusMsg: string;
    peers: CollabPeer[];
    myName: string;
    myColor: string;
    projectId: string;
    onStart: (shareUrl: string, password: string, userName: string) => void;
    onStop: () => void;
    activeShareUrl: string | null;
}

async function generatePassword(): Promise<string> {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    return btoa(String.fromCharCode(...bytes))
        .replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

function initials(name: string) {
    return name.trim().split(/\s+/).map((w) => w[0]).join("").toUpperCase().slice(0, 2) || "?";
}

export function ShareModal({
    isOpen, onClose, isCollabActive, status, statusMsg,
    peers, myName, myColor, projectId, onStart, onStop, activeShareUrl,
}: ShareModalProps) {
    const [copied, setCopied] = useState(false);
    const [starting, setStarting] = useState(false);
    const [nameInput, setNameInput] = useState(() => {
        if (typeof window !== "undefined") {
            return localStorage.getItem(NAME_KEY) || "";
        }
        return "";
    });
    const [nameError, setNameError] = useState("");

    const handleStart = useCallback(async () => {
        const trimmed = nameInput.trim();
        if (!trimmed) { setNameError("Please enter your name before sharing."); return; }
        setNameError("");
        setStarting(true);
        localStorage.setItem(NAME_KEY, trimmed); // remember for next time
        const password = await generatePassword();
        const url = `${window.location.origin}/dashboard/${projectId}#k=${password}`;
        onStart(url, password, trimmed);
        setStarting(false);
    }, [nameInput, projectId, onStart]);

    const handleCopy = () => {
        if (!activeShareUrl) return;
        navigator.clipboard.writeText(activeShareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        key="backdrop"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        key="modal"
                        initial={{ opacity: 0, scale: 0.96, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 8 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#111113] shadow-2xl overflow-hidden">

                            {/* Header */}
                            <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-800">
                                        <Share2 className="h-4 w-4 text-zinc-400" />
                                    </div>
                                    <div>
                                        <h2 className="text-[15px] font-semibold text-white">Share schema</h2>
                                        <p className="text-[12px] text-zinc-500">Real-time · E2E encrypted · P2P</p>
                                    </div>
                                </div>
                                <button onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-800 hover:text-white transition-colors">
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            {/* Body */}
                            <div className="p-6 space-y-5">
                                {!isCollabActive ? (
                                    /* ── Pre-start: name + generate ───────────────── */
                                    <div className="space-y-5">
                                        <div className="flex items-center gap-3 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
                                            <Users className="h-5 w-5 text-zinc-500 shrink-0" />
                                            <p className="text-[13px] text-zinc-400">
                                                Invite teammates to edit this schema in real-time. The encryption key lives only in the URL — your data never touches any server.
                                            </p>
                                        </div>

                                        {/* Name input */}
                                        <div>
                                            <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-600 mb-2">
                                                Your display name
                                            </label>
                                            <div className="relative">
                                                <Pencil className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-600" />
                                                <input
                                                    type="text"
                                                    placeholder="e.g. Abhay"
                                                    value={nameInput}
                                                    onChange={(e) => { setNameInput(e.target.value); setNameError(""); }}
                                                    onKeyDown={(e) => { if (e.key === "Enter") handleStart(); }}
                                                    maxLength={32}
                                                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white placeholder-zinc-600 text-[14px] outline-none focus:border-zinc-500 transition-colors"
                                                    autoFocus
                                                />
                                            </div>
                                            {nameError && (
                                                <p className="mt-1.5 text-[12px] text-red-500">{nameError}</p>
                                            )}
                                            <p className="mt-1.5 text-[11px] text-zinc-700">Shown to collaborators as your identity in the session.</p>
                                        </div>

                                        <button
                                            onClick={handleStart}
                                            disabled={starting || !nameInput.trim()}
                                            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-white text-[14px] font-semibold text-black hover:bg-zinc-100 transition-colors disabled:opacity-40"
                                        >
                                            <Link2 className="h-4 w-4" />
                                            {starting ? "Generating link…" : "Generate share link"}
                                        </button>
                                    </div>

                                ) : (
                                    /* ── Active session ────────────────────────────── */
                                    <div className="space-y-4">

                                        {/* Connection status */}
                                        <div className={`flex items-center gap-2 text-[12px] font-medium px-3 py-2 rounded-lg ${status === 'connected'
                                            ? "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20"
                                            : status === 'error'
                                                ? "text-red-400 bg-red-500/10 border border-red-500/20"
                                                : "text-amber-400 bg-amber-500/10 border border-amber-500/20"
                                            }`}>
                                            {status === 'connected'
                                                ? <><Wifi className="h-3.5 w-3.5" /> Connected · P2P active</>
                                                : status === 'error'
                                                    ? <><WifiOff className="h-3.5 w-3.5" /> {statusMsg || 'Connection error'}</>
                                                    : <><WifiOff className="h-3.5 w-3.5 animate-pulse" /> Waiting for peers to join…</>
                                            }
                                        </div>

                                        {/* Share link */}
                                        <div>
                                            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-600 mb-2">Share link</p>
                                            <div className="flex gap-2">
                                                <div className="flex-1 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 font-mono text-[11px] text-zinc-500 truncate">
                                                    {activeShareUrl}
                                                </div>
                                                <button
                                                    onClick={handleCopy}
                                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors"
                                                >
                                                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                                                </button>
                                            </div>
                                        </div>

                                        {/* People online */}
                                        <div>
                                            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-600 mb-2">
                                                People online — {peers.length + 1}
                                            </p>
                                            <div className="space-y-1.5">
                                                {/* Self */}
                                                <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-zinc-900/50">
                                                    <span
                                                        className="h-6 w-6 rounded-full text-[10px] font-bold text-white flex items-center justify-center shrink-0"
                                                        style={{ backgroundColor: myColor }}
                                                    >
                                                        {initials(myName)}
                                                    </span>
                                                    <span className="text-[13px] text-white font-medium">{myName}</span>
                                                    <span className="ml-auto text-[10px] text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded">you</span>
                                                </div>
                                                {/* Peers */}
                                                {peers.map((peer) => (
                                                    <motion.div
                                                        key={peer.clientId}
                                                        initial={{ opacity: 0, x: -8 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        exit={{ opacity: 0, x: -8 }}
                                                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-zinc-900/50"
                                                    >
                                                        <span
                                                            className="h-6 w-6 rounded-full text-[10px] font-bold text-white flex items-center justify-center shrink-0"
                                                            style={{ backgroundColor: peer.color }}
                                                        >
                                                            {initials(peer.name)}
                                                        </span>
                                                        <span className="text-[13px] text-zinc-300">{peer.name}</span>
                                                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-between border-t border-zinc-800 px-6 py-4 bg-zinc-950/50">
                                <p className="text-[11px] text-zinc-700">
                                    {isCollabActive ? "Data flows P2P · server never sees plaintext" : "No account needed · free forever"}
                                </p>
                                {isCollabActive && (
                                    <button
                                        onClick={() => { onStop(); onClose(); }}
                                        className="text-[12px] font-medium text-red-500 hover:text-red-400 transition-colors"
                                    >
                                        Stop sharing
                                    </button>
                                )}
                            </div>

                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
