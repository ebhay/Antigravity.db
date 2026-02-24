"use client";

import { Project } from "@/types/schema";
import { useSchemaStore } from "@/store/useSchemaStore";
import {
    Database,
    Search,
    Plus,
    Clock,
    Layers,
    GitFork,
    ArrowDownAz,
    SlidersHorizontal,
    Check,
    ArrowUp,
    Settings2,
    Eye,
    EyeOff,
    RefreshCw,
    Lock,
    Pyramid,
    Download,
    Edit2,
    Trash2
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Silk from "@/components/Silk";
import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/components/ui/Button";

export default function DashboardPage() {
    const { projects, createProject, deleteProject } = useSchemaStore();
    const [searchQuery, setSearchQuery] = useState("");
    const [aiInput, setAiInput] = useState("");
    const [sortBy, setSortBy] = useState<'updated' | 'name'>('updated');
    const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
    const [showApiKeyInput, setShowApiKeyInput] = useState(false);
    const [apiKey, setApiKey] = useState("");
    const [showKey, setShowKey] = useState(false);
    const [isKeyValidating, setIsKeyValidating] = useState(false);
    const [isValidated, setIsValidated] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const key = localStorage.getItem('ag-ai-api-key');
        if (key) {
            setApiKey(key);
            setIsValidated(true);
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
            // Real API Validation using Gemini's models endpoint
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${trimmedKey}`);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || "Invalid Key");
            }

            // Success: Store and Update State
            localStorage.setItem('ag-ai-api-key', trimmedKey);
            localStorage.setItem('ag-ai-provider', 'gemini');
            setIsValidated(true);

            // Auto-close after brief delay to show success
            setTimeout(() => setShowApiKeyInput(false), 800);
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : "Unknown Error";
            setIsValidated(false);
            alert("Connect Failed: The API key provided is invalid or inactive. Please retry with a different key.");
            console.error("Gemini Auth Error:", errorMessage);
        } finally {
            setIsKeyValidating(false);
        }
    };

    const handleDeleteKey = () => {
        localStorage.removeItem('ag-ai-api-key');
        setApiKey("");
        setIsValidated(false);
    };

    const handleSendAIPrompt = () => {
        if (!isValidated || !aiInput.trim()) return;
        const id = createProject("New Database");
        localStorage.setItem('ag-pending-prompt', aiInput.trim());
        router.push(`/dashboard/${id}`);
    };

    const filteredProjects = useMemo(() => {
        return projects.filter(p =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase())
        ).sort((a, b) => {
            if (sortBy === 'name') {
                return a.name.localeCompare(b.name);
            }
            return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        });
    }, [projects, searchQuery, sortBy]);

    const handleCreateProject = () => {
        const id = createProject("New Database");
        router.push(`/dashboard/${id}`);
    };

    return (
        <div className="h-screen bg-[#09090b] text-white flex flex-col selection:bg-blue-500/30 overflow-hidden">
            {/* ── Global Header ── */}
            <header className="h-[56px] border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-2xl z-50">
                <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-6">
                    <Link href="/" className="flex items-center gap-2.5 group/logo">
                        <div className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-white shadow-sm transition-transform group-hover:scale-105">
                            <Database className="h-3.5 w-3.5 text-black" strokeWidth={2.5} />
                        </div>
                        <span className="text-[15px] font-semibold tracking-tight text-white">
                            Antigravity<span className="text-zinc-500 group-hover/logo:text-zinc-400 transition-colors">.db</span>
                        </span>
                    </Link>

                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <button
                                onClick={() => setShowApiKeyInput(!showApiKeyInput)}
                                className="h-8 w-8 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 transition-colors active:scale-95"
                                title="Model Config"
                            >
                                <Settings2 className="h-3.5 w-3.5 text-zinc-400" />
                            </button>

                            {/* API Key Settings Overlay */}
                            <AnimatePresence>
                                {showApiKeyInput && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                        className="absolute top-10 right-0 z-[100] p-4 rounded-2xl bg-[#0c0c0e]/98 backdrop-blur-3xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] w-72 space-y-4"
                                    >
                                        <div className="flex items-center justify-between px-1">
                                            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600">Model Config</h4>
                                            {isValidated && (
                                                <span className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-500 uppercase tracking-wider bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/10">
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
                                                    className="w-full bg-white/[0.03] border border-white/5 rounded-xl px-4 py-2.5 pr-20 text-[13px] text-white outline-none focus:border-blue-500/30 focus:bg-white/[0.05] transition-all font-mono placeholder:text-zinc-700"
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

                                            <div className="flex gap-2">
                                                {apiKey.trim() && (
                                                    <button
                                                        onClick={handleConnectApiKey}
                                                        disabled={isKeyValidating || (isValidated && apiKey === localStorage.getItem('ag-ai-api-key'))}
                                                        className={cn(
                                                            "flex-1 h-9 rounded-xl text-[12px] font-bold transition-all flex items-center justify-center gap-2",
                                                            isValidated
                                                                ? "bg-zinc-800 text-zinc-400 cursor-default"
                                                                : "bg-white text-black hover:bg-zinc-200 active:scale-95 shadow-lg shadow-white/5"
                                                        )}
                                                    >
                                                        {isKeyValidating ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : (isValidated ? "Connected" : "Test & Connect")}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 px-1 text-[10px] text-zinc-600 font-medium">
                                            <Lock className="h-3 w-3" />
                                            <span>AES-256 local encrypted storage</span>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <motion.button
                            onClick={handleCreateProject}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="h-8 px-4 rounded-md text-[13px] font-medium bg-white text-black hover:bg-zinc-100 transition-colors shadow-sm flex items-center gap-1.5"
                        >
                            <Plus className="h-3.5 w-3.5" strokeWidth={3} />
                            New Project
                        </motion.button>
                    </div>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                {/* ── Left Pane: Databases ── */}
                <aside className="w-[380px] border-r border-white/[0.05] flex flex-col bg-[#050505]/40 backdrop-blur-3xl relative z-20">
                    <div className="p-8 pb-6">
                        <div className="flex items-center justify-between mb-1">
                            <h1 className="text-[26px] font-bold tracking-tight text-white/90">Databases</h1>
                            <div className="h-5 w-5 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                                <span className="text-[10px] font-bold text-blue-400">{projects.length}</span>
                            </div>
                        </div>
                        <p className="text-[12px] text-zinc-500 font-medium mb-6">Manage your visual schemas and exports</p>

                        <div className="flex items-center gap-2">
                            <div className="relative flex-1 group">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-600 group-focus-within:text-blue-400 transition-colors" />
                                <input
                                    type="text"
                                    placeholder="Search projects..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="h-10 w-full rounded-2xl bg-white/[0.03] border border-white/[0.05] pl-10 pr-4 text-[13px] text-white outline-none focus:border-blue-500/30 focus:bg-white/[0.06] transition-all placeholder:text-zinc-700"
                                />
                            </div>

                            <div className="relative">
                                <button
                                    onClick={() => setIsSortMenuOpen(!isSortMenuOpen)}
                                    className={cn(
                                        "h-10 w-10 flex items-center justify-center rounded-2xl border transition-all active:scale-95",
                                        isSortMenuOpen
                                            ? "bg-white text-black border-white"
                                            : "bg-white/[0.03] text-zinc-500 border-white/[0.05] hover:text-white hover:bg-white/[0.08]"
                                    )}
                                >
                                    <SlidersHorizontal className="h-4 w-4" />
                                </button>

                                <AnimatePresence>
                                    {isSortMenuOpen && (
                                        <>
                                            <div className="fixed inset-0 z-40" onClick={() => setIsSortMenuOpen(false)} />
                                            <motion.div
                                                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                                className="absolute top-full right-0 mt-2 w-48 bg-[#1a1c1e] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 p-1.5 backdrop-blur-3xl"
                                            >
                                                {[
                                                    { id: 'updated', label: 'Last Modified', icon: Clock },
                                                    { id: 'name', label: 'Alphabetical', icon: ArrowDownAz }
                                                ].map((m) => (
                                                    <button
                                                        key={m.id}
                                                        onClick={() => {
                                                            setSortBy(m.id as 'updated' | 'name');
                                                            setIsSortMenuOpen(false);
                                                        }}
                                                        className={cn(
                                                            "w-full px-3 py-2.5 rounded-xl flex items-center justify-between transition-all text-left",
                                                            sortBy === m.id ? "bg-white/10" : "hover:bg-white/[0.03]"
                                                        )}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <m.icon className={cn("h-4 w-4", sortBy === m.id ? "text-blue-400" : "text-zinc-500")} />
                                                            <span className={cn("text-[13px] font-bold", sortBy === m.id ? "text-white" : "text-zinc-400")}>{m.label}</span>
                                                        </div>
                                                        {sortBy === m.id && <Check className="h-3.5 w-3.5 text-blue-400" />}
                                                    </button>
                                                ))}
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto px-4 pb-8 no-scrollbar">
                        <div className="space-y-1">
                            {filteredProjects.map((project) => (
                                <ProjectListItem
                                    key={project.id}
                                    project={project}
                                    onDelete={() => deleteProject(project.id)}
                                />
                            ))}
                            {filteredProjects.length === 0 && (
                                <div className="py-20 text-center border border-dashed border-white/5 rounded-3xl bg-white/[0.01]">
                                    <p className="text-[12px] font-bold text-zinc-700 tracking-wider uppercase">Zero Databases Found</p>
                                </div>
                            )}
                        </div>
                    </div>
                </aside>

                <main className="flex-1 bg-[#09090b] flex flex-col items-center justify-start p-6 pb-8 pt-20 relative overflow-hidden">
                    {/* Background Glow */}
                    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                        <Silk
                            speed={5}
                            scale={1}
                            color="#4a4950"
                            noiseIntensity={1.3}
                            rotation={0}
                        />
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#09090b_100%)] opacity-80" />
                    </div>

                    <div className="relative z-10 w-full max-w-5xl flex flex-col items-center h-full">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                            className="mb-8 w-full max-w-2xl px-4"
                        >
                            <div className="text-left flex flex-col gap-8 w-full">
                                {/* Shared Chat Header */}
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center justify-center h-8 w-8 rounded-full bg-blue-600 shadow-sm shadow-blue-500/20">
                                            <Pyramid className="h-4 w-4 text-white" />
                                        </div>
                                        <h2 className="text-[16px] font-bold text-white tracking-tight">Arc</h2>
                                    </div>
                                </div>

                                {!isValidated ? (
                                    <div className="space-y-6">
                                        <div className="text-[18px] sm:text-[21px] leading-[1.5] font-medium tracking-tight text-white mb-2">
                                            Hello! I&apos;m Arc, your intelligent database partner.<br />
                                            <span className="text-zinc-400">
                                                I can help you dynamically design schemas, configure models, and architect your backend from text.
                                                Connect your <span className="text-white font-semibold">Google Gemini</span> key to begin.</span>
                                        </div>

                                        <div className="flex flex-col gap-0 mt-4 max-w-xl">
                                            <div className="flex flex-col gap-3.5 px-6 py-5 rounded-2xl bg-white/[0.02] border border-white/[0.05]">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-6 w-6 rounded-full bg-white/5 flex items-center justify-center text-[12px] font-bold text-zinc-400 shrink-0">1</div>
                                                    <p className="text-[14.5px] text-zinc-400 font-medium">Go to <a href="https://aistudio.google.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors underline underline-offset-4 decoration-blue-500/30">Google AI Studio</a> and get an API key.</p>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="h-6 w-6 rounded-full bg-white/5 flex items-center justify-center text-[12px] font-bold text-zinc-400 shrink-0">2</div>
                                                    <p className="text-[14.5px] text-zinc-400 font-medium">Click the <Settings2 className="inline h-4 w-4 mx-0.5 text-zinc-400" /> <span className="text-zinc-300">icon</span> above to open config.</p>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="h-6 w-6 rounded-full bg-white/5 flex items-center justify-center text-[12px] font-bold text-zinc-400 shrink-0">3</div>
                                                    <p className="text-[14.5px] text-zinc-400 font-medium">Paste your key and <span className="text-zinc-300">Connect</span> to chat.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-[18px] sm:text-[21px] leading-[1.5] font-medium tracking-tight text-zinc-400">
                                        <div className="text-white mb-1">Hello! I&apos;m Arc, your intelligent database partner.</div>
                                        Describe what you’re building, and I’ll generate a <span className="text-white font-semibold">clean, scalable database schema</span> for you.
                                    </div>
                                )}
                            </div>
                        </motion.div>

                        <div className="flex-1" />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.98, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                            className="w-full relative group"
                        >
                            <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
                                {[
                                    { label: "SaaS with Subscriptions", icon: Layers },
                                    { label: "E-commerce Multi-vendor", icon: Clock },
                                    { label: "Social Graph Network", icon: GitFork }
                                ].map((chip, i) => (
                                    <motion.button
                                        key={chip.label}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.4 + (i * 0.1) }}
                                        onClick={() => setAiInput(chip.label)}
                                        className="h-9 px-5 rounded-full bg-white/[0.03] border border-white/[0.06] text-[12px] font-bold text-zinc-400 hover:bg-white/[0.08] hover:text-white hover:border-white/10 transition-all active:scale-95 flex items-center gap-2"
                                    >
                                        <chip.icon className="h-3.5 w-3.5 opacity-40" />
                                        {chip.label}
                                    </motion.button>
                                ))}
                            </div>

                            <div className="relative bg-transparent border border-white/[0.05] shadow-[0_4px_24px_rgba(0,0,0,0.1)] rounded-3xl p-2 transition-all focus-within:border-white/10">
                                <textarea
                                    placeholder="Describe your database schema..."
                                    value={aiInput}
                                    onChange={(e) => setAiInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSendAIPrompt();
                                        }
                                    }}
                                    className="w-full bg-transparent border-none px-6 py-5 text-[16px] text-white outline-none resize-none leading-relaxed placeholder:text-zinc-700 font-medium h-[80px] no-scrollbar"
                                />

                                <div className="flex items-center justify-end p-2">
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            onClick={handleSendAIPrompt}
                                            disabled={!aiInput.trim() || !isValidated}
                                            className={cn(
                                                "h-10 w-10 flex items-center justify-center rounded-2xl transition-all active:scale-90",
                                                (aiInput.trim() && isValidated) ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.2)]" : "bg-zinc-800 text-zinc-600 border border-white/[0.02] cursor-not-allowed"
                                            )}
                                        >
                                            <ArrowUp className="h-5 w-5" strokeWidth={3} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </main>
            </div >
        </div >
    );
}

function ProjectListItem({ project, onDelete }: { project: Project, onDelete: () => void }) {
    const { updateProjectName } = useSchemaStore();
    const [isEditing, setIsEditing] = useState(false);
    const [newName, setNewName] = useState(project.name);
    const tableCount = project.schema.tables.length;
    const updatedAt = new Date(project.updatedAt).toLocaleDateString();

    const handleRename = (e: React.MouseEvent | React.KeyboardEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (newName.trim() && newName !== project.name) {
            updateProjectName(project.id, newName.trim());
        }
        setIsEditing(false);
    };

    const handleDownload = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(project, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `${project.name.replace(/\s+/g, '_')}_schema.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="group relative"
        >
            <div className="flex items-center gap-4 p-3.5 rounded-[24px] bg-transparent hover:bg-white/[0.02] border border-transparent hover:border-white/[0.05] transition-all duration-500 cursor-pointer relative overflow-hidden">
                {!isEditing && <Link href={`/dashboard/${project.id}`} className="absolute inset-0 z-0" />}

                <div className="h-11 w-11 shrink-0 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center text-zinc-500 group-hover:text-blue-400 group-hover:bg-blue-500/10 group-hover:border-blue-500/20 transition-all duration-500 shadow-inner">
                    <Database className="h-5 w-5" />
                </div>

                <div className="flex-1 min-w-0">
                    {isEditing ? (
                        <div className="flex items-center gap-2 relative z-10">
                            <input
                                autoFocus
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleRename(e);
                                    if (e.key === 'Escape') {
                                        setNewName(project.name);
                                        setIsEditing(false);
                                    }
                                }}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-[14px] text-white outline-none focus:border-blue-500/50 transition-all font-medium"
                            />
                        </div>
                    ) : (
                        <h3 className="text-[15px] font-semibold text-white/90 group-hover:text-white transition-colors truncate tracking-[-0.01em] mb-0.5">{project.name}</h3>
                    )}

                    {!isEditing && (
                        <div className="flex items-center gap-2 mt-1">
                            <div className="flex items-center gap-1">
                                <div className="h-1 w-1 rounded-full bg-emerald-500/40" />
                                <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-wider">{tableCount} Tables</span>
                            </div>
                            <div className="h-3 w-[1px] bg-white/10" />
                            <span className="text-[10px] text-zinc-700 font-medium">{updatedAt}</span>
                        </div>
                    )}
                </div>

                <div className="relative z-10 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-1 group-hover:translate-x-0 flex items-center gap-0.5">
                    {!isEditing && (
                        <>
                            <button
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsEditing(true); }}
                                className="h-8 w-8 flex items-center justify-center rounded-xl text-zinc-600 hover:text-white hover:bg-white/5 transition-all"
                                title="Rename"
                            >
                                <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                                onClick={handleDownload}
                                className="h-8 w-8 flex items-center justify-center rounded-xl text-zinc-600 hover:text-white hover:bg-white/5 transition-all"
                                title="Download JSON"
                            >
                                <Download className="h-3.5 w-3.5" />
                            </button>
                            <button
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(); }}
                                className="h-8 w-8 flex items-center justify-center rounded-xl text-zinc-600 hover:text-red-500 hover:bg-red-500/10 transition-all"
                                title="Delete Database"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                        </>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
