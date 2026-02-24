"use client";

import { Handle, Position, NodeProps, type Node } from "@xyflow/react";
import { Table, Column } from "@/types/schema";
import {
    Key,
    MoreVertical,
    X,
    Database,
    User,
    Settings,
    Mail,
    Lock,
    ShoppingCart,
    CreditCard,
    Calendar,
    MessageSquare,
    FileText,
    Tag,
    Folder,
    Shield,
    Zap,
    Globe,
    Heart
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/components/ui/Button";
import { memo } from "react";

type TableNodeData = Table & {
    onEdit?: () => void;
    onDelete?: () => void;
    isDimmed?: boolean;
} & Record<string, unknown>;

const ICON_MAP: Record<string, LucideIcon> = {
    Database,
    User,
    Settings,
    Mail,
    Lock,
    ShoppingCart,
    CreditCard,
    Calendar,
    MessageSquare,
    FileText,
    Tag,
    Folder,
    Shield,
    Zap,
    Globe,
    Heart
};

function TableNodeComponent({ data }: NodeProps<Node<TableNodeData>>) {
    const TableIcon = (data.icon && ICON_MAP[data.icon]) || Database;

    return (
        <div className={cn(
            "min-w-[240px] rounded-2xl border border-white/10 bg-[#0D0D0D]/80 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-all duration-500",
            data.isDimmed && "opacity-30 grayscale-[0.8] blur-[1px] scale-[0.97] pointer-events-none"
        )}>
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.03] bg-gradient-to-b from-white/[0.05] to-transparent px-4 py-3 rounded-t-2xl">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 border border-blue-500/20">
                        <TableIcon className="h-4 w-4 text-blue-400" strokeWidth={2} />
                    </div>
                    <span className="text-[15px] font-bold text-white tracking-tight">{data.name}</span>
                </div>
                <div className="flex items-center gap-1">
                    <button onClick={(e) => { e.stopPropagation(); data.onEdit?.(); }} className="p-1.5 text-white/20 hover:text-white hover:bg-white/5 rounded-lg transition-all">
                        <MoreVertical className="h-4 w-4" />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); data.onDelete?.(); }} className="p-1.5 text-white/10 hover:text-destructive hover:bg-destructive/10 rounded-lg transition-all">
                        <X className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {/* Indexes/Checks Badge Bar */}
            {(data.indexes?.length || data.checks?.length) ? (
                <div className="px-4 py-2 border-b border-white/[0.03] bg-white/[0.01] flex items-center gap-2">
                    {!!data.indexes?.length && (
                        <span className="text-[9px] font-black uppercase tracking-[0.1em] text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20">
                            {data.indexes.length} INDEX
                        </span>
                    )}
                    {!!data.checks?.length && (
                        <span className="text-[9px] font-black uppercase tracking-[0.1em] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            {data.checks.length} CHECK
                        </span>
                    )}
                </div>
            ) : null}

            {/* Columns List */}
            <div className="flex flex-col py-2">
                {data.columns.map((column: Column) => (
                    <div
                        key={column.id}
                        className="group relative flex items-center justify-between px-4 py-2 hover:bg-white/[0.03] transition-colors last:rounded-b-2xl"
                    >
                        {/* Connection Handles */}
                        <Handle
                            type="target"
                            position={Position.Left}
                            id={column.id}
                            className="!w-3 !h-3 !bg-blue-500 !border-2 !border-[#0D0D0D] !left-[-6px] !opacity-0 group-hover:!opacity-100 !z-50 rounded-full !transition-all hover:!scale-150 shadow-lg"
                        />

                        <div className="flex items-center gap-3 min-w-0">
                            <div className="flex shrink-0 items-center justify-center">
                                {column.isPrimary ? (
                                    <div className="rounded-md bg-amber-500/10 p-1 border border-amber-500/20">
                                        <Key className="h-3 w-3 text-amber-500" strokeWidth={2.5} />
                                    </div>
                                ) : (
                                    <div className="h-1.5 w-1.5 rounded-full bg-white/10" />
                                )}
                            </div>
                            <span className={cn(
                                "text-[13px] font-medium truncate tracking-tight",
                                column.isPrimary ? "text-white" : "text-white/70"
                            )}>
                                {column.name}
                            </span>
                        </div>

                        <div className="flex items-center gap-2 pl-4">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-white/20 font-mono text-right min-w-[60px]">
                                {column.type}{column.isArray ? '[]' : ''}
                            </span>

                            <div className="flex gap-1 items-center">
                                {column.isUnique && !column.isPrimary && (
                                    <span className="text-[9px] font-black text-blue-400/60 leading-none" title="Unique">U</span>
                                )}
                                {!column.isNullable && (
                                    <span className="text-[9px] font-black text-white/20 leading-none" title="Not Null">N</span>
                                )}
                            </div>
                        </div>

                        <Handle
                            type="source"
                            position={Position.Right}
                            id={column.id}
                            className="!w-3 !h-3 !bg-blue-500 !border-2 !border-[#0D0D0D] !right-[-6px] !opacity-0 group-hover:!opacity-100 !z-50 rounded-full !transition-all hover:!scale-150 shadow-lg"
                        />
                    </div>
                ))}

                {data.columns.length === 0 && (
                    <div className="px-4 py-8 text-center bg-white/[0.01]">
                        <span className="text-[12px] text-white/10 font-bold uppercase tracking-widest italic">Empty Table</span>
                    </div>
                )}
            </div>
        </div>
    );
}

export const TableNode = memo(TableNodeComponent);
