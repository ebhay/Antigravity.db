import { Handle, Position, NodeProps, type Node } from "@xyflow/react";
import { Table, Column } from "@/types/schema";
import { Key, Hash, MoreVertical, X } from "lucide-react";
import { cn } from "@/components/ui/Button";
import { memo } from "react";

type TableNodeData = Table & {
    onEdit?: () => void;
    onDelete?: () => void;
    isDimmed?: boolean;
} & Record<string, unknown>;

function TableNodeComponent({ data }: NodeProps<Node<TableNodeData>>) {
    return (
        <div className={cn(
            "min-w-[220px] rounded-xl border border-border/50 bg-card/95 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.15)] backdrop-blur-md transition-all duration-500",
            data.isDimmed && "opacity-30 grayscale-[0.5] blur-[0.5px] scale-[0.98] pointer-events-none"
        )}>
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border/40 bg-secondary/30 px-3 py-2.5 rounded-t-xl">
                <div className="flex items-center gap-2">
                    <Hash className="h-3.5 w-3.5 text-muted-foreground/50" strokeWidth={2.5} />
                    <span className="text-[14px] font-bold text-foreground tracking-tight">{data.name}</span>
                </div>
                <div className="flex items-center gap-0.5">
                    <button onClick={data.onEdit} className="p-1 text-muted-foreground/40 hover:text-foreground hover:bg-accent rounded-md transition-colors">
                        <MoreVertical className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={data.onDelete} className="p-1 text-muted-foreground/30 hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors">
                        <X className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>

            {/* Columns */}
            <div className="flex flex-col py-1.5">
                {data.columns.map((column: Column) => (
                    <div
                        key={column.id}
                        className="group relative flex items-center justify-between px-3 py-1.5 hover:bg-accent/50 transition-colors last:rounded-b-xl"
                    >
                        <Handle
                            type="target"
                            position={Position.Left}
                            id={column.id}
                            className="!w-2.5 !h-2.5 !bg-[#3b82f6] !border-none !left-[-14px] !z-50 rounded-full !transition-all hover:!scale-[1.6] hover:!shadow-[0_0_12px_#3b82f6]"
                        />
                        <div className="flex items-center gap-1.5 min-w-0">
                            <div className="flex h-4 w-4 shrink-0 items-center justify-center">
                                {column.isPrimary ? (
                                    <Key className="h-3 w-3 text-amber-500" strokeWidth={2.5} />
                                ) : (
                                    <div className="h-1 w-1 rounded-full bg-muted-foreground/20" />
                                )}
                            </div>
                            <span className={cn(
                                "text-[12.5px] font-medium truncate",
                                column.isPrimary ? "text-foreground" : "text-foreground/80"
                            )}>
                                {column.name}
                            </span>
                        </div>
                        <div className="flex items-center gap-1.5 pl-4">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground/30 font-bold">
                                {column.type}
                                {column.isArray ? '[]' : ''}
                            </span>
                            {!column.isNullable && (
                                <span className="text-[9px] font-black text-primary/30 leading-none">NN</span>
                            )}
                        </div>
                        <Handle
                            type="source"
                            position={Position.Right}
                            id={column.id}
                            className="!w-2.5 !h-2.5 !bg-[#10b981] !border-none !right-[-14px] !z-50 rounded-full !transition-all hover:!scale-[1.6] hover:!shadow-[0_0_12px_#10b981]"
                        />
                    </div>
                ))}

                {data.columns.length === 0 && (
                    <div className="px-3 py-6 text-center">
                        <span className="text-[11px] text-muted-foreground/40 font-medium italic">Empty schema</span>
                    </div>
                )}
            </div>
        </div>
    );
}

export const TableNode = memo(TableNodeComponent);
