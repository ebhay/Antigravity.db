"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Upload, AlertCircle, CheckCircle2, Loader2, FileCode } from "lucide-react";
import { parseSQLSchema, SAMPLE_DDL } from "@/lib/parsers/sql";
import { useSchemaStore } from "@/store/useSchemaStore";

type DbType = "postgresql" | "mysql" | "sqlite";

interface ImportSchemaModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function ImportSchemaModal({ isOpen, onClose }: ImportSchemaModalProps) {
    const { importSchema } = useSchemaStore();
    const [dbType, setDbType] = useState<DbType>("postgresql");
    const [sql, setSql] = useState("");
    const [status, setStatus] = useState<"idle" | "parsing" | "success" | "error">("idle");
    const [errorMsg, setErrorMsg] = useState("");
    const [parsedCount, setParsedCount] = useState({ tables: 0, relationships: 0 });

    const DB_OPTIONS: { key: DbType; label: string; color: string }[] = [
        { key: "postgresql", label: "PostgreSQL", color: "text-blue-400 border-blue-500/40 bg-blue-500/10" },
        { key: "mysql", label: "MySQL", color: "text-orange-400 border-orange-500/40 bg-orange-500/10" },
        { key: "sqlite", label: "SQLite", color: "text-cyan-400 border-cyan-500/40 bg-cyan-500/10" },
    ];

    function handleLoadSample() {
        setSql(SAMPLE_DDL[dbType]);
        setStatus("idle");
    }

    function handleImport() {
        if (!sql.trim()) {
            setStatus("error");
            setErrorMsg("Please paste your SQL DDL before importing.");
            return;
        }

        setStatus("parsing");
        setErrorMsg("");

        // Use a tiny setTimeout so the UI shows the loading state before parsing
        setTimeout(() => {
            try {
                const parsed = parseSQLSchema(sql);
                importSchema(parsed);
                setParsedCount({ tables: parsed.tables.length, relationships: parsed.relationships.length });
                setStatus("success");
                // Auto-close after 1.5 s
                setTimeout(() => {
                    handleClose();
                }, 1800);
            } catch (err: unknown) {
                setStatus("error");
                setErrorMsg(err instanceof Error ? err.message : "Failed to parse SQL. Please check your DDL syntax.");
            }
        }, 200);
    }

    function handleClose() {
        onClose();
        // Reset after animation
        setTimeout(() => {
            setSql("");
            setStatus("idle");
            setErrorMsg("");
        }, 300);
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        key="backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
                        onClick={handleClose}
                    />

                    {/* Modal */}
                    <motion.div
                        key="modal"
                        initial={{ opacity: 0, scale: 0.96, y: 16 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 8 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-[#111113] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

                            {/* Header */}
                            <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-800">
                                        <Upload className="h-4 w-4 text-zinc-400" />
                                    </div>
                                    <div>
                                        <h2 className="text-[15px] font-semibold text-white">Import SQL Schema</h2>
                                        <p className="text-[12px] text-zinc-500">Paste DDL to generate a visual diagram</p>
                                    </div>
                                </div>
                                <button
                                    onClick={handleClose}
                                    className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-800 hover:text-white transition-colors"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            {/* Body */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-5">

                                {/* DB Type Selector */}
                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-600 mb-3">
                                        Database dialect
                                    </p>
                                    <div className="flex gap-2">
                                        {DB_OPTIONS.map(({ key, label, color }) => (
                                            <button
                                                key={key}
                                                onClick={() => { setDbType(key); setStatus("idle"); }}
                                                className={`flex-1 py-2 rounded-lg border text-[13px] font-semibold transition-all ${dbType === key
                                                        ? color
                                                        : "border-zinc-800 bg-transparent text-zinc-600 hover:border-zinc-700 hover:text-zinc-400"
                                                    }`}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* SQL Input */}
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-600">
                                            Paste your DDL
                                        </p>
                                        <button
                                            onClick={handleLoadSample}
                                            className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 hover:text-blue-400 transition-colors"
                                        >
                                            <FileCode className="h-3.5 w-3.5" />
                                            Load sample
                                        </button>
                                    </div>

                                    {/* Code textarea with window chrome */}
                                    <div className="rounded-xl border border-zinc-800 bg-zinc-950 overflow-hidden">
                                        <div className="flex items-center gap-1.5 border-b border-zinc-800 px-4 py-2.5">
                                            <div className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                                            <div className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                                            <div className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                                            <span className="ml-2 text-[11px] font-mono text-zinc-600">
                                                {dbType}.sql
                                            </span>
                                        </div>
                                        <textarea
                                            value={sql}
                                            onChange={e => { setSql(e.target.value); if (status !== "idle") setStatus("idle"); }}
                                            placeholder={`-- Paste your ${dbType === "postgresql" ? "PostgreSQL" : dbType === "mysql" ? "MySQL" : "SQLite"} CREATE TABLE statements here...\n\nCREATE TABLE users (\n  id UUID PRIMARY KEY,\n  email TEXT UNIQUE NOT NULL\n);`}
                                            spellCheck={false}
                                            className="w-full h-56 resize-none bg-transparent px-4 py-3.5 font-mono text-[13px] leading-relaxed text-zinc-300 placeholder:text-zinc-700 outline-none"
                                        />
                                    </div>
                                </div>

                                {/* Status messages */}
                                <AnimatePresence mode="wait">
                                    {status === "error" && (
                                        <motion.div
                                            key="error"
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/8 px-4 py-3"
                                        >
                                            <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                                            <p className="text-[13px] text-red-400">{errorMsg}</p>
                                        </motion.div>
                                    )}
                                    {status === "success" && (
                                        <motion.div
                                            key="success"
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/8 px-4 py-3"
                                        >
                                            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                                            <p className="text-[13px] text-emerald-400 font-medium">
                                                Imported {parsedCount.tables} table{parsedCount.tables !== 1 ? "s" : ""} and {parsedCount.relationships} relationship{parsedCount.relationships !== 1 ? "s" : ""} — updating canvas…
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-between border-t border-zinc-800 px-6 py-4 bg-zinc-950/50">
                                <p className="text-[11px] text-zinc-700">
                                    Supports CREATE TABLE · REFERENCES · FOREIGN KEY
                                </p>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={handleClose}
                                        className="h-9 px-4 rounded-lg text-[13px] font-medium text-zinc-500 hover:bg-zinc-800 hover:text-white transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleImport}
                                        disabled={status === "parsing" || status === "success"}
                                        className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-5 text-[13px] font-semibold text-black hover:bg-zinc-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {status === "parsing" ? (
                                            <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Parsing…</>
                                        ) : (
                                            <><Upload className="h-3.5 w-3.5" /> Import schema</>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
