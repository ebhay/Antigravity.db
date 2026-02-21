"use client";

import { useSchemaStore } from "@/store/useSchemaStore";
import { Button } from "@/components/ui/Button";
import { Plus, Database, Trash2, Grid, List, Search, Moon, Clock, Share2, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useHydration } from "@/hooks/useHydration";
import { Project } from "@/types/schema";
import { motion } from "framer-motion";

export default function DashboardPage() {
    const isHydrated = useHydration();
    const { projects, createProject, deleteProject, importProject } = useSchemaStore();
    const [search, setSearch] = useState("");
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const router = useRouter();

    const handleCreate = () => {
        const id = createProject("New Database");
        router.push(`/dashboard/${id}`);
    };



    if (!isHydrated) return (
        <div className="min-h-screen bg-background flex items-center justify-center">
            <Database className="h-6 w-6 text-muted-foreground/20 animate-pulse" strokeWidth={1.5} />
        </div>
    );

    const filteredProjects = projects.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-background text-foreground selection:bg-primary/5">
            {/* Nav */}
            <header className="sticky top-0 z-50 border-b border-border/40 bg-background/60 backdrop-blur-xl">
                <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
                    <div className="flex items-center gap-3">
                        <Link href="/" className="flex items-center gap-2.5 group">
                            <div className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-foreground text-background shadow-sm transition-transform group-hover:scale-105">
                                <Database className="h-3.5 w-3.5" strokeWidth={2.5} />
                            </div>
                            <span className="text-[15px] font-semibold tracking-tight text-foreground">
                                Antigravity<span className="text-muted-foreground/50">.db</span>
                            </span>
                        </Link>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="relative group hidden sm:block">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40 group-focus-within:text-foreground transition-colors" />
                            <input
                                type="text"
                                placeholder="Search databases..."
                                className="h-8 w-48 rounded-lg border border-border/50 bg-secondary/30 pl-9 pr-3 text-[13px] outline-none transition-all focus:w-64 focus:border-border/80 focus:bg-secondary/50 placeholder:text-muted-foreground/50"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <div className="h-4 w-[1px] bg-border/40 mx-1 hidden sm:block" />
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                            <Moon className="h-4 w-4" strokeWidth={1.5} />
                        </Button>
                        <Button onClick={handleCreate} size="sm" className="h-8 px-4 rounded-lg shadow-sm">
                            New <Plus className="ml-1.5 h-3.5 w-3.5" strokeWidth={2.5} />
                        </Button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-6 py-12">
                <div className="mb-12 flex items-end justify-between">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/40">Vault</span>
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/40 bg-clip-text text-transparent italic">Databases</h1>
                        <p className="text-[14px] text-muted-foreground/40 mt-1 max-w-md leading-relaxed">System architecture and visual schema relationships managed in real-time.</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center rounded-xl border border-border/20 bg-secondary/10 p-1 backdrop-blur-sm">
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setViewMode('grid')}
                                className={`h-8 w-8 p-0 rounded-lg transition-all ${viewMode === 'grid' ? "bg-background shadow-premium text-foreground border border-border/10" : "text-muted-foreground/30 hover:text-foreground"}`}
                            >
                                <Grid className="h-4 w-4" strokeWidth={2.5} />
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setViewMode('list')}
                                className={`h-8 w-8 p-0 rounded-lg transition-all ${viewMode === 'list' ? "bg-background shadow-premium text-foreground border border-border/10" : "text-muted-foreground/30 hover:text-foreground"}`}
                            >
                                <List className="h-4 w-4" strokeWidth={2.5} />
                            </Button>
                        </div>
                    </div>
                </div>

                {filteredProjects.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center justify-center py-40 rounded-[2rem] border border-dashed border-border/20 bg-secondary/5 backdrop-blur-sm"
                    >
                        <div className="w-16 h-16 rounded-2xl bg-secondary/20 flex items-center justify-center mb-6 border border-border/10">
                            <Database className="h-8 w-8 text-muted-foreground/20" strokeWidth={1} />
                        </div>
                        <h2 className="text-lg font-bold text-foreground/80 mb-2 italic">Clean Slate</h2>
                        <p className="text-[14px] text-muted-foreground/30 mb-8 max-w-[280px] text-center leading-relaxed">Start architecting your next breakthrough system. No databases found yet.</p>
                        <Button onClick={handleCreate} className="h-11 px-8 rounded-xl shadow-premium font-bold tracking-tight">
                            Create First Schema
                        </Button>
                    </motion.div>
                ) : (
                    <div className={viewMode === 'grid' ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3" : "flex flex-col gap-3"}>
                        {filteredProjects.map((project, idx) => (
                            <motion.div
                                key={project.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                            >
                                {viewMode === 'grid' ? (
                                    <ProjectCard
                                        project={project}
                                        onDelete={() => {
                                            if (window.confirm("Delete this schema? This action cannot be undone.")) {
                                                deleteProject(project.id);
                                            }
                                        }}
                                    />
                                ) : (
                                    <ProjectListItem
                                        project={project}
                                        onDelete={() => {
                                            if (window.confirm("Delete this schema? This action cannot be undone.")) {
                                                deleteProject(project.id);
                                            }
                                        }}
                                    />
                                )}
                            </motion.div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}

function ProjectCard({ project, onDelete }: { project: Project, onDelete: () => void }) {
    const tableCount = project.schema.tables.length;
    const relCount = project.schema.relationships.length;

    return (
        <div className="group relative flex flex-col justify-between rounded-2xl border border-border/40 bg-card/20 p-5 transition-all duration-500 hover:bg-card/40 hover:border-primary/20 hover:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.4)] hover:scale-[1.01] overflow-hidden">
            {/* Background Glow */}
            <div className="absolute -right-8 -top-8 h-32 w-32 bg-primary/10 blur-[64px] group-hover:bg-primary/20 transition-all duration-700" />

            {/* Animated Gradient Border (visible on hover) */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
                <div className="absolute inset-[-1px] rounded-[17px] bg-gradient-to-br from-primary/20 via-transparent to-primary/10" />
            </div>

            <div className="flex items-start justify-between mb-8 relative z-20 pointer-events-none">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary/80 text-primary border border-border/40 shadow-sm group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500">
                    <Database className="h-5 w-5" strokeWidth={2.5} />
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-2 group-hover:translate-y-0 pointer-events-auto">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg hover:bg-background/80 hover:text-foreground backdrop-blur-md"
                    >
                        <Share2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </Button>
                    <div className="w-[1px] h-4 bg-border/40 mx-0.5" />
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive backdrop-blur-md"
                        onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            onDelete();
                        }}
                    >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </Button>
                </div>
            </div>

            <Link href={`/dashboard/${project.id}`} className="absolute inset-0 z-10" />

            <div className="relative z-0">
                <div className="flex flex-col gap-0.5">
                    <h3 className="text-[17px] font-bold tracking-tight text-foreground/90 transition-all duration-300 group-hover:text-foreground">
                        {project.name}
                    </h3>
                    <p className="text-[11px] font-medium text-muted-foreground/40 uppercase tracking-widest group-hover:text-muted-foreground/60 transition-colors">
                        Visual Schema
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-2 mt-6 py-4 border-t border-border/10">
                    <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-secondary/30 border border-transparent group-hover:border-border/20 transition-all">
                        <Grid className="h-3.5 w-3.5 text-primary/60" strokeWidth={2.5} />
                        <div className="flex flex-col">
                            <span className="text-[13px] font-bold text-foreground/80 leading-tight">{tableCount}</span>
                            <span className="text-[9px] font-bold text-muted-foreground/30 uppercase tracking-tighter">Tables</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-secondary/30 border border-transparent group-hover:border-border/20 transition-all">
                        <Share2 className="h-3.5 w-3.5 text-primary/60 rotate-90" strokeWidth={2.5} />
                        <div className="flex flex-col">
                            <span className="text-[13px] font-bold text-foreground/80 leading-tight">{relCount}</span>
                            <span className="text-[9px] font-bold text-muted-foreground/30 uppercase tracking-tighter">Relations</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between mt-4">
                    <div className="flex -space-x-2">
                        {[1, 2].map((i) => (
                            <div key={i} className="h-6 w-6 rounded-full border-2 border-background bg-secondary/80 flex items-center justify-center text-[9px] font-bold text-muted-foreground/60 shadow-sm backdrop-blur-sm">
                                {i === 1 ? "A" : "+"}
                            </div>
                        ))}
                    </div>
                    <div className="flex items-center gap-4 transition-all duration-500 translate-x-4 group-hover:translate-x-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/30">
                            <Clock className="h-3 w-3" strokeWidth={3} />
                            <span>{new Date(project.updatedAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-all duration-300">
                            <span>Open</span>
                            <ChevronRight className="h-3.5 w-3.5" strokeWidth={3} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ProjectListItem({ project, onDelete }: { project: Project, onDelete: () => void }) {
    return (
        <div className="group relative flex items-center justify-between rounded-xl border border-border/40 bg-card/20 p-3 transition-all duration-300 hover:bg-card/40 hover:border-primary/20 hover:scale-[1.005]">


            <div className="flex items-center gap-4 relative z-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary/80 text-primary border border-border/40 shadow-sm transition-all group-hover:bg-primary group-hover:text-primary-foreground">
                    <Database className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div className="flex flex-col">
                    <h3 className="text-[14px] font-bold tracking-tight text-foreground/90 group-hover:text-foreground">
                        {project.name}
                    </h3>
                    <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-wider">{project.schema.tables.length} Tables</span>
                        <div className="w-1 h-1 rounded-full bg-border/40" />
                        <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-wider">{project.schema.relationships.length} Rels</span>
                    </div>
                </div>
            </div>

            <Link href={`/dashboard/${project.id}`} className="absolute inset-0 z-10" />

            <div className="flex items-center gap-6 relative z-20 pointer-events-none">
                <span className="hidden sm:block text-[11px] font-bold text-muted-foreground/30 uppercase tracking-widest">
                    Last updated {new Date(project.updatedAt).toLocaleDateString()}
                </span>

                <div className="flex items-center gap-1 pr-1 pointer-events-auto">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg hover:bg-background/80 text-muted-foreground/40 hover:text-foreground"
                    >
                        <Share2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100 transition-all text-muted-foreground/40"
                        onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            onDelete();
                        }}
                    >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </Button>
                    <div className="w-[1px] h-4 bg-border/40 mx-2" />
                    <div className="flex items-center gap-1 text-[11px] font-bold text-primary group-hover:translate-x-1 transition-transform">
                        <span>Open</span>
                        <ChevronRight className="h-3.5 w-3.5" strokeWidth={3} />
                    </div>
                </div>
            </div>
        </div>
    );
}
