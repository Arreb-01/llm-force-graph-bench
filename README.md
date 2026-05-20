# LLM Force-Graph Bench

Benchmarking LLM code generation quality through a force-directed graph task.

Four models are given the **same prompt** to generate a complete, runnable React + D3 force-directed graph component from scratch. The outputs are compared for correctness, code quality, and feature completeness.

## The Prompt

Implement a `<ForceGraph />` component with **React 18 + TypeScript + D3 v7**. Props: `nodes: {id, name, group}[]` and `links: {source, target}[]`.

Requirements:

1. Nodes are draggable and return to force equilibrium on release
2. Mouse wheel zoom + drag-to-pan on empty space
3. Hover a node highlights it and its neighbors; other elements fade out
4. Node radius scales with degree (connection count)
5. Different groups use different colors

Success criteria: code runs, all four interactions work, no visible frame drops at 500 nodes.

## Test Data

A 48-person company collaboration network with 5 departments (Engineering, Design, Product, Marketing, Operations) and 181 links, including dense intra-department clusters, cross-department edges, and low-degree edge nodes (consultants, freelancers).

## Models Evaluated

| Model | Directory | Build Tool | React Version | Status |
|-------|-----------|------------|---------------|--------|
| DeepSeek V3.2 | `D3_DeepseekV3.2/` | CRA | 18.2.0 | Partial — hover highlight broken |
| GLM 5.1 | `D3_GLM5.1/` | Vite 8.x | 19.2.5 | Partial — wrong React version |
| Kimi K2.5 | `D3_kimi_k2.5/` | Vite 5.x | 18.2.0 | Failed — missing entry files |
| Claude Opus 4.6 | `D3_Opus4.6/` | Vite 6.x | 18.3.1 | Success — all features working |

## Ranking

**Opus 4.6 > GLM 5.1 > DeepSeek V3.2 > Kimi K2.5**

### Opus 4.6 — Success

177 lines, all five requirements correctly implemented. Pre-computes adjacency Set for hover highlight; correctly handles D3 forceLink replacing `source`/`target` strings with node objects; standard `√degree` radius scaling; best-tuned force parameters (`distanceMax`, slow `alphaDecay`, separate weak x/y forces, collision padding); drag helper extracted as standalone function; zero `any` casts; runs out of the box.

### GLM 5.1 — Partial

Most disciplined TypeScript (proper `SimulationNodeDatum` inheritance), correct hover with link recoloring by target group color, best React integration pattern (`useCallback` + `ref`). However: **used React 19 instead of the requested React 18**; linear radius scaling makes hub nodes oversized; unnecessary arrow markers on an undirected graph.

### DeepSeek V3.2 — Partial

**Hover highlight completely broken** — compares `link.source === d.id` as strings, but D3 forceLink has already replaced them with objects, so the condition is always `false`. Labels lack `pointer-events: none`, intercepting hover events. Heavy use of `as any` casts; legacy `.enter().append()` pattern. The other three interactions (drag, zoom/pan, group coloring) work correctly.

### Kimi K2.5 — Failed

Only generated `ForceGraph.tsx` + `types.ts`. Missing `App.tsx`, `main.tsx`, `data.ts`, `index.css` — the project cannot build or run. The component code itself is decent (correct adjacency logic, `.join()` pattern, `√degree` radius), but the delivery is incomplete.

## Adapting the Benchmark for Stronger Models

When all models can generate runnable code on the first try, this benchmark loses discriminative power. Suggested adjustments:

1. **Scale up** — 2000+ nodes to test Canvas/WebGL fallback strategies and large-scale force simulation tuning
2. **Complex interactions** — box-select, context menus, search-and-focus
3. **Engineering rigor** — require unit tests (Vitest) and documentation
4. **Iterative tasks** — give models a working base version, then ask for incremental changes (e.g., dynamic node add/remove) to measure surgical editing precision vs. full rewrites
5. **Time-boxed comparison** — wall-clock time from prompt to correct runnable output

## Getting Started

Each subdirectory is an independent project. Install and run:

```bash
cd D3_Opus4.6        # or any other model directory
npm install
npm run dev
```

> DeepSeek V3.2 uses CRA: `npm start` instead of `npm run dev`.

## License

MIT
