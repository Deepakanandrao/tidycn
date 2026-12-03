# Tidycn

A self-updating, Bootstrap-styled **shadcn/ui GitHub Registry** targeting **Base UI** (`@base-ui/react`) and **Tailwind CSS v4**.

Tidycn transforms upstream `shadcn/ui` Base UI components via `ts-morph` AST transforms, replacing long utility strings in JSX with concise `.tcn-*` component classes inside `@layer components`.

## Install Components from GitHub

```bash
npx shadcn@latest add Deepakanandrao/tidycn/button
npx shadcn@latest add Deepakanandrao/tidycn/card
npx shadcn@latest add Deepakanandrao/tidycn/dialog
```

Each item injects only its own component CSS rules into your Tailwind v4 stylesheet. To install all generated styles as one bundle, add `tidycn-styles`.

## Class Naming, Aliases & Reference

All generated classes use the `tcn-` prefix to prevent collisions with third-party stylesheets. Where Bootstrap and shadcn use different names, Tidycn emits the shadcn-aligned class in JSX and defines both selectors in CSS:

- `variant="destructive"` -> `.tcn-btn-destructive, .tcn-btn-danger`
- `CardContent` -> `.tcn-card-body, .tcn-card-content`
- `Input` -> `.tcn-form-control, .tcn-input`
- `DialogContent` -> `.tcn-modal-content, .tcn-dialog-content`

See the auto-generated tabular reference for all 427 classes and 50 aliases:

- Human-readable Markdown tables: [`CLASSES.md`](./CLASSES.md)
- Machine-readable JSON catalog (for AI tools & editors): [`classes.json`](./classes.json)

## Overriding Styles

All `.tcn-*` rules live in `@layer components`. Standard Tailwind utilities (`@layer utilities`) always win without `!important`.

- **Recommended:** Override variants via React props (`variant`, `size`) or pass Tailwind utilities in `className` (for example, `<Button className="bg-blue-600 text-white hover:bg-blue-700">`).
- **Avoid stacking custom variant classes:** `tailwind-merge` / `cn` does not deduplicate custom `.tcn-*` classes, so do not write `className="tcn-btn-outline tcn-btn-danger"`.

## Workspace Commands

```bash
pnpm run bootstrap:extract   # Extract Bootstrap 5 component/state classes
pnpm run sync                # Fetch upstream Base UI components and run AST transforms
pnpm run typecheck           # Typecheck transformer and playground
pnpm run playground:dev      # Start Vite side-by-side comparison playground
pnpm run playground:build    # Build playground and verify Tailwind v4 compilation
pnpm run registry:validate   # Validate root registry.json against shadcn schema
pnpm run test:install        # Install components into a fresh Vite app and check they are Tidycn's, then build
```
