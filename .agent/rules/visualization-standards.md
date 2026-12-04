---
trigger: glob
glob: src/visualizations/**/*
---
# Visualization Module Standards
Every module inside `src/visualizations/<domain>/<slug>/` must follow this 4-part structure (plus optional `Controls.tsx`):
1. `types.ts`: Defines `Params` (interactive student inputs) and `Step extends BaseStep` (frame snapshot state).
2. `engine.ts`: Pure function `generateSteps(params): Step[]` producing rich step-by-step snapshots with bilingual `title` and `explanation`.
3. `Renderer.tsx`: Declarative visual stage rendering `step: Step` using Framer Motion, SVG diagrams, or Canvas. Choose the visual metaphor best suited to the domain:
   - **Web / Networking / OS / Database Flows:** Always use `NodeFlowDiagram` (`src/components/diagrams/NodeFlowDiagram.tsx`) to render a 2D Node-and-Arrow Architecture Diagram with directional SVG edges, curved bidirectional paths, animated stroke flow, and a traveling packet pill, plus a live JSON/HTTP/DOM inspector. Do not use flat horizontal card rows for architecture or packet-flow topics.
   - **Algorithms / Data Structures:** Array bars, trees, graphs, pointers, and memory cells.
4. `index.ts`: Exports the `VisualizationModule` metadata and wires `generateSteps`, `Renderer`, and optional `Controls`.
