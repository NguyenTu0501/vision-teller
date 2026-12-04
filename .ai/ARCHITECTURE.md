# System Architecture — Visual Learning Studio

## Design Philosophy
Visual Learning Studio is engineered to scale across **dozens of Computer Science and Web Engineering topics** without coupling simulation logic to UI playback controls.

## Core Layers
1. **Localization Layer (`src/core/i18n.tsx`):**
   - Provides global `en` / `vi` state (`Locale`), a `t(LocalizedText)` helper, and translated workspace strings.
   - TypeScript enforces that every visualization defines both English and Vietnamese strings.
2. **Deterministic Snapshot Engine (`engine.ts` per module):**
   - Given `params`, `generateSteps(params)` computes an immutable array `Step[]`.
   - Each `Step` captures the exact visual state at point `t` (active nodes, moving network packets, payload contents, array positions, highlighted lines).
   - Enables instant forward/backward stepping, scrubbing, and speed adjustments without timer drift.
3. **Unified Simulation Workspace (`src/components/SimulationWorkspace.tsx`):**
   - Renders header, scenario controls, visual stage, bilingual step narration box, step timeline scrubber, and playback controls (`Play`, `Pause`, `Step Back`, `Step Forward`, `Reset`, `Speed`).
4. **Domain-Categorized Registry (`src/visualizations/registry.ts`):**
   - Central catalog indexing modules across `web`, `networking`, `algorithms`, `os`, and `database`.
