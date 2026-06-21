# AGENTS.md

## Commands

- `npm run dev` — Vite dev server (default port 5173)
- `npm run build` — `tsc` then `vite build` (typecheck runs first; build fails if types are wrong)
- `npm run preview` — Preview production build from `dist/`
- No test suite, no linter, no formatter configured.

## Architecture

Single-page app, zero runtime dependencies. Everything is hand-written TypeScript rendered to `<canvas>`.

**Entrypoint**: `src/main.ts` → `src/app.ts` (App class owns all state and UI wiring)

**Data flow**: `App` creates a `NeuralNetwork`, calls `train()` per epoch in a `requestAnimationFrame` loop, then calls `draw()` which fans out to three canvas renderers:

- `NetworkVisualizer` — neuron graph with weights and activations
- `BoundaryVisualizer` — decision boundary heatmap + data points
- `LossChart` — loss-over-epochs line chart

**Key modules**:

| Path | Role |
|---|---|
| `src/nn/network.ts` | MLP forward/backprop, weight init, `train()`, `predict()` |
| `src/nn/activations.ts` | Activation functions and their derivatives |
| `src/data/datasets.ts` | Procedural dataset generators with noise parameter |
| `src/data/scenarios.ts` | Guided experiment configs + bilingual explanation text |
| `src/i18n/` | `index.ts` (reactive lang switcher), `en.ts`, `zh.ts` |
| `src/viz/` | Three canvas visualizers |
| `src/types.ts` | `ActivationType`, `DatasetType`, `DataPoint` |

**i18n pattern**: `data-i18n` attributes on HTML elements are translated by `applyStaticTranslations()`. Dynamic text uses the `t()` function. Language state is persisted in `localStorage` key `perceptrons-lang`.

## Conventions

- All styling is inline in `index.html` (`<style>` block), not a separate CSS file.
- Canvas renderers handle their own DPR-aware resizing via `resize()` methods.
- `BoundaryVisualizer` uses a dirty flag (`markDirty()`) to avoid recomputing the heatmap every frame — only recomputes every ~3 epochs during training.
- The network output layer always uses sigmoid regardless of the selected activation (which applies to hidden layers only).
- Loss is binary cross-entropy, computed inside `backward()`.
- Dataset normalization happens inside `generateDataset()` — all points are scaled to roughly [-1.8, 1.8].

## Gotchas

- `npm run build` runs `tsc` first — type errors will block the Vite build.
- No tests exist. If adding tests, place them alongside source or in a `tests/` directory and add a test script to `package.json`.
- The `images/` directory contains a screenshot used in `README.md`.
- `vite.config.ts` sets `base: './'` for relative asset paths (needed for static deployment without a server root).