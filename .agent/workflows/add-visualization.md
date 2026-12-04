---
description: Standard workflow to add a new interactive visualization module for any CS/Web topic
---
# Add New Visualization Workflow

1. **Review Specs:** Read `.ai/VISUALIZATION_SPEC.md` and `.ai/ARCHITECTURE.md`.
2. **Choose Domain Folder:** Place the module under `src/visualizations/<domain>/<slug>/` where `<domain>` is one of `web`, `networking`, `algorithms`, `os`, or `database`.
3. **Create Module Files:**
   - `types.ts`
   - `engine.ts` (include both `en` and `vi` for every step title and explanation)
   - `Renderer.tsx` (use Framer Motion and/or SVG for smooth state transitions)
   - `Controls.tsx` (optional interactive scenario/parameter selector for students)
   - `index.ts`
4. **Register Module:** Import and add the module to `VISUALIZATION_REGISTRY` in `src/visualizations/registry.ts`.
5. **Update Catalog:** Add an entry to `.ai/CATALOG.md`.
6. **Verify:** Run `npx tsc --noEmit && npm run build` to ensure zero TypeScript or bundling errors.
