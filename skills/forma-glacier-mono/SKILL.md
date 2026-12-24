---
name: forma-glacier-mono
description: Build or review React 19 and TypeScript interfaces using Forma Glacier & Mono, Tailwind CSS v4, flat sculpted geometry, theme tokens, native dialogs and reward components. Use for Forma component selection, composition, styling and motion audits.
---

# Forma Glacier & Mono

Start with [components](references/components.md) and [composition recipes](references/patterns.md). Reuse public exports from src/components/forma/index.ts. Load src/styles/globals.css once at the app entry. Check required props against the local interface before writing JSX.

## Design laws

- Keep depth at **0px**. No decorative box-shadow, drop shadows, gradients or backdrop-blur. Separate regions with spacing, solid surface steps and semantic borders. Preserve visible focus outlines.
- Use [semantic tokens](references/tokens.md) exclusively. Put both `data-accent` (glacier or mono) and `data-theme` (light or dark) on the same html element. Use `useFormaTheme` once at the root to persist selections. Check glacier/light, glacier/dark, mono/light and mono/dark. Reserve promo, gold, violet and mint for campaigns and rewards. Pair each solid with its -fg and use -soft for quiet fills.
- Keep nested curves concentric with `R_out = R_in + gap`. For a 28px card with 12px inset use 16px inside. Include the border in the measured gap.
- For inverted corners enforce `F <= H - R_bay`. Subtract the bay radius from available height before choosing the fillet. If negative, enlarge the bay height or shrink its radius. Check narrow widths and long labels for path crossings.
- Respect `prefers-reduced-motion`. Start static and guard animation and transitions with `motion-safe:` or `@media (prefers-reduced-motion: no-preference)`. Use `--ease-atelier` for surface changes, `--ease-out-expo` for entrances and `--ease-spring` for small playful feedback. Avoid transition-all. Unguarded transition-colors competes with motion-safe:transition-transform. Use a single `motion-safe:transition-[color,background-color,transform]`.
- Use FlatDrawer, FlatSheet, FlatModal or FlatConfirmDialog for native `<dialog>` behavior. Synchronize open state with showModal(), close() and cancel. Provide an accessible title and close action. Test Escape, focus containment and return to the opener.

## MCP workflow

1. Narrow `list_components` by category or use `search_components` with a prop, type or intent. Read `forma://catalog` for the full index.
2. Fetch `get_component` by name. Use includeSource=false for signatures, then inspect the implementation for controlled state, callbacks and accessibility.
3. Query `get_tokens` by section or read `forma://tokens` for raw CSS. Use `list_illustrations` for valid scene JSX. Read `forma://skill` to refresh these rules.
4. Run `audit_forma_code` on literal JSX or CSS and review each suggested fix. Check dynamic classes, geometry, keyboard behavior and all themes manually. Type-check and build the host project.

Without MCP, inspect the barrel, component files and styles directly. Keep new components free of third-party UI dependencies.
