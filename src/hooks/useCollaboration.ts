"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import * as Y from "yjs";
import { Table, Relationship } from "@/types/schema";

// ── Stable session color ──────────────────────────────────────────────────────
const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];
function randomColor() { return COLORS[Math.floor(Math.random() * COLORS.length)]; }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function throttle(func: (...args: any[]) => void, limit: number) {
    let inThrottle: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return function (this: any, ...args: any[]) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => (inThrottle = false), limit);
        }
    };
}

export interface CollabPeer {
    name: string;
    color: string;
    clientId: number;
    cursor?: { x: number, y: number } | null;
}

interface WebrtcProvider {
    awareness: {
        setLocalStateField: (field: string, value: unknown) => void;
        getStates: () => Map<number, Record<string, unknown>>;
        on: (event: string, cb: () => void) => void;
    };
    on: (event: string, cb: () => void) => void;
    destroy: () => void;
}

export type CollabStatus =
    | "idle"
    | "connecting"
    | "connected"
    | "error";

interface UseCollaborationOptions {
    roomId: string | null;
    password: string | null;
    userName: string;
    onRemoteUpdate: (tables: Table[], relationships: Relationship[]) => void;
}

export interface UseCollaborationReturn {
    peers: CollabPeer[];
    connected: boolean;
    status: CollabStatus;
    statusMsg: string;
    isActive: boolean;
    myColor: string;
    pushUpdate: (tables: Table[], relationships: Relationship[]) => void;
    updateCursor: (x: number | null, y: number | null) => void;
}

// ── Signaling servers — local first, then public fallbacks ────────────────────
// The local server (signaling-server.js) must be running: node signaling-server.js
const SIGNALING = [
    process.env.NEXT_PUBLIC_SIGNALING_SERVER,
    "wss://signaling.yjs.dev",
    "wss://y-webrtc-signaling-eu.herokuapp.com",
    "wss://y-webrtc-signaling-us.herokuapp.com",
].filter(Boolean) as string[];

if (process.env.NODE_ENV === "development") {
    SIGNALING.push("ws://localhost:4444");
}

const GOOGLE_STUN = {
    config: {
        iceServers: [
            { urls: "stun:stun.l.google.com:19302" },
            { urls: "stun:global.stun.twilio.com:3478" },
        ],
    },
};

