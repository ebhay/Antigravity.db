import { Project, DataType, Table, Column, Relationship } from "@/types/schema";

function sanitizeName(name: string, fallback: string): string {
    const safe = name
        .trim()
        .replace(/[^a-zA-Z0-9_]+/g, "_")
        .replace(/_+/g, "_")
        .replace(/^_+|_+$/g, "");
    return safe || fallback;
}

function quotePg(name: string): string {
    return `"${sanitizeName(name, "identifier")}"`;
}

function quoteMysql(name: string): string {
    return `\`${sanitizeName(name, "identifier")}\``;
}

function quoteSqlite(name: string): string {
    return `"${sanitizeName(name, "identifier")}"`;
}

function mapTypeToPostgres(type: DataType): string {
    const t = type.toLowerCase().trim();
    if (t.startsWith("varchar") || t.startsWith("char")) return type.toUpperCase();
    if (t.startsWith("enum(")) return "TEXT";
    switch (t) {
        case "string": return "VARCHAR(255)";
        case "text": return "TEXT";
        case "int": return "BIGINT";
        case "float": return "DOUBLE PRECISION";
        case "decimal": return "DECIMAL(18,2)";
        case "boolean": return "BOOLEAN";
        case "datetime": return "TIMESTAMP";
        case "timestamp": return "TIMESTAMPTZ";
        case "json": return "JSONB";
        case "uuid": return "UUID";
        default: return type.toUpperCase();
    }
}

function mapTypeToMySQL(type: DataType): string {
    const t = type.toLowerCase().trim();
    if (t.startsWith("varchar") || t.startsWith("char") || t.startsWith("decimal(")) return type.toUpperCase();
    switch (t) {
        case "string": return "VARCHAR(255)";
        case "text": return "TEXT";
        case "int": return "BIGINT";
        case "float": return "DOUBLE";
        case "decimal": return "DECIMAL(18,2)";
        case "boolean": return "TINYINT(1)";
        case "datetime": return "DATETIME";
        case "timestamp": return "TIMESTAMP";
        case "json": return "JSON";
        case "uuid": return "CHAR(36)";
        default: return type.toUpperCase();
    }
}

function mapTypeToSQLite(type: DataType): string {
    const t = type.toLowerCase().trim();
    if (t.startsWith("decimal")) return "REAL";
    if (t.startsWith("date") || t.startsWith("time")) return "TEXT";
    switch (t) {
        case "string":
        case "text":
        case "uuid":
        case "datetime":
        case "timestamp":
        case "json":
            return "TEXT";
        case "int":
            return "INTEGER";
        case "float":
        case "decimal":
            return "REAL";
        case "boolean":
            return "INTEGER";
        default:
            return type.toUpperCase();
    }
}

function isNumericLiteral(v: string): boolean {
    return /^-?\d+(\.\d+)?$/.test(v.trim());
}

