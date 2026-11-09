---
name: pnpm workspace config churn
description: Incidental formatting changes from dependency additions in the pnpm workspace.
---

`pnpm --filter <package> add` may rewrite `pnpm-workspace.yaml`, reorder keys, and remove comments while preserving the effective settings.

**Why:** A package addition reserialized the workspace file and obscured its minimum-release-age security notes.

**How to apply:** After adding a dependency, inspect the workspace-config diff and retain only intentional catalog or setting changes; restore explanatory comments and ordering where practical.
