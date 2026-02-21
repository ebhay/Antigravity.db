"use client";

import React, { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
    ChevronUp,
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
    Users,
    MessageSquare,
    Send,
    Sparkles,
    Settings2,
    Eye,
    EyeOff,
    Key,
    Check,
    Copy,
    FileDown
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
import { Table as TableType, Relationship as RelationshipType } from "@/types/schema";
import { toJpeg } from "html-to-image";
import { callLLM, AIProvider } from "@/lib/ai/client";
import { SYSTEM_PROMPTS } from "@/lib/ai/prompts";

interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: number;
    type?: 'text' | 'sql' | 'schema';
}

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

    const [rightPanelTab, setRightPanelTab] = useState<'distribute' | 'chat'>('distribute');
    const [showApiKeyInput, setShowApiKeyInput] = useState(false);
    const [apiKey, setApiKey] = useState("");
    const [aiProvider, setAiProvider] = useState<AIProvider>("gemini");
    const [showKey, setShowKey] = useState(false);
    const [isSavingKey, setIsSavingKey] = useState(false);
    const [chatInput, setChatInput] = useState("");
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isAILoading, setIsAILoading] = useState(false);
    const [selectedTag, setSelectedTag] = useState<string | null>(null);
    const [isPromptMenuOpen, setIsPromptMenuOpen] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isAILoading]);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedKey = localStorage.getItem('ag-ai-api-key') || "";
            const savedProvider = (localStorage.getItem('ag-ai-provider') as AIProvider) || "gemini";
            setApiKey(savedKey);
            setAiProvider(savedProvider);
        }
    }, []);

    const handleSaveApiKey = () => {
        setIsSavingKey(true);
        localStorage.setItem('ag-ai-api-key', apiKey);
        localStorage.setItem('ag-ai-provider', aiProvider);
        setTimeout(() => {
            setIsSavingKey(false);
            setShowApiKeyInput(false);
        }, 800);
    };

    const handleSendMessage = async (customPrompt?: string) => {
        const input = customPrompt || chatInput;
        if (!input.trim() || !apiKey || isAILoading) return;

        // Detect mode from tags
        let mode: 'generation' | 'optimization' | 'query' | 'discuss' = 'discuss';
        let cleanInput = input;

        if (input.startsWith('@schema')) {
            const hasExistingSchema = (project?.schema?.tables || []).length > 0;
            mode = hasExistingSchema ? 'optimization' : 'generation';
            cleanInput = input.replace('@schema', '').trim();
        } else if (input.startsWith('@query')) {
            mode = 'query';
            cleanInput = input.replace('@query', '').trim();
        } else if (input.startsWith('@discuss')) {
            mode = 'discuss';
            cleanInput = input.replace('@discuss', '').trim();
        } else if (!customPrompt) {
            // No tag and not a predefined action - ask for tag
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'assistant',
                content: "Please start your message with @schema, @query, or @discuss to help me understand your request.",
                timestamp: Date.now(),
            }]);
            return;
        }

        const newUserMessage: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: input,
            timestamp: Date.now(),
        };

        setMessages(prev => [...prev, newUserMessage]);
        setChatInput("");
        setIsAILoading(true);

        try {
            let systemPrompt = SYSTEM_PROMPTS.DISCUSS;
            let userPrompt = cleanInput;

            if (mode === 'generation') {
                systemPrompt = SYSTEM_PROMPTS.SCHEMA_GENERATION;
            } else if (mode === 'optimization') {
                systemPrompt = SYSTEM_PROMPTS.SCHEMA_OPTIMIZATION;
                userPrompt = `Existing schema (JSON):\n${JSON.stringify(project?.schema, null, 2)}\n\nUpdate: ${cleanInput}`;
            } else if (mode === 'query') {
                systemPrompt = SYSTEM_PROMPTS.QUERY_GENERATION;
                userPrompt = `Schema (JSON):\n${JSON.stringify(project?.schema, null, 2)}\n\nQuery Request: ${cleanInput}`;
            }

            const response = await callLLM(
                { provider: aiProvider, apiKey },
                systemPrompt,
                userPrompt
            );

            const assistantMessage: ChatMessage = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: response,
                timestamp: Date.now(),
            };

            if (mode === 'generation' || mode === 'optimization') {
                try {
                    const jsonMatch = response.match(/\{[\s\S]*\}/);
                    const jsonStr = jsonMatch ? jsonMatch[0] : response;
                    const parsed = JSON.parse(jsonStr.replace(/```json|```/g, '').trim());

                    interface AIColumn {
                        id?: string;
                        name: string;
                        type?: string;
                        primary?: boolean;
                        nullable?: boolean;
                        unique?: boolean;
                    }

                    interface AITable {
                        id?: string;
                        name: string;
                        columns: AIColumn[];
                        position?: { x: number; y: number };
                    }

                    interface AIRelation {
                        from_table: string;
                        from_column: string;
                        to_table: string;
                        to_column: string;
                        type?: '1:1' | '1:N' | 'N:M';
                    }

                    if (parsed.tables) {
                        const tables: TableType[] = parsed.tables.map((t: AITable, idx: number) => ({
                            id: t.id || `table_${Date.now()}_${idx}`,
                            name: t.name,
                            columns: (t.columns || []).map((c: AIColumn, cidx: number) => ({
                                id: c.id || `col_${Date.now()}_${cidx}`,
                                name: c.name,
                                type: (c.type || 'VARCHAR').toUpperCase(),
                                isPrimary: !!c.primary,
                                isNullable: c.nullable !== false,
                                isUnique: !!c.unique,
                                isArray: false
                            })),
                            position: t.position || { x: 150 + (idx * 280), y: 150 + (idx * 50) }
                        }));

                        const relationships: RelationshipType[] = (parsed.relations || []).map((r: AIRelation, idx: number) => {
                            const sourceTable = tables.find((t) => t.name.toLowerCase() === r.from_table.toLowerCase());
                            const targetTable = tables.find((t) => t.name.toLowerCase() === r.to_table.toLowerCase());

                            const sourceColumn = sourceTable?.columns.find((c) => c.name.toLowerCase() === r.from_column.toLowerCase());
                            const targetColumn = targetTable?.columns.find((c) => c.name.toLowerCase() === r.to_column.toLowerCase());

                            if (sourceTable && targetTable && sourceColumn && targetColumn) {
                                return {
                                    id: `rel_${Date.now()}_${idx}`,
                                    sourceTableId: sourceTable.id,
                                    sourceColumnId: sourceColumn.id,
                                    targetTableId: targetTable.id,
                                    targetColumnId: targetColumn.id,
                                    type: r.type || "1:N"
                                };
                            }
                            return null;
                        }).filter(Boolean) as RelationshipType[];

                        // Infer relationships if none provided or to supplement
                        if (relationships.length === 0) {
                            tables.forEach(sourceTable => {
                                sourceTable.columns.forEach(col => {
                                    if (col.name.endsWith('_id')) {
                                        const targetTableName = col.name.replace('_id', '');
                                        const pluralTargetName = targetTableName + 's';

                                        const targetTable = tables.find(t =>
                                            t.name.toLowerCase() === targetTableName.toLowerCase() ||
                                            t.name.toLowerCase() === pluralTargetName.toLowerCase()
                                        );

                                        if (targetTable && targetTable.id !== sourceTable.id) {
                                            const targetCol = targetTable.columns.find(c => c.isPrimary || c.name.toLowerCase() === 'id' || c.name.toLowerCase() === col.name.toLowerCase());
                                            if (targetCol) {
                                                const exists = relationships.some(r =>
                                                    r.sourceTableId === sourceTable.id &&
                                                    r.sourceColumnId === col.id &&
                                                    r.targetTableId === targetTable.id
                                                );
                                                if (!exists) {
                                                    relationships.push({
                                                        id: `rel_infer_${sourceTable.id}_${col.id}`,
                                                        sourceTableId: sourceTable.id,
                                                        sourceColumnId: col.id,
                                                        targetTableId: targetTable.id,
                                                        targetColumnId: targetCol.id,
                                                        type: '1:N'
                                                    });
                                                }
                                            }
                                        }
                                    }
                                });
                            });
                        }

                        importSchema({ tables, relationships });
                        assistantMessage.type = 'schema';
                        assistantMessage.content = "✨ Schema synced with canvas.";
                    }
                } catch (e) {
                    console.error("Failed to parse AI response", e);
                }
            } else if (mode === 'query') {
                assistantMessage.type = 'sql';
            }

            setMessages(prev => [...prev, assistantMessage]);
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: `Error: ${errorMessage}`,
                timestamp: Date.now(),
            }]);
        } finally {
            setIsAILoading(false);
        }
    };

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
                    <div className="space-y-6">
                        <div className="grid grid-cols-3 gap-1.5">
                            <StatBlock label="Tables" value={project.schema.tables.length} />
                            <StatBlock label="Edges" value={project.schema.relationships.length} />
                            <StatBlock label="Cols" value={project.schema.tables.reduce((acc, t) => acc + t.columns.length, 0)} />
                        </div>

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
                <aside className="hidden xl:flex w-80 border-l border-border/40 bg-card/5 p-0 flex-col gap-0 overflow-hidden glass shadow-2xl">
                    {/* Tabs Header */}
                    <div className="flex p-1 mx-5 mt-5 rounded-xl bg-secondary/10 border border-border/10 shrink-0 relative overflow-hidden">
                        {[
                            { id: 'distribute', label: 'Code', icon: Download },
                            { id: 'chat', label: 'Assistant', icon: Sparkles }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setRightPanelTab(tab.id as 'distribute' | 'chat')}
                                className={cn(
                                    "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-bold uppercase tracking-[0.15em] transition-all duration-300 relative z-10",
                                    rightPanelTab === tab.id ? "text-foreground" : "text-muted-foreground/30 hover:text-muted-foreground/60"
                                )}
                            >
                                {rightPanelTab === tab.id && (
                                    <motion.div
                                        layoutId="active-sidebar-tab"
                                        className="absolute inset-0 bg-background shadow-premium border border-border/10 rounded-lg"
                                        transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
                                    />
                                )}
                                <tab.icon className="h-3 w-3 relative z-20" strokeWidth={3} />
                                <span className="relative z-20">{tab.label}</span>
                            </button>
                        ))}
                    </div>

                    <div className="flex-1 overflow-y-auto no-scrollbar">
                        {rightPanelTab === 'distribute' ? (
                            <motion.div
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-6 p-5 pb-10"
                            >
                                <div>
                                    <div className="mb-4">
                                        <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground/30">Quick Export</h3>
                                    </div>
                                    <ExportCategory
                                        icon={<FileJson className="h-4 w-4" strokeWidth={1.5} />}
                                        title="Project JSON"
                                        subtitle="Complete state backup"
                                        onClick={() => {
                                            setExportModal({
                                                isOpen: true,
                                                title: "JSON Export",
                                                code: JSON.stringify(project, null, 2),
                                                language: "json"
                                            });
                                        }}
                                    />

                                    <div className="space-y-3 mt-8">
                                        <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground/30">Target Engines</h3>
                                        {/* SQL Databases */}
                                        <div className="bg-secondary/10 rounded-2xl overflow-hidden border border-border/5 transition-all duration-300">
                                            <button
                                                onClick={() => toggleSection('sql')}
                                                className="w-full h-11 px-4 flex items-center justify-between hover:bg-secondary/20 transition-colors"
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-foreground/70">SQL Databases</span>
                                                </div>
                                                <ChevronRight className={cn("h-3 w-3 text-muted-foreground/20 transition-transform duration-300", expandedSections.sql && "rotate-90")} strokeWidth={3} />
                                            </button>
                                            <div className={cn(
                                                "px-2 pb-3 space-y-1.5 overflow-hidden transition-all duration-300 ease-in-out",
                                                expandedSections.sql ? "max-h-[500px] opacity-100 mt-1" : "max-h-0 opacity-0"
                                            )}>
                                                <ExportCategory title="PostgreSQL" subtitle="v14+ CREATE" onClick={() => showExport('postgres')} icon={<Database className="h-4 w-4 text-blue-500/40" />} />
                                                <ExportCategory title="MySQL" subtitle="InnoDB statements" onClick={() => showExport('mysql')} icon={<Database className="h-4 w-4 text-orange-500/40" />} />
                                                <ExportCategory title="SQLite" subtitle="Standard SQL" onClick={() => showExport('sqlite')} icon={<Database className="h-4 w-4 text-cyan-500/40" />} />
                                            </div>
                                        </div>

                                        {/* NoSQL */}
                                        <div className="bg-secondary/10 rounded-2xl overflow-hidden border border-border/5 transition-all duration-300">
                                            <button
                                                onClick={() => toggleSection('nosql')}
                                                className="w-full h-11 px-4 flex items-center justify-between hover:bg-secondary/20 transition-colors"
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-foreground/70">NoSQL Engines</span>
                                                </div>
                                                <ChevronRight className={cn("h-3 w-3 text-muted-foreground/20 transition-transform duration-300", expandedSections.nosql && "rotate-90")} strokeWidth={3} />
                                            </button>
                                            <div className={cn(
                                                "px-2 pb-3 space-y-1.5 overflow-hidden transition-all duration-300 ease-in-out",
                                                expandedSections.nosql ? "max-h-[300px] opacity-100 mt-1" : "max-h-0 opacity-0"
                                            )}>
                                                <ExportCategory title="MongoDB" subtitle="Mongoose schemas" onClick={() => showExport('mongo')} icon={<DatabaseZap className="h-4 w-4 text-emerald-500/40" />} />
                                                <ExportCategory title="Redis" subtitle="Key patterns" onClick={() => showExport('redis')} icon={<Zap className="h-4 w-4 text-red-500/40" />} />
                                            </div>
                                        </div>

                                        {/* ORM */}
                                        <div className="bg-secondary/10 rounded-2xl overflow-hidden border border-border/5 transition-all duration-300">
                                            <button
                                                onClick={() => toggleSection('orm')}
                                                className="w-full h-11 px-4 flex items-center justify-between hover:bg-secondary/20 transition-colors"
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-lime-500 shadow-[0_0_8px_rgba(132,204,22,0.5)]" />
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-foreground/70">ORMs</span>
                                                </div>
                                                <ChevronRight className={cn("h-3 w-3 text-muted-foreground/20 transition-transform duration-300", expandedSections.orm && "rotate-90")} strokeWidth={3} />
                                            </button>
                                            <div className={cn(
                                                "px-2 pb-3 space-y-1.5 overflow-hidden transition-all duration-300 ease-in-out",
                                                expandedSections.orm ? "max-h-[300px] opacity-100 mt-1" : "max-h-0 opacity-0"
                                            )}>
                                                <ExportCategory title="Prisma" subtitle="Schema models" onClick={() => showExport('prisma')} icon={<Box className="h-4 w-4 text-slate-400" />} />
                                                <ExportCategory title="Drizzle" subtitle="Type-safe schema" onClick={() => showExport('drizzle')} icon={<Cpu className="h-4 w-4 text-lime-500/40" />} />
                                                <ExportCategory title="Convex" subtitle="Backend schemas" onClick={() => showExport('convex')} icon={<Layers className="h-4 w-4 text-orange-600/40" />} />
                                            </div>
                                        </div>

                                        {/* TypeScript */}
                                        <div className="bg-secondary/10 rounded-2xl overflow-hidden border border-border/5 transition-all duration-300">
                                            <button
                                                onClick={() => toggleSection('types')}
                                                className="w-full h-11 px-4 flex items-center justify-between hover:bg-secondary/20 transition-colors"
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.5)]" />
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-foreground/70">Types</span>
                                                </div>
                                                <ChevronRight className={cn("h-3 w-3 text-muted-foreground/20 transition-transform duration-300", expandedSections.types && "rotate-90")} strokeWidth={3} />
                                            </button>
                                            <div className={cn(
                                                "px-2 pb-3 space-y-1.5 overflow-hidden transition-all duration-300 ease-in-out",
                                                expandedSections.types ? "max-h-[300px] opacity-100 mt-1" : "max-h-0 opacity-0"
                                            )}>
                                                <ExportCategory title="TypeScript" subtitle="Global interfaces" onClick={() => showExport('ts')} icon={<Code className="h-4 w-4 text-blue-400" />} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex flex-col h-full bg-transparent relative"
                            >
                                {/* Header with Branding */}
                                <div className="flex items-center justify-between px-6 pt-6 pb-2">
                                    <div className="flex items-center gap-2.5">
                                        <div className="relative">
                                            <Sparkles className="h-5 w-5 text-primary/40" />
                                            <div className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full border border-background" />
                                        </div>
                                        <span className="text-[13px] font-bold tracking-tight">Arcbot</span>
                                    </div>
                                    <button
                                        onClick={() => setShowApiKeyInput(!showApiKeyInput)}
                                        className="p-2 hover:bg-secondary/50 rounded-xl transition-all active:scale-95 group"
                                        title="AI Settings"
                                    >
                                        <Settings2 className="h-4 w-4 text-muted-foreground/40 group-hover:text-foreground transition-colors" strokeWidth={2} />
                                    </button>
                                </div>

                                {/* API Key Overlay */}
                                <AnimatePresence>
                                    {showApiKeyInput && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="absolute inset-x-4 top-20 z-50 p-5 rounded-2xl bg-card border border-border/10 shadow-2xl space-y-4"
                                        >
                                            <div className="flex items-center justify-between">
                                                <h4 className="text-[11px] font-bold uppercase tracking-widest">Model Config</h4>
                                                <button onClick={() => setShowApiKeyInput(false)} className="text-muted-foreground hover:text-foreground">
                                                    <Plus className="h-4 w-4 rotate-45" />
                                                </button>
                                            </div>
                                            <div className="space-y-3">
                                                <select
                                                    value={aiProvider}
                                                    onChange={(e) => setAiProvider(e.target.value as AIProvider)}
                                                    className="w-full bg-secondary/50 border border-border/10 rounded-xl px-3 py-2 text-[12px] outline-none"
                                                >
                                                    <option value="gemini">Google Gemini 2.0</option>
                                                </select>
                                                <div className="relative">
                                                    <input
                                                        type={showKey ? "text" : "password"}
                                                        placeholder="API Key..."
                                                        value={apiKey}
                                                        onChange={(e) => setApiKey(e.target.value)}
                                                        className="w-full bg-secondary/50 border border-border/10 rounded-xl px-3 py-2 pr-10 text-[12px] outline-none focus:border-primary/30 transition-colors"
                                                    />
                                                    <button
                                                        onClick={() => setShowKey(!showKey)}
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/30 hover:text-foreground"
                                                    >
                                                        {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                                    </button>
                                                </div>
                                                <Button onClick={handleSaveApiKey} className="w-full h-9 rounded-xl text-[12px] font-bold" disabled={isSavingKey}>
                                                    {isSavingKey ? <RefreshCw className="h-4 w-4 animate-spin" /> : "Save Changes"}
                                                </Button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Messages Area */}
                                <div className="flex-1 overflow-y-auto custom-scrollbar px-5 py-4 space-y-6">
                                    <AnimatePresence mode="popLayout" initial={false}>
                                        {messages.length === 0 ? (
                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="h-full flex flex-col items-center justify-center text-center px-4"
                                            >
                                                <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center mb-6">
                                                    <DatabaseZap className="h-6 w-6 text-primary/20" />
                                                </div>
                                                <p className="text-[13px] font-medium leading-[1.8] text-muted-foreground/30 max-w-[200px]">
                                                    Describe your database needs and I&apos;ll architect the schema for you.
                                                </p>
                                                <div className="mt-8 flex flex-col gap-2 w-full">
                                                    <button
                                                        onClick={() => setChatInput("@schema Generate a social media schema with users, posts, and likes.")}
                                                        className="text-[11px] text-muted-foreground/40 hover:text-foreground hover:bg-secondary/50 border border-border/5 py-2 px-3 rounded-xl transition-all text-left"
                                                    >
                                                        &quot;Create a social media schema&quot;
                                                    </button>
                                                    <button
                                                        onClick={() => setChatInput("@schema Add an indexing strategy for my orders table.")}
                                                        className="text-[11px] text-muted-foreground/40 hover:text-foreground hover:bg-secondary/50 border border-border/5 py-2 px-3 rounded-xl transition-all text-left"
                                                    >
                                                        &quot;Optimize my orders table&quot;
                                                    </button>
                                                </div>
                                            </motion.div>
                                        ) : (
                                            messages.map((msg) => (
                                                <motion.div
                                                    key={msg.id}
                                                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                                                    layout
                                                    className={cn(
                                                        "flex flex-col gap-1.5 transition-all",
                                                        msg.role === 'user' ? "items-end" : "items-start"
                                                    )}
                                                >
                                                    <div className={cn(
                                                        "message-bubble shadow-premium",
                                                        msg.role === 'user' ? "message-user" : "message-ai"
                                                    )}>
                                                        {msg.type === 'sql' ? (
                                                            <div className="space-y-3">
                                                                <div className="flex items-center justify-between border-b border-foreground/5 pb-2 mb-2">
                                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary/60">SQL Specification</span>
                                                                    <button
                                                                        onClick={() => {
                                                                            navigator.clipboard.writeText(msg.content);
                                                                            alert("SQL copied to clipboard");
                                                                        }}
                                                                        className="p-1 hover:bg-white/10 rounded-lg transition-colors group/copy"
                                                                    >
                                                                        <Copy className="h-3 w-3 opacity-40 group-hover/copy:opacity-100" />
                                                                    </button>
                                                                </div>
                                                                <pre className="text-[12px] font-mono whitespace-pre-wrap leading-relaxed opacity-90 text-primary/90">
                                                                    {msg.content}
                                                                </pre>
                                                            </div>
                                                        ) : (
                                                            <div className="whitespace-pre-wrap text-[14px] leading-relaxed">
                                                                {msg.role === 'assistant' ? (
                                                                    msg.content.split(/(\*\*.*?\*\*)/g).map((part, i) => {
                                                                        if (part.startsWith('**') && part.endsWith('**')) {
                                                                            return <strong key={i} className="text-foreground font-extrabold">{part.slice(2, -2)}</strong>;
                                                                        }
                                                                        return part;
                                                                    })
                                                                ) : (
                                                                    msg.content.replace(/^@[a-z]+ /, '')
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-2 px-2">
                                                        <span className="text-[8px] font-bold uppercase opacity-20 tracking-[0.2em]">
                                                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                        {msg.role === 'assistant' && (
                                                            <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <button className="text-muted-foreground/30 hover:text-foreground"><Copy className="h-2.5 w-2.5" /></button>
                                                                <button className="text-muted-foreground/30 hover:text-foreground"><RefreshCw className="h-2.5 w-2.5" /></button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            ))
                                        )}
                                    </AnimatePresence>
                                    {isAILoading && (
                                        <div className="flex items-center gap-3 px-4 py-3 bg-secondary/10 rounded-2xl w-fit">
                                            <div className="flex gap-1">
                                                <div className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
                                                <div className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
                                                <div className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce" />
                                            </div>
                                            <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground/30">Thinking</span>
                                        </div>
                                    )}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* iOS Theme Unified Input */}
                                <div className="px-5 pb-10 pt-4 border-t border-border/5 bg-background/50 backdrop-blur-xl">
                                    <div className="ios-input-frame flex flex-col p-2 min-h-[180px] bg-secondary/15 rounded-[2.2rem] border border-white/5 shadow-2xl relative group/input">
                                        <textarea
                                            placeholder="Message Arcbot..."
                                            value={chatInput}
                                            onChange={(e) => {
                                                setChatInput(e.target.value);
                                                e.target.style.height = 'auto';
                                                e.target.style.height = `${Math.max(120, Math.min(e.target.scrollHeight, 200))}px`;
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault();
                                                    handleSendMessage();
                                                }
                                            }}
                                            className="w-full bg-transparent border-none p-5 text-[15px] outline-none resize-none leading-relaxed placeholder:text-muted-foreground/30 font-medium custom-scrollbar"
                                            style={{ height: '120px' }}
                                        />

                                        <div className="mt-auto flex items-center justify-between px-4 pb-3">
                                            {/* iOS Style Prompt Type Dropdown */}
                                            <div className="relative">
                                                <button
                                                    onClick={() => setIsPromptMenuOpen(!isPromptMenuOpen)}
                                                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-background/40 hover:bg-background/60 backdrop-blur-md border border-white/5 transition-all active:scale-95"
                                                >
                                                    <ChevronUp className={cn("h-3.5 w-3.5 text-muted-foreground/40 transition-transform duration-300", isPromptMenuOpen && "rotate-180")} />
                                                    <span className="text-[12px] font-semibold text-muted-foreground/80 tracking-tight">
                                                        {chatInput.startsWith('@query') ? 'Query' :
                                                            chatInput.startsWith('@schema') ? 'Schema' :
                                                                chatInput.startsWith('@discuss') ? 'Discussion' : 'Prompt Type'}
                                                    </span>
                                                </button>

                                                <AnimatePresence>
                                                    {isPromptMenuOpen && (
                                                        <>
                                                            <div
                                                                className="fixed inset-0 z-[60]"
                                                                onClick={() => setIsPromptMenuOpen(false)}
                                                            />
                                                            <motion.div
                                                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                                                className="absolute bottom-full left-0 mb-3 w-48 bg-background/80 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden z-[70]"
                                                            >
                                                                {[
                                                                    { id: '@query', label: 'Query', desc: 'Generate SQL queries' },
                                                                    { id: '@schema', label: 'Schema', desc: 'Create & edit tables' },
                                                                    { id: '@discuss', label: 'Discussion', desc: 'General database help' }
                                                                ].map((mode) => (
                                                                    <button
                                                                        key={mode.id}
                                                                        onClick={() => {
                                                                            const currentClean = chatInput.replace(/^@[a-z]+ /, '');
                                                                            setChatInput(`${mode.id} ${currentClean}`);
                                                                            setIsPromptMenuOpen(false);
                                                                        }}
                                                                        className="w-full px-4 py-3 flex flex-col items-start gap-0.5 hover:bg-white/5 transition-colors text-left border-b border-white/5 last:border-0"
                                                                    >
                                                                        <span className="text-[12px] font-bold text-foreground">{mode.label}</span>
                                                                        <span className="text-[10px] text-muted-foreground/40">{mode.desc}</span>
                                                                    </button>
                                                                ))}
                                                            </motion.div>
                                                        </>
                                                    )}
                                                </AnimatePresence>
                                            </div>

                                            <button
                                                onClick={() => handleSendMessage()}
                                                disabled={!chatInput.trim() || !apiKey || isAILoading}
                                                className="w-9 h-9 flex items-center justify-center rounded-full bg-foreground text-background transition-all hover:scale-105 active:scale-95 disabled:opacity-10 shadow-premium"
                                            >
                                                {isAILoading ? (
                                                    <RefreshCw className="h-4 w-4 animate-spin" />
                                                ) : (
                                                    <ChevronRight className="h-5 w-5" strokeWidth={2.5} />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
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
        <div className="p-2 py-2.5 rounded-lg bg-secondary/30 text-center border border-border/10">
            <div className="text-[15px] font-bold text-foreground leading-none mb-1.5">{value}</div>
            <div className="text-[9px] uppercase tracking-[0.15em] text-muted-foreground/40 font-bold">{label}</div>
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
