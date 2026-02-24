"use client";

import { Modal } from "@/components/ui/Modal";
import { Button, cn } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Table, Column, DataType } from "@/types/schema";
import { useState } from "react";
import {
    Plus,
    Trash2,
    Layers,
    LayoutGrid,
    Info,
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
    Heart,
    ChevronDown
} from "lucide-react";
import { nanoid } from "nanoid";

interface TableModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (table: Table) => void;
    initialData?: Table;
}

interface ExtendedColumn extends Column {
    isIndex?: boolean;
    check?: string;
    hasCheck?: boolean;
    enumOptions?: string;
}

const DATA_TYPES: string[] = ["string", "text", "uuid", "int", "bigint", "float", "decimal", "boolean", "datetime", "timestamp", "json", "enum", "varchar"];

function TypeSelect({ value, onChange }: { value: string, onChange: (v: string) => void }) {
    const [open, setOpen] = useState(false);

    const baseValue = typeof value === 'string' ? value.split('(')[0].toLowerCase() : '';
    const isExactMatch = DATA_TYPES.includes(baseValue);
    const filteredTypes = (!value || isExactMatch)
        ? DATA_TYPES
        : DATA_TYPES.filter(t => t.includes(baseValue));
    const displayTypes = filteredTypes.length > 0 ? filteredTypes : DATA_TYPES;

    return (
        <div className="relative w-full min-w-[150px]">
            <input
                className="h-9 w-full bg-zinc-950/60 border border-white/10 rounded-lg pl-3 pr-8 outline-none text-[12px] font-bold text-zinc-200 focus:border-blue-500/50 transition-all placeholder:text-zinc-700 group-hover:bg-zinc-950/80"
                value={value}
                onChange={(e) => {
                    onChange(e.target.value);
                    setOpen(true);
                }}
                onFocus={() => setOpen(true)}
                onBlur={() => setTimeout(() => setOpen(false), 200)}
                placeholder="Type (e.g. string)"
            />
            <div className="absolute right-2 top-0 bottom-0 flex items-center pointer-events-none">
                <ChevronDown className="w-4 h-4 text-zinc-500" />
            </div>
            {open && (
                <div className="absolute top-10 left-0 w-full bg-zinc-900 border border-white/10 rounded-lg shadow-xl z-50 max-h-48 overflow-y-auto no-scrollbar">
                    {displayTypes.map(t => (
                        <div
                            key={t}
                            className="px-3 py-2 text-[12px] font-bold text-zinc-300 hover:bg-blue-500/20 hover:text-blue-200 cursor-pointer transition-colors"
                            onMouseDown={(e) => { e.preventDefault(); onChange(t); setOpen(false); }}
                        >
                            {t}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

const SELECTABLE_ICONS = [
    { name: "Database", icon: Database },
    { name: "User", icon: User },
    { name: "Settings", icon: Settings },
    { name: "Mail", icon: Mail },
    { name: "Lock", icon: Lock },
    { name: "Cart", icon: ShoppingCart },
    { name: "Card", icon: CreditCard },
    { name: "Calendar", icon: Calendar },
    { name: "Chat", icon: MessageSquare },
    { name: "File", icon: FileText },
    { name: "Tag", icon: Tag },
    { name: "Folder", icon: Folder },
    { name: "Shield", icon: Shield },
    { name: "Zap", icon: Zap },
    { name: "Globe", icon: Globe },
    { name: "Heart", icon: Heart },
];

function IconDropdown({ value, onChange }: { value: string, onChange: (v: string) => void }) {
    const [open, setOpen] = useState(false);
    const SelectedItem = SELECTABLE_ICONS.find(i => i.name === value) || SELECTABLE_ICONS[0];
    const SelectedIcon = SelectedItem.icon;

    return (
        <div className="relative w-full">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                onBlur={() => setTimeout(() => setOpen(false), 200)}
                className="h-11 w-full bg-black/45 border border-white/10 rounded-xl px-3 flex items-center justify-between hover:bg-white/[0.02] transition-colors"
                style={{ outline: 'none' }}
            >
                <div className="flex items-center gap-2 text-[14px] text-zinc-300 font-medium">
                    <SelectedIcon className="w-4 h-4 text-blue-400" />
                    {value}
                </div>
                <ChevronDown className="w-4 h-4 text-zinc-500" />
            </button>
            {open && (
                <div className="absolute top-[calc(100%+4px)] left-0 w-full bg-zinc-900 border border-white/10 rounded-xl shadow-xl z-50 p-2 grid grid-cols-4 gap-1 transform transition-all max-h-48 overflow-y-auto no-scrollbar">
                    {SELECTABLE_ICONS.map(item => {
                        const IconComp = item.icon;
                        const isActive = value === item.name;
                        return (
                            <button
                                key={item.name}
                                type="button"
                                onMouseDown={(e) => { e.preventDefault(); onChange(item.name); setOpen(false); }}
                                className={cn(
                                    "flex flex-col items-center justify-center p-2 rounded-lg transition-all gap-1.5 border",
                                    isActive ? "bg-blue-500/20 text-blue-200 border-blue-400/40 shadow-[0_0_0_1px_rgba(96,165,250,0.2)]" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200 border-transparent"
                                )}
                            >
                                <IconComp className={cn("w-4 h-4", isActive ? "text-blue-400" : "")} />
                                <span className="text-[9px] font-bold tracking-wider uppercase">{item.name}</span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

function FlagsDropdown({ column, onChange, isEnum, isJson, isText, noPk }: {
    column: ExtendedColumn,
    onChange: (updates: Partial<ExtendedColumn>) => void,
    isEnum: boolean,
    isJson: boolean,
    isText: boolean,
    noPk: boolean
}) {
    const [open, setOpen] = useState(false);

    const activeFlags = [];
    if (column.isPrimary) activeFlags.push("PK");
    if (column.isUnique && !column.isPrimary) activeFlags.push("UQ");
    if (!column.isNullable) activeFlags.push("REQ");
    if (column.isArray) activeFlags.push("ARR");
    if (column.isIndex) activeFlags.push("IDX");
    if (column.hasCheck) activeFlags.push("CHK");

    return (
        <div className="relative w-full min-w-[120px]">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                onBlur={() => setTimeout(() => setOpen(false), 200)}
                className="h-9 w-full bg-zinc-950/60 border border-white/10 rounded-lg px-2.5 flex items-center justify-between text-[11px] font-bold tracking-wide hover:border-blue-500/50 transition-colors"
                style={{ outline: "none" }}
            >
                <span className={cn("truncate pr-2 uppercase", activeFlags.length ? "text-blue-400" : "text-zinc-600 font-medium")}>
                    {activeFlags.length ? activeFlags.join(", ") : "No Flags"}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
            </button>
            {open && (
                <div
                    className="absolute top-[calc(100%+4px)] left-0 w-48 bg-zinc-900 border border-white/10 rounded-lg shadow-xl z-50 p-1.5 flex flex-col gap-0.5"
                    onMouseDown={(e) => e.preventDefault()}
                >
                    <FlagItem label="Primary Key (PK)" active={column.isPrimary} disabled={noPk} onClick={() => onChange({ isPrimary: !column.isPrimary })} />
                    <FlagItem label="Required (REQ)" active={!column.isNullable} onClick={() => onChange({ isNullable: !column.isNullable })} />
                    <FlagItem label="Unique (UQ)" active={column.isUnique} disabled={isJson || isText || isEnum} onClick={() => onChange({ isUnique: !column.isUnique })} />
                    <FlagItem label="Array (ARR)" active={column.isArray} disabled={isEnum} onClick={() => onChange({ isArray: !column.isArray })} />
                    <FlagItem label="Index (IDX)" active={!!column.isIndex} onClick={() => onChange({ isIndex: !column.isIndex })} />
                    <FlagItem label="Check (CHK)" active={!!column.hasCheck} disabled={isEnum} onClick={() => onChange({ hasCheck: !column.hasCheck })} />
                </div>
            )}
        </div>
    );
}

function FlagItem({ label, active, disabled, onClick }: { label: string, active: boolean, disabled?: boolean, onClick?: () => void }) {
    return (
        <button
            type="button"
            className={cn(
                "flex items-center justify-between w-full px-2.5 py-2 rounded-md text-[11px] font-bold tracking-wide transition-colors outline-none",
                disabled ? "opacity-30 cursor-not-allowed text-zinc-500" : "hover:bg-white/5 text-zinc-300",
                active && !disabled && "text-blue-300 bg-blue-500/10 hover:bg-blue-500/20"
            )}
            onClick={disabled ? undefined : onClick}
        >
            <span>{label}</span>
            <div className={cn("w-2 h-2 rounded-full border border-white/20 transition-all", active ? "bg-blue-400 border-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.6)]" : "bg-transparent")} />
        </button>
    );
}

export function TableModal({ isOpen, onClose, onSave, initialData }: TableModalProps) {
    const [name, setName] = useState(initialData?.name || "");
    const [description, setDescription] = useState(initialData?.description || "");
    const [icon, setIcon] = useState(initialData?.icon || "Database");

    // Map initial checks and indexes back to columns for the UI
    const [columns, setColumns] = useState<ExtendedColumn[]>(
        (initialData?.columns || [
            { id: nanoid(), name: "id", type: "int", isPrimary: true, isUnique: true, isNullable: false, isArray: false }
        ]).map(c => {
            const isIdx = initialData?.indexes?.some(idx => idx.columns.length === 1 && idx.columns[0] === c.name && !idx.unique);
            const checkObj = initialData?.checks?.find(chk => chk.condition.includes(c.name));
            let type = c.type;
            let enumOptions = "";
            if (c.type.toLowerCase().startsWith("enum(")) {
                type = "enum";
                const match = c.type.match(/enum\((.*)\)/i);
                if (match) {
                    enumOptions = match[1].split(',').map(s => s.trim().replace(/^'|'$/g, '')).join(',');
                }
            }
            return { ...c, type, enumOptions, isIndex: !!isIdx, check: checkObj ? checkObj.condition : "", hasCheck: !!checkObj };
        })
    );

    const addColumn = () => {
        setColumns([
            ...columns,
            { id: nanoid(), name: "", type: "string", isPrimary: false, isUnique: false, isNullable: true, isArray: false, isIndex: false, check: "", enumOptions: "", hasCheck: false }
        ]);
    };

    const updateColumn = (id: string, updates: Partial<ExtendedColumn>) => {
        if (updates.isPrimary) {
            setColumns(columns.map(c => {
                if (c.id !== id) return { ...c, isPrimary: false };
                return { ...c, ...updates, isPrimary: true, isNullable: false, isUnique: true };
            }));
            return;
        }
        setColumns(columns.map(c => {
            if (c.id !== id) return c;
            const next = { ...c, ...updates };
            if (next.isPrimary) {
                next.isNullable = false;
                next.isUnique = true;
            }
            return next;
        }));
    };

    const removeColumn = (id: string) => {
        setColumns(columns.filter(c => c.id !== id));
    };

    const handleSave = () => {
        if (!name) return;
        const cleanColumns = columns
            .map((c) => {
                let finalType = c.type;
                if (finalType.toLowerCase() === 'enum' && c.enumOptions) {
                    const opts = c.enumOptions.split(',').filter((s: string) => s.trim() !== '').map((s: string) => `'${s.trim()}'`).join(', ');
                    if (opts) finalType = `ENUM(${opts})`;
                }
                return { ...c, type: finalType, name: c.name.trim() };
            })
            .filter((c) => c.name.length > 0);

        if (cleanColumns.length === 0) return;

        const primaryExists = cleanColumns.some((c) => c.isPrimary);
        const finalColumns = primaryExists
            ? cleanColumns
            : [{ id: nanoid(), name: "id", type: "uuid", isPrimary: true, isUnique: true, isNullable: false, isArray: false }, ...cleanColumns];

        const cleanIndexes = finalColumns
            .filter((c: ExtendedColumn) => c.isIndex)
            .map((c: ExtendedColumn) => ({
                id: nanoid(),
                name: `idx_${name}_${c.name}`,
                columns: [c.name],
                unique: false
            }));

        const cleanChecks = finalColumns
            .filter((c: ExtendedColumn) => c.hasCheck && c.check && c.check.trim() !== "")
            .map((c: ExtendedColumn) => ({
                id: nanoid(),
                name: `chk_${name}_${c.name}`,
                condition: c.check?.trim() || ""
            }));

        // preserve complex indexes/checks from initialData if any, but to keep it simple and per requirements, we'll overwrite.
        const mergedIndexes = [...(initialData?.indexes?.filter(idx => idx.columns.length > 1) || []), ...cleanIndexes];

        onSave({
            ...initialData,
            name: name.trim(),
            description,
            icon,
            columns: finalColumns,
            indexes: mergedIndexes,
            checks: cleanChecks,
            position: initialData?.position || { x: 100, y: 100 }
        } as Table);
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={initialData ? "Edit Table" : "Create Table"}
            description="Configure your schema structure and constraints."
            className="max-w-6xl"
        >
            <div className="space-y-6 pt-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-white/10 bg-zinc-950/70 px-4 py-3">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-500">Columns</p>
                        <p className="mt-1 text-xl font-bold text-white">{columns.length}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-zinc-950/70 px-4 py-3">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-500">Indexes</p>
                        <p className="mt-1 text-xl font-bold text-white">{columns.filter((c: ExtendedColumn) => c.isIndex).length + (initialData?.indexes?.filter(i => i.columns.length > 1).length || 0)}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-zinc-950/70 px-4 py-3">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-500">Checks</p>
                        <p className="mt-1 text-xl font-bold text-white">{columns.filter((c: ExtendedColumn) => c.hasCheck && c.check && c.check.trim() !== "").length}</p>
                    </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[linear-gradient(180deg,rgba(24,24,27,0.72),rgba(10,10,12,0.72))] p-5">
                    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                        <div className="space-y-2 xl:col-span-4">
                            <label className="text-[11px] font-semibold text-zinc-400 flex items-center gap-2 uppercase tracking-[0.12em]">
                                <LayoutGrid className="h-3.5 w-3.5 text-blue-400" /> Table Name
                            </label>
                            <Input
                                placeholder="e.g., users"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="h-11 rounded-xl bg-black/45 border-white/10 text-[14px]"
                            />
                        </div>
                        <div className="space-y-2 xl:col-span-4">
                            <label className="text-[11px] font-semibold text-zinc-400 flex items-center gap-2 uppercase tracking-[0.12em]">
                                <Info className="h-3.5 w-3.5" /> Description
                            </label>
                            <Input
                                placeholder="What this table is for"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="h-11 rounded-xl bg-black/45 border-white/10 text-[14px]"
                            />
                        </div>
                        <div className="space-y-2 xl:col-span-4">
                            <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-[0.12em]">Icon</label>
                            <IconDropdown value={icon} onChange={setIcon} />
                        </div>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="h-7 w-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                                <Layers className="h-3.5 w-3.5 text-zinc-300" />
                            </div>
                            <div>
                                <h3 className="text-[14px] font-bold text-white">Columns & Constraints</h3>
                                <p className="text-[11px] text-zinc-500">Primary key auto-locks required + unique.</p>
                            </div>
                        </div>
                        <Button
                            onClick={addColumn}
                            size="sm"
                            className="h-9 px-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl flex items-center gap-2"
                        >
                            <Plus className="h-4 w-4" strokeWidth={2.5} /> Add Column
                        </Button>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-[#0b0c0f] overflow-hidden shadow-[0_12px_50px_rgba(0,0,0,0.35)]">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left min-w-[980px]">
                                <thead className="bg-zinc-900/70 border-b border-white/10">
                                    <tr>
                                        <th className="px-4 py-3 text-[10px] font-bold text-zinc-500 uppercase tracking-[0.14em]">Column</th>
                                        <th className="px-4 py-3 text-[10px] font-bold text-zinc-500 uppercase tracking-[0.14em]">Data Type</th>
                                        <th className="px-4 py-3 text-[10px] font-bold text-zinc-500 uppercase tracking-[0.14em]">Flags</th>
                                        <th className="px-3 py-3 text-[10px] font-bold text-zinc-500 uppercase tracking-[0.14em]">Default & Constraints</th>
                                        <th className="px-4 py-3" />
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {columns.map((column) => {
                                        const isEnum = column.type.toLowerCase().includes('enum');
                                        const isJson = column.type.toLowerCase() === 'json';
                                        const isText = column.type.toLowerCase() === 'text';
                                        const noPk = isEnum || isJson || isText;

                                        return (
                                            <tr key={column.id} className="group hover:bg-white/[0.02] transition-colors relative">
                                                <td className="px-4 py-3 w-[15%]">
                                                    <input
                                                        className="h-9 w-full bg-zinc-950/60 border border-white/10 rounded-lg px-3 text-[13px] font-medium text-white placeholder:text-zinc-700 outline-none focus:border-blue-500/50"
                                                        placeholder="column_name"
                                                        value={column.name}
                                                        onChange={(e) => updateColumn(column.id, { name: e.target.value })}
                                                    />
                                                </td>
                                                <td className="px-4 py-3 w-[20%]">
                                                    <TypeSelect value={column.type} onChange={(v) => updateColumn(column.id, { type: v as DataType, ...(v.toLowerCase().includes('enum') ? { isPrimary: false } : {}) })} />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <FlagsDropdown
                                                        column={column}
                                                        isEnum={isEnum}
                                                        isJson={isJson}
                                                        isText={isText}
                                                        noPk={noPk}
                                                        onChange={(updates: Partial<ExtendedColumn>) => updateColumn(column.id, updates)}
                                                    />
                                                </td>
                                                <td className="px-3 py-3 w-[37%]">
                                                    <div className="flex flex-col gap-1.5">
                                                        {isEnum ? (
                                                            <input
                                                                className="h-9 w-full bg-zinc-950/60 border border-amber-500/20 rounded-lg px-3 outline-none text-[12px] text-amber-300 font-mono placeholder:text-amber-900/50 focus:border-amber-500/50"
                                                                placeholder="options: draft, issued, paid"
                                                                value={column.enumOptions || ""}
                                                                onChange={(e) => updateColumn(column.id, { enumOptions: e.target.value })}
                                                            />
                                                        ) : (
                                                            <input
                                                                className="h-9 w-full bg-zinc-950/60 border border-white/10 rounded-lg px-3 outline-none text-[12px] text-zinc-300 font-mono placeholder:text-zinc-700 focus:border-blue-500/50"
                                                                placeholder="NULL / 0"
                                                                value={column.defaultValue || ""}
                                                                onChange={(e) => updateColumn(column.id, { defaultValue: e.target.value })}
                                                            />
                                                        )}
                                                        {column.hasCheck && !isEnum && (
                                                            <input
                                                                className="h-7 w-full border-0 border-b border-rose-500/30 bg-rose-500/5 px-2 text-[11px] font-mono text-rose-200 placeholder:text-rose-900/50 outline-none focus:border-rose-500 transition-colors"
                                                                placeholder="e.g. > 1000 or status != 'DRAFT'"
                                                                value={column.check || ""}
                                                                onChange={(e) => updateColumn(column.id, { check: e.target.value })}
                                                            />
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <button
                                                        onClick={() => removeColumn(column.id)}
                                                        className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                    <Button
                        variant="ghost"
                        onClick={onClose}
                        className="h-10 px-6 text-zinc-500 hover:text-white font-semibold rounded-xl"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        className="h-10 px-8 bg-blue-600 hover:bg-blue-500 text-white font-bold shadow-lg shadow-blue-500/20 rounded-xl"
                    >
                        {initialData ? "Save Changes" : "Create Table"}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
