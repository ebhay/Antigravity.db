import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';
import { Project, Table, Relationship, Column } from '@/types/schema';

interface SchemaStore {
    projects: Project[];
    activeProjectId: string | null;

    // Project Actions
    createProject: (name: string) => string;
    deleteProject: (id: string) => void;
    setActiveProject: (id: string | null) => void;
    updateProjectName: (id: string, name: string) => void;

    // Schema Actions (for active project)
    addTable: (table: Omit<Table, 'id'>) => void;
    updateTable: (tableId: string, updates: Partial<Table>) => void;
    deleteTable: (tableId: string) => void;
    hideTable: (tableId: string) => void;
    reorderTables: (tables: Table[]) => void;

    addColumn: (tableId: string, column: Omit<Column, 'id'>) => void;
    updateColumn: (tableId: string, columnId: string, updates: Partial<Column>) => void;
    deleteColumn: (tableId: string, columnId: string) => void;

    addRelationship: (rel: Omit<Relationship, 'id'>) => void;
    deleteRelationship: (id: string) => void;

    // Utils
    getActiveProject: () => Project | undefined;
    importProject: (project: Project) => void;
    importSchema: (schema: Project['schema']) => void;
    ensureProject: (id: string, name: string) => void;
    _hasHydrated: boolean;
    setHasHydrated: (state: boolean) => void;
}

