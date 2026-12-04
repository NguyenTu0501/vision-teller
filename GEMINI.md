# Project Rules & Context — Visual Learning Studio

## Project Vision
An interactive web platform helping students deeply understand computer science and software engineering concepts—including **Web Architecture, API Lifecycles, Networking, Operating Systems, Databases, and Data Structures & Algorithms (DSA)**—through step-by-step browser animations.

## Localization Policy
- **Bilingual UI & Content (`en` | `vi`):** Every user-facing string in the application shell and inside every visualization module (titles, descriptions, node labels, step explanations) MUST support both **English (`en`)** and **Vietnamese (`vi`)** via `LocalizedText`.
- **Documentation Language:** All Markdown documentation, rules, workflows, and agent skills (`.md` files) MUST be written in **English**.

## Tech Stack
- **Framework:** React 18, TypeScript (strict mode), Vite.
- **Animation & Rendering:** Framer Motion (layout & packet/node transitions), SVG (architecture diagrams, network flows, graphs), HTML5 Canvas (simulations).
- **Icons:** Lucide React.
- **Architecture:** Domain-Grouped Plugin Registry + Deterministic Snapshot Timeline (`generateSteps(params) => Step[]`).

## Core Commands
- Start dev server: `npm run dev`
- Typecheck: `npx tsc --noEmit`
- Production build: `npm run build`

## Mandatory Workflow for Agent
1. Before creating a new visualization, ALWAYS read `.ai/ARCHITECTURE.md` and `.ai/VISUALIZATION_SPEC.md`.
2. Package each new visualization self-contained inside `src/visualizations/<domain>/<slug>/` and register it in `src/visualizations/registry.ts`.
3. Never embed simulation logic or `setTimeout` chains inside React components. Keep step generation in a pure TypeScript `engine.ts` function.
4. Provide both `en` and `vi` strings for every `LocalizedText` field. TypeScript will enforce this at compile time.
5. Never use `any` in TypeScript. Run `npx tsc --noEmit` after changes to verify zero type errors.
