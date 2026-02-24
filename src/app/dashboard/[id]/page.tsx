"use client";

import React, { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence, Reorder, useDragControls } from "framer-motion";
import {
    ReactFlow,
    Controls,
    Connection,
    Edge,
    Node,
    useNodesState,
    useEdgesState,
    MarkerType,
    ReactFlowProvider,
    NodeTypes,
    useReactFlow,
    ControlButton,
    ConnectionMode,
    getNodesBounds,
    getViewportForBounds
} from "@xyflow/react";
import dagre from "dagre";
import "@xyflow/react/dist/style.css";

import { useSchemaStore } from "@/store/useSchemaStore";
import { TableNode } from "@/components/canvas/TableNode";
import { TableModal } from "@/components/sidebar/TableModal";
import { ExportModal } from "@/components/panels/ExportModal";
import { ImportSchemaModal } from "@/components/panels/ImportSchemaModal";
import { Button, cn } from "@/components/ui/Button";
import {
    ChevronLeft,
    Database,
    Code,
    FileJson,
    Grid,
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
    Pyramid,
    Settings2,
    Eye,
    EyeOff,
    Key,
    Check,
    Copy,
    FileDown,
    Palette,
    Image,
    X,
    ArrowRight,
    Cloud,
    Upload,
    Lock,
    Pencil,
    PanelLeft,
    Plus,
    User,
    ChevronDown,
    GripVertical,
    Trash2,
    LayoutDashboard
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
import { nanoid } from "nanoid";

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

type AIColumn = {
    id?: string;
    name?: string;
    type?: string;
    primary?: boolean;
    nullable?: boolean;
    unique?: boolean;
    default?: string | number | boolean | null;
    array?: boolean;
    isArray?: boolean;
};

type AIIndex = {
    name?: string;
    columns?: string[];
    unique?: boolean;
};

type AICheck = {
    name?: string;
    condition?: string;
};

type AITable = {
    id?: string;
    name?: string;
    description?: string;
    icon?: string;
    columns?: AIColumn[];
    indexes?: AIIndex[];
    checks?: AICheck[];
    position?: { x: number; y: number };
};

type AIRelation = {
    from_table?: string;
    from_column?: string;
    to_table?: string;
    to_column?: string;
    type?: string;
    on_delete?: string;
};

function toSnakeCase(value: string): string {
    return value
        .trim()
        .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
        .replace(/[^a-zA-Z0-9_]+/g, "_")
        .replace(/_+/g, "_")
        .replace(/^_+|_+$/g, "")
        .toLowerCase();
}

function normalizeRelationshipType(value?: string): RelationshipType["type"] {
    const v = (value || "").toLowerCase().trim();
    if (v === "1:1" || v === "one-to-one" || v === "one_to_one") return "1:1";
    if (v === "n:m" || v === "many-to-many" || v === "many_to_many") return "N:M";
    return "1:N";
}

function normalizeOnDelete(value?: string): RelationshipType["onDelete"] {
    const v = (value || "").toLowerCase().trim();
    if (v === "cascade") return "cascade";
    if (v === "set-null" || v === "set null" || v === "set_null") return "set-null";
    return "restrict";
}

function normalizeDataType(value?: string): string {
    const raw = (value || "").trim();
    const t = raw.toLowerCase();
    if (!raw) return "string";
    if (t === "varchar" || t.startsWith("varchar(") || t === "char" || t.startsWith("char(")) return "string";
    if (t === "bigint" || t === "integer" || t === "smallint" || t === "serial" || t === "bigserial") return "int";
    if (t === "real" || t === "double" || t === "double precision" || t === "numeric") return "float";
    if (t === "bool") return "boolean";
    if (t === "date" || t === "time") return "datetime";
    if (t === "jsonb") return "json";
    return raw;
}

function inferTableIcon(tableName: string): string {
    const n = tableName.toLowerCase();
    if (n.includes("user") || n.includes("member") || n.includes("profile")) return "User";
    if (n.includes("order") || n.includes("cart")) return "ShoppingCart";
    if (n.includes("payment") || n.includes("invoice") || n.includes("billing")) return "CreditCard";
    if (n.includes("message") || n.includes("comment") || n.includes("chat")) return "MessageSquare";
    if (n.includes("file") || n.includes("document")) return "FileText";
    if (n.includes("setting") || n.includes("config")) return "Settings";
    if (n.includes("email") || n.includes("mail")) return "Mail";
    if (n.includes("permission") || n.includes("role") || n.includes("auth")) return "Shield";
    return "Database";
}

function relationKey(sourceTableId: string, sourceColumnId: string, targetTableId: string, targetColumnId: string): string {
    return `${sourceTableId}:${sourceColumnId}->${targetTableId}:${targetColumnId}`;
}

function getCandidateTargetNames(fromColumnName: string): string[] {
    const base = fromColumnName.toLowerCase().replace(/_id$/, "");
    if (!base) return [];
    const names = new Set<string>([base, `${base}s`, `${base}es`]);
    if (base.endsWith("y")) names.add(`${base.slice(0, -1)}ies`);
    return [...names];
}

function withAutoLayout(tables: TableType[], relationships: RelationshipType[]): TableType[] {
    if (!tables.length) return tables;

    const graph = new dagre.graphlib.Graph();
    graph.setDefaultEdgeLabel(() => ({}));
    graph.setGraph({
        rankdir: "LR",
        nodesep: 70,
        ranksep: 120,
        marginx: 60,
        marginy: 60,
    });

    for (const t of tables) {
        const width = 300;
        const height = 90 + t.columns.length * 34;
        graph.setNode(t.id, { width, height });
    }

    for (const rel of relationships) {
        graph.setEdge(rel.sourceTableId, rel.targetTableId);
    }

    dagre.layout(graph);

    return tables.map((t, idx) => {
        const pos = graph.node(t.id);
        if (!pos) {
            const col = idx % 3;
            const row = Math.floor(idx / 3);
            return { ...t, position: { x: 120 + col * 360, y: 120 + row * 260 } };
        }
        return { ...t, position: { x: pos.x - 150, y: pos.y - 70 } };
    });
}

function normalizeAISchemaPayload(parsed: Record<string, unknown>): { tables: TableType[]; relationships: RelationshipType[] } {
    const rawTables = Array.isArray(parsed.tables) ? (parsed.tables as AITable[]) : [];
    const rawRelations = Array.isArray(parsed.relationships)
        ? (parsed.relationships as AIRelation[])
        : (Array.isArray(parsed.relations) ? (parsed.relations as AIRelation[]) : []);

    const tables: TableType[] = rawTables
        .map((t, tableIndex) => {
            const rawName = String(t?.name || `table_${tableIndex + 1}`);
            const tableName = toSnakeCase(rawName) || `table_${tableIndex + 1}`;
            const rawColumns = Array.isArray(t.columns) ? t.columns : [];

            const columns: TableType["columns"] = rawColumns
                .map((c, colIndex) => {
                    const rawColName = String(c?.name || `column_${colIndex + 1}`);
                    const columnName = toSnakeCase(rawColName) || `column_${colIndex + 1}`;
                    const isPrimary = columnName === "id" || Boolean(c.primary);
                    const isNullable = isPrimary ? false : (c.nullable !== false);
                    return {
                        id: c.id || nanoid(),
                        name: columnName,
                        type: normalizeDataType(c.type),
                        isPrimary,
                        isUnique: isPrimary ? true : Boolean(c.unique),
                        isNullable,
                        isArray: Boolean(c.array || c.isArray),
                        defaultValue: c.default === null || c.default === undefined || c.default === ""
                            ? undefined
                            : String(c.default),
                    };
                })
                .filter((c) => c.name.length > 0);

            if (!columns.some((c) => c.name === "id")) {
                columns.unshift({
                    id: nanoid(),
                    name: "id",
                    type: "uuid",
                    isPrimary: true,
                    isUnique: true,
                    isNullable: false,
                    isArray: false,
                    defaultValue: "gen_random_uuid()",
                });
            }

            const normalizedColumns = columns.map((c) => {
                if (!c.isPrimary) return c;
                return { ...c, isNullable: false, isUnique: true };
            });

            const existingColumnNames = new Set(normalizedColumns.map((c) => c.name));
            const indexes = (Array.isArray(t.indexes) ? t.indexes : [])
                .map((i, idx) => {
                    const columns = (Array.isArray(i.columns) ? i.columns : [])
                        .map((colName) => toSnakeCase(String(colName)))
                        .filter((colName) => existingColumnNames.has(colName));
                    if (!columns.length) return null;
                    return {
                        id: nanoid(),
                        name: toSnakeCase(String(i.name || `idx_${tableName}_${idx + 1}`)),
                        columns,
                        unique: Boolean(i.unique),
                    };
                })
                .filter(Boolean) as NonNullable<TableType["indexes"]>;

            const checks = (Array.isArray(t.checks) ? t.checks : [])
                .map((ck, idx) => {
                    const condition = String(ck.condition || "").trim();
                    if (!condition) return null;
                    return {
                        id: nanoid(),
                        name: toSnakeCase(String(ck.name || `chk_${tableName}_${idx + 1}`)),
                        condition,
                    };
                })
                .filter(Boolean) as NonNullable<TableType["checks"]>;

            return {
                id: t.id || nanoid(),
                name: tableName,
                description: t.description ? String(t.description) : undefined,
                icon: t.icon || inferTableIcon(tableName),
                columns: normalizedColumns,
                indexes,
                checks,
                position: t.position || { x: 0, y: 0 },
            };
        })
        .filter((t) => t.columns.length > 0);

    const tableByName = new Map<string, TableType>();
    for (const table of tables) {
        tableByName.set(table.name.toLowerCase(), table);
    }

    const rels: RelationshipType[] = [];
    const seen = new Set<string>();

    const addRelationshipIfValid = (sourceTable: TableType, sourceColumn: TableType["columns"][number], targetTable: TableType, targetColumn: TableType["columns"][number], relType?: string, onDelete?: string) => {
        if (sourceTable.id === targetTable.id && sourceColumn.id === targetColumn.id) return;
        const key = relationKey(sourceTable.id, sourceColumn.id, targetTable.id, targetColumn.id);
        if (seen.has(key)) return;

        let finalOnDelete = normalizeOnDelete(onDelete);
        if (finalOnDelete === "set-null" && !sourceColumn.isNullable) {
            finalOnDelete = "restrict";
        }

        seen.add(key);
        rels.push({
            id: nanoid(),
            sourceTableId: sourceTable.id,
            sourceColumnId: sourceColumn.id,
            targetTableId: targetTable.id,
            targetColumnId: targetColumn.id,
            type: normalizeRelationshipType(relType),
            onDelete: finalOnDelete,
        });
    };

    for (const r of rawRelations) {
        const fromTableName = toSnakeCase(String(r.from_table || ""));
        const toTableName = toSnakeCase(String(r.to_table || ""));
        const fromColumnName = toSnakeCase(String(r.from_column || ""));
        const toColumnName = toSnakeCase(String(r.to_column || "id")) || "id";
        if (!fromTableName || !toTableName || !fromColumnName) continue;

        const sourceTable = tableByName.get(fromTableName);
        const targetTable = tableByName.get(toTableName);
        if (!sourceTable || !targetTable) continue;

        const sourceColumn = sourceTable.columns.find((c) => c.name === fromColumnName);
        const targetColumn = targetTable.columns.find((c) => c.name === toColumnName) || targetTable.columns.find((c) => c.isPrimary);
        if (!sourceColumn || !targetColumn) continue;

        addRelationshipIfValid(sourceTable, sourceColumn, targetTable, targetColumn, r.type, r.on_delete);
    }

    for (const sourceTable of tables) {
        for (const col of sourceTable.columns) {
            if (!col.name.endsWith("_id")) continue;
            const candidates = getCandidateTargetNames(col.name);
            const targetTable = tables.find((t) => candidates.includes(t.name.toLowerCase()));
            if (!targetTable || targetTable.id === sourceTable.id) continue;

            const targetColumn = targetTable.columns.find((c) => c.name === "id") || targetTable.columns.find((c) => c.isPrimary);
            if (!targetColumn) continue;

            addRelationshipIfValid(
                sourceTable,
                col,
                targetTable,
                targetColumn,
                "1:N",
                col.isNullable ? "set-null" : "restrict"
            );
        }
    }

    const withLayout = withAutoLayout(tables, rels);
    return { tables: withLayout, relationships: rels };
}

function TableListItem({ table, onDragStart, onEdit, onDelete }: {
    table: TableType,
    onDragStart: (e: React.DragEvent, id: string) => void,
    onEdit: () => void,
    onDelete: () => void
}) {
    const dragControls = useDragControls();

    return (
        <Reorder.Item
            value={table}
            dragListener={false}
            dragControls={dragControls}
            className="relative"
        >
            <div className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-secondary/50 transition-all group">
                <div className="flex items-center gap-2.5 min-w-0">
                    {/* Reorder Handle */}
                    <div
                        className="flex h-5 w-5 items-center justify-center rounded bg-secondary/80 text-muted-foreground/30 hover:text-primary transition-colors cursor-ns-resize shrink-0"
                        onPointerDown={(e) => {
                            e.preventDefault();
                            dragControls.start(e);
                        }}
                    >
                        <GripVertical className="h-3 w-3" strokeWidth={2.5} />
                    </div>

                    {/* Drag to Canvas Handle (Icon) */}
                    <div
                        draggable
                        onDragStart={(e) => onDragStart(e, table.id)}
                        className="flex h-5 w-5 items-center justify-center rounded bg-secondary/80 text-muted-foreground/30 hover:text-white transition-colors cursor-grab active:cursor-grabbing shrink-0"
                        title="Drag to canvas"
                    >
                        <Grid className="h-3 w-3" strokeWidth={2.5} />
                    </div>

                    <span
                        className="text-[13px] font-medium text-muted-foreground/80 group-hover:text-foreground truncate select-none cursor-pointer"
                        onClick={onEdit}
                    >
                        {table.name}
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground/30 font-bold group-hover:hidden transition-all">{table.columns.length}</span>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete();
                        }}
                        className="hidden group-hover:flex h-5 w-5 items-center justify-center rounded hover:bg-destructive/10 text-muted-foreground/20 hover:text-destructive transition-all"
                    >
                        <Trash2 className="h-3 w-3" />
                    </button>
                </div>
            </div>
        </Reorder.Item>
    );
}

