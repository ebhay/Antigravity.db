import { nanoid } from 'nanoid';
import { Table, Column, Relationship, DataType } from '@/types/schema';

export interface ParsedSchema {
    tables: Table[];
    relationships: Relationship[];
}

// ── Type mapping ────────────────────────────────────────────────────────────
function mapSqlType(raw: string): DataType {
    const t = raw.toUpperCase().trim().replace(/\s+/g, ' ').replace(/\(.*\)/, '').trim();
    const map: [string[], DataType][] = [
        [['VARCHAR', 'CHAR', 'NVARCHAR', 'CHARACTER VARYING', 'STRING', 'TINYTEXT', 'BPCHAR'], 'string'],
        [['TEXT', 'MEDIUMTEXT', 'LONGTEXT', 'CLOB'], 'text'],
        [['INT', 'INTEGER', 'BIGINT', 'SMALLINT', 'TINYINT', 'MEDIUMINT', 'SERIAL', 'BIGSERIAL', 'INT2', 'INT4', 'INT8'], 'int'],
        [['FLOAT', 'FLOAT4', 'FLOAT8', 'DOUBLE', 'REAL', 'DOUBLE PRECISION'], 'float'],
        [['BOOLEAN', 'BOOL', 'BIT'], 'boolean'],
        [['TIMESTAMP', 'TIMESTAMPTZ', 'TIMESTAMP WITH TIME ZONE', 'TIMESTAMP WITHOUT TIME ZONE'], 'timestamp'],
        [['DATETIME', 'DATE', 'TIME'], 'datetime'],
        [['JSON', 'JSONB'], 'json'],
        [['UUID'], 'uuid'],
        [['DECIMAL', 'NUMERIC', 'MONEY', 'NUMBER'], 'decimal'],
    ];
    for (const [types, dt] of map) {
        if (types.includes(t)) return dt;
    }
    return 'string';
}

// ── Strip SQL comments ──────────────────────────────────────────────────────
function stripComments(sql: string): string {
    return sql
        .replace(/--[^\n]*/g, '')
        .replace(/\/\*[\s\S]*?\*\//g, '');
}

// ── Split comma-separated items at depth 0 ─────────────────────────────────
function splitAtDepth0(body: string): string[] {
    const result: string[] = [];
    let depth = 0;
    let current = '';
    for (const ch of body) {
        if (ch === '(') depth++;
        else if (ch === ')') depth--;
        else if (ch === ',' && depth === 0) {
            const t = current.trim();
            if (t) result.push(t);
            current = '';
            continue;
        }
        current += ch;
    }
    const t = current.trim();
    if (t) result.push(t);
    return result;
}

// ── Extract CREATE TABLE blocks ─────────────────────────────────────────────
function extractTableBlocks(sql: string): Array<{ name: string; body: string }> {
    const result: Array<{ name: string; body: string }> = [];
    const re = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"[]?([\w.]+)[`"\]]?\s*\(/gi;
    let match: RegExpExecArray | null;
    while ((match = re.exec(sql)) !== null) {
        const openIdx = match.index + match[0].length - 1;
        let depth = 1, i = openIdx + 1;
        while (i < sql.length && depth > 0) {
            if (sql[i] === '(') depth++;
            else if (sql[i] === ')') depth--;
            i++;
        }
        const body = sql.slice(openIdx + 1, i - 1);
        const rawName = match[1];
        const name = rawName.includes('.') ? rawName.split('.').pop()! : rawName;
        result.push({ name, body });
        re.lastIndex = i;
    }
    return result;
}

