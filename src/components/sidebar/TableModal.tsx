"use client";

import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Table, Column, DataType } from "@/types/schema";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { nanoid } from "nanoid";

interface TableModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (table: Table) => void;
    initialData?: Table;
}

const DATA_TYPES: DataType[] = ["string", "int", "float", "boolean", "datetime", "json", "uuid", "text", "decimal"];

export function TableModal({ isOpen, onClose, onSave, initialData }: TableModalProps) {
    const [name, setName] = useState(initialData?.name || "");
    const [description, setDescription] = useState(initialData?.description || "");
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
            columns,
            position: initialData?.position || { x: 100, y: 100 }
        } as Table);
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={initialData ? "Table settings" : "New collection"}
            description="Manage your database schema structure and constraints."
            className="max-w-4xl"
        >
            <div className="space-y-8 pt-4">
                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2.5">
                        <label className="text-[12px] font-bold uppercase tracking-widest text-muted-foreground/50">Collection Name <span className="text-destructive">*</span></label>
                        <Input
                            placeholder="e.g., users"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="h-9 rounded-lg"
                        />
                    </div>
                    <div className="space-y-2.5">
                        <label className="text-[12px] font-bold uppercase tracking-widest text-muted-foreground/50">Metadata / Description</label>
                        <Input
                            placeholder="e.g., Primary account storage"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="h-9 rounded-lg"
                        />
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-[12px] font-bold uppercase tracking-widest text-muted-foreground/50">Schema Definition</h3>
                        <Button size="sm" variant="secondary" onClick={addColumn} className="h-7 px-3 rounded-lg text-[11px] font-bold">
                            <Plus className="h-3.5 w-3.5 mr-1.5" strokeWidth={2.5} /> Add property
                        </Button>
                    </div>

                    <div className="rounded-xl border border-border/40 bg-secondary/10 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-[13px]">
                                <thead className="border-b border-border/40 bg-secondary/30">
                                    <tr>
                                        <th className="px-4 py-2.5 font-bold text-[10px] text-muted-foreground/40 uppercase tracking-widest">Property Name</th>
                                        <th className="px-4 py-2.5 font-bold text-[10px] text-muted-foreground/40 uppercase tracking-widest">Type</th>
                                        <th className="px-3 py-2.5 font-bold text-[10px] text-muted-foreground/40 uppercase tracking-widest text-center">Arr</th>
                                        <th className="px-3 py-2.5 font-bold text-[10px] text-muted-foreground/40 uppercase tracking-widest text-center">PK</th>
                                        <th className="px-3 py-2.5 font-bold text-[10px] text-muted-foreground/40 uppercase tracking-widest text-center">UQ</th>
                                        <th className="px-3 py-2.5 font-bold text-[10px] text-muted-foreground/40 uppercase tracking-widest text-center">NN</th>
                                        <th className="px-4 py-2.5 font-bold text-[10px] text-muted-foreground/40 uppercase tracking-widest">Default</th>
                                        <th className="px-4 py-2.5"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20">
                                    {columns.map((column) => (
                                        <tr key={column.id} className="group hover:bg-secondary/20 transition-colors">
                                            <td className="px-4 py-2">
                                                <input
                                                    className="bg-transparent border-none outline-none w-full font-medium placeholder:text-muted-foreground/20 italic"
                                                    placeholder="property_name"
                                                    value={column.name}
                                                    onChange={(e) => updateColumn(column.id, { name: e.target.value })}
                                                />
                                            </td>
                                            <td className="px-4 py-2">
                                                <select
                                                    className="bg-secondary/40 border border-border/20 rounded-lg px-2 py-1 outline-none text-[11px] font-bold text-foreground/80 focus:border-border transition-colors appearance-none cursor-pointer"
                                                    value={column.type}
                                                    onChange={(e) => updateColumn(column.id, { type: e.target.value as DataType })}
                                                >
                                                    {DATA_TYPES.map(t => <option key={t} value={t} className="bg-popover text-foreground">{t}</option>)}
                                                </select>
                                            </td>
                                            <td className="px-3 py-2 text-center">
                                                <input type="checkbox" className="accent-primary" checked={column.isArray} onChange={(e) => updateColumn(column.id, { isArray: e.target.checked })} />
                                            </td>
                                            <td className="px-3 py-2 text-center">
                                                <input type="checkbox" className="accent-amber-500" checked={column.isPrimary} onChange={(e) => updateColumn(column.id, { isPrimary: e.target.checked })} />
                                            </td>
                                            <td className="px-3 py-2 text-center">
                                                <input type="checkbox" className="accent-primary" checked={column.isUnique} onChange={(e) => updateColumn(column.id, { isUnique: e.target.checked })} />
                                            </td>
                                            <td className="px-3 py-2 text-center">
                                                <input type="checkbox" className="accent-primary" checked={!column.isNullable} onChange={(e) => updateColumn(column.id, { isNullable: !e.target.checked })} />
                                            </td>
                                            <td className="px-4 py-2">
                                                <input
                                                    className="bg-secondary/40 border border-border/20 rounded-lg px-2 py-1 outline-none text-[11px] w-full placeholder:text-muted-foreground/20 italic"
                                                    placeholder="None"
                                                    value={column.defaultValue || ""}
                                                    onChange={(e) => updateColumn(column.id, { defaultValue: e.target.value })}
                                                />
                                            </td>
                                            <td className="px-4 py-2 text-right">
                                                <button onClick={() => removeColumn(column.id)} className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground/20 hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-all">
                                                    <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-2 pt-6 border-t border-border/40">
                    <Button variant="ghost" onClick={onClose} size="sm" className="h-9 px-5 font-bold text-muted-foreground/60">Cancel</Button>
                    <Button onClick={handleSave} size="sm" className="h-9 px-6 rounded-lg shadow-sm font-bold">
                        {initialData ? "Update Collection" : "Initialize Collection"}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