function Editor() {
    const isHydrated = useHydration();
    const params = useParams();
    const id = params?.id as string;
    const { screenToFlowPosition, fitView, getNodes } = useReactFlow();
    const { projects, setActiveProject, updateTable, addTable, deleteTable, hideTable, updateProjectName, addRelationship, deleteRelationship, importSchema, ensureProject, reorderTables } = useSchemaStore();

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
    const projectTitleInputRef = useRef<HTMLInputElement>(null);
    const [isLeftPanelVisible, setIsLeftPanelVisible] = useState(true);
    const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null);
    const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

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

    const [apiKey, setApiKey] = useState("");
    const [showApiKeyInput, setShowApiKeyInput] = useState(false);
    const [isGenerateMenuOpen, setIsGenerateMenuOpen] = useState(false);
    const [selectedMenuCategory, setSelectedMenuCategory] = useState<string | null>(null);
    const [aiProvider, setAiProvider] = useState<AIProvider>("gemini");
    const [showKey, setShowKey] = useState(false);
    const [isKeyValidating, setIsKeyValidating] = useState(false);
    const [isValidated, setIsValidated] = useState(false);
    const [chatInput, setChatInput] = useState("");
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 'welcome',
            role: 'assistant',
            content: "Hello! I'm Arc, your AI database assistant. Select a **prompt type** below, enter your prompt, and we're ready to go!",
            timestamp: Date.now()
        }
    ]);
    const [isAILoading, setIsAILoading] = useState(false);
    const [selectedTag, setSelectedTag] = useState<string | null>(null);
    const [chatMode, setChatMode] = useState<'schema' | 'query' | 'ask' | null>(null);
    const [isPromptMenuOpen, setIsPromptMenuOpen] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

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
            if (savedKey) setIsValidated(true);
        }
    }, []);

    const handleConnectApiKey = async () => {
        const trimmedKey = apiKey.trim();
        if (!trimmedKey) {
            localStorage.removeItem('ag-ai-api-key');
            setIsValidated(false);
            setShowApiKeyInput(false);
            return;
        }

        setIsKeyValidating(true);
        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${trimmedKey}`);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || "Invalid Key");
            }

            localStorage.setItem('ag-ai-api-key', trimmedKey);
            localStorage.setItem('ag-ai-provider', 'gemini');
            setIsValidated(true);
            setTimeout(() => setShowApiKeyInput(false), 800);
        } catch (error: unknown) {
            setIsValidated(false);
            alert("Connect Failed: The API key provided is invalid or inactive.");
        } finally {
            setIsKeyValidating(false);
        }
    };

    const handleDeleteKey = () => {
        localStorage.removeItem('ag-ai-api-key');
        setApiKey("");
        setIsValidated(false);
    };

    const handleSendMessage = async (customPrompt?: string) => {
        const input = customPrompt || chatInput;
        if (!input.trim() || !apiKey || isAILoading || (!chatMode && !customPrompt)) return;

        setChatInput("");
        if (textareaRef.current) {
            textareaRef.current.style.height = '40px';
        }

        // Detect mode from tags or selected mode
        let mode: 'generation' | 'optimization' | 'query' | 'discuss' = 'discuss';
        let cleanInput = input;

        if (input.startsWith('@schema')) {
            const hasExistingSchema = (project?.schema?.tables || []).length > 0;
            mode = hasExistingSchema ? 'optimization' : 'generation';
            cleanInput = input.replace('@schema', '').trim();
        } else if (input.startsWith('@query')) {
            mode = 'query';
            cleanInput = input.replace('@query', '').trim();
        } else if (input.startsWith('@ask')) {
            mode = 'discuss';
            cleanInput = input.replace('@ask', '').trim();
        } else {
            // Default to selected mode or ask
            if (chatMode === 'schema') {
                const hasExistingSchema = (project?.schema?.tables || []).length > 0;
                mode = hasExistingSchema ? 'optimization' : 'generation';
            } else if (chatMode === 'query') {
                mode = 'query';
            } else if (chatMode === 'ask') {
                mode = 'discuss';
            } else {
                // If nothing selected, default to discuss/ask
                mode = 'discuss';
            }
        }

        const newUserMessage: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: input,
            timestamp: Date.now(),
        };

        setMessages(prev => [...prev, newUserMessage]);
        setIsAILoading(true);

        try {
            let systemPrompt = SYSTEM_PROMPTS.DISCUSS;
            let userPrompt = cleanInput;

            if (mode === 'discuss') {
                systemPrompt = SYSTEM_PROMPTS.DISCUSS;
                userPrompt = project?.schema?.tables?.length
                    ? `Current schema context (JSON):\n${JSON.stringify(project.schema, null, 2)}\n\nQuestion: ${cleanInput}`
                    : cleanInput;
            } else if (mode === 'generation') {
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
                    let jsonMatch = response.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
                    if (!jsonMatch) {
                        jsonMatch = response.match(/\{[\s\S]*\}/);
                    }
                    let jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : response;

                    jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
                    jsonStr = jsonStr.replace(/(?:\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g, '');
                    jsonStr = jsonStr.replace(/,\s*([\]}])/g, '$1');

                    const parsed = JSON.parse(jsonStr) as Record<string, unknown>;
                    const normalized = normalizeAISchemaPayload(parsed);
                    if (normalized.tables.length === 0) {
                        throw new Error("No valid tables returned by AI.");
                    }

                    importSchema({
                        tables: normalized.tables,
                        relationships: normalized.relationships,
                    });
                    setTimeout(() => fitView({ duration: 700, padding: 0.22 }), 80);
                    assistantMessage.type = 'schema';
                    assistantMessage.content = `Schema synced: ${normalized.tables.length} table(s), ${normalized.relationships.length} relationship(s).`;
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

    useEffect(() => {
        const pendingPrompt = localStorage.getItem('ag-pending-prompt');
        if (pendingPrompt && isValidated && project) {
            localStorage.removeItem('ag-pending-prompt');
            setChatMode('schema');
            setChatInput(pendingPrompt);
            handleSendMessage(`@schema ${pendingPrompt}`);
        }
    }, [isValidated, project, handleSendMessage]);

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

            const newNodes: Node[] = project.schema.tables
                .filter(table => !table.hidden)
                .map((table) => {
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
                                hideTable(table.id);
                            }
                        },
                    };
                });
            setNodes(newNodes);

            const newEdges: Edge[] = project.schema.relationships.map((rel) => {
                const isHovered = rel.id === hoveredEdgeId;
                const isSelected = rel.id === selectedEdgeId;
                const isAnyActive = !!hoveredEdgeId || !!selectedEdgeId;
                const isActive = isHovered || isSelected;

                return {
                    id: rel.id,
                    source: rel.sourceTableId,
                    target: rel.targetTableId,
                    sourceHandle: rel.sourceColumnId,
                    targetHandle: rel.targetColumnId,
                    type: "smoothstep",
                    pathOptions: { borderRadius: 12 },
                    animated: true,
                    style: {
                        stroke: isActive ? "#3b82f6" : "#ffffff",
                        strokeWidth: isActive ? 3 : 2,
                        strokeDasharray: '6,6',
                        opacity: isActive ? 1 : (isAnyActive ? 0.1 : 1),
                        filter: "none",
                        transition: 'all 0.2s ease',
                        cursor: 'pointer'
                    },
                    markerEnd: {
                        type: MarkerType.ArrowClosed,
                        color: isActive ? "#3b82f6" : "#ffffff",
                        width: 14,
                        height: 14,
                    },
                };
            });
            setEdges(newEdges);
        }
    }, [project, isHydrated, id, setActiveProject, setNodes, setEdges, setEditingTable, setIsTableModalOpen, deleteTable, viewMode, selectedEdgeId, hoveredEdgeId]);

    // Drag from Sidebar to Canvas Logic
    const onDragStart = (event: React.DragEvent, tableId: string) => {
        event.dataTransfer.setData('application/reactflow', tableId);
        event.dataTransfer.effectAllowed = 'move';
    };

    const onDrop = useCallback(
        (event: React.DragEvent) => {
            event.preventDefault();

            const tableId = event.dataTransfer.getData('application/reactflow');
            if (!tableId || !reactFlowWrapper.current) return;

            const position = screenToFlowPosition({
                x: event.clientX,
                y: event.clientY,
            });

            // Update in store to make it visible and set position
            updateTable(tableId, { position, hidden: false });
        },
        [updateTable, screenToFlowPosition]
    );

    const onDragOver = useCallback((event: React.DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const onConnect = useCallback((params: Connection) => {
        if (params.source && params.target && params.sourceHandle && params.targetHandle) {
            if (params.source === params.target && params.sourceHandle === params.targetHandle) return;
            const alreadyExists = project?.schema.relationships.some((rel) =>
                rel.sourceTableId === params.source &&
                rel.sourceColumnId === params.sourceHandle &&
                rel.targetTableId === params.target &&
                rel.targetColumnId === params.targetHandle
            );
            if (alreadyExists) return;

            addRelationship({
                sourceTableId: params.source,
                sourceColumnId: params.sourceHandle,
                targetTableId: params.target,
                targetColumnId: params.targetHandle,
                type: "1:N",
                onDelete: "restrict",
            });
        }
    }, [addRelationship, project]);

    const onLayout = useCallback(() => {
        const dagreGraph = new dagre.graphlib.Graph();
        dagreGraph.setDefaultEdgeLabel(() => ({}));

        // Set layout options
        dagreGraph.setGraph({
            rankdir: 'LR',
            nodesep: 40,
            ranksep: 80, // Even tighter horizontal space
            marginx: 60,
            marginy: 60
        });

        nodes.forEach((node) => {
            // Estimate node dimensions based on table data
            const table = project?.schema.tables.find(t => t.id === node.id);
            const height = 100 + (table?.columns.length || 0) * 35;
            dagreGraph.setNode(node.id, { width: 280, height });
        });

        edges.forEach((edge) => {
            dagreGraph.setEdge(edge.source, edge.target);
        });

        dagre.layout(dagreGraph);

        nodes.forEach((node) => {
            const nodeWithPosition = dagreGraph.node(node.id);
            const newPosition = {
                x: nodeWithPosition.x - 140, // center-ish (half of width)
                y: nodeWithPosition.y - 50,  // offset slightly
            };
            updateTable(node.id, { position: newPosition });
        });

        setTimeout(() => {
            fitView({ duration: 800, padding: 0.2 });
        }, 100);
    }, [nodes, edges, updateTable, fitView, project]);



    const onEdgeMouseEnter = useCallback((_event: React.MouseEvent, edge: Edge) => {
        setHoveredEdgeId(edge.id);
    }, []);

    const onEdgeMouseLeave = useCallback((_event: React.MouseEvent) => {
        setHoveredEdgeId(null);
    }, []);

    const onEdgeClick = useCallback((_event: React.MouseEvent, edge: Edge) => {
        setSelectedEdgeId(edge.id === selectedEdgeId ? null : edge.id);
    }, [selectedEdgeId]);

    const onPaneClick = useCallback(() => {
        setSelectedEdgeId(null);
    }, []);

    const onNodeDragStop = useCallback((_event: React.MouseEvent | React.TouchEvent, node: Node) => {
        updateTable(node.id, { position: node.position });
    }, [updateTable]);

    const onNodesDelete = useCallback((deleted: Node[]) => {
        deleted.forEach(node => {
            hideTable(node.id);
        });
    }, [hideTable]);

    const onEdgesDelete = useCallback((deleted: Edge[]) => {
        deleted.forEach(edge => {
            deleteRelationship(edge.id);
        });
    }, [deleteRelationship]);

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
            // Check if user is typing in an input
            const isTyping = ['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName);

            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                setEditingTable(null);
                setIsTableModalOpen(true);
            }

            if (!isTyping && (e.key === 'Backspace' || e.key === 'Delete') && selectedEdgeId) {
                e.preventDefault();
                deleteRelationship(selectedEdgeId);
                setSelectedEdgeId(null);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedEdgeId, deleteRelationship, setSelectedEdgeId]);

    // ── Export JPEG ───────────────────────────────────────────────────────────
    const reactFlowWrapper = useRef<HTMLDivElement>(null);
    const downloadJpeg = useCallback(() => {
        if (reactFlowWrapper.current === null) return;

        const nodes = getNodes();
        if (nodes.length === 0) return;

        // Calculate the bounding box of all nodes
        const nodesBounds = getNodesBounds(nodes);

        // Define some padding around the nodes
        const padding = 100;
        const width = nodesBounds.width + padding * 2;
        const height = nodesBounds.height + padding * 2;

        // Find the viewport transform that fits all nodes
        const transform = getViewportForBounds(
            nodesBounds,
            width,
            height,
            0.1, // min zoom
            2,   // max zoom
            0.1  // padding ratio
        );

        // Target the React Flow viewport internal element
        const viewportElement = reactFlowWrapper.current.querySelector('.react-flow__viewport') as HTMLElement;
        if (!viewportElement) return;

        // Add a temporary class to show handles and thicker lines during export
        viewportElement.classList.add('export-mode');

        toJpeg(viewportElement, {
            backgroundColor: '#050505', // Deeper black for premium look
            cacheBust: true,
            quality: 1,
            width: width,
            height: height,
            style: {
                width: `${width}px`,
                height: `${height}px`,
                transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.zoom})`,
            },
        })
            .then((dataUrl) => {
                const link = document.createElement('a');
                link.download = `${project?.name.toLowerCase().replace(/\s+/g, '-')}-schema.jpg`;
                link.href = dataUrl;
                link.click();
            })
            .catch((err) => {
                console.error('Could not export canvas', err);
            })
            .finally(() => {
                viewportElement.classList.remove('export-mode');
            });
    }, [project, getNodes]);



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
            <header className="flex h-11 items-center justify-between border-b border-border/40 bg-[#0d0d0d] px-4 z-50">
                <div className="flex items-center gap-1.5 z-20">
                    <Link href="/dashboard" className="text-muted-foreground/30 hover:text-foreground transition-all hover:bg-secondary/10 p-1.5 rounded-lg active:scale-95" title="Back to Dashboard">
                        <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
                    </Link>

                    <div className="flex items-center gap-1 group/title bg-secondary/20 hover:bg-secondary/40 border border-white/5 rounded-lg px-2 py-0.5 transition-all">
                        <input
                            ref={projectTitleInputRef}
                            className="bg-transparent border-none outline-none font-bold text-[14px] text-foreground/90 focus:text-foreground focus:ring-0 w-auto min-w-[75px] transition-all placeholder:text-muted-foreground/30 cursor-text"
                            value={project.name}
                            placeholder="Untitled Database"
                            onChange={(e) => updateProjectName(project.id, e.target.value)}
                        />
                        <button
                            onClick={() => projectTitleInputRef.current?.focus()}
                            className="p-1 hover:bg-white/5 rounded-md transition-all active:scale-90"
                        >
                            <Pencil className="h-3 w-3 text-muted-foreground/30 group-hover/title:text-muted-foreground/60 transition-colors" />
                        </button>
                    </div>

                    <button
                        onClick={() => setIsLeftPanelVisible(!isLeftPanelVisible)}
                        className={cn(
                            "p-1.5 rounded-lg transition-all active:scale-95",
                            isLeftPanelVisible ? "text-foreground bg-secondary/10" : "text-muted-foreground/30 hover:text-foreground hover:bg-secondary/10"
                        )}
                        title={isLeftPanelVisible ? "Hide Panel" : "Show Panel"}
                    >
                        <PanelLeft className="h-4 w-4" strokeWidth={2.5} />
                    </button>
                </div>

                {/* View Mode Toggle (Center) */}
                <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-1.5">
                    <button
                        onClick={() => setViewMode('schema')}
                        className={cn(
                            "h-[26px] px-3 rounded-[6px] text-[11px] font-bold transition-all",
                            viewMode === 'schema'
                                ? "bg-[#000080] text-white shadow-sm"
                                : "text-muted-foreground/40 hover:text-foreground hover:bg-white/5"
                        )}
                    >
                        Schema
                    </button>
                    <button
                        onClick={() => setViewMode('relations')}
                        className={cn(
                            "h-[26px] px-3 rounded-[6px] text-[11px] font-bold transition-all",
                            viewMode === 'relations'
                                ? "bg-[#000080] text-white shadow-sm"
                                : "text-muted-foreground/40 hover:text-foreground hover:bg-white/5"
                        )}
                    >
                        Relations
                    </button>
                </div>

                <div className="flex items-center gap-3 z-20">
                    {/* Status Info */}
                    <div className="hidden lg:flex items-center mr-2">
                        <div className="text-foreground/40" title="All changes saved">
                            <Cloud className="h-4 w-4" strokeWidth={2} />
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
                    <div className="flex items-center gap-2">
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
                                    "h-[26px] px-2.5 rounded-[6px] gap-1.5 text-[11px] font-bold transition-all bg-[#1c1e21] border border-white/5 text-white hover:bg-[#2c2e31] shadow-sm",
                                    isImportDropdownOpen && "ring-1 ring-white/10"
                                )}
                            >
                                <FileUp className="h-3.5 w-3.5" strokeWidth={2.5} />
                                <span>Import</span>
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

                        <div className="relative">
                            <Button
                                variant="ghost"
                                onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)}
                                size="sm"
                                className={cn(
                                    "h-[26px] px-2.5 rounded-[6px] gap-1.5 text-[11px] font-bold transition-all bg-[#1c1e21] border border-white/5 text-white hover:bg-[#2c2e31] shadow-sm",
                                    isExportDropdownOpen && "ring-1 ring-white/10"
                                )}
                            >
                                <Upload className="h-3.5 w-3.5" strokeWidth={2.5} />
                                <span>Export</span>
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

                        <Button
                            variant="ghost"
                            onClick={() => setIsShareModalOpen(true)}
                            size="sm"
                            className="h-[26px] px-2.5 rounded-[6px] gap-1.5 text-[11px] font-bold transition-all bg-[#000080] text-white hover:bg-[#000066] border-none shadow-sm"
                        >
                            <Lock className="h-3.5 w-3.5" strokeWidth={2.5} />
                            <span>Share</span>
                        </Button>
                    </div>
                </div>
            </header>

            <div className="flex flex-row-reverse flex-1 overflow-hidden">
                {/* Entities Sidebar (Visual Right) */}
                <aside className="hidden lg:flex w-60 border-l border-border/40 bg-[#0d0d0d] flex-col overflow-hidden">
                    <div className="flex-1 flex flex-col min-h-0 p-4 pb-2">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground/40 flex items-center gap-2">
                                Entities <span className="text-[10px] bg-white/5 px-1.5 py-0.5 rounded text-muted-foreground/60">{project.schema.tables.length}</span>
                            </h3>
                            <Button
                                onClick={() => { setEditingTable(null); setIsTableModalOpen(true); }}
                                className="h-7 px-2.5 rounded-md bg-white text-black hover:bg-white/90 font-bold text-[11px] shadow-sm transition-all active:scale-[0.95] flex items-center gap-1.5"
                            >
                                <Plus className="h-3 w-3" strokeWidth={3} />
                                New
                            </Button>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 -mr-2">
                            <Reorder.Group
                                axis="y"
                                values={project.schema.tables}
                                onReorder={reorderTables}
                                className="space-y-0.5"
                            >
                                {project.schema.tables.map(table => (
                                    <TableListItem
                                        key={table.id}
                                        table={table}
                                        onDragStart={onDragStart}
                                        onEdit={() => {
                                            setEditingTable(table);
                                            setIsTableModalOpen(true);
                                        }}
                                        onDelete={() => {
                                            if (window.confirm(`Permanently delete table "${table.name}" from project?`)) {
                                                deleteTable(table.id);
                                            }
                                        }}
                                    />
                                ))}
                                {project.schema.tables.length === 0 && (
                                    <div className="py-8 text-center border border-dashed border-border/30 rounded-xl mx-2">
                                        <p className="text-[11px] text-muted-foreground/30 px-4 italic leading-relaxed">Design your first table to start architecting.</p>
                                    </div>
                                )}
                            </Reorder.Group>
                        </div>
                    </div>
                    <div className="p-4 pt-2 border-t border-white/5 mt-auto">
                        <Button
                            onClick={() => {
                                setIsGenerateMenuOpen(true);
                                setSelectedMenuCategory(null);
                            }}
                            className="w-full h-10 rounded-xl bg-[#000080] text-white hover:bg-[#000066] border-none shadow-lg font-bold text-[13px] gap-2 transition-all active:scale-[0.98]"
                        >
                            <Code className="h-4 w-4" strokeWidth={2.5} />
                            Generate schema code
                        </Button>
                        <p className="text-center text-[10px] text-muted-foreground/30 mt-2 font-medium">
                            Transform your design into code
                        </p>
                    </div>
                </aside>

                {/* Canvas */}
                <main
                    ref={reactFlowWrapper}
                    className="relative flex-1 bg-background overflow-hidden"
                    onPointerMove={handlePointerMove}
                    onPointerLeave={handlePointerLeave}
                    onDrop={onDrop}
                    onDragOver={onDragOver}
                >
                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        onNodeDrag={onNodeDrag}
                        onNodeDragStop={onNodeDragStop}
                        onNodesDelete={onNodesDelete}
                        onEdgesDelete={onEdgesDelete}
                        onEdgeMouseEnter={onEdgeMouseEnter}
                        onEdgeMouseLeave={onEdgeMouseLeave}
                        onEdgeClick={onEdgeClick}
                        onPaneClick={onPaneClick}
                        connectionMode={ConnectionMode.Loose}
                        nodeTypes={nodeTypes}
                        nodeDragThreshold={5}
                        fitView
                        minZoom={0.2}
                        maxZoom={1.5}
                        snapToGrid={true}
                        snapGrid={[20, 20]}
                        proOptions={{ hideAttribution: true }}
                    >

                        <Controls position="bottom-left" showInteractive={false} className="!left-4 !bottom-4">
                            <ControlButton
                                onClick={onLayout}
                                title="Auto Layout"
                                className="!bg-[#1c1e21] !border-white/5 !text-white hover:!bg-[#2c2e31] !transition-all !rounded-md"
                            >
                                <LayoutDashboard className="h-3.5 w-3.5" strokeWidth={2.5} />
                            </ControlButton>
                        </Controls>
                    </ReactFlow>

                    {/* Remote Cursors Overlay */}
                    {isCollabActive && <RemoteCursors peers={peers} />}

                    {/* Canvas Floating Toolbar */}
                    <div className="absolute bottom-4 right-4 flex items-center gap-1.5 p-1 rounded-lg border border-white/5 bg-secondary/10 backdrop-blur-xl z-20 transition-all hover:bg-secondary/20">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 rounded-md text-muted-foreground/30 hover:text-foreground"
                            onClick={() => alert("Antigravity DB Tips:\n\n• Drag dots to create relations\n• Double-click table to edit\n• Use 'Relations' mode to focus on connections")}
                        >
                            <HelpCircle className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </Button>
                    </div>
                </main>

                {/* Assistant & Code Panel (Visual Left) */}
                <AnimatePresence>
                    {isLeftPanelVisible && (
                        <motion.aside
                            initial={{ width: 0, opacity: 0 }}
                            animate={{ width: 320, opacity: 1 }}
                            exit={{ width: 0, opacity: 0 }}
                            transition={{ type: "spring", bounce: 0, duration: 0.3 }}
                            className="hidden xl:flex border-r border-border/40 bg-[#0d0d0d] p-0 flex-col gap-0 overflow-hidden shadow-2xl"
                        >
                            <div className="flex-1 overflow-y-auto no-scrollbar">
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex flex-col h-full bg-transparent relative"
                                >
                                    <button
                                        onClick={() => setShowApiKeyInput(!showApiKeyInput)}
                                        className="absolute top-3 right-3 p-2 bg-white/5 hover:bg-secondary/50 rounded-xl transition-all active:scale-95 group border border-border/10 z-30 backdrop-blur-md"
                                        title={showApiKeyInput ? "Close Settings" : "AI Settings"}
                                    >
                                        {showApiKeyInput ? (
                                            <X className="h-4 w-4 text-foreground/90 group-hover:text-foreground transition-colors" strokeWidth={2.5} />
                                        ) : (
                                            <Settings2 className="h-4 w-4 text-muted-foreground/60 group-hover:text-foreground transition-colors" strokeWidth={2} />
                                        )}
                                    </button>

                                    {/* API Key Overlay */}
                                    <AnimatePresence>
                                        {showApiKeyInput && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className="absolute inset-x-2 top-1 z-50 p-4 rounded-2xl bg-[#0c0c0e]/95 backdrop-blur-2xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] space-y-4"
                                            >
                                                <div className="flex items-center justify-between px-1">
                                                    <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Model Config</h4>
                                                    {isValidated && (
                                                        <span className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-500 uppercase tracking-wider bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/10">
                                                            <Check className="h-2.5 w-2.5" />
                                                            Ready
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="space-y-3">
                                                    <div className="relative group">
                                                        <input
                                                            type={showKey ? "text" : "password"}
                                                            placeholder="Paste Gemini API Key..."
                                                            value={apiKey}
                                                            onChange={(e) => {
                                                                setApiKey(e.target.value);
                                                                setIsValidated(false);
                                                            }}
                                                            className="w-full bg-white/[0.03] border border-white/5 rounded-xl px-3 py-2 pr-16 text-[12px] text-white outline-none focus:border-blue-500/30 focus:bg-white/[0.05] transition-all font-mono placeholder:text-zinc-700"
                                                        />
                                                        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                                                            <button
                                                                onClick={() => setShowKey(!showKey)}
                                                                className="p-1.5 text-zinc-600 hover:text-white transition-colors"
                                                            >
                                                                {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                                            </button>
                                                            {(isValidated || apiKey.trim() !== "") && (
                                                                <button
                                                                    onClick={handleDeleteKey}
                                                                    className="p-1.5 text-zinc-600 hover:text-red-500 transition-colors"
                                                                    title="Remove Key"
                                                                >
                                                                    <Trash2 className="h-3.5 w-3.5" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {apiKey.trim() && (
                                                        <button
                                                            onClick={handleConnectApiKey}
                                                            disabled={isKeyValidating || (isValidated && apiKey === localStorage.getItem('ag-ai-api-key'))}
                                                            className={cn(
                                                                "w-full h-9 rounded-xl text-[12px] font-bold transition-all flex items-center justify-center gap-2 shadow-lg",
                                                                isValidated
                                                                    ? "bg-zinc-800 text-zinc-500 cursor-default"
                                                                    : "bg-white text-black hover:bg-zinc-200 active:scale-95 shadow-white/5"
                                                            )}
                                                        >
                                                            {isKeyValidating ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : (isValidated ? "Connected" : "Test & Connect")}
                                                        </button>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 px-1 text-[9px] text-zinc-600 font-medium">
                                                    <Lock className="h-3 w-3" />
                                                    <span>AES-256 local encrypted storage</span>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* Messages Area */}
                                    <div className="flex-1 overflow-y-auto custom-scrollbar px-0">
                                        <div className="flex flex-col gap-2 px-4">
                                            <div className="space-y-4 pt-2">
                                                <AnimatePresence mode="popLayout" initial={false}>
                                                    {messages.map((msg, idx) => (
                                                        <motion.div
                                                            key={msg.id}
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            className="group flex flex-col gap-1.5"
                                                        >
                                                            <div className="flex items-center justify-between">
                                                                <div className="flex items-center gap-2">
                                                                    {msg.role === 'assistant' ? (
                                                                        <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center shadow-lg">
                                                                            <Pyramid className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                                                                        </div>
                                                                    ) : (
                                                                        <div className="w-5 h-5 rounded-full overflow-hidden border border-white/5">
                                                                            <img src="https://i.pinimg.com/736x/24/32/82/2432820fc28f7686f445faff4b98a77c.jpg" className="w-full h-full object-cover" alt="User" />
                                                                        </div>
                                                                    )}
                                                                    <span className="text-[11px] font-bold text-foreground/90">
                                                                        {msg.role === 'assistant' ? 'Arc' : (myName || 'You')}
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            <div className={cn(
                                                                "pl-7 pr-2 transition-all",
                                                                msg.role === 'user' ? "text-white font-medium" : "text-foreground/90"
                                                            )}>
                                                                {msg.type === 'sql' ? (
                                                                    <div className="rounded-xl border border-border/10 bg-secondary/20 p-3 space-y-2 shadow-sm">
                                                                        <div className="flex items-center justify-between border-b border-foreground/5 pb-1.5">
                                                                            <span className="text-[9px] font-bold uppercase tracking-widest text-primary/60">SQL Specification</span>
                                                                            <button
                                                                                onClick={() => {
                                                                                    navigator.clipboard.writeText(msg.content);
                                                                                    alert("SQL copied to clipboard");
                                                                                }}
                                                                                className="p-1 hover:bg-white/10 rounded-lg transition-colors group/copy"
                                                                            >
                                                                                <Copy className="h-2.5 w-2.5 opacity-40 group-hover/copy:opacity-100" />
                                                                            </button>
                                                                        </div>
                                                                        <pre className="text-[11px] font-mono whitespace-pre-wrap leading-relaxed opacity-90 text-primary/90">
                                                                            {msg.content}
                                                                        </pre>
                                                                    </div>
                                                                ) : (
                                                                    <div className="whitespace-pre-wrap text-[13px] leading-relaxed tracking-tight prose prose-invert max-w-none">
                                                                        {msg.content.split(/(\*\*.*?\*\*)/g).map((part, i) => {
                                                                            if (part.startsWith('**') && part.endsWith('**')) {
                                                                                return <strong key={i} className="text-white font-bold">{part.slice(2, -2)}</strong>;
                                                                            }
                                                                            return part;
                                                                        })}
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="mt-2 border-b border-white/5" />
                                                        </motion.div>
                                                    ))}
                                                </AnimatePresence>
                                            </div>
                                        </div>
                                        {isAILoading && (
                                            <div className="flex items-center gap-3 pl-9 py-2">
                                                <div className="flex gap-1.5">
                                                    <div className="h-1.5 w-1.5 rounded-full bg-white/20 animate-pulse" />
                                                    <div className="h-1.5 w-1.5 rounded-full bg-white/20 animate-pulse [animation-delay:-0.3s]" />
                                                    <div className="h-1.5 w-1.5 rounded-full bg-white/20 animate-pulse [animation-delay:-0.6s]" />
                                                </div>
                                            </div>
                                        )}
                                        <div ref={messagesEndRef} />
                                    </div>


                                    {/* Stitch Design Input Bar */}
                                    <div className="px-5 pb-3 pt-1 bg-transparent">
                                        <div className="relative group/input bg-[#121417] border border-white/5 rounded-2xl shadow-2xl pt-3 px-4 pb-3 transition-all duration-300 focus-within:border-white/10">
                                            <textarea
                                                ref={textareaRef}
                                                placeholder={
                                                    chatMode === 'schema' ? "Describe your database schema..." :
                                                        chatMode === 'query' ? "Ask for a database query..." :
                                                            chatMode === 'ask' ? "Ask anything or discuss..." :
                                                                "Select a prompt type and ask anything..."
                                                }
                                                value={chatInput}
                                                onChange={(e) => {
                                                    setChatInput(e.target.value);
                                                    e.target.style.height = 'auto';
                                                    e.target.style.height = `${Math.max(40, Math.min(e.target.scrollHeight, 200))}px`;
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' && !e.shiftKey) {
                                                        e.preventDefault();
                                                        handleSendMessage();
                                                    }
                                                }}
                                                className="w-full bg-transparent border-none px-0 py-0 text-[14px] outline-none resize-none leading-relaxed placeholder:text-zinc-600 font-medium custom-scrollbar"
                                                style={{ height: '40px' }}
                                            />

                                            <div className="flex items-center justify-between mt-2 pt-2.5 border-t border-white/5">
                                                <div className="relative">
                                                    <button
                                                        onClick={() => setIsPromptMenuOpen(!isPromptMenuOpen)}
                                                        className="flex items-center gap-2 h-7 px-2.5 rounded-lg bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] transition-all group"
                                                    >
                                                        {chatMode && <Pyramid className="h-3 w-3 text-indigo-400/80 group-hover:text-indigo-300" />}
                                                        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 group-hover:text-zinc-300">
                                                            {chatMode ? (chatMode === 'schema' ? 'Schema' : chatMode === 'query' ? 'Query' : 'Ask') : 'Select prompt type'}
                                                        </span>
                                                        <ChevronUp className={cn("h-2.5 w-2.5 text-zinc-600 group-hover:text-zinc-400 transition-transform duration-300", isPromptMenuOpen && "rotate-180")} />
                                                    </button>

                                                    <AnimatePresence>
                                                        {isPromptMenuOpen && (
                                                            <>
                                                                <div className="fixed inset-0 z-40" onClick={() => setIsPromptMenuOpen(false)} />
                                                                <motion.div
                                                                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                                                    className="absolute bottom-full left-0 mb-3 w-40 bg-[#16181b]/95 border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden z-50 p-1.5 backdrop-blur-2xl"
                                                                >
                                                                    {[
                                                                        { id: 'schema', label: 'Schema', icon: Database },
                                                                        { id: 'query', label: 'Query', icon: Code },
                                                                        { id: 'ask', label: 'Ask', icon: HelpCircle }
                                                                    ].map((m) => (
                                                                        <button
                                                                            key={m.id}
                                                                            onClick={() => {
                                                                                setChatMode(m.id as 'schema' | 'query' | 'ask');
                                                                                setIsPromptMenuOpen(false);
                                                                            }}
                                                                            className={cn(
                                                                                "w-full px-2.5 py-2 rounded-xl flex items-center gap-2.5 transition-all text-left group/item relative",
                                                                                chatMode === m.id ? "bg-white/5" : "hover:bg-white/[0.03]"
                                                                            )}
                                                                        >
                                                                            <div className={cn(
                                                                                "w-6 h-6 rounded-lg flex items-center justify-center transition-colors shadow-sm",
                                                                                chatMode === m.id ? "bg-white/10 text-white" : "text-zinc-500 group-hover/item:text-zinc-300"
                                                                            )}>
                                                                                <m.icon className="h-3.5 w-3.5" />
                                                                            </div>
                                                                            <span className={cn(
                                                                                "text-[12px] font-bold tracking-tight",
                                                                                chatMode === m.id ? "text-white" : "text-zinc-400 group-hover/item:text-zinc-200"
                                                                            )}>{m.label}</span>
                                                                            {chatMode === m.id && (
                                                                                <motion.div
                                                                                    layoutId="active-indicator"
                                                                                    className="ml-auto w-1 h-1 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]"
                                                                                />
                                                                            )}
                                                                        </button>
                                                                    ))}
                                                                </motion.div>
                                                            </>
                                                        )}
                                                    </AnimatePresence>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <button
                                                        onClick={() => handleSendMessage()}
                                                        disabled={!chatInput.trim() || !apiKey || isAILoading || !chatMode}
                                                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-white hover:bg-white transition-all hover:text-black active:scale-95 disabled:opacity-5 disabled:hover:bg-white/5 disabled:hover:text-white"
                                                    >
                                                        {isAILoading ? (
                                                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                                        ) : (
                                                            <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Removed model selection menu */}
                                        </div>
                                        <p className="text-center text-[10px] text-zinc-600 mt-2.5 font-medium opacity-60">
                                            Arc can make mistakes. Please check its work.
                                        </p>
                                    </div>
                                </motion.div>
                            </div>
                        </motion.aside>
                    )}
                </AnimatePresence>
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

                {/* Generate Schema Overlay Menu */}
                <AnimatePresence>
                    {isGenerateMenuOpen && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setIsGenerateMenuOpen(false)}
                                className="absolute inset-0 bg-background/60 backdrop-blur-md"
                            />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                className="relative w-full max-w-xl bg-[#0d0d0d] border border-white/5 rounded-3xl shadow-2xl overflow-hidden p-8"
                            >
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h2 className="text-[24px] font-bold text-white tracking-tight">Generate Your Schema</h2>
                                        <p className="text-[13px] text-muted-foreground/40 mt-1">Select your target technology to transform your design</p>
                                    </div>
                                    <button
                                        onClick={() => setIsGenerateMenuOpen(false)}
                                        className="p-2 hover:bg-white/5 rounded-full transition-colors"
                                    >
                                        <X className="h-5 w-5 text-muted-foreground/30" />
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    {/* SQL Category */}
                                    <MenuCategory
                                        id="sql"
                                        title="SQL Databases"
                                        subtitle="PostgreSQL, MySQL, SQLite"
                                        icon={<Database className="h-5 w-5 text-blue-500" />}
                                        isSelected={selectedMenuCategory === 'sql'}
                                        onClick={() => setSelectedMenuCategory(selectedMenuCategory === 'sql' ? null : 'sql')}
                                    >
                                        <div className="flex flex-col gap-1 pt-2">
                                            <SubMenuItem title="PostgreSQL" onClick={() => { showExport('postgres'); setIsGenerateMenuOpen(false); }} />
                                            <SubMenuItem title="MySQL" onClick={() => { showExport('mysql'); setIsGenerateMenuOpen(false); }} />
                                            <SubMenuItem title="SQLite" onClick={() => { showExport('sqlite'); setIsGenerateMenuOpen(false); }} />
                                        </div>
                                    </MenuCategory>

                                    {/* NoSQL Category */}
                                    <MenuCategory
                                        id="nosql"
                                        title="NoSQL Engines"
                                        subtitle="MongoDB, Redis"
                                        icon={<DatabaseZap className="h-5 w-5 text-emerald-500" />}
                                        isSelected={selectedMenuCategory === 'nosql'}
                                        onClick={() => setSelectedMenuCategory(selectedMenuCategory === 'nosql' ? null : 'nosql')}
                                    >
                                        <div className="flex flex-col gap-1 pt-2">
                                            <SubMenuItem title="MongoDB" onClick={() => { showExport('mongo'); setIsGenerateMenuOpen(false); }} />
                                            <SubMenuItem title="Redis" onClick={() => { showExport('redis'); setIsGenerateMenuOpen(false); }} />
                                        </div>
                                    </MenuCategory>

                                    {/* ORM Category */}
                                    <MenuCategory
                                        id="orm"
                                        title="ORMs"
                                        subtitle="Prisma, Drizzle, Convex"
                                        icon={<Layers className="h-5 w-5 text-lime-500" />}
                                        isSelected={selectedMenuCategory === 'orm'}
                                        onClick={() => setSelectedMenuCategory(selectedMenuCategory === 'orm' ? null : 'orm')}
                                    >
                                        <div className="flex flex-col gap-1 pt-2">
                                            <SubMenuItem title="Prisma" onClick={() => { showExport('prisma'); setIsGenerateMenuOpen(false); }} />
                                            <SubMenuItem title="Drizzle" onClick={() => { showExport('drizzle'); setIsGenerateMenuOpen(false); }} />
                                            <SubMenuItem title="Convex" onClick={() => { showExport('convex'); setIsGenerateMenuOpen(false); }} />
                                        </div>
                                    </MenuCategory>

                                    {/* Types Category */}
                                    <MenuCategory
                                        id="types"
                                        title="Types"
                                        subtitle="TypeScript Interfaces"
                                        icon={<Code className="h-5 w-5 text-blue-400" />}
                                        isSelected={selectedMenuCategory === 'types'}
                                        onClick={() => setSelectedMenuCategory(selectedMenuCategory === 'types' ? null : 'types')}
                                    >
                                        <div className="flex flex-col gap-1 pt-2">
                                            <SubMenuItem title="TypeScript" onClick={() => { showExport('ts'); setIsGenerateMenuOpen(false); }} />
                                        </div>
                                    </MenuCategory>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

function MenuCategory({ id, title, subtitle, icon, children, isSelected, onClick }: { id: string, title: string, subtitle: string, icon: React.ReactNode, children: React.ReactNode, isSelected: boolean, onClick: () => void }) {
    return (
        <div className={cn(
            "p-5 rounded-2xl border transition-all duration-300 flex flex-col gap-3 group relative overflow-hidden",
            isSelected ? "bg-white/5 border-white/20 ring-1 ring-white/10" : "bg-white/[0.02] border-white/5 hover:border-white/10"
        )}>
            <div className="flex items-center justify-between cursor-pointer" onClick={onClick}>
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-background border border-white/5 group-hover:scale-110 transition-transform">
                        {icon}
                    </div>
                    <div>
                        <h4 className="text-[14px] font-bold text-white leading-tight">{title}</h4>
                        <p className="text-[11px] text-muted-foreground/30 mt-0.5 line-clamp-1">{subtitle}</p>
                    </div>
                </div>
                <ChevronRight className={cn("h-4 w-4 text-muted-foreground/20 transition-transform duration-300", isSelected && "rotate-90")} />
            </div>

            <AnimatePresence>
                {isSelected && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        {children}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function SubMenuItem({ title, onClick }: { title: string, onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/5 text-[12px] font-bold text-muted-foreground/60 hover:text-white transition-all group/item"
        >
            <span>{title}</span>
            <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover/item:opacity-100 transform -translate-x-2 group-hover/item:translate-x-0 transition-all" />
        </button>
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



export default function EditorPage() {
    return (
        <ReactFlowProvider>
            <Editor />
        </ReactFlowProvider>
    );
}
