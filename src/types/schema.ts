export type DataType =
  | 'string'
  | 'int'
  | 'float'
  | 'boolean'
  | 'datetime'
  | 'json'
  | 'uuid'
  | 'text'
  | 'decimal'
  | 'timestamp'
  | (string & {});

export interface Column {
  id: string;
  name: string;
  type: DataType;
  isPrimary: boolean;
  isUnique: boolean;
  isNullable: boolean;
  isArray: boolean;
  defaultValue?: string;
}

export interface Index {
  id?: string;
  name: string;
  columns: string[];
  unique: boolean;
}

export interface CheckConstraint {
  id?: string;
  name?: string;
  condition: string;
}

export interface Table {
  id: string;
  name: string;
  description?: string;
  columns: Column[];
  indexes?: Index[];
  checks?: CheckConstraint[];
  position: { x: number; y: number };
  icon?: string;
  hidden?: boolean;
}

export interface Relationship {
  id: string;
  sourceTableId: string;
  sourceColumnId: string;
  targetTableId: string;
  targetColumnId: string;
  type: '1:1' | '1:N' | 'N:M';
  onDelete?: 'restrict' | 'cascade' | 'set-null';
}

export interface Project {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  schema: {
    tables: Table[];
    relationships: Relationship[];
  };
}

export interface SchemaState {
  projects: Project[];
  activeProjectId: string | null;
}
