# Assets Studio

An AI-assisted game asset pipeline workspace built with Next.js, PostgreSQL, Prisma, Fabric.js, and Gemini. Mark objects directly on gameplay screenshots, compile a project Art Bible from design docs or screenshots, generate isolated 3D-prep and 2D-direct reference sheets with deterministic + Vision Pass/Fail quality gates, manage game variants and revisions, and export a structured `.zip` asset pack.

## Key Features

- **Project Documents (`/projects/[id]/documets`)** — AppFlowy-inspired block editor built on Tiptap v3 with slash commands, tables, callouts, toggles, and 9 game-production starter templates (`GDD`, `ADD`, `TAD`, `WDD`, `NDD`, `CDD`, `LDD`, `UI-UX`, `ARD`).
- **Art Bible & Style Lock (`/projects/[id]/art-bible`)** — Compiles design documents, reference screenshots, or screenshots alone into an enforceable Art Bible (palette, camera, lighting, 3D-prep/2D-direct rules, negative constraints, and pinned Style/Material Anchors).
- **Assets Studio (`/projects/[id]/studio`)** — Interactive Fabric.js canvas for marking Regions of Interest (ROIs) with Rectangle (`R`) or Polygonal Lasso (`L`) tools, single or batch Vision ROI analysis (extracting specs, 3D Depth Plans, and Crop Exclusions), and asset locking.
- **Full-Width Asset Workbench** — Dedicated studio modal with `Hero`, `Cutout`, `4-View`, and side-by-side `Compare ROI` modes; clean separation between **Game Variants** (`Variant A / B / C` for distinct in-game silhouettes) and **Revisions** (`R1 / R2 / R3` iteration history); plus one-click 4-view orthographic turnarounds.
- **Hybrid Pixel + Vision Technical Art Gate** — Zero-cost `sharp` pixel gate (border uniformity, silhouette edge-haze detection, detached floating debris, edge clipping, fill ratio) combined with a 5-gate Vision checklist (`Isolation & Backdrop`, `True 3D Volume`, `Geometry Integrity`, `Style & Material Lock`, `Asset Fidelity`).
- **Blueprint Graph (`/projects/[id]/studio/blueprint`)** — Interactive `@xyflow/react` dependency and scene-assembly graph linking reference screens, assets, and sub-parts.
- **Asset Pack Export (`GET /api/projects/[id]/export`)** — Zero-dependency `.zip` export bundling all generated variants, transparent RGBA PNG cutouts, 4-view turnarounds, and a `manifest.json`.
- **Workspace Settings (`/settings`)** — Configure your Gemini API key, text/image models, output resolution (`1K` / `2K` / `4K`), QA defaults, and light/dark theme.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **UI:** Tailwind CSS v4, Base UI + `shadcn/ui`, Lucide Icons
- **Canvas & Editors:** Fabric.js v7, Tiptap v3, React DnD v16, `@xyflow/react` v13
- **Database:** PostgreSQL 17 + Prisma 7 (`@prisma/adapter-pg`)
- **Image Processing & AI:** `sharp` (cutouts, hero framing, pixel QA) + Google Gemini API

## Quick Start

### 1. Prerequisites

- [Bun](https://bun.sh/) (or Node.js 20+)
- [Docker & Docker Compose](https://docs.docker.com/compose/) (or a local PostgreSQL 17 instance)
- A Google Gemini API key

### 2. Configure Environment

```bash
cp .env.example .env
```

Default `.env.example`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/assets_studio?schema=public"
GEMINI_API_KEY=""
```

You can set `GEMINI_API_KEY` in `.env` or configure it later inside the app at `/settings`.

### 3. Start PostgreSQL & Push Schema

```bash
docker compose up -d
bun install
bun run db:push
```

### 4. Run the App

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Script | Description |
| --- | --- |
| `bun run dev` | Start Next.js development server |
| `bun run build` | Build production bundle |
| `bun run start` | Start production server |
| `bun run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `bun run lint` | Run ESLint |
| `bun run format` | Format codebase with Prettier |
| `bun run db:generate` | Generate Prisma Client |
| `bun run db:push` | Push Prisma schema to PostgreSQL |
| `bun run db:studio` | Open Prisma Studio |

## Project Structure

```text
app/
  api/                  # REST routes (projects, documents, bible, studio, export, settings)
  projects/             # Projects list, create flow, docs, art-bible, studio, blueprint
  settings/             # Workspace AI & theme settings
components/
  shared/               # Studio canvas, Asset Workbench, Art Bible, Document Editor
  ui/                   # Base UI shadcn/ui primitives
core/
  agents/               # Gemini pipeline agents (Art Bible, ROI autofill, generator, refine, QA)
  models/               # Gemini REST client wrapper
  prompts/              # Structured prompt builders
lib/
  image-pipeline.ts     # Deterministic sharp cutouts, framing, and pixel QA metrics
  prisma.ts             # Versioned PrismaClient singleton
  settings.ts           # WorkspaceSettings helper
  storage.ts            # Local .data/uploads file storage
  zip.ts                # Zero-dependency ZIP archive builder
prisma/
  schema.prisma         # PostgreSQL data model
```
