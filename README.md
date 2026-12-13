<div align="center">

# Assets Studio

**Turn gameplay screenshots and game design docs into style-locked, QA-verified 3D-prep and 2D-direct game asset packs.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react)](https://react.dev/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-Private%20%2F%20Open%20Source-0EA5E9?style=flat-square)](#)

<br />

<img src="docs/images/hero-pipeline.jpg" alt="Assets Studio — From Gameplay ROI to Style-Locked 3D Reference" width="100%" />

</div>

---

## Why Assets Studio?

Generating individual game assets from concept screenshots usually breaks down in three places: **style drift** across props, **dirty backgrounds/fog** bleeding from the map into isolated renders, and **flat 2D cutouts** that fail in Image-to-3D tools (Meshy, Tripo, Hunyuan3D).

**Assets Studio** solves this with a structured, end-to-end production pipeline:

1. **Mark & Analyze ROIs** on gameplay screenshots using Rectangle (`R`) or Polygonal Lasso (`L`) selection. Vision AI extracts the asset spec, **3D Depth Plan**, and **Crop Exclusions** (fog, fences, neighboring props to strip).
2. **Lock Your Art Bible** compiled from your design documents, reference screenshots, or screenshots alone — enforcing palette, lighting, shader rules, and negative constraints.
3. **Generate Clean References & Sibling Variants** in a full-width **Asset Workbench** with deterministic `sharp` cutout isolation, Pass/Fail Technical Art Gates, revision history, and 4-view orthographic turnarounds.
4. **Export a Game-Ready `.zip` Pack** containing every approved variant, transparent RGBA PNG cutout, 4-view turnaround sheet, and `manifest.json`.

---

## Core Modules

| Module | Route | What It Does |
| --- | --- | --- |
| **Game Design Docs** | `/projects/[id]/documets` | AppFlowy-style Tiptap v3 block editor with slash commands, tables, callouts, toggles, and 9 production templates (`GDD`, `ADD`, `TAD`, `WDD`, `NDD`, `CDD`, `LDD`, `UI-UX`, `ARD`). |
| **Art Bible & Style Lock** | `/projects/[id]/art-bible` | Compiles docs and/or screenshots into a structured Art Bible with sampled hex palette, 3D-Prep & 2D-Direct rules, and pinned Style/Material Anchors. |
| **Assets Studio Canvas** | `/projects/[id]/studio` | Fabric.js ROI canvas with Rectangle & Polygonal Lasso tools, single/batch Vision ROI analysis, asset locking, and focused spec inspector. |
| **Asset Workbench** | Modal inside Studio | Full-width 2-column studio with `Hero`, `Cutout`, `4-View`, and side-by-side `Compare ROI` views, Game Variants shelf, Revision timeline, and Pass/Fail QA gate. |
| **Blueprint Graph** | `/projects/[id]/studio/blueprint` | Interactive `@xyflow/react` dependency and scene-assembly graph linking reference screens, assets, and sub-parts. |
| **Workspace Settings** | `/settings` | Configure Gemini API key, text & image models, output resolution (`1K` / `2K` / `4K`), Vision QA thresholds, and light/dark theme. |

---

## 3-Mode Generation & Pass/Fail Technical Art Gates

<div align="center">
  <img src="docs/images/variants-qa-gates.jpg" alt="Game Variants and Hybrid Pass/Fail Technical Art Gates" width="100%" />
</div>

- **Clean Base Generation (`Variant A`):** Strips map fog, ground planes, and neighboring props using the extracted `cropExclusions` and `depthPlan`, pairing the ROI crop with your Art Bible & Neutral 3D Shader Anchor.
- **Distinct Game Variants (`Variant B / C / ...`):** Conditioned directly on the **clean approved `Variant A`** render (never re-injecting the noisy gameplay crop) so sibling variants share identical style and scale while varying silhouette and branching.
- **Revision History (`R1 → R2 → R3`):** Regenerations and visual refinements stay neatly versioned inside the active Game Variant so you can compare or restore any iteration without cluttering your variant list.
- **Hybrid Pixel + Vision QA Gate:**
  - **Layer 1 (Zero-Cost `sharp` Pixel Gate):** Measures border uniformity, silhouette edge-haze ratio, detached floating debris, edge clipping, and hero fill ratio (~85%).
  - **Layer 2 (5-Gate Vision Checklist):** Evaluates `Isolation & Backdrop`, `True 3D Volume`, `Geometry Integrity`, `Style & Material Lock`, and `Asset Fidelity` as explicit `PASS` / `WARN` / `FAIL` checks — any `FAIL` immediately rejects the render and triggers a targeted fix.

---

## Game-Ready Asset Pack Export

<div align="center">
  <img src="docs/images/export-pack.jpg" alt="Game-Ready Asset Pack Export" width="100%" />
</div>

Export the entire project (`GET /api/projects/[id]/export`) as a clean `.zip` archive built with a zero-dependency archiver:

- **All Game Variants** (`_var1`, `_var2`, ...) normalized onto exact `#E5E7EB` / `#FFFFFF` backdrops at ~85% hero fill
- **Transparent RGBA Cutouts** with feathered edges and enclosed-hole cleanup
- **4-View Orthographic Turnarounds** (`Front`, `Right`, `Back`, `Left`) for multi-view 3D reconstruction
- **`manifest.json` + ARD Markdown Table** containing logical dimensions (`m`), complexity, pivot, grid snap, and compiled prompts

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **UI & Styling:** Tailwind CSS v4, Base UI + `shadcn/ui`, Lucide Icons
- **Canvas & Editors:** Fabric.js v7, Tiptap v3, React DnD v16, `@xyflow/react` v13
- **Database:** PostgreSQL 17 + Prisma 7 (`@prisma/adapter-pg`)
- **Image Processing & AI:** `sharp` (cutouts, framing, pixel QA) + Google Gemini API

---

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

---

## Scripts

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

---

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
docs/
  images/               # README illustrations
lib/
  image-pipeline.ts     # Deterministic sharp cutouts, framing, and pixel QA metrics
  prisma.ts             # Versioned PrismaClient singleton
  settings.ts           # WorkspaceSettings helper
  storage.ts            # Local .data/uploads file storage
  zip.ts                # Zero-dependency ZIP archive builder
prisma/
  schema.prisma         # PostgreSQL data model
```
