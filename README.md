# FTLUI

**Live demo:** https://kpenfound.github.io/ftlui/

Web components inspired by the starship interface of *FTL: Faster Than Light*: framed hull-plate panels, segmented hull meters, stacked power bars, shield pips and numbered event dialogs.

The components are framework-free custom elements built with [Lit](https://lit.dev). They work in plain HTML, React, Vue, Svelte or Astro.

> Unofficial fan project. Not affiliated with or endorsed by Subset Games. Every visual is drawn with CSS and SVG. No game art, fonts or audio are included.

## Quick start

```bash
pnpm install
pnpm dev        # demo + docs at http://localhost:5173
pnpm build      # library -> dist/ftlui.js, dist/ftlui.standalone.js, dist/tokens.css, dist/types
pnpm build:demo # static demo site -> demo-dist/
```

Use it in a page:

```html
<link href="https://fonts.googleapis.com/css2?family=Jersey+10&family=Pixelify+Sans:wght@400;600&family=VT323&display=swap" rel="stylesheet" />
<script type="module">
  import 'ftlui';
</script>

<ftl-panel heading="Ship Status">
  <ftl-bar label="Hull" value="24" max="30" show-value></ftl-bar>
  <ftl-button slot="footer" variant="primary">Jump</ftl-button>
</ftl-panel>
```

For a page with no bundler or import map, load `dist/ftlui.standalone.js` instead. It is the same module with Lit inlined, so one `<script type="module" src>` is enough.

The components write no inline `style` attributes, and their styles are constructable stylesheets, so they run under a strict `style-src 'self'` content security policy.

Importing `ftlui` registers every element and installs the design tokens on the document. If you need the tokens before JS runs, also import `ftlui/tokens.css`.

## Components

| Element | What it is |
| --- | --- |
| `ftl-panel` | Base window with a folder-tab heading. Variants: `default`, `event`, `danger`, `sunken`. Slots: `actions`, `footer` |
| `ftl-button` | Outline button: amber on hover, filled when pressed. Variants: `primary`, `danger`, `ghost`. Supports `href`, `type="submit"` and `pulse`. A scripted `click()` on the element submits its form and is swallowed while disabled. `aria-label`, `aria-pressed`, `aria-expanded` and `aria-haspopup` on the element reach the control inside. Parts: `control`, `label` |
| `ftl-tabs` / `ftl-tab` / `ftl-tab-panel` | Folder tabs over a framed panel, with arrow-key navigation. `sticky` keeps the strip in view while a long panel scrolls, resting at `--ftl-tabs-sticky-top` |
| `ftl-bar` | Segmented meter. `color="auto"` goes green, then yellow, then red as the value drops |
| `ftl-power` | Stacked capacity bars: powered, ionized, unpowered, damaged. `interactive` lets people click to allocate |
| `ftl-shields` | Shield pips with recharge progress |
| `ftl-resource` | Counter with a glyph (`scrap`, `fuel`, `missiles`, `drones`). Blinks when at or below `low` |
| `ftl-weapon` | Selectable slot card with power pips and a charge meter |
| `ftl-crew` | Avatar, name and health row, with optional selection |
| `ftl-dialog` | Modal event box on a native `<dialog>`. Picking a choice closes it and reports the value |
| `ftl-choice-list` / `ftl-choice` | Numbered options. Keys 1–9 pick one. `variant="special"` shows blue unlocked options, `variant="danger"` red destructive ones |
| `ftl-alert` | Info, success, warning or danger callout. Supports `blink` and `banner` |
| `ftl-tooltip` | Framed tooltip on hover or focus |
| `ftl-badge` | Small caps tag |
| `ftl-icon` | A pixel glyph by `name`: `bolt`, `check`, `close`, `warning`, `shield`, `standby`, `plus`, `grid`, `crew`, `scrap`, `fuel`, `missiles`, `drones`. Takes the text colour and size |
| `ftl-input`, `ftl-checkbox`, `ftl-toggle`, `ftl-slider` | Form-associated controls. They submit, reset and validate with a normal `<form>`, and focusing the element focuses the control inside. `ftl-input multiline autogrow` grows with its text up to `--ftl-input-max-height`, and an `aria-label` on `ftl-input` names its field |
| `ftl-starfield` | Procedural drifting starfield with a nebula wash |

`index.html` has a live example and markup for every element.

## Theming

All colors, fonts and sizes are CSS custom properties (`--ftl-*`) in [`src/styles/tokens.css`](src/styles/tokens.css). Override them anywhere:

```css
:root {
  --ftl-accent: #ff9de2;
  --ftl-radius: 4px;
}
```

Built-in presets: set `data-ftl-theme="nebula" | "crimson" | "verdant" | "ion"` on `<html>` or any container.

## Layout

```
src/
  index.ts            registers elements, installs tokens
  icons.ts            original 16×16 pixel glyphs
  styles/tokens.css   design tokens and theme presets
  styles/shared.ts    shared frame, label and focus styles
  components/*.ts     one file per component family
demo/                 demo-site script and styles (not shipped)
index.html            demo and docs page
```

## License

[Apache License 2.0](LICENSE). The *FTL: Faster Than Light* name belongs to Subset Games and is used only to describe what inspired this project.