export const useSchemaStore = create<SchemaStore>()(
    persist(
        (set, get) => ({
            projects: [],
            activeProjectId: null,
            _hasHydrated: false,
            setHasHydrated: (state) => set({ _hasHydrated: state }),

            createProject: (name) => {
                const { projects } = get();
                let finalName = name;
                let counter = 1;

                // If the name already exists, find a unique one by appending 1, 2, 3...
                while (projects.some(p => p.name.toLowerCase() === finalName.toLowerCase())) {
                    finalName = `${name} ${counter}`;
                    counter++;
                }

                const id = nanoid();
                const newProject: Project = {
                    id,
                    name: finalName,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    schema: {
                        tables: [],
                        relationships: [],
                    },
                };
                set((state) => ({
                    projects: [...state.projects, newProject],
                    activeProjectId: id,
                }));
                return id;
            },

            deleteProject: (id) => set((state) => ({
                projects: state.projects.filter((p) => p.id !== id),
                activeProjectId: state.activeProjectId === id ? null : state.activeProjectId,
            })),

            setActiveProject: (id) => set({ activeProjectId: id }),

            updateProjectName: (id, name) => set((state) => ({
                projects: state.projects.map((p) =>
                    p.id === id ? { ...p, name, updatedAt: new Date().toISOString() } : p
                ),
            })),

            getActiveProject: () => {
                const { projects, activeProjectId } = get();
                return projects.find((p) => p.id === activeProjectId);
            },

            addTable: (table) => set((state) => {
                const activeProject = state.projects.find((p) => p.id === state.activeProjectId);
                if (!activeProject) return state;

                const newTable: Table = {
                    ...table,
                    id: nanoid(),
                    columns: table.columns || [],
                };

                return {
                    projects: state.projects.map((p) =>
                        p.id === state.activeProjectId
                            ? {
                                ...p,
                                schema: { ...p.schema, tables: [...p.schema.tables, newTable] },
                                updatedAt: new Date().toISOString()
                            }
                            : p
                    ),
                };
            }),

            updateTable: (tableId, updates) => set((state) => ({
                projects: state.projects.map((p) =>
                    p.id === state.activeProjectId
                        ? {
                            ...p,
                            schema: {
                                ...p.schema,
                                tables: p.schema.tables.map((t) => t.id === tableId ? { ...t, ...updates } : t)
                            },
                            updatedAt: new Date().toISOString()
                        }
                        : p
                ),
            })),

            deleteTable: (tableId) => set((state) => ({
                projects: state.projects.map((p) =>
                    p.id === state.activeProjectId
                        ? {
                            ...p,
                            schema: {
                                ...p.schema,
                                tables: p.schema.tables.filter((t) => t.id !== tableId),
                                relationships: p.schema.relationships.filter(
                                    (r) => r.sourceTableId !== tableId && r.targetTableId !== tableId
                                )
                            },
                            updatedAt: new Date().toISOString()
                        }
                        : p
                ),
            })),

            reorderTables: (tables) => set((state) => ({
                projects: state.projects.map((p) =>
                    p.id === state.activeProjectId
                        ? {
                            ...p,
                            schema: { ...p.schema, tables },
                            updatedAt: new Date().toISOString()
                        }
                        : p
                ),
            })),

            hideTable: (tableId) => set((state) => ({
                projects: state.projects.map((p) =>
                    p.id === state.activeProjectId
                        ? {
                            ...p,
                            schema: {
                                ...p.schema,
                                tables: p.schema.tables.map(t => t.id === tableId ? { ...t, hidden: true } : t),
                                relationships: p.schema.relationships.filter(
                                    (r) => r.sourceTableId !== tableId && r.targetTableId !== tableId
                                )
                            },
                            updatedAt: new Date().toISOString()
                        }
                        : p
                ),
            })),

            addColumn: (tableId, column) => set((state) => ({
                projects: state.projects.map((p) =>
                    p.id === state.activeProjectId
                        ? {
                            ...p,
                            schema: {
                                ...p.schema,
                                tables: p.schema.tables.map((t) =>
                                    t.id === tableId
                                        ? { ...t, columns: [...t.columns, { ...column, id: nanoid() }] }
                                        : t
                                )
                            },
                            updatedAt: new Date().toISOString()
                        }
                        : p
                ),
            })),

            updateColumn: (tableId, columnId, updates) => set((state) => ({
                projects: state.projects.map((p) =>
                    p.id === state.activeProjectId
                        ? {
                            ...p,
                            schema: {
                                ...p.schema,
                                tables: p.schema.tables.map((t) =>
                                    t.id === tableId
                                        ? {
                                            ...t,
                                            columns: t.columns.map((c) => c.id === columnId ? { ...c, ...updates } : c)
                                        }
                                        : t
                                )
                            },
                            updatedAt: new Date().toISOString()
                        }
                        : p
                ),
            })),

            deleteColumn: (tableId, columnId) => set((state) => ({
                projects: state.projects.map((p) =>
                    p.id === state.activeProjectId
                        ? {
                            ...p,
                            schema: {
                                ...p.schema,
                                tables: p.schema.tables.map((t) =>
                                    t.id === tableId
                                        ? { ...t, columns: t.columns.filter((c) => c.id !== columnId) }
                                        : t
                                ),
                                relationships: p.schema.relationships.filter(
                                    (r) => !(
                                        (r.sourceTableId === tableId && r.sourceColumnId === columnId) ||
                                        (r.targetTableId === tableId && r.targetColumnId === columnId)
                                    )
                                )
                            },
                            updatedAt: new Date().toISOString()
                        }
                        : p
                ),
            })),

            addRelationship: (rel) => set((state) => ({
                projects: state.projects.map((p) =>
                    p.id === state.activeProjectId
                        ? {
                            ...p,
                            schema: { ...p.schema, relationships: [...p.schema.relationships, { ...rel, id: nanoid() }] },
                            updatedAt: new Date().toISOString()
                        }
                        : p
                ),
            })),

            deleteRelationship: (id) => set((state) => ({
                projects: state.projects.map((p) =>
                    p.id === state.activeProjectId
                        ? {
                            ...p,
                            schema: { ...p.schema, relationships: p.schema.relationships.filter((r) => r.id !== id) },
                            updatedAt: new Date().toISOString()
                        }
                        : p
                ),
            })),

            importProject: (project) => {
                const newProject = {
                    ...project,
                    id: nanoid(), // Generate new ID to avoid conflicts
                    updatedAt: new Date().toISOString()
                };
                set((state) => ({
                    projects: [...state.projects, newProject],
                    activeProjectId: newProject.id
                }));
            },

            importSchema: (schema) => set((state) => ({
                projects: state.projects.map((p) =>
                    p.id === state.activeProjectId
                        ? { ...p, schema, updatedAt: new Date().toISOString() }
                        : p
                ),
            })),

            ensureProject: (id, name) => set((state) => {
                // If already exists, just make it active
                if (state.projects.find(p => p.id === id)) {
                    return { activeProjectId: id };
                }
                // Create a placeholder project with the given ID for guest collab join
                const placeholder: Project = {
                    id,
                    name,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    schema: { tables: [], relationships: [] },
                };
                return {
                    projects: [...state.projects, placeholder],
                    activeProjectId: id,
                };
            }),
        }),
        {
            name: 'antigravity-storage',
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true);
            },
        }
    )
);
