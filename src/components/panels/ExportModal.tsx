"use client";

import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useState } from "react";
import { Copy, Download, Check } from "lucide-react";

interface ExportModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    code: string;
    language: string;
}

export function ExportModal({ isOpen, onClose, title, code, language }: ExportModalProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = () => {
        const blob = new Blob([code], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `schema.${language === 'typescript' ? 'ts' : 'sql'}`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            description={`Exporting your schema as ${language.toUpperCase()}.`}
            className="max-w-4xl"
        >
            <div className="space-y-6 pt-4">
                <div className="relative group rounded-xl border border-border/40 bg-secondary/30 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-border/40 bg-secondary/50">
                        <div className="flex items-center gap-2">
                            <div className="flex gap-1.5">
                                <div className="h-2.5 w-2.5 rounded-full bg-destructive/40" />
                                <div className="h-2.5 w-2.5 rounded-full bg-amber-500/40" />
                                <div className="h-2.5 w-2.5 rounded-full bg-emerald-500/40" />
                            </div>
                            <span className="ml-2 text-[11px] font-bold text-muted-foreground/40 uppercase tracking-widest">{language} schema</span>
                        </div>
                        <div className="flex gap-1">
                            <Button size="sm" variant="ghost" onClick={handleCopy} className="h-7 px-3 rounded-lg text-[11px] font-bold text-muted-foreground/60 hover:text-foreground">
                                {copied ? <Check className="h-3.5 w-3.5 mr-1.5 text-emerald-500" strokeWidth={3} /> : <Copy className="h-3.5 w-3.5 mr-1.5" strokeWidth={2.5} />}
                                {copied ? "Copied" : "Copy"}
                            </Button>
                            <Button size="sm" variant="ghost" onClick={handleDownload} className="h-7 px-3 rounded-lg text-[11px] font-bold text-muted-foreground/60 hover:text-foreground">
                                <Download className="h-3.5 w-3.5 mr-1.5" strokeWidth={2.5} /> Download
                            </Button>
                        </div>
                    </div>

                    <pre className="p-5 overflow-auto text-[13px] leading-relaxed font-mono text-foreground/80 min-h-[400px] max-h-[600px] selection:bg-primary/20 no-scrollbar">
                        <code>{code}</code>
                    </pre>
                </div>

                <div className="flex justify-end pt-2">
                    <Button onClick={onClose} size="sm" className="h-9 px-8 rounded-lg font-bold shadow-sm">Close preview</Button>
                </div>
            </div>
        </Modal>
    );
}