function isSqlFunction(v: string): boolean {
    const t = v.trim();
    return /^[a-z_][a-z0-9_]*\s*\(/i.test(t) || /^(current_timestamp|now\(\)|true|false|null)$/i.test(t);
}

function formatDefault(raw: string | undefined, column: Column, dialect: "postgres" | "mysql" | "sqlite"): string | null {
    if (!raw) return null;
    let v = raw.trim();
    if (!v) return null;

    if (v.startsWith("'") && v.endsWith("'") && v.length > 1) {
        v = v.substring(1, v.length - 1);
    }

    if (isNumericLiteral(v) || isSqlFunction(v)) {
        if (dialect === "sqlite" && /^now\(\)$/i.test(v)) return "CURRENT_TIMESTAMP";
        if (dialect === "sqlite" && /^gen_random_uuid\(\)$/i.test(v)) return "(lower(hex(randomblob(16))))";
        if (dialect === "postgres" && /^current_timestamp$/i.test(v)) return "now()";
        if (dialect === "mysql") {
            if (/^now\(\)$/i.test(v)) return "CURRENT_TIMESTAMP";
            if (/^gen_random_uuid\(\)$/i.test(v)) return "(UUID())";
        }
        return v;
    }

    if (column.type === "boolean" || column.type.toLowerCase() === "tinyint(1)") {
        if (/^(1|0)$/i.test(v)) return v;
        if (/^(true|false)$/i.test(v)) return v.toLowerCase();
    }
    return `'${v.replace(/'/g, "''")}'`;
}

function onDeleteSql(rel: Relationship): string {
    const action = rel.onDelete || "restrict";
    if (action === "cascade") return "CASCADE";
    if (action === "set-null") return "SET NULL";
    return "RESTRICT";
}

function getRelContext(project: Project, rel: Relationship) {
    const sourceTable = project.schema.tables.find((t) => t.id === rel.sourceTableId);
    const targetTable = project.schema.tables.find((t) => t.id === rel.targetTableId);
    const sourceCol = sourceTable?.columns.find((c) => c.id === rel.sourceColumnId);
    const targetCol = targetTable?.columns.find((c) => c.id === rel.targetColumnId);
    if (!sourceTable || !targetTable || !sourceCol || !targetCol) return null;
    return { sourceTable, sourceCol, targetTable, targetCol };
}

function buildIndexStatementsPg(table: Table): string[] {
    if (!table.indexes?.length) return [];
    return table.indexes
        .filter((idx) => idx.columns.length > 0)
        .map((idx, i) => {
            const idxName = sanitizeName(idx.name || `idx_${table.name}_${i + 1}`, `idx_${sanitizeName(table.name, "table")}_${i + 1}`);
            const cols = idx.columns.map((c) => quotePg(c)).join(", ");
            const unique = idx.unique ? "UNIQUE " : "";
            return `CREATE ${unique}INDEX ${quotePg(idxName)} ON ${quotePg(table.name)} (${cols});`;
        });
}

function buildIndexStatementsMySQL(table: Table): string[] {
    if (!table.indexes?.length) return [];
    return table.indexes
        .filter((idx) => idx.columns.length > 0)
        .map((idx, i) => {
            const idxName = sanitizeName(idx.name || `idx_${table.name}_${i + 1}`, `idx_${sanitizeName(table.name, "table")}_${i + 1}`);
            const cols = idx.columns.map((c) => quoteMysql(c)).join(", ");
            const unique = idx.unique ? "UNIQUE " : "";
            return `CREATE ${unique}INDEX ${quoteMysql(idxName)} ON ${quoteMysql(table.name)} (${cols});`;
        });
}

function buildIndexStatementsSQLite(table: Table): string[] {
    if (!table.indexes?.length) return [];
    return table.indexes
        .filter((idx) => idx.columns.length > 0)
        .map((idx, i) => {
            const idxName = sanitizeName(idx.name || `idx_${table.name}_${i + 1}`, `idx_${sanitizeName(table.name, "table")}_${i + 1}`);
            const cols = idx.columns.map((c) => quoteSqlite(c)).join(", ");
            const unique = idx.unique ? "UNIQUE " : "";
            return `CREATE ${unique}INDEX ${quoteSqlite(idxName)} ON ${quoteSqlite(table.name)} (${cols});`;
        });
}

export function generatePostgreSQL(project: Project): string {
    const out: string[] = [
        "-- Generated by Antigravity DB",
        `-- Project: ${project.name}`,
        "",
        "CREATE EXTENSION IF NOT EXISTS pgcrypto;",
        ""
    ];

    for (const table of project.schema.tables) {
        const cols: string[] = [];
        const pks: string[] = [];

        for (const col of table.columns) {
            const colName = quotePg(col.name);
            let line = `  ${colName} ${mapTypeToPostgres(col.type)}`;

            if (col.isPrimary) {
                pks.push(colName);
                if (col.type === "uuid" && !col.defaultValue) line += " DEFAULT gen_random_uuid()";
            }
            if (!col.isNullable) line += " NOT NULL";
            if (col.isUnique && !col.isPrimary) line += " UNIQUE";
            const def = formatDefault(col.defaultValue, col, "postgres");
            if (def && !(col.type === "uuid" && /gen_random_uuid\(\)/i.test(def))) line += ` DEFAULT ${def}`;
            cols.push(line);

            if (col.type.toLowerCase().startsWith('enum(')) {
                const enumOptionsMatch = col.type.match(/enum\((.*)\)/i);
                if (enumOptionsMatch) {
                    const options = enumOptionsMatch[1].split(',').map(s => s.trim().replace(/^'|'$/g, ''));
                    const chkName = sanitizeName(`chk_${table.name}_${col.name}_enum`, `chk_enum`);
                    cols.push(`  CONSTRAINT ${quotePg(chkName)} CHECK (${quotePg(col.name)} IN (${options.map(o => `'${o}'`).join(', ')}))`);
                }
            }
        }

        if (pks.length) cols.push(`  PRIMARY KEY (${pks.join(", ")})`);
        if (table.checks?.length) {
            table.checks.forEach((ck, i) => {
                const name = sanitizeName(ck.name || `chk_${table.name}_${i + 1}`, `chk_${sanitizeName(table.name, "table")}_${i + 1}`);
                cols.push(`  CONSTRAINT ${quotePg(name)} CHECK (${ck.condition})`);
            });
        }

        out.push(`CREATE TABLE ${quotePg(table.name)} (`);
        out.push(cols.join(",\n"));
        out.push(");");
        out.push("");
    }

    for (const rel of project.schema.relationships) {
        const ctx = getRelContext(project, rel);
        if (!ctx) continue;
        const fkName = sanitizeName(`fk_${ctx.sourceTable.name}_${ctx.sourceCol.name}_${ctx.targetTable.name}_${ctx.targetCol.name}`, "fk_relation");
        out.push(
            `ALTER TABLE ${quotePg(ctx.sourceTable.name)} ADD CONSTRAINT ${quotePg(fkName)} FOREIGN KEY (${quotePg(ctx.sourceCol.name)}) REFERENCES ${quotePg(ctx.targetTable.name)}(${quotePg(ctx.targetCol.name)}) ON DELETE ${onDeleteSql(rel)};`
        );
    }

    if (project.schema.relationships.length) out.push("");
    for (const table of project.schema.tables) {
        out.push(...buildIndexStatementsPg(table));
    }

    return out.filter(Boolean).join("\n").trim() + "\n";
}

export function generateMySQL(project: Project): string {
    const out: string[] = [
        "-- Generated by Antigravity DB (MySQL)",
        `-- Project: ${project.name}`,
        "",
        "SET FOREIGN_KEY_CHECKS = 0;",
        ""
    ];

    for (const table of project.schema.tables) {
        const lines: string[] = [];
        const pks = table.columns.filter((c) => c.isPrimary);

        for (const col of table.columns) {
            const colName = quoteMysql(col.name);
            let line = `  ${colName} ${mapTypeToMySQL(col.type)}`;
            if (!col.isNullable) line += " NOT NULL";
            if (col.isUnique && !col.isPrimary) line += " UNIQUE";
            const def = formatDefault(col.defaultValue, col, "mysql");
            if (def) line += ` DEFAULT ${def}`;
            if (col.name === "updated_at" && (col.type.toLowerCase() === "timestamp" || col.type.toLowerCase() === "datetime")) {
                line += " ON UPDATE CURRENT_TIMESTAMP";
            }
            if (pks.length === 1 && col.isPrimary && col.type === "int") line += " AUTO_INCREMENT";
            lines.push(line);
        }

        if (pks.length) {
            const pkCols = pks.map((c) => quoteMysql(c.name)).join(", ");
            lines.push(`  PRIMARY KEY (${pkCols})`);
        }

        project.schema.relationships.forEach((rel) => {
            const ctx = getRelContext(project, rel);
            if (!ctx || ctx.sourceTable.id !== table.id) return;
            const fkName = sanitizeName(`fk_${ctx.sourceTable.name}_${ctx.sourceCol.name}_${ctx.targetTable.name}`, "fk_relation");
            lines.push(`  CONSTRAINT ${quoteMysql(fkName)} FOREIGN KEY (${quoteMysql(ctx.sourceCol.name)}) REFERENCES ${quoteMysql(ctx.targetTable.name)}(${quoteMysql(ctx.targetCol.name)}) ON DELETE ${onDeleteSql(rel)}`);
        });

        if (table.checks?.length) {
            table.checks.forEach((ck, i) => {
                const name = sanitizeName(ck.name || `chk_${table.name}_${i + 1}`, `chk_${sanitizeName(table.name, "table")}_${i + 1}`);
                lines.push(`  CONSTRAINT ${quoteMysql(name)} CHECK (${ck.condition})`);
            });
        }

        out.push(`CREATE TABLE ${quoteMysql(table.name)} (`);
        out.push(lines.join(",\n"));
        out.push(") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");
        out.push("");
        out.push(...buildIndexStatementsMySQL(table));
        out.push("");
    }

    out.push("SET FOREIGN_KEY_CHECKS = 1;");
    return out.filter(Boolean).join("\n").trim() + "\n";
}

export function generateSQLite(project: Project): string {
    const out: string[] = [
        "-- Generated by Antigravity DB (SQLite)",
        `-- Project: ${project.name}`,
        "PRAGMA foreign_keys = ON;",
        ""
    ];

    for (const table of project.schema.tables) {
        const lines: string[] = [];
        const tableRels = project.schema.relationships
            .map((rel) => ({ rel, ctx: getRelContext(project, rel) }))
            .filter((it) => it.ctx && it.ctx.sourceTable.id === table.id) as { rel: Relationship; ctx: NonNullable<ReturnType<typeof getRelContext>> }[];

        for (const col of table.columns) {
            let line = `  ${quoteSqlite(col.name)} ${mapTypeToSQLite(col.type)}`;
            if (col.isPrimary) {
                if (col.type === "int") {
                    line = `  ${quoteSqlite(col.name)} INTEGER PRIMARY KEY AUTOINCREMENT`;
                } else {
                    line += " PRIMARY KEY";
                }
            } else {
                if (!col.isNullable) line += " NOT NULL";
                if (col.isUnique) line += " UNIQUE";
            }
            const def = formatDefault(col.defaultValue, col, "sqlite");
            if (def && !col.isPrimary) line += ` DEFAULT ${def}`;
            lines.push(line);

            if (col.type.toLowerCase().startsWith('enum(')) {
                const enumOptionsMatch = col.type.match(/enum\((.*)\)/i);
                if (enumOptionsMatch) {
                    const options = enumOptionsMatch[1].split(',').map(s => s.trim().replace(/^'|'$/g, ''));
                    const chkName = sanitizeName(`chk_${table.name}_${col.name}_enum`, `chk_enum`);
                    lines.push(`  CONSTRAINT ${quoteSqlite(chkName)} CHECK (${quoteSqlite(col.name)} IN (${options.map(o => `'${o}'`).join(', ')}))`);
                }
            }
        }

        tableRels.forEach(({ rel, ctx }) => {
            lines.push(`  FOREIGN KEY (${quoteSqlite(ctx.sourceCol.name)}) REFERENCES ${quoteSqlite(ctx.targetTable.name)}(${quoteSqlite(ctx.targetCol.name)}) ON DELETE ${onDeleteSql(rel)}`);
        });

        if (table.checks?.length) {
            table.checks.forEach((ck, i) => {
                const name = sanitizeName(ck.name || `chk_${table.name}_${i + 1}`, `chk_${sanitizeName(table.name, "table")}_${i + 1}`);
                lines.push(`  CONSTRAINT ${quoteSqlite(name)} CHECK (${ck.condition})`);
            });
        }

        out.push(`CREATE TABLE IF NOT EXISTS ${quoteSqlite(table.name)} (`);
        out.push(lines.join(",\n"));
        out.push(");");
        out.push("");
        out.push(...buildIndexStatementsSQLite(table));
        out.push("");
    }

    return out.filter(Boolean).join("\n").trim() + "\n";
}

function pascalCase(value: string): string {
    return sanitizeName(value, "Model")
        .split("_")
        .filter(Boolean)
        .map((p) => p[0].toUpperCase() + p.slice(1))
        .join("");
}

function mapTypeToPrisma(type: DataType): string {
    const t = type.toLowerCase().trim();
    if (t.startsWith("varchar") || t.startsWith("char") || t.startsWith("enum(")) return "String";
    if (t.startsWith("decimal")) return "Decimal";
    switch (t) {
        case "string":
        case "text":
        case "uuid":
            return "String";
        case "int":
            return "Int";
        case "float":
            return "Float";
        case "decimal":
            return "Decimal";
        case "boolean":
            return "Boolean";
        case "datetime":
        case "timestamp":
            return "DateTime";
        case "json":
            return "Json";
        default:
            return "String";
    }
}

function prismaDefault(col: Column): string | null {
    const raw = col.defaultValue?.trim();
    if (!raw) return null;
    if (col.type === "uuid" && /gen_random_uuid\(\)|uuid_generate_v4\(\)/i.test(raw)) return "uuid()";
    if (/^now\(\)$/i.test(raw) || /^current_timestamp$/i.test(raw)) return "now()";
    if (isNumericLiteral(raw)) return raw;
    if (/^(true|false)$/i.test(raw)) return raw.toLowerCase();
    return `"${raw.replace(/"/g, '\\"')}"`;
}

export function generatePrisma(project: Project): string {
    const out: string[] = [
        "// Generated by Antigravity DB",
        "",
        "generator client {",
        "  provider = \"prisma-client-js\"",
        "}",
        "",
        "datasource db {",
        "  provider = \"postgresql\"",
        "  url      = env(\"DATABASE_URL\")",
        "}",
        ""
    ];

    for (const table of project.schema.tables) {
        const modelName = pascalCase(table.name);
        out.push(`model ${modelName} {`);

        table.columns.forEach((col) => {
            const prismaType = mapTypeToPrisma(col.type);
            let line = `  ${sanitizeName(col.name, "field")} ${prismaType}`;
            if (col.isArray) line += "[]";
            if (col.isNullable && !col.isArray) line += "?";
            if (col.isPrimary) line += " @id";
            if (col.isUnique && !col.isPrimary) line += " @unique";

            if (col.isPrimary && col.type === "uuid") {
                line += " @default(uuid())";
            } else if (col.isPrimary && col.type === "int") {
                line += " @default(autoincrement())";
            } else {
                const def = prismaDefault(col);
                if (def) line += ` @default(${def})`;
            }
            out.push(line);
        });

        const outgoing = project.schema.relationships
            .map((rel) => ({ rel, ctx: getRelContext(project, rel) }))
            .filter((it) => it.ctx && it.ctx.sourceTable.id === table.id) as { rel: Relationship; ctx: NonNullable<ReturnType<typeof getRelContext>> }[];

        outgoing.forEach(({ ctx }) => {
            const targetModel = pascalCase(ctx.targetTable.name);
            const relationName = sanitizeName(
                `${pascalCase(ctx.sourceTable.name)}_${targetModel}_${ctx.sourceCol.name}`,
                "rel"
            );
            const fieldName = sanitizeName(`${ctx.targetTable.name}_${ctx.sourceCol.name.replace(/_id$/, "")}`, "rel");
            out.push(`  ${fieldName} ${targetModel} @relation("${relationName}", fields: [${sanitizeName(ctx.sourceCol.name, "fk")}], references: [${sanitizeName(ctx.targetCol.name, "id")}])`);
        });

        const incoming = project.schema.relationships
            .map((rel) => ({ rel, ctx: getRelContext(project, rel) }))
            .filter((it) => it.ctx && it.ctx.targetTable.id === table.id) as { rel: Relationship; ctx: NonNullable<ReturnType<typeof getRelContext>> }[];

        incoming.forEach(({ ctx }) => {
            const sourceModel = pascalCase(ctx.sourceTable.name);
            const relationName = sanitizeName(
                `${sourceModel}_${pascalCase(ctx.targetTable.name)}_${ctx.sourceCol.name}`,
                "rel"
            );
            const listName = sanitizeName(`${ctx.sourceTable.name}_${ctx.sourceCol.name}_list`, "rels");
            out.push(`  ${listName} ${sourceModel}[] @relation("${relationName}")`);
        });

        table.indexes?.forEach((idx) => {
            if (!idx.columns.length) return;
            const cols = idx.columns.map((c) => sanitizeName(c, "field")).join(", ");
            if (idx.unique) out.push(`  @@unique([${cols}])`);
            else out.push(`  @@index([${cols}])`);
        });

        out.push("}");
        out.push("");
    }

    return out.join("\n").trim() + "\n";
}
