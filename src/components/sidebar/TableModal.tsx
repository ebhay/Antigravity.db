"use client";

import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Table, Column, DataType } from "@/types/schema";
import { useState } from "react";
import {
    Plus,
    Trash2,
    Key,
    Hash,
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
    Heart
} from "lucide-react";
import { nanoid } from "nanoid";
import { cn } from "@/components/ui/Button";

interface TableModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (table: Table) => void;
    initialData?: Table;
}

const DATA_TYPES: DataType[] = ["string", "int", "float", "boolean", "datetime", "json", "uuid", "text", "decimal"];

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

export function TableModal({ isOpen, onClose, onSave, initialData }: TableModalProps) {
    const [name, setName] = useState(initialData?.name || "");
    const [description, setDescription] = useState(initialData?.description || "");
    const [icon, setIcon] = useState(initialData?.icon || "Database");
    const [columns, setColumns] = useState<Column[]>(
        initialData?.columns || [
            { id: nanoid(), name: "id", type: "int", isPrimary: true, isUnique: true, isNullable: false, isArray: false }
        ]
    );

    const addColumn = () => {
        setColumns([
            ...columns,
            { id: nanoid(), name: "", type: "string", isPrimary: false, isUnique: false, isNullable: true, isArray: false }
        ]);
    };

    const updateColumn = (id: string, updates: Partial<Column>) => {
        setColumns(columns.map(c => c.id === id ? { ...c, ...updates } : c));
    };

    const removeColumn = (id: string) => {
        setColumns(columns.filter(c => c.id !== id));
    };

    const handleSave = () => {
        if (!name) return;
        onSave({
            ...initialData,
            name,
            description,
            icon,
            columns,
            position: initialData?.position || { x: 100, y: 100 }
        } as Table);
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={initialData ? "Edit Table" : "Create Table"}
            description="Configure your schema structure and data constraints."
            className="max-w-5xl"
        >
            <div className="space-y-8 pt-4">
                {/* Identity & Icon Section */}
                <div className="grid grid-cols-12 gap-6 p-5 rounded-xl bg-zinc-950/40 border border-white/5">
                    <div className="col-span-8 space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[12px] font-semibold text-zinc-500 flex items-center gap-2">
                                    <LayoutGrid className="h-3.5 w-3.5 text-blue-500" /> Collection Name
                                </label>
                                <Input
                                    placeholder="e.g., users"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="h-10 rounded-lg bg-black/40 border-white/10"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[12px] font-semibold text-zinc-500 flex items-center gap-2">
                                    <Info className="h-3.5 w-3.5" /> Description
                                </label>
                                <Input
                                    placeholder="Metadata for this collection"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="h-10 rounded-lg bg-black/40 border-white/10"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="col-span-4 space-y-2">
                        <label className="text-[12px] font-semibold text-zinc-500 flex items-center gap-2">
                            Select Icon
                        </label>
                        <div className="grid grid-cols-8 gap-1.5 p-2 rounded-lg bg-black/40 border border-white/10 overflow-y-auto max-h-[84px] no-scrollbar">
                            {SELECTABLE_ICONS.map((item) => {
                                const IconComp = item.icon;
                                return (
                                    <button
                                        key={item.name}
                                        onClick={() => setIcon(item.name)}
                                        className={cn(
                                            "flex items-center justify-center p-1.5 rounded-md transition-all",
                                            icon === item.name
                                                ? "bg-blue-600 text-white"
                                                : "text-zinc-600 hover:text-zinc-300 hover:bg-white/5"
                                        )}
                                        title={item.name}
                                    >
                                        <IconComp className="h-3.5 w-3.5" />
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Architecture Section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Layers className="h-4 w-4 text-zinc-400" />
                            <h3 className="text-[13px] font-bold text-white">Properties</h3>
                        </div>
                        <Button
                            onClick={addColumn}
                            size="sm"
                            className="h-8 bg-blue-600 hover:bg-blue-500 text-white font-semibold flex items-center gap-2"
                        >
                            <Plus className="h-4 w-4" strokeWidth={2.5} /> Add Property
                        </Button>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#0d0d0d] overflow-hidden shadow-xl">
                        <div className="overflow-x-auto no-scrollbar">
                            <table className="w-full text-left">
                                <thead className="bg-zinc-900/50 border-b border-white/10">
                                    <tr>
                                        <th className="px-5 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Name</th>
                                        <th className="px-5 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Type</th>
                                        <th className="px-3 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider text-center">Array</th>
                                        <th className="px-3 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider text-center">PK</th>
                                        <th className="px-3 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider text-center">Unique</th>
                                        <th className="px-3 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider text-center">Null</th>
                                        <th className="px-5 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Default</th>
                                        <th className="px-5 py-3"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {columns.map((column) => (
                                        <tr key={column.id} className="group hover:bg-white/[0.02] transition-colors">
                                            <td className="px-5 py-3">
                                                <input
                                                    className="bg-transparent border-none outline-none w-full text-[13px] font-medium text-white placeholder:text-zinc-700"
                                                    placeholder="property_name"
                                                    value={column.name}
                                                    onChange={(e) => updateColumn(column.id, { name: e.target.value })}
                                                />
                                            </td>
                                            <td className="px-5 py-3">
                                                <select
                                                    className="bg-zinc-900 border border-white/10 rounded-md px-3 py-1 outline-none text-[11px] font-bold text-zinc-300 focus:border-blue-500/50 transition-all cursor-pointer"
                                                    value={column.type}
                                                    onChange={(e) => updateColumn(column.id, { type: e.target.value as DataType })}
                                                >
                                                    {DATA_TYPES.map(t => <option key={t} value={t} className="bg-zinc-950 text-zinc-300">{t}</option>)}
                                                </select>
                                            </td>
                                            <td className="px-3 py-3 text-center">
                                                <input type="checkbox" className="h-4 w-4 accent-blue-500 cursor-pointer" checked={column.isArray} onChange={(e) => updateColumn(column.id, { isArray: e.target.checked })} />
                                            </td>
                                            <td className="px-3 py-3 text-center">
                                                <input type="checkbox" className="h-4 w-4 accent-amber-500 cursor-pointer" checked={column.isPrimary} onChange={(e) => updateColumn(column.id, { isPrimary: e.target.checked })} />
                                            </td>
                                            <td className="px-3 py-3 text-center">
                                                <input type="checkbox" className="h-4 w-4 accent-blue-500 cursor-pointer" checked={column.isUnique} onChange={(e) => updateColumn(column.id, { isUnique: e.target.checked })} />
                                            </td>
                                            <td className="px-3 py-3 text-center">
                                                <input type="checkbox" className="h-4 w-4 accent-blue-500 cursor-pointer" checked={!column.isNullable} onChange={(e) => updateColumn(column.id, { isNullable: !e.target.checked })} />
                                            </td>
                                            <td className="px-5 py-3">
                                                <input
                                                    className="bg-zinc-900/50 border border-white/5 rounded-md px-3 py-1 outline-none text-[11px] w-full text-zinc-400 font-mono"
                                                    placeholder="NULL"
                                                    value={column.defaultValue || ""}
                                                    onChange={(e) => updateColumn(column.id, { defaultValue: e.target.value })}
                                                />
                                            </td>
                                            <td className="px-5 py-3 text-right">
                                                <button
                                                    onClick={() => removeColumn(column.id)}
                                                    className="p-1.5 rounded-lg text-zinc-700 hover:text-red-500 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-white/10">
                    <Button
                        variant="ghost"
                        onClick={onClose}
                        className="h-10 px-6 text-zinc-500 hover:text-white font-semibold"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        className="h-10 px-8 bg-blue-600 hover:bg-blue-500 text-white font-bold shadow-lg shadow-blue-500/20"
                    >
                        {initialData ? "Save Changes" : "Create Collection"}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
