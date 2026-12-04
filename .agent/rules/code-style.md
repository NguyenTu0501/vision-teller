---
trigger: always_on
---
# TypeScript & Code Style Rules
- **Strict Typing:** Never use `any`. Define explicit `Params` and `Step` interfaces for every visualization module.
- **Pure Simulation Engines:** `generateSteps(params) => Step[]` must be a deterministic pure function with zero React hooks or DOM dependencies so step backward/forward scrubbing works instantaneously.
- **Component Modularity:** Keep UI and Renderer files concise (under 200 lines). Extract reusable diagram primitives (nodes, animated packets, code/payload inspectors) into `src/components/diagrams/` when shared across modules.