// ── Main parser ─────────────────────────────────────────────────────────────
export function parseSQLSchema(ddl: string): ParsedSchema {
    const cleaned = stripComments(ddl);
    const blocks = extractTableBlocks(cleaned);

    if (blocks.length === 0) {
        throw new Error('No CREATE TABLE statements found. Please paste valid SQL DDL (PostgreSQL, MySQL, or SQLite).');
    }

    const COLS = 4;
    const COL_W = 320;
    const ROW_H = 380;
    const OX = 80, OY = 80;

    const tables: Table[] = [];
    const tableNameToId: Record<string, string> = {};
    const bodyByName: Record<string, string> = {};

    // ── Pass 1: build tables + columns ────────────────────────────────────────
    blocks.forEach(({ name, body }, idx) => {
        const lines = splitAtDepth0(body);

        // Detect table-level PRIMARY KEY declaration
        const tablePkCols = new Set<string>();
        for (const line of lines) {
            const pkM = line.trim().match(/^PRIMARY\s+KEY\s*\(\s*([^)]+)\s*\)/i);
            if (pkM) pkM[1].split(',').forEach(c => tablePkCols.add(c.trim().replace(/[`"'[\]]/g, '').toLowerCase()));
        }

        const columns: Column[] = [];
        for (const line of lines) {
            const trimmed = line.trim();
            // Skip table-level constraints
            if (/^(PRIMARY\s+KEY|UNIQUE\s*[\w(]|FOREIGN\s+KEY|CONSTRAINT\s+\S|INDEX\s+|KEY\s+|CHECK\s*\()/i.test(trimmed)) continue;

            // Match: [quoted?]colname  TYPE[(...)]  [rest...]
            const cm = trimmed.match(/^[`"'\[]?(\w+)[`"'\]]?\s+([A-Za-z][A-Za-z0-9 _]*?)(?:\s*\(|(?=\s|$))/i);
            if (!cm) continue;

            const colName = cm[1];
            const sqlType = cm[2].trim();
            const upper = trimmed.toUpperCase();

            const isPrimary = upper.includes('PRIMARY KEY') || tablePkCols.has(colName.toLowerCase());
            const isUnique = !isPrimary && /\bUNIQUE\b/.test(upper);
            const isNullable = !isPrimary && !/\bNOT\s+NULL\b/.test(upper);

            const defM = trimmed.match(/\bDEFAULT\s+('(?:[^']|'')*'|[^\s,()]+)/i);
            const defaultValue = defM ? defM[1].replace(/^'|'$/g, '') : undefined;

            columns.push({ id: nanoid(), name: colName, type: mapSqlType(sqlType), isPrimary, isUnique, isNullable, isArray: false, defaultValue });
        }

        const tableId = nanoid();
        const position = { x: OX + (idx % COLS) * COL_W, y: OY + Math.floor(idx / COLS) * ROW_H };
        tableNameToId[name.toLowerCase()] = tableId;
        bodyByName[name.toLowerCase()] = body;
        tables.push({ id: tableId, name, columns, position });
    });

    // ── Pass 2: build relationships ────────────────────────────────────────────
    const relationships: Relationship[] = [];

    for (const table of tables) {
        const body = bodyByName[table.name.toLowerCase()];
        if (!body) continue;

        for (const line of splitAtDepth0(body)) {
            const trimmed = line.trim();

            // Inline REFERENCES on a column line
            const inlineM = trimmed.match(
                /^[`"'\[]?(\w+)[`"'\]]?\s+\S.*?\bREFERENCES\s+[`"'\[]?(\w+)[`"'\]]?\s*\(\s*[`"'\[]?(\w+)[`"'\]]?\s*\)/i,
            );
            // Explicit FOREIGN KEY
            const fkM = trimmed.match(
                /FOREIGN\s+KEY\s*\(\s*[`"'\[]?(\w+)[`"'\]]?\s*\)\s*REFERENCES\s+[`"'\[]?(\w+)[`"'\]]?\s*\(\s*[`"'\[]?(\w+)[`"'\]]?\s*\)/i,
            );

            const [srcColRaw, tgtTableRaw, tgtColRaw] = inlineM
                ? [inlineM[1], inlineM[2], inlineM[3]]
                : fkM
                    ? [fkM[1], fkM[2], fkM[3]]
                    : [undefined, undefined, undefined];

            if (!srcColRaw || !tgtTableRaw || !tgtColRaw) continue;

            const targetTableId = tableNameToId[tgtTableRaw.toLowerCase()];
            const srcColId = table.columns.find(c => c.name.toLowerCase() === srcColRaw.toLowerCase())?.id;
            const tgtTable = tables.find(t => t.name.toLowerCase() === tgtTableRaw.toLowerCase());
            const tgtColId = tgtTable?.columns.find(c => c.name.toLowerCase() === tgtColRaw.toLowerCase())?.id;

            if (targetTableId && srcColId && tgtColId) {
                relationships.push({ id: nanoid(), sourceTableId: table.id, sourceColumnId: srcColId, targetTableId, targetColumnId: tgtColId, type: '1:N' });
            }
        }
    }

    return { tables, relationships };
}

// ── Sample DDL for the placeholder ─────────────────────────────────────────
export const SAMPLE_DDL: Record<string, string> = {
    postgresql: `-- PostgreSQL example
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  username VARCHAR(50) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  body TEXT,
  published_at TIMESTAMP
);

CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id),
  user_id UUID NOT NULL REFERENCES users(id),
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);`,

    mysql: `-- MySQL example
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(50) UNIQUE NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  published_at DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id)
);`,

    sqlite: `-- SQLite example
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  username TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  done BOOLEAN DEFAULT 0
);`,
};
