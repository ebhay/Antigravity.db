<div align="center">

<img src="https://ik.imagekit.io/mc4gxcm0a/antigravity.db.png" alt="Antigravity.db Banner" width="100%" style="border-radius:12px" />

<br /><br />

# Antigravity.db

**The visual database schema designer that engineers actually love.**

Stop writing SQL by hand. Draw tables, drag relationships, and watch production-ready code appear instantly — for free, offline, with zero signup.

<br />

[![MIT License](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)

<br />

[**Live Demo →**](http://localhost:3000) &nbsp;·&nbsp; [**Watch Video →**](https://youtu.be/bgJ_1WuhUig?si=oXv6ElM80-uUAlVI) &nbsp;·&nbsp; [**Report a Bug**](https://github.com/ebhay/Antigravity.db/issues)

</div>

---

## ✨ What is Antigravity.db?

**Antigravity.db** is the "Figma for databases" — a free, open-source, browser-based database schema designer. It lets you visually model your database with a premium, drag-and-drop interface and instantly export production-ready code across 10+ targets.

Everything runs **entirely in your browser**. No account. No server. No telemetry. Your schema never leaves your machine unless you want it to.

---

## 🎬 Demo

> Draw tables → Connect relationships → Export code in seconds.

[![Watch the demo](https://img.shields.io/badge/Watch_Demo-YouTube-red?logo=youtube)](https://youtu.be/bgJ_1WuhUig?si=oXv6ElM80-uUAlVI)

---

## 🚀 Features

### 🖼️ Visual Schema Designer (Figma-Grade UX)
- **Infinite canvas** powered by [React Flow](https://reactflow.dev) — drag, drop, zoom, and pan with sub-pixel precision.
- **Snap-to-grid** layout with auto-alignment and distribution.
- **Table nodes** with columns, types, and constraints visual indicators.
- **Relationship edges** — visually draw foreign key connections by dragging handles.
- **Multi-select**, bulk move, and real-time auto-persisting.

### 🧠 Arc AI Assistant
- **Intelligent Architecture Partner**: Arc understands your business intent and proposes normalized schema patterns.
- **Natural Language Import**: Describe your business logic in plain English and watch Arc generate the tables instantly.
- **Schema Refinement**: Ask Arc to optimize indexes or normalize complex table structures.

### 🤝 Real-Time Collaboration
- **Live Presence**: Co-edit with your team using real-time cursor awareness and active presence indicators.
- **Shareable Links**: Collaborate with a single link — no signups or database setup required.
- **Team Workflow**: Built for modern engineering teams to bridge the gap between design and implementation.

### ⚡ Universal Code Generation
Switch between output targets instantly — every diagram change reflects in the exports immediately:

| Target | Format | Features |
|---|---|---|
| **PostgreSQL** | `.sql` | `CREATE TABLE` + `ALTER TABLE ... ADD CONSTRAINT FOREIGN KEY` |
| **MySQL** | `.sql` | `CREATE TABLE` with inline `CONSTRAINT ... FOREIGN KEY` + `SET FOREIGN_KEY_CHECKS` wrapper |
| **SQLite** | `.sql` | `CREATE TABLE IF NOT EXISTS` + inline `FOREIGN KEY` + `PRAGMA foreign_keys = ON` |
| **Prisma** | `.prisma` | Full model schema with `@id`, `@unique`, `@relation()`, and back-relation arrays |
| **Drizzle ORM** | `.ts` | `pgTable()` with `.references(() => ...)` + full `defineRelations` block |
| **Convex** | `.ts` | `defineSchema` + `defineTable` with `v.id("table")` for FK references + `.index()` |
| **MongoDB** | `.js` | Mongoose schemas with `Schema.Types.ObjectId` + `ref:` + `virtual populate` |
| **Redis** | `.md` | Hash key patterns + FK annotations + `SADD` suggestions for one-to-many |
| **TypeScript** | `.ts` | Typed interfaces with `OtherType['id']` FK references + optional relation fields |

### 📥 Import SQL Schemas
Paste existing DDL and Antigravity.db renders it as an interactive visual diagram:
- Supports **PostgreSQL**, **MySQL**, and **SQLite** syntax.
- Parses `CREATE TABLE`, `REFERENCES`, and `FOREIGN KEY` constraints.
- Smart column type detection — maps SQL types to the internal type system.

### 💾 Project Management
- Create unlimited **named projects** on the dashboard.
- Each project is persisted to **`localStorage`** via Zustand with `persist` middleware.
- Export/import projects as **JSON snapshots**.
- Editable project names inline.

---

## 🛠️ Tech Stack

### Core Framework
| Technology | Version | Purpose |
|---|---|---|
| [Next.js](https://nextjs.org) | 16 | App Router, SSR/SSG, routing |
| [React](https://react.dev) | 19 | UI component model |
| [TypeScript](https://typescriptlang.org) | 5 | Full type-safety across the codebase |

### Canvas & Visualization
| Technology | Version | Purpose |
|---|---|---|
| [@xyflow/react](https://reactflow.dev) | 12 | Infinite canvas, node/edge rendering, handle-based connections |

### State Management
| Technology | Version | Purpose |
|---|---|---|
| [Zustand](https://zustand-demo.pmnd.rs) | 5 | Global schema store with `persist` middleware for LocalStorage |
| [nanoid](https://github.com/ai/nanoid) | 5 | Collision-resistant IDs for tables, columns, relationships |

### Styling & Animation
| Technology | Version | Purpose |
|---|---|---|
| [Tailwind CSS](https://tailwindcss.com) | 4 | Utility-first styling (inline classes, no external CSS) |
| [Framer Motion](https://www.framer.com/motion/) | 12 | Page animations, scroll-triggered reveals, hover effects |
| [Lucide React](https://lucide.dev) | 0.574 | Icon system |

### Code Display
| Technology | Version | Purpose |
|---|---|---|
| [Shiki](https://shiki.style) | 3 | Syntax-highlighted code output in the export modal |

### Utilities
| Technology | Version | Purpose |
|---|---|---|
| [clsx](https://github.com/lukeed/clsx) | 2 | Conditional class name merging |
| [tailwind-merge](https://github.com/dcastil/tailwind-merge) | 3 | Deduplication of conflicting Tailwind classes |

---

## 📁 Project Structure

```
antigravitydb/
├── src/
│   ├── app/
│   │   ├── dashboard/
│   │   │   ├── page.tsx              # Dashboard — project list
│   │   │   └── [id]/
│   │   │       └── page.tsx          # Schema editor — canvas + panels
│   │   ├── globals.css               # Global CSS tokens
│   │   ├── layout.tsx                # Root layout
│   │   └── page.tsx                  # Landing page
│   │
│   ├── components/
│   │   ├── canvas/
│   │   │   └── TableNode.tsx         # ReactFlow custom node (table card)
│   │   ├── landing/
│   │   │   ├── Hero.tsx              # Hero section
│   │   │   ├── TrustBar.tsx          # Scrolling brand marquee
│   │   │   ├── Features.tsx          # Bento features grid
│   │   │   ├── Interstitial.tsx      # "It's like Figma for databases"
│   │   │   ├── Workflow.tsx          # 3-step how it works
│   │   │   ├── FAQ.tsx               # Accordion FAQ + contributors
│   │   │   └── Footer.tsx            # Site footer
│   │   ├── panels/
│   │   │   ├── ExportModal.tsx       # Export code viewer
│   │   │   └── ImportSchemaModal.tsx # SQL DDL import modal
│   │   ├── sidebar/
│   │   │   └── TableModal.tsx        # Create/edit table modal
│   │   └── ui/
│   │       ├── Button.tsx            # Button primitive
│   │       └── Modal.tsx             # Modal primitive
│   │
│   ├── hooks/
│   │   └── useHydration.ts           # SSR hydration guard for Zustand
│   │
│   ├── lib/
│   │   ├── generators/
│   │   │   ├── sql.ts                # PostgreSQL, MySQL, SQLite, Prisma generators
│   │   │   ├── orm.ts                # Drizzle ORM, Convex generators
│   │   │   ├── nosql.ts              # MongoDB, Redis generators
│   │   │   └── types.ts              # TypeScript interface generator
│   │   └── parsers/
│   │       └── sql.ts                # DDL parser — CREATE TABLE → internal schema
│   │
│   ├── store/
│   │   └── useSchemaStore.ts         # Zustand store — projects, tables, relationships
│   │
│   └── types/
│       └── schema.ts                 # TypeScript types — Project, Table, Column, Relationship
│
├── public/                           # Static assets
├── package.json
├── tsconfig.json
├── next.config.ts
└── tailwind.config.ts
```

---

## 🗃️ Data Model

Everything is stored in `localStorage` under the key `antigravity-storage` as a serialized Zustand state.

```typescript
interface Project {
  id: string;         // nanoid
  name: string;
  createdAt: string;  // ISO string
  updatedAt: string;
  schema: {
    tables: Table[];
    relationships: Relationship[];
  };
}

interface Table {
  id: string;
  name: string;
  description?: string;
  columns: Column[];
  position: { x: number; y: number }; // ReactFlow canvas position
}

interface Column {
  id: string;
  name: string;
  type: DataType; // 'string' | 'int' | 'float' | 'boolean' | 'datetime' | 'json' | 'uuid' | 'text' | 'decimal' | 'timestamp'
  isPrimary: boolean;
  isUnique: boolean;
  isNullable: boolean;
  isArray: boolean;
  defaultValue?: string;
}

interface Relationship {
  id: string;
  sourceTableId: string;
  sourceColumnId: string;
  targetTableId: string;
  targetColumnId: string;
  type: '1:1' | '1:N' | 'N:M';
}
```

---

## ⚙️ Getting Started

### Prerequisites
- Node.js ≥ 18
- npm / yarn / pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/ebhay/antigravitydb.git
cd antigravitydb

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

---

## 🗺️ How It Works

### 1. Canvas Engine — React Flow
The schema canvas is powered by `@xyflow/react`. Each database table is rendered as a custom `TableNode` component. Columns are mapped as connection handles — dragging from one column handle to another creates a `Relationship` edge and calls `addRelationship()` in the Zustand store.

### 2. State — Zustand + LocalStorage
The entire project state lives in a single Zustand store (`useSchemaStore`). The `persist` middleware serializes the state to `localStorage` on every mutation, so all schemas survive page refreshes with zero backend.

### 3. Code Generators
Each generator receives the full `Project` object and walks `schema.tables` + `schema.relationships` to emit formatted code:
- **SQL generators** build `CREATE TABLE` blocks per table, then emit FK constraints (either inline or as `ALTER TABLE` statements)
- **ORM generators** use an FK map (`columnId → { targetTable, targetColumn }`) to annotate individual column definitions with relation metadata
- **Type generators** produce structural types with typed FK references

### 4. SQL Parser
The import parser (`lib/parsers/sql.ts`) uses a two-pass character-by-character algorithm:
- **Pass 1**: extracts `CREATE TABLE` blocks by counting parenthesis depth — correctly handles nested expressions like `DEFAULT gen_random_uuid()`
- **Pass 2**: scans each column line for `REFERENCES` (inline) and `FOREIGN KEY ... REFERENCES` (explicit) to build relationships

### 5. Landing Page
Built with Next.js App Router, Framer Motion scroll animations, and fully inline Tailwind CSS. No external CSS classes — every style is a Tailwind utility applied directly on the element.

---

## 🧩 Supported SQL Type Mapping

| Internal Type | PostgreSQL | MySQL | SQLite | Prisma | Drizzle | TypeScript |
|---|---|---|---|---|---|---|
| `string` | `VARCHAR(255)` | `VARCHAR(255)` | `TEXT` | `String` | `varchar` | `string` |
| `text` | `TEXT` | `TEXT` | `TEXT` | `String` | `text` | `string` |
| `int` | `INTEGER` | `INT` | `INTEGER` | `Int` | `integer` | `number` |
| `float` | `DOUBLE PRECISION` | `FLOAT` | `REAL` | `Float` | `doublePrecision` | `number` |
| `decimal` | `DECIMAL` | `DECIMAL(10,2)` | `REAL` | `Decimal` | `decimal` | `number` |
| `boolean` | `BOOLEAN` | `TINYINT(1)` | `INTEGER` | `Boolean` | `boolean` | `boolean` |
| `uuid` | `UUID` | `VARCHAR(36)` | `TEXT` | `String` | `uuid` | `string` |
| `datetime` | `TIMESTAMP` | `DATETIME` | `TEXT` | `DateTime` | `timestamp` | `Date` |
| `timestamp` | `TIMESTAMPTZ` | `TIMESTAMP` | `TEXT` | `DateTime` | `timestamp` | `Date` |
| `json` | `JSONB` | `JSON` | `TEXT` | `Json` | `jsonb` | `unknown` |

---

## 👥 Contributors

Built with ❤️ by:

| | Name | GitHub |
|---|---|---|
| <img src="https://github.com/ebhay.png" width="32" height="32" style="border-radius:50%" /> | Abhay | [@ebhay](https://github.com/ebhay) |
| <img src="https://github.com/adarshabhishek.png" width="32" height="32" style="border-radius:50%" /> | Adarsh | [@adarshabhishek](https://github.com/adarshabhishek) |
| <img src="https://github.com/Sthakur729.png" width="32" height="32" style="border-radius:50%" /> | Sthakur | [@Sthakur729](https://github.com/Sthakur729) |
| <img src="https://github.com/soumyajit069.png" width="32" height="32" style="border-radius:50%" /> | Soumyajit | [@soumyajit069](https://github.com/soumyajit069) |
| <img src="https://github.com/itsabhinavism.png" width="32" height="32" style="border-radius:50%" /> | Abhinav | [@itsabhinavism](https://github.com/itsabhinavism) |
| <img src="https://github.com/ALOK0078.png" width="32" height="32" style="border-radius:50%" /> | Alok | [@ALOK0078](https://github.com/ALOK0078) |

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2026 Antigravity Projects

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```

---

<div align="center">

**[⭐ Star this repo](https://github.com/ebhay/Antigravity.db)** if Antigravity.db saved you time.

Made with ❤️ and zero databases.

</div>
