# @partnersmg/design-system

Shared PMG brand: the "PMG 2026 Effervescent Theme" orange brand ramp, Inter
as the web font, and the PMG logo mark. One source of truth, versioned, so
every internal app can pick up a brand update on its own schedule instead of
drifting out of sync or getting broken by someone else's change.

Source of truth for the values: Constellation's `src/index.css`, extracted
here as v0.1.0.

## What's here

- `tokens.css` — plain CSS custom properties: the brand-50–900 ramp, the
  font stack, and a `--pmg-color-accent` / `--pmg-color-accent-soft` pair
  that swaps to lighter values under `prefers-color-scheme: dark` for apps
  with a light/dark theme. No build step, no framework assumed. Any app can
  `@import` or `<link>` it directly.
- `theme.css` — the brand-50–900 ramp as a *static* Tailwind v4 `@theme`
  block, for light-only Tailwind apps. Produces utilities like `bg-brand-500`.
  Doesn't include the accent pair — a static `@theme` can't react to color
  scheme (see "Dark-mode-aware apps" below for that).
- `font.css` — the Inter Google Fonts `@import`, kept separate from
  `theme.css` on purpose (see "Import order" below). Next.js apps don't use
  this file — see their own section below.
- `assets/pmg-logo.png` — the logo mark.

Keep `tokens.css` and `theme.css` in sync by hand — Tailwind's `@theme`
can't read custom properties from another file at build time, so a token
change means editing both.

## Versioning

This isn't published to npm — apps depend on a **git tag**, not `main`, so a
change here never breaks six apps at once. To ship an update:

1. Edit `tokens.css` / `theme.css` / `font.css` / `assets/` here.
2. Bump `version` in `package.json` (semver).
3. Commit, then tag: `git tag vX.Y.Z && git push --tags`.
4. In each app you want on the new version, bump the version in the
   dependency string below and reinstall. Nothing updates automatically.

## Consuming it — Vite + Tailwind v4 apps, light-only

Apps on the Constellation / Time in a Bottle stack (Vite + React + Tailwind
v4, no dark mode): Constellation, Time in a Bottle.

```jsonc
// package.json
"dependencies": {
  "@partnersmg/design-system": "github:partnersmg/pmg-design-system#v0.2.0"
}
```

```css
/* src/index.css */
@import "@partnersmg/design-system/font.css";
@import "tailwindcss";
@import "@partnersmg/design-system/theme.css";
```

### Import order matters

`font.css` must come first, before `"tailwindcss"`. CSS requires every
`@import` to precede all other rules in the final stylesheet; once nested
inside another file's `@import`, a font import placed *after* Tailwind ends
up after Tailwind's expanded rules in the output, which browsers reject.
Putting the lone `@import url(...)` in its own file and importing it first
keeps it first no matter what it's nested inside.

```ts
// wherever the logo is imported
import pmgLogo from '@partnersmg/design-system/assets/pmg-logo.png'
```

## Consuming it — Next.js apps with a light/dark theme

BrandCop is the model for this: a bespoke CSS-variable theme (`--background`,
`--surface`, `--accent`, etc.) swapped under `prefers-color-scheme: dark`,
fed into Tailwind via `@theme inline` so the utilities stay reactive. Two
differences from the Vite apps above:

- **Font:** don't use `font.css` — it's a render-blocking `<link>`-style
  import, and Next.js apps already get a better mechanism for free.
  Use `next/font/google` with Inter instead:

  ```ts
  // app/layout.tsx
  import { Inter } from "next/font/google";
  const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
  // then: className={inter.variable}, and --font-sans: var(--font-inter)
  ```

- **Accent color:** point the app's own `--accent` / `--accent-soft`
  variables at `--pmg-color-accent` / `--pmg-color-accent-soft` from
  `tokens.css`, inside *both* the light `:root` block and the app's existing
  dark-mode media query, so dark mode keeps working:

  ```css
  /* globals.css */
  @import "tailwindcss";
  @import "@partnersmg/design-system/tokens.css";

  :root {
    --accent: var(--pmg-color-accent);
    --accent-soft: var(--pmg-color-accent-soft);
    /* ...the app's own --background / --surface / etc. stay as they are */
  }

  @theme inline {
    --color-accent: var(--accent);
    --color-accent-soft: var(--accent-soft);
    --font-sans: var(--font-inter);
  }

  @media (prefers-color-scheme: dark) {
    :root {
      /* --pmg-color-accent / -soft already resolve to their dark values
         here automatically — nothing else to override for the brand. */
    }
  }
  ```

  The brand-50–900 ramp itself doesn't need dark variants (it's used as a
  static scale by the light-only apps), but the two semantic tokens above
  do, and `tokens.css` already handles that internally.

- **Logo:** `import pmgLogo from '@partnersmg/design-system/assets/pmg-logo.png'`
  works, but — at least under Turbopack, confirmed in BrandCop — it
  resolves to a **plain URL string**, not the `StaticImageData` object
  Next's own type declarations promise for every `.png` import (that's
  true for a same-repo image, not for one vendored from `node_modules`
  apparently). So use the import directly as the `src`, not `pmgLogo.src`
  — that silently renders no image at all, with no error anywhere. Example:
  `<img src={pmgLogo as unknown as string} alt="" className="h-6 w-6" />`.

## Consuming it — everything else

Not every PMG app is on this stack, so there's no single install step for
all six:

- **Mission Control** (static HTML/JS, no npm): copy `tokens.css` in
  directly, or hand-port the hex values into its own CSS — there's no
  package manager step to hook into.
- **GreenLight Approvals App** (Google Apps Script): Apps Script serves its
  own HTML/CSS with no npm access either. Paste the custom properties from
  `tokens.css` into a `<style>` block in the `.html` file.
- **Redirect Mapper** (Python/Streamlit): Streamlit themes through
  `.streamlit/config.toml`, not CSS. Use the hex values from `tokens.css` as
  the `primaryColor` / etc. there.

For these, treat this repo as the reference copy to port values from by
hand when rebranding, not as a live dependency. If one of them grows a real
build step later, it can move into the Tailwind-app section above.

## Adding components later

v0.1.0 is tokens and the logo only. If shared React components (buttons,
cards, nav chrome) are worth extracting later, add them here as additional
entry points under `files` in `package.json`, and bump a minor/major version
per semver.
