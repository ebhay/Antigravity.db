"use client";

import React, { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
    ReactFlow,
    Background,
    Controls,
    Connection,
    Edge,
    Node,
    useNodesState,
    useEdgesState,
    MarkerType,
    ReactFlowProvider,
    NodeTypes,
    BackgroundVariant
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { useSchemaStore } from "@/store/useSchemaStore";
import { TableNode } from "@/components/canvas/TableNode";
import { TableModal } from "@/components/sidebar/TableModal";
import { ExportModal } from "@/components/panels/ExportModal";
import { ImportSchemaModal } from "@/components/panels/ImportSchemaModal";
import { Button, cn } from "@/components/ui/Button";
import {
    Plus,
    ChevronLeft,
    Database,
    Code,
    FileJson,
    Grid,
    Box,
    ChevronRight,
    Download,
    FileUp,
    RefreshCw,
    HelpCircle,
    Layers,
    DatabaseZap,
    Puzzle,
    Braces,
    Cpu,
    Zap,
    FileInput,
    Users
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
    generatePostgreSQL,
    generateMySQL,
    generateSQLite,
    generatePrisma
} from "@/lib/generators/sql";
import { generateMongoDB, generateRedis } from "@/lib/generators/nosql";
import { generateDrizzle, generateConvex } from "@/lib/generators/orm";
import { generateTypeScriptTypes } from "@/lib/generators/types";
import { useHydration } from "@/hooks/useHydration";
import { useCollaboration } from "@/hooks/useCollaboration";
import { PresenceAvatars } from "@/components/ui/PresenceAvatars";
import { ShareModal } from "@/components/panels/ShareModal";
import { RemoteCursors } from "@/components/ui/RemoteCursors";
import { Table as TableType } from "@/types/schema";
import { toJpeg } from "html-to-image";

const nodeTypes: NodeTypes = {
    table: TableNode,
};

function Editor() {
    const isHydrated = useHydration();
    const params = useParams();
    const id = params?.id as string;
    const router = useRouter();
    const { projects, setActiveProject, updateTable, addTable, deleteTable, updateProjectName, addRelationship, importSchema, ensureProject } = useSchemaStore();

    const project = useMemo(() => projects.find((p) => p.id === id), [projects, id]);

    const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

    const [isTableModalOpen, setIsTableModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [editingTable, setEditingTable] = useState<TableType | null>(null);
    const [viewMode, setViewMode] = useState<'schema' | 'relations'>('schema');
    const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
    const [isImportDropdownOpen, setIsImportDropdownOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Collaboration state
    const [collabConfig, setCollabConfig] = useState<{ roomId: string; password: string } | null>(null);
    const [activeShareUrl, setActiveShareUrl] = useState<string | null>(null);
    const [myName, setMyName] = useState<string>("");

    // Guest pending: hash detected but user hasn't entered their name yet
    const [guestPending, setGuestPending] = useState<{ password: string } | null>(() => {
        if (typeof window !== "undefined") {
            const hash = window.location.hash;
            const match = hash.match(/^#k=(.+)$/);
            if (match) return { password: match[1] };
        }
        return null;
    });
    const [guestName, setGuestName] = useState(() => {
        if (typeof window !== "undefined") {
            return localStorage.getItem('ag-collab-name') || "";
        }
        return "";
    });
    const [guestNameErr, setGuestNameErr] = useState("");

    // Detect #k= hash handled in initial state
    const didDetectRef = useRef(false);
    useEffect(() => {
        if (!isHydrated || typeof window === 'undefined') return;
        // Optimization: mark detected as handled if already set
        if (guestPending) didDetectRef.current = true;
    }, [isHydrated, guestPending]);

    const handleGuestJoin = useCallback(() => {
        const name = guestName.trim();
        if (!name) { setGuestNameErr('Please enter your name to join.'); return; }
        if (!guestPending) return;
        setGuestNameErr("");
        localStorage.setItem('ag-collab-name', name);
        ensureProject(id, `Shared — ${id.slice(0, 6)}`);
        setMyName(name);
        setCollabConfig({ roomId: id, password: guestPending.password });
        setGuestPending(null);
    }, [guestName, guestPending, id, ensureProject]);

    const [exportModal, setExportModal] = useState<{ isOpen: boolean; title: string; code: string; language: string }>({
        isOpen: false,
        title: "",
        code: "",
        language: ""
    });

    const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
        sql: true,
        nosql: false,
        orm: false,
        types: false
    });

    const toggleSection = (id: string) => {
        setExpandedSections(prev => ({ ...prev, [id]: !prev[id] }));
    };

    // ── Collaboration ────────────────────────────────────────────────────────
    const { peers, connected, status, statusMsg, isActive: isCollabActive, myColor: collabColor, pushUpdate, updateCursor } = useCollaboration({
        roomId: collabConfig?.roomId ?? null,
        password: collabConfig?.password ?? null,
        userName: myName,
        onRemoteUpdate: (tables, relationships) => {
            importSchema({ tables, relationships });
        },
    });

    // ── Cursor Tracking ──────────────────────────────────────────────────────
    const lastCursorPush = useRef<number>(0);
    const handlePointerMove = useCallback((e: React.PointerEvent) => {
        if (!isCollabActive) return;
        const now = Date.now();
        if (now - lastCursorPush.current < 40) return; // ~25Hz for smoothness vs bandwidth
        lastCursorPush.current = now;

        const bounds = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - bounds.left;
        const y = e.clientY - bounds.top;
        updateCursor(x, y);
    }, [isCollabActive, updateCursor]);

    const handlePointerLeave = useCallback(() => {
        if (!isCollabActive) return;
        updateCursor(null, null);
    }, [isCollabActive, updateCursor]);

    // Sync collabColor handled by using collabColor directly
    const displayColor = collabColor || "#3b82f6";

    // Push local schema changes to Y.js peers
    const schema = project?.schema;
    useEffect(() => {
        if (!isCollabActive || !schema) return;
        pushUpdate(schema.tables, schema.relationships);
    }, [schema, isCollabActive, pushUpdate]);

    // Sync ReactFlow state with Store
    useEffect(() => {
        if (project && isHydrated) {
            setActiveProject(id);

            const newNodes: Node[] = project.schema.tables.map((table) => {
                const hasRelations = project.schema.relationships.some(
                    rel => rel.sourceTableId === table.id || rel.targetTableId === table.id
                );

                return {
                    id: table.id,
                    type: "table",
                    position: table.position,
                    data: {
                        ...table,
                        isDimmed: viewMode === 'relations' && !hasRelations,
                        onEdit: () => {
                            setEditingTable(table);
                            setIsTableModalOpen(true);
                        },
                        onDelete: () => {
                            if (window.confirm(`Are you sure you want to delete table "${table.name}"?`)) {
                                deleteTable(table.id);
                            }
                        }
                    },
                };
            });
            setNodes(newNodes);

            const newEdges: Edge[] = project.schema.relationships.map((rel) => ({
                id: rel.id,
                source: rel.sourceTableId,
                target: rel.targetTableId,
                sourceHandle: rel.sourceColumnId,
                targetHandle: rel.targetColumnId,
                animated: viewMode === 'relations',
                style: {
                    stroke: viewMode === 'relations' ? "var(--primary)" : "hsl(var(--muted-foreground) / 0.3)",
                    strokeWidth: viewMode === 'relations' ? 2 : 1.5,
                    strokeDasharray: '4 4', // gray hashand arrows (likely dashed)
                    transition: 'all 0.3s ease'
                },
                markerEnd: {
                    type: MarkerType.Arrow,
                    color: viewMode === 'relations' ? "var(--primary)" : "hsl(var(--muted-foreground) / 0.5)",
                    strokeWidth: 2,
                },
            }));
            setEdges(newEdges);
        }
    }, [project, isHydrated, id, setActiveProject, setNodes, setEdges, setEditingTable, setIsTableModalOpen, deleteTable, viewMode]);

    const onConnect = useCallback((params: Connection) => {
        if (params.source && params.target && params.sourceHandle && params.targetHandle) {
            addRelationship({
                sourceTableId: params.source,
                sourceColumnId: params.sourceHandle,
                targetTableId: params.target,
                targetColumnId: params.targetHandle,
                type: "1:N",
            });
        }
    }, [addRelationship]);

    const onNodeDragStop = useCallback((_event: React.MouseEvent | React.TouchEvent, node: Node) => {
        updateTable(node.id, { position: node.position });
    }, [updateTable]);

    const lastNodePush = useRef<Record<string, number>>({});
    const onNodeDrag = useCallback((_event: React.MouseEvent | React.TouchEvent, node: Node) => {
        if (!isCollabActive) return;
        const now = Date.now();
        const last = lastNodePush.current[node.id] || 0;
        if (now - last < 50) return; // ~20Hz update during drag for sweetness
        lastNodePush.current[node.id] = now;
        updateTable(node.id, { position: node.position });
    }, [isCollabActive, updateTable]);

    const handleSaveTable = (tableData: TableType) => {
        if (editingTable) {
            updateTable(editingTable.id, tableData);
        } else {
            addTable(tableData);
        }
    };

    // ── Key Bindings ──────────────────────────────────────────────────────────
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                setEditingTable(null);
                setIsTableModalOpen(true);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // ── Export JPEG ───────────────────────────────────────────────────────────
    const reactFlowWrapper = useRef<HTMLDivElement>(null);
    const downloadJpeg = useCallback(() => {
        if (reactFlowWrapper.current === null) return;

        toJpeg(reactFlowWrapper.current, {
            backgroundColor: '#ffffff',
            cacheBust: true,
            quality: 0.95,
        })
            .then((dataUrl) => {
                const link = document.createElement('a');
                link.download = `${project?.name.toLowerCase().replace(/\s+/g, '-')}-canvas.jpg`;
                link.href = dataUrl;
                link.click();
            })
            .catch((err) => {
                console.error('Could not export canvas', err);
            });
    }, [project]);



    const showExport = (type: string) => {
        if (!project) return;
        let code = "";
        let title = "";
        let lang = "";

        switch (type) {
            case 'postgres':
                code = generatePostgreSQL(project);
                title = "PostgreSQL";
                lang = "sql";
                break;
            case 'mysql':
                code = generateMySQL(project);
                title = "MySQL";
                lang = "sql";
                break;
            case 'sqlite':
                code = generateSQLite(project);
                title = "SQLite";
                lang = "sql";
                break;
            case 'mongo':
                code = generateMongoDB(project);
                title = "MongoDB";
                lang = "javascript";
                break;
            case 'redis':
                code = generateRedis(project);
                title = "Redis";
                lang = "markdown";
                break;
            case 'prisma':
                code = generatePrisma(project);
                title = "Prisma";
                lang = "prisma";
                break;
            case 'drizzle':
                code = generateDrizzle(project);
                title = "Drizzle ORM";
                lang = "typescript";
                break;
            case 'convex':
                code = generateConvex(project);
                title = "Convex";
                lang = "typescript";
                break;
            case 'ts':
                code = generateTypeScriptTypes(project);
                title = "TypeScript";
                lang = "typescript";
                break;
        }

        setExportModal({ isOpen: true, title, code, language: lang });
    };

    if (!isHydrated) {
        return (
            <div className="flex h-screen items-center justify-center bg-background">
                <div className="text-center">
                    <Database className="mx-auto h-8 w-8 text-muted-foreground/10 animate-pulse" />
                    <p className="mt-4 text-[13px] text-muted-foreground/40">Loading…</p>
                </div>
            </div>
        );
    }

    // ── Guest Join overlay ────────────────────────────────────────────────────
    if (guestPending) {
        return (
            <div className="flex h-screen items-center justify-center bg-zinc-950 p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full max-w-sm"
                >
                    {/* Brand */}
                    <div className="flex items-center gap-2.5 mb-8">
                        <div className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-white shadow-sm">
                            <Database className="h-3.5 w-3.5 text-black" strokeWidth={2.5} />
                        </div>
                        <span className="text-[15px] font-semibold tracking-tight text-white">
                            Antigravity<span className="text-zinc-500">.db</span>
                        </span>
                    </div>

                    {/* Card */}
                    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
                        <h1 className="text-[20px] font-semibold text-white mb-1.5">Join collaboration</h1>
                        <p className="text-[13px] text-zinc-500 mb-6">
                            You&apos;ve been invited to edit a database schema in real-time. Enter your name so teammates can identify you.
                        </p>

                        <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-600 mb-2">
                            Your display name
                        </label>
                        <input
                            type="text"
                            placeholder="e.g. Abhay"
                            value={guestName}
                            onChange={(e) => { setGuestName(e.target.value); setGuestNameErr(''); }}
                            onKeyDown={(e) => { if (e.key === 'Enter') handleGuestJoin(); }}
                            maxLength={32}
                            autoFocus
                            className="w-full px-4 py-2.5 rounded-xl bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-600 text-[14px] outline-none focus:border-zinc-500 transition-colors mb-1.5"
                        />
                        {guestNameErr && <p className="text-[12px] text-red-500 mb-3">{guestNameErr}</p>}
                        <p className="text-[11px] text-zinc-700 mb-5">Shown to all collaborators in this session.</p>

                        <button
                            onClick={handleGuestJoin}
                            disabled={!guestName.trim()}
                            className="w-full h-10 rounded-xl bg-white text-[14px] font-semibold text-black hover:bg-zinc-100 transition-colors disabled:opacity-40"
                        >
                            Join Session →
                        </button>
                    </div>

                    <p className="text-[11px] text-zinc-700 text-center mt-4">
                        Powered by Y.js · E2E encrypted · No account needed
                    </p>
                </motion.div>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="flex h-screen items-center justify-center bg-background">
                <div className="text-center">
                    <Database className="mx-auto h-8 w-8 text-muted-foreground/10" />
                    <p className="mt-4 text-[13px] text-muted-foreground/40">Schema not found</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen flex-col bg-background text-foreground selection:bg-primary/5">
            {/* Top Bar */}
            <header className="flex h-14 items-center justify-between border-b border-border/40 bg-background/60 backdrop-blur-xl px-4 z-50">
                <div className="flex items-center gap-4 z-20">
                    <Link href="/dashboard" className="flex items-center gap-2.5 group">
                        <div className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-foreground text-background shadow-sm transition-transform group-hover:scale-105 active:scale-95">
                            <Database className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </div>
                        <span className="text-[15px] font-bold tracking-tight text-foreground hidden sm:block">
                            Antigravity<span className="text-muted-foreground/50 font-medium">.db</span>
                        </span>
                    </Link>

                    <div className="h-4 w-[1px] bg-border/40 mx-1 hidden sm:block" />

                    <Link href="/dashboard" className="text-muted-foreground/30 hover:text-foreground transition-all hover:bg-secondary p-1.5 rounded-lg active:scale-95" title="Back to Dashboard">
                        <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
                    </Link>
                </div>

                {/* Centered Project Name */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center gap-0.5 z-10">
                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/30 leading-none">Project</span>
                    <input
                        className="bg-transparent border-none outline-none font-bold text-[14px] text-center text-foreground/90 focus:text-foreground focus:ring-0 w-auto min-w-[200px] hover:bg-secondary/50 px-2 py-0.5 rounded-md transition-all placeholder:text-muted-foreground/30 cursor-text"
                        value={project.name}
                        placeholder="Untitled Database"
                        onChange={(e) => updateProjectName(project.id, e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-3">
                    {/* Status Info */}
                    <div className="hidden lg:flex items-center gap-4 mr-2">
                        <div className="flex items-center gap-1.5">
                            <RefreshCw className="h-3 w-3 text-emerald-500/40 animate-[spin_4s_linear_infinite]" strokeWidth={3} />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/30">Synced</span>
                        </div>
                    </div>

                    <div className="h-4 w-[1px] bg-border/40 mx-1 hidden sm:block" />

                    {/* Collaboration Presence */}
                    {isCollabActive && (
                        <div className="px-1">
                            <PresenceAvatars peers={peers} myName={myName} myColor={displayColor} />
                        </div>
                    )}

                    {/* Actions Group */}
                    <div className="flex items-center gap-1.5 bg-secondary/30 p-1 rounded-xl border border-border/40">
                        <Button
                            variant="ghost"
                            onClick={() => setIsShareModalOpen(true)}
                            size="sm"
                            className={`h-7 px-3 rounded-lg gap-1.5 text-[11px] font-bold uppercase tracking-wider transition-all ${isCollabActive
                                ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20'
                                : 'text-muted-foreground/60 hover:text-foreground hover:bg-background/80'
                                }`}
                        >
                            <Users className="h-3.5 w-3.5" strokeWidth={2.5} />
                            <span className="hidden md:inline">{isCollabActive ? `${peers.length + 1} sharing` : 'Share'}</span>
                        </Button>

                        <div className="w-[1px] h-3 bg-border/40 mx-0.5" />

                        <div className="relative">
                            <Button
                                variant="ghost"
                                onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)}
                                size="sm"
                                className={cn(
                                    "h-7 px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all gap-1.5",
                                    isExportDropdownOpen ? "text-foreground bg-background/80" : "text-muted-foreground/60 hover:text-foreground hover:bg-background/80"
                                )}
                            >
                                <Download className="h-3.5 w-3.5" strokeWidth={2.5} />
                                <span className="hidden md:inline">Export</span>
                                <ChevronRight className={cn("h-3 w-3 transition-transform duration-200", isExportDropdownOpen ? "rotate-90" : "rotate-0")} strokeWidth={2.5} />
                            </Button>

                            {isExportDropdownOpen && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setIsExportDropdownOpen(false)} />
                                    <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-border/40 bg-background/80 backdrop-blur-xl shadow-xl p-1 z-50 flex flex-col gap-0.5 animate-in fade-in zoom-in-95 duration-200">
                                        <button
                                            onClick={() => {
                                                downloadJpeg();
                                                setIsExportDropdownOpen(false);
                                            }}
                                            className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-secondary/50 transition-colors text-left group"
                                        >
                                            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-secondary text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                                <Download className="h-3.5 w-3.5" strokeWidth={2.5} />
                                            </div>
                                            <div>
                                                <div className="text-[12px] font-semibold text-foreground">Canvas Image</div>
                                                <div className="text-[10px] text-muted-foreground/50">Save as high-res JPEG</div>
                                            </div>
                                        </button>
                                        <button
                                            onClick={() => {
                                                setExportModal({
                                                    isOpen: true,
                                                    title: "JSON Export",
                                                    code: JSON.stringify(project, null, 2),
                                                    language: "json"
                                                });
                                                setIsExportDropdownOpen(false);
                                            }}
                                            className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-secondary/50 transition-colors text-left group"
                                        >
                                            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-secondary text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                                <FileJson className="h-3.5 w-3.5" strokeWidth={2.5} />
                                            </div>
                                            <div>
                                                <div className="text-[12px] font-semibold text-foreground">Project JSON</div>
                                                <div className="text-[10px] text-muted-foreground/50">Full backup file</div>
                                            </div>
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="relative">
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept=".json"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    const reader = new FileReader();
                                    reader.onload = (event) => {
                                        try {
                                            const data = JSON.parse(event.target?.result as string);
                                            const schema = data.schema || data;
                                            if (schema.tables && schema.relationships) {
                                                importSchema(schema);
                                            } else {
                                                alert("Invalid schema format.");
                                            }
                                        } catch {
                                            alert("Invalid JSON file.");
                                        }
                                    };
                                    reader.readAsText(file);
                                    // Reset input so same file can be selected again
                                    e.target.value = '';
                                }}
                            />
                            <Button
                                variant="ghost"
                                onClick={() => setIsImportDropdownOpen(!isImportDropdownOpen)}
                                size="sm"
                                className={cn(
                                    "h-7 px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all gap-1.5",
                                    isImportDropdownOpen ? "text-foreground bg-background/80" : "text-muted-foreground/60 hover:text-foreground hover:bg-background/80"
                                )}
                            >
                                <FileInput className="h-3.5 w-3.5" strokeWidth={2.5} />
                                <span className="hidden md:inline">Import</span>
                                <ChevronRight className={cn("h-3 w-3 transition-transform duration-200", isImportDropdownOpen ? "rotate-90" : "rotate-0")} strokeWidth={2.5} />
                            </Button>

                            {isImportDropdownOpen && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setIsImportDropdownOpen(false)} />
                                    <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-border/40 bg-background/80 backdrop-blur-xl shadow-xl p-1 z-50 flex flex-col gap-0.5 animate-in fade-in zoom-in-95 duration-200">
                                        <button
                                            onClick={() => {
                                                fileInputRef.current?.click();
                                                setIsImportDropdownOpen(false);
                                            }}
                                            className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-secondary/50 transition-colors text-left group"
                                        >
                                            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-secondary text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                                <FileJson className="h-3.5 w-3.5" strokeWidth={2.5} />
                                            </div>
                                            <div>
                                                <div className="text-[12px] font-semibold text-foreground">Import JSON</div>
                                                <div className="text-[10px] text-muted-foreground/50">Restore from backup</div>
                                            </div>
                                        </button>
                                        <button
                                            onClick={() => {
                                                setIsImportModalOpen(true);
                                                setIsImportDropdownOpen(false);
                                            }}
                                            className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-secondary/50 transition-colors text-left group"
                                        >
                                            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-secondary text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                                <Database className="h-3.5 w-3.5" strokeWidth={2.5} />
                                            </div>
                                            <div>
                                                <div className="text-[12px] font-semibold text-foreground">Existing DB</div>
                                                <div className="text-[10px] text-muted-foreground/50">SQL/Prisma Schema</div>
                                            </div>
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                {/* Left Sidebar */}
                <aside className="hidden lg:flex w-60 border-r border-border/40 bg-card/10 p-4 flex-col gap-6 overflow-y-auto no-scrollbar">
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground/40">Entities ({project.schema.tables.length})</h3>
                        </div>

                        <Button
                            onClick={() => { setEditingTable(null); setIsTableModalOpen(true); }}
                            className="w-full h-9 mb-4 rounded-lg bg-foreground text-background hover:bg-foreground/90 font-semibold text-[13px] shadow-sm transition-all active:scale-[0.98]"
                        >
                            <Plus className="h-4 w-4 mr-1.5" strokeWidth={2.5} />
                            New Entity
                        </Button>

                        <div className="space-y-0.5 -mx-2">
                            {project.schema.tables.map(table => (
                                <button
                                    key={table.id}
                                    onClick={() => {
                                        setEditingTable(table);
                                        setIsTableModalOpen(true);
                                    }}
                                    className="w-full flex items-center justify-between group px-2 py-1.5 rounded-lg hover:bg-secondary transition-all active:scale-[0.98]"
                                >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="flex h-5 w-5 items-center justify-center rounded bg-secondary/80 text-muted-foreground/50 group-hover:text-primary transition-colors">
                                            <Grid className="h-3 w-3" strokeWidth={2.5} />
                                        </div>
                                        <span className="text-[13px] font-medium text-muted-foreground/80 group-hover:text-foreground truncate">{table.name}</span>
                                    </div>
                                    <span className="text-[10px] text-muted-foreground/30 font-bold">{table.columns.length}</span>
                                </button>
                            ))}
                            {project.schema.tables.length === 0 && (
                                <div className="py-8 text-center border border-dashed border-border/30 rounded-xl mx-2">
                                    <p className="text-[11px] text-muted-foreground/30 px-4 italic leading-relaxed">Design your first table to start architecting.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </aside>

                {/* Canvas */}
                <main
                    ref={reactFlowWrapper}
                    className="relative flex-1 bg-background overflow-hidden"
                    onPointerMove={handlePointerMove}
                    onPointerLeave={handlePointerLeave}
                >
                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        onNodeDrag={onNodeDrag}
                        onNodeDragStop={onNodeDragStop}
                        nodeTypes={nodeTypes}
                        fitView
                        minZoom={0.2}
                        maxZoom={1.5}
                        nodeDragThreshold={5}
                        snapToGrid={true}
                        snapGrid={[20, 20]}
                    >
                        <Background variant={BackgroundVariant.Dots} gap={20} className="dotted-bg" />
                        <Controls position="bottom-left" showInteractive={false} className="!left-4 !bottom-4" />
                    </ReactFlow>

                    {/* Remote Cursors Overlay */}
                    {isCollabActive && <RemoteCursors peers={peers} />}

                    {/* Canvas Floating Toolbar */}
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 p-1 rounded-xl border border-border/40 bg-background/80 backdrop-blur-xl shadow-[0_12px_24px_-8px_rgba(0,0,0,0.1)] z-20 transition-all hover:border-border hover:shadow-xl">
                        <Button
                            variant={viewMode === 'schema' ? 'secondary' : 'ghost'}
                            size="sm"
                            onClick={() => setViewMode('schema')}
                            className={cn(
                                "h-7 px-3 rounded-lg text-[12px] font-bold transition-all",
                                viewMode === 'schema' ? "text-foreground bg-secondary/80 shadow-sm" : "text-muted-foreground/40 hover:text-foreground"
                            )}
                        >
                            Schema
                        </Button>
                        <Button
                            variant={viewMode === 'relations' ? 'secondary' : 'ghost'}
                            size="sm"
                            onClick={() => setViewMode('relations')}
                            className={cn(
                                "h-7 px-3 rounded-lg text-[12px] font-bold transition-all",
                                viewMode === 'relations' ? "text-foreground bg-secondary/80 shadow-sm" : "text-muted-foreground/40 hover:text-foreground"
                            )}
                        >
                            Relations
                        </Button>
                        <div className="w-[1px] h-3 bg-border/40 mx-0.5" />
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 rounded-lg text-muted-foreground/30 hover:text-foreground"
                            onClick={() => alert("Antigravity DB Tips:\n\n• Drag dots to create relations\n• Double-click table to edit\n• Use 'Relations' mode to focus on connections")}
                        >
                            <HelpCircle className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </Button>
                    </div>
                </main>

                {/* Right Panel */}
                <aside className="hidden xl:flex w-72 border-l border-border/40 bg-card/10 p-5 flex-col gap-6 overflow-y-auto no-scrollbar">
                    <div>
                        <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground/40 mb-3">Distribute</h3>
                        <ExportCategory
                            icon={<FileJson className="h-4 w-4" strokeWidth={1.5} />}
                            title="JSON (Full State)"
                            subtitle="Export complete project metadata"
                            onClick={() => {
                                setExportModal({
                                    isOpen: true,
                                    title: "JSON Export",
                                    code: JSON.stringify(project, null, 2),
                                    language: "json"
                                });
                            }}
                        />

                        <div className="space-y-2 mt-6">
                            {/* SQL Databases */}
                            <div className="bg-secondary/20 rounded-xl overflow-hidden border border-border/20 transition-all duration-300">
                                <button
                                    onClick={() => toggleSection('sql')}
                                    className="w-full h-10 px-3 flex items-center justify-between hover:bg-secondary/40 transition-colors"
                                >
                                    <div className="flex items-center gap-2">
                                        <Database className="h-3.5 w-3.5 text-blue-500" />
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-foreground/80">SQL Databases</span>
                                    </div>
                                    <ChevronRight className={cn("h-3 w-3 text-muted-foreground/40 transition-transform duration-300", expandedSections.sql && "rotate-90")} strokeWidth={3} />
                                </button>
                                <div className={cn(
                                    "px-2 pb-2 space-y-1.5 overflow-hidden transition-all duration-300 ease-in-out",
                                    expandedSections.sql ? "max-h-[500px] opacity-100 mt-1" : "max-h-0 opacity-0"
                                )}>
                                    <ExportCategory title="PostgreSQL" subtitle="v14+ CREATE TABLE" onClick={() => showExport('postgres')} icon={<Database className="h-3.5 w-3.5 text-blue-500/50" />} />
                                    <ExportCategory title="MySQL" subtitle="InnoDB statements" onClick={() => showExport('mysql')} icon={<Database className="h-3.5 w-3.5 text-orange-500/50" />} />
                                    <ExportCategory title="SQLite" subtitle="Local embedded DB" onClick={() => showExport('sqlite')} icon={<Database className="h-3.5 w-3.5 text-cyan-500/50" />} />
                                </div>
                            </div>

                            {/* NoSQL */}
                            <div className="bg-secondary/20 rounded-xl overflow-hidden border border-border/20 transition-all duration-300">
                                <button
                                    onClick={() => toggleSection('nosql')}
                                    className="w-full h-10 px-3 flex items-center justify-between hover:bg-secondary/40 transition-colors"
                                >
                                    <div className="flex items-center gap-2">
                                        <Layers className="h-3.5 w-3.5 text-emerald-500" />
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-foreground/80">NoSQL</span>
                                    </div>
                                    <ChevronRight className={cn("h-3 w-3 text-muted-foreground/40 transition-transform duration-300", expandedSections.nosql && "rotate-90")} strokeWidth={3} />
                                </button>
                                <div className={cn(
                                    "px-2 pb-2 space-y-1.5 overflow-hidden transition-all duration-300 ease-in-out",
                                    expandedSections.nosql ? "max-h-[300px] opacity-100 mt-1" : "max-h-0 opacity-0"
                                )}>
                                    <ExportCategory title="MongoDB" subtitle="Mongoose schemas" onClick={() => showExport('mongo')} icon={<DatabaseZap className="h-3.5 w-3.5 text-emerald-500/50" />} />
                                    <ExportCategory title="Redis" subtitle="Hash key patterns" onClick={() => showExport('redis')} icon={<Zap className="h-3.5 w-3.5 text-red-500/50" />} />
                                </div>
                            </div>

                            {/* ORM */}
                            <div className="bg-secondary/20 rounded-xl overflow-hidden border border-border/20 transition-all duration-300">
                                <button
                                    onClick={() => toggleSection('orm')}
                                    className="w-full h-10 px-3 flex items-center justify-between hover:bg-secondary/40 transition-colors"
                                >
                                    <div className="flex items-center gap-2">
                                        <Puzzle className="h-3.5 w-3.5 text-lime-500" />
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-foreground/80">ORM</span>
                                    </div>
                                    <ChevronRight className={cn("h-3 w-3 text-muted-foreground/40 transition-transform duration-300", expandedSections.orm && "rotate-90")} strokeWidth={3} />
                                </button>
                                <div className={cn(
                                    "px-2 pb-2 space-y-1.5 overflow-hidden transition-all duration-300 ease-in-out",
                                    expandedSections.orm ? "max-h-[300px] opacity-100 mt-1" : "max-h-0 opacity-0"
                                )}>
                                    <ExportCategory title="Prisma" subtitle="Schema models" onClick={() => showExport('prisma')} icon={<Box className="h-3.5 w-3.5 text-slate-400" />} />
                                    <ExportCategory title="Drizzle" subtitle="Type-safe schema" onClick={() => showExport('drizzle')} icon={<Cpu className="h-3.5 w-3.5 text-lime-500/50" />} />
                                    <ExportCategory title="Convex" subtitle="Backend schemas" onClick={() => showExport('convex')} icon={<Layers className="h-3.5 w-3.5 text-orange-600/50" />} />
                                </div>
                            </div>

                            {/* Type Definitions */}
                            <div className="bg-secondary/20 rounded-xl overflow-hidden border border-border/20 transition-all duration-300">
                                <button
                                    onClick={() => toggleSection('types')}
                                    className="w-full h-10 px-3 flex items-center justify-between hover:bg-secondary/40 transition-colors"
                                >
                                    <div className="flex items-center gap-2">
                                        <Braces className="h-3.5 w-3.5 text-blue-400" />
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-foreground/80">Type Definitions</span>
                                    </div>
                                    <ChevronRight className={cn("h-3 w-3 text-muted-foreground/40 transition-transform duration-300", expandedSections.types && "rotate-90")} strokeWidth={3} />
                                </button>
                                <div className={cn(
                                    "px-2 pb-2 space-y-1.5 overflow-hidden transition-all duration-300 ease-in-out",
                                    expandedSections.types ? "max-h-[300px] opacity-100 mt-1" : "max-h-0 opacity-0"
                                )}>
                                    <ExportCategory title="TypeScript" subtitle="Global interfaces" onClick={() => showExport('ts')} icon={<Code className="h-3.5 w-3.5 text-blue-400" />} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-auto pt-6 border-t border-border/40 space-y-4">
                        <div className="grid grid-cols-3 gap-1.5">
                            <StatBlock label="Tables" value={project.schema.tables.length} />
                            <StatBlock label="Edges" value={project.schema.relationships.length} />
                            <StatBlock label="Cols" value={project.schema.tables.reduce((acc, t) => acc + t.columns.length, 0)} />
                        </div>
                        <Button variant="outline" className="w-full h-9 rounded-lg border-border/40 text-[13px] font-semibold" onClick={() => router.push('/dashboard')}>
                            Exit Editor
                        </Button>
                    </div>
                </aside>
            </div>

            <TableModal
                key={editingTable?.id || (isTableModalOpen ? "new" : "none")}
                isOpen={isTableModalOpen}
                onClose={() => setIsTableModalOpen(false)}
                onSave={handleSaveTable}
                initialData={editingTable || undefined}
            />

            <ShareModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                isCollabActive={isCollabActive}
                isConnected={connected}
                status={status}
                statusMsg={statusMsg}
                peers={peers}
                myName={myName}
                myColor={displayColor}
                projectId={id}
                activeShareUrl={activeShareUrl}
                onStart={(shareUrl, password, userName) => {
                    setMyName(userName);
                    setActiveShareUrl(shareUrl);
                    setCollabConfig({ roomId: id, password });
                }}
                onStop={() => {
                    setCollabConfig(null);
                    setActiveShareUrl(null);
                    setMyName("");
                }}
            />

            <ImportSchemaModal
                isOpen={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
            />

            <ExportModal
                isOpen={exportModal.isOpen}
                onClose={() => setExportModal(prev => ({ ...prev, isOpen: false }))}
                title={exportModal.title}
                code={exportModal.code}
                language={exportModal.language}
            />
        </div>
    );
}

function ExportCategory({ icon, title, subtitle, onClick }: { icon: React.ReactNode, title: string, subtitle: string, onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className="w-full flex items-center justify-between group p-3 rounded-xl border border-border/40 bg-card/50 hover:bg-card hover:border-border transition-all active:scale-[0.98] text-left"
        >
            <div className="flex items-center gap-3">
                <div className="h-9 w-9 flex items-center justify-center rounded-lg bg-secondary/50 text-muted-foreground/40 group-hover:text-primary transition-colors">
                    {icon}
                </div>
                <div>
                    <h4 className="text-[13px] font-semibold text-foreground leading-tight group-hover:text-primary transition-colors">{title}</h4>
                    <p className="text-[10px] text-muted-foreground/40 mt-0.5 line-clamp-1">{subtitle}</p>
                </div>
            </div>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/20 group-hover:text-foreground transition-all transform group-hover:translate-x-0.5" strokeWidth={2.5} />
        </button>
    );
}

function StatBlock({ label, value }: { label: string, value: number }) {
    return (
        <div className="p-2 py-2.5 rounded-lg bg-secondary/30 text-center border border-border/20">
            <div className="text-[15px] font-bold text-foreground leading-none mb-1">{value}</div>
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground/40 font-black">{label}</div>
        </div>
    );
}

export default function EditorPage() {
    return (
        <ReactFlowProvider>
            <Editor />
        </ReactFlowProvider>
    );
}
