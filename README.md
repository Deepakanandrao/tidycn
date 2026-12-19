# Tidycn

A shadcn/ui GitHub registry for Base UI (`@base-ui/react`) and Tailwind CSS v4 that replaces the long utility strings in each component with short, Bootstrap-style `.tcn-*` classes.

Tidycn takes the upstream shadcn/ui Base UI components, rewrites them with `ts-morph`, and moves the utilities into `@layer components`. A small destructive button renders with 4 classes (`group/button tcn-btn tcn-btn-destructive tcn-btn-sm`) where upstream renders 41. The component code stays the same apart from class strings and import paths.

Site and live comparisons: [tidycn.com](https://tidycn.com)

## Requirements

- A shadcn/ui project on Base UI. The Radix UI version of shadcn/ui is not supported.
- The Nova, Rhea or Vega preset. Tidycn is generated from shadcn's `base-nova`, `base-rhea` and `base-vega` styles and publishes all three, side by side. Install the style your project uses.
- Tailwind CSS v4 and React 19.

One of these commands creates a new Vite project that meets all three:

```bash
npx shadcn@latest init -t vite -b base -p nova
```

```bash
npx shadcn@latest init -t vite -b base -p rhea
```

```bash
npx shadcn@latest init -t vite -b base -p vega
```

## Install components from GitHub

Nova is the default style. Its components have the plain names:

```bash
npx shadcn@latest add Deepakanandrao/tidycn/button
npx shadcn@latest add Deepakanandrao/tidycn/card
npx shadcn@latest add Deepakanandrao/tidycn/dialog
```

For Rhea or Vega, put `rhea/` or `vega/` in front of the name:

```bash
npx shadcn@latest add Deepakanandrao/tidycn/rhea/button
npx shadcn@latest add Deepakanandrao/tidycn/vega/button
npx shadcn@latest add Deepakanandrao/tidycn/vega/dialog
```

| | Nova | Rhea | Vega |
| --- | --- | --- | --- |
| A component | `Deepakanandrao/tidycn/<name>` | `Deepakanandrao/tidycn/rhea/<name>` | `Deepakanandrao/tidycn/vega/<name>` |
| All rules at once | `Deepakanandrao/tidycn/tidycn-styles` | `Deepakanandrao/tidycn/rhea/tidycn-styles` | `Deepakanandrao/tidycn/vega/tidycn-styles` |
| Files in this repository | `registry/ui`, `registry/styles` | `registry/rhea/ui`, `registry/rhea/styles` | `registry/vega/ui`, `registry/vega/styles` |

All three styles install the same files (`components/ui/button.tsx`) with the same `.tcn-*` class names and the same props. Only the CSS rules behind the class names differ, so use one style in a project.

Each item adds only its own rules to your Tailwind v4 stylesheet. A component that needs another one installs it too, in the same style (`dialog` brings Tidycn's `button`, `rhea/dialog` brings `rhea/button`, `vega/dialog` brings `vega/button`).

`shadcn init` already creates `button.tsx`. When a file exists, the CLI asks before it replaces it. Add `--overwrite` to skip the question.

The commands install the latest release. To stay on one release, add its tag, for example `Deepakanandrao/tidycn/button#v0.2.0`. The component's dependencies then come from the same release.

`tidycn-styles` (Nova), `rhea/tidycn-styles` (Rhea) or `vega/tidycn-styles` (Vega) adds the rules of all 64 components in one step. It is large, because Tailwind keeps every rule in the build whether it is used or not. See [Trade-offs and limits](https://tidycn.com/#/docs/trade-offs).

## Class naming, aliases and reference

All generated classes use the `tcn-` prefix so they cannot collide with third-party stylesheets. Where Bootstrap and shadcn use different names, Tidycn puts the shadcn-aligned class in the JSX and defines both selectors in CSS:

- `variant="destructive"` maps to `.tcn-btn-destructive, .tcn-btn-danger`
- `CardContent` maps to `.tcn-card-body, .tcn-card-content`
- `Input` maps to `.tcn-form-control, .tcn-input`
- `DialogContent` maps to `.tcn-modal-content, .tcn-dialog-content`

The class names are the same in Nova, Rhea and Vega. The full list is generated for each style, with the number of utilities behind every class:

- Markdown tables: [`CLASSES.md`](./CLASSES.md) (Nova), [`registry/rhea/CLASSES.md`](./registry/rhea/CLASSES.md) (Rhea), [`registry/vega/CLASSES.md`](./registry/vega/CLASSES.md) (Vega)
- JSON catalog for tools and editors: [`classes.json`](./classes.json) (Nova), [`registry/rhea/classes.json`](./registry/rhea/classes.json) (Rhea), [`registry/vega/classes.json`](./registry/vega/classes.json) (Vega)

## Overriding styles

All `.tcn-*` rules live in `@layer components`, so Tailwind utilities win without `!important`.

- Choose variants and sizes with the React props (`variant`, `size`).
- Pass Tailwind utilities in `className`, for example `<Button className="bg-blue-600 text-white hover:bg-blue-700">`. A utility replaces the component's value for that property in every state, so include the hover and focus utilities you want.
- Do not pass a second variant class by hand (`className="tcn-btn-outline"`). `cn` cannot merge `.tcn-*` classes, so both variants stay on the element.

## How it is checked

- `pnpm run test:compare` renders every component from upstream and from Tidycn in Chrome and compares the computed styles of each element: light and dark, at rest, with hover, focus and active forced, invalid, disabled, and with menus and dialogs open.
- `pnpm run test:install -- --all` installs all 64 components and the full stylesheet into a fresh Vite project and builds it.

Both run once for each style (`--style rhea` for Rhea, `--style vega` for Vega; each style is compared with its own upstream style) in CI and in the daily upstream sync.

## Branches and releases

Work happens on `dev`. `main` is the released code that the install commands read, and it only moves when a release is cut. See [RELEASING.md](./RELEASING.md).

## Workspace commands

```bash
pnpm run sync                    # Fetch upstream Base UI components (every style) and run the transform
pnpm run typecheck               # Typecheck transformer and playground
pnpm run test                    # Transformer unit tests
pnpm run playground:dev          # Start the site locally
pnpm run playground:build        # Build the site and verify Tailwind v4 compilation
pnpm run registry:validate       # Validate registry.json against the shadcn schema
pnpm run test:install -- --all   # Install every component into a fresh app and build it
pnpm run test:compare            # Compare computed styles with upstream in Chrome
pnpm run test:install -- --all --style rhea   # The same two checks for another style (rhea or vega)
pnpm run test:compare -- --style rhea
TIDYCN_STYLE=rhea pnpm run playground:dev     # The site and its demos in another style (rhea or vega)
pnpm run bootstrap:extract       # Extract Bootstrap 5 component and state class names
```

## Licence and credits

MIT, see [LICENSE](./LICENSE).

The components are derived from [shadcn/ui](https://github.com/shadcn-ui/ui) by shadcn, which is also MIT licensed. Tidycn changes how the styles are delivered. The component design and behaviour are theirs.