export function useCollaboration({
    roomId,
    password,
    userName,
    onRemoteUpdate,
}: UseCollaborationOptions): UseCollaborationReturn {
    const [peers, setPeers] = useState<CollabPeer[]>([]);
    const [connected, setConnected] = useState(false);
    const [status, setStatus] = useState<CollabStatus>("idle");
    const [statusMsg, setStatusMsg] = useState("");

    const myColor = useRef(randomColor()).current;
    const ydocRef = useRef<Y.Doc | null>(null);
    const providerRef = useRef<WebrtcProvider | null>(null);
    const isRemoteRef = useRef(false);
    const lastHashRef = useRef<string>("");
    const onUpdateRef = useRef(onRemoteUpdate);
    onUpdateRef.current = onRemoteUpdate;

    const isActive = !!(roomId && password && userName);

    // ── Update Cursor ────────────────────────────────────────────────────────
    // ── Update Cursor ────────────────────────────────────────────────────────
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const updateCursor = useCallback(
        throttle((x: number | null, y: number | null) => {
            if (!providerRef.current) return;
            providerRef.current.awareness.setLocalStateField("cursor", x !== null && y !== null ? { x, y } : null);
        }, 50),
        []
    );

    // ── Push local schema → Y.js ──────────────────────────────────────────────
    const pushUpdate = useCallback(
        (tables: Table[], relationships: Relationship[]) => {
            if (!ydocRef.current || isRemoteRef.current) return;
            const hash = JSON.stringify({ tables, relationships });
            if (hash === lastHashRef.current) return;
            lastHashRef.current = hash;

            const doc = ydocRef.current;
            const yT = doc.getMap<Table>("tables");
            const yR = doc.getMap<Relationship>("relationships");

            doc.transact(() => {
                const existing = new Set(yT.keys());
                const incoming = new Set(tables.map((t) => t.id));
                for (const id of existing) if (!incoming.has(id)) yT.delete(id);
                for (const t of tables) {
                    if (JSON.stringify(yT.get(t.id)) !== JSON.stringify(t)) yT.set(t.id, t);
                }
                const existingR = new Set(yR.keys());
                const incomingR = new Set(relationships.map((r) => r.id));
                for (const id of existingR) if (!incomingR.has(id)) yR.delete(id);
                for (const r of relationships) {
                    if (JSON.stringify(yR.get(r.id)) !== JSON.stringify(r)) yR.set(r.id, r);
                }
            });
        },
        [],
    );

    // ── Bootstrap WebRTC session ──────────────────────────────────────────────
    useEffect(() => {
        if (!roomId || !password || !userName || typeof window === "undefined") return;

        let cancelled = false;
        setStatus("connecting");
        setStatusMsg("Connecting to signaling server…");

        const doc = new Y.Doc();
        ydocRef.current = doc;
        const yT = doc.getMap<Table>("tables");
        const yR = doc.getMap<Relationship>("relationships");

        // CHECKPOINT 1 — dynamic import
        console.log("[Collab] Loading y-webrtc…");
        import("y-webrtc")
            .then(({ WebrtcProvider: WebrtcProviderClass }) => {
                if (cancelled) { doc.destroy(); return; }
                console.log("[Collab] Connecting — room:", roomId, "| signaling:", SIGNALING);

                let provider: WebrtcProvider;
                try {
                    provider = new WebrtcProviderClass(roomId, doc, {
                        signaling: SIGNALING,
                        password,
                        maxConns: 20,
                        filterBcConns: false,   // allow BroadcastChannel too
                        peerOpts: GOOGLE_STUN,
                    }) as unknown as WebrtcProvider;
                } catch (err) {
                    console.error("[Collab] WebrtcProvider init failed:", err);
                    if (!cancelled) {
                        setStatus("error");
                        setStatusMsg(`Provider init failed: ${(err as Error).message}`);
                    }
                    doc.destroy();
                    return;
                }
                providerRef.current = provider;

                // Set status to connected once provider is initialized
                setStatus("connected");
                setStatusMsg("");
                setConnected(true);

                // CHECKPOINT 2 — set local presence
                provider.awareness.setLocalStateField("user", {
                    name: userName,
                    color: myColor,
                    clientId: doc.clientID,
                });
                console.log("[Collab] Provider initialized. Room:", roomId);

                // CHECKPOINT 3 — synced (WebRTC peer-to-peer)
                provider.on("synced", () => {
                    console.log("[Collab] Synced with peers.");
                });

                // CHECKPOINT 4 — awareness change (BroadcastChannel OR WebRTC peers)
                provider.awareness.on("change", () => {
                    if (cancelled) return;
                    const list: CollabPeer[] = [];
                    provider.awareness.getStates().forEach((state: Record<string, unknown>, cid: number) => {
                        if (cid !== doc.clientID) {
                            const user = state.user as { name: string, color: string } | undefined;
                            if (user) {
                                list.push({
                                    name: user.name,
                                    color: user.color,
                                    clientId: cid,
                                    cursor: (state.cursor as { x: number, y: number }) || null
                                });
                            }
                        }
                    });
                    console.log("[Collab] Awareness update. Others online:", list.length);
                    setPeers(list);
                });

                // CHECKPOINT 5 — remote schema changes → Zustand
                const handleChange = () => {
                    if (cancelled) return;
                    const tables = Array.from(yT.values());
                    const relationships = Array.from(yR.values());
                    console.log("[Collab] Remote update — tables:", tables.length, "rels:", relationships.length);
                    lastHashRef.current = JSON.stringify({ tables, relationships });
                    isRemoteRef.current = true;
                    onUpdateRef.current(tables, relationships);
                    isRemoteRef.current = false;
                };
                yT.observeDeep(handleChange);
                yR.observeDeep(handleChange);
            })
            .catch((err) => {
                console.error("[Collab] y-webrtc import failed:", err);
                if (!cancelled) {
                    setStatus("error");
                    setStatusMsg(`Failed to load y-webrtc: ${err.message}`);
                }
                doc.destroy();
            });

        return () => {
            cancelled = true;
            providerRef.current?.destroy();
            doc.destroy();
            ydocRef.current = null;
            providerRef.current = null;
            setConnected(false);
            setPeers([]);
            setStatus("idle");
            setStatusMsg("");
            lastHashRef.current = "";
        };
    }, [roomId, password, userName, myColor]);

    return { peers, connected, status, statusMsg, isActive, myColor, pushUpdate, updateCursor };
}
