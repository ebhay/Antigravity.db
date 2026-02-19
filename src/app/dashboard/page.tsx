"use client";

import { useSchemaStore } from "@/store/useSchemaStore";
import { Button } from "@/components/ui/Button";
import { Plus, Database, Trash2, Edit3, Grid, List, Search, Moon, Clock, Share2, FileUp } from "lucide-react";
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
    const router = useRouter();

    const handleCreate = () => {
        const id = createProject("New Database");
        router.push(`/dashboard/${id}`);
    };

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const project = JSON.parse(event.target?.result as string);
                importProject(project);
            } catch (error) {
                console.error("Failed to import project:", error);
                alert("Invalid JSON file format.");
            }
        };
        reader.readAsText(file);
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
                        <Link href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
                            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-foreground text-background shadow-sm">
                                <Database className="h-4 w-4" strokeWidth={2.5} />
                            </div>
                            <span className="text-[17px] font-semibold tracking-tight">Antigravity</span>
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
                        <div className="relative">
                            <input
                                type="file"
                                accept=".json"
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                onChange={handleImport}
                            />
                            <Button variant="outline" size="sm" className="h-8 px-4 rounded-lg border-border/40 hover:bg-secondary/50 font-medium">
                                <FileUp className="mr-2 h-3.5 w-3.5" strokeWidth={2} />
                                Import
                            </Button>
                        </div>
                        <Button onClick={handleCreate} size="sm" className="h-8 px-4 rounded-lg shadow-sm">
                            New <Plus className="ml-1.5 h-3.5 w-3.5" strokeWidth={2.5} />
                        </Button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-6 py-10">
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">Databases</h1>
                        <p className="text-[13px] text-muted-foreground/60 mt-0.5">Manage your visual schemas and exports.</p>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="flex items-center rounded-lg border border-border/40 bg-secondary/30 p-0.5">
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 bg-background shadow-sm border border-border/40 text-foreground">
                                <Grid className="h-3.5 w-3.5" strokeWidth={2} />
                            </Button>
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-muted-foreground/40 hover:text-foreground">
                                <List className="h-3.5 w-3.5" strokeWidth={2} />
                            </Button>
                        </div>
                    </div>
                </div>

                {filteredProjects.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center justify-center py-32 rounded-2xl border border-dashed border-border/60 bg-secondary/10"
                    >
                        <Database className="h-10 w-10 text-muted-foreground/10 mb-5" strokeWidth={1} />
                        <h2 className="text-base font-semibold text-foreground/60 mb-1">No databases found</h2>
                        <p className="text-[13px] text-muted-foreground/40 mb-8 max-w-[240px] text-center">Your private visual schemas will appear here.</p>
                        <Button onClick={handleCreate} className="h-9 px-6 shadow-sm">
                            Create Your First Schema
                        </Button>
                    </motion.div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredProjects.map((project, idx) => (
                            <motion.div
                                key={project.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                            >
                                <ProjectCard
                                    project={project}
                                    onDelete={() => {
                                        if (window.confirm("Delete this schema? This action cannot be undone.")) {
                                            deleteProject(project.id);
                                        }
                                    }}
                                />
                            </motion.div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}

function ProjectCard({ project, onDelete }: { project: Project, onDelete: () => void }) {
    return (
        <div className="group relative flex flex-col justify-between rounded-xl border border-border/40 bg-card/40 p-4 transition-all duration-200 hover:bg-card hover:border-border/80 hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.1)] hover:scale-[1.01]">
            <div className="flex items-start justify-between mb-8">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary/50 text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors shadow-inner">
                    <Database className="h-4 w-4" strokeWidth={1.5} />
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md hover:bg-secondary">
                        <Share2 className="h-3.5 w-3.5 text-muted-foreground/60" strokeWidth={2} />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 rounded-md hover:bg-destructive/10 hover:text-destructive"
                        onClick={(e) => {
                            e.preventDefault();
                            onDelete();
                        }}
                    >
                        <Trash2 className="h-3.5 w-3.5 text-muted-foreground/40" strokeWidth={2} />
                    </Button>
                </div>
            </div>

            <Link href={`/dashboard/${project.id}`} className="absolute inset-x-0 bottom-0 h-32 z-0" />

            <div className="relative z-10">
                <h3 className="text-[15px] font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">{project.name}</h3>
                <div className="flex flex-col gap-1.5 mt-3">
                    <div className="flex items-center gap-2 text-[11px] font-medium text-muted-foreground/60">
                        <Clock className="h-3 w-3" strokeWidth={2} />
                        <span>Modified {new Date(project.updatedAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-medium text-muted-foreground/30">
                        <Edit3 className="h-3 w-3" strokeWidth={2} />
                        <span>Created {new Date(project.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
