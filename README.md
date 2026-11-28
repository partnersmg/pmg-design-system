# @partnersmg/design-system

Shared PMG brand: the "PMG 2026 Effervescent Theme" orange brand ramp, Inter
as the web font, and the PMG logo mark. One source of truth, versioned, so
every internal app can pick up a brand update on its own schedule instead of
drifting out of sync or getting broken by someone else's change.

Source of truth for the values: Constellation's `src/index.css`, extracted
here as v0.1.0.

## What's here

- `tokens.css` — plain CSS custom properties (`--pmg-color-brand-500`, etc.)
  and the font stack. No build step, no framework assumed. Any app can
  `@import` or `<link>` it directly.
- `theme.css` — the same color values as a Tailwind v4 `@theme` block, for
  apps built on Tailwind. Produces utilities like `bg-brand-500`.
- `font.css` — the Inter Google Fonts `@import`, kept separate from
  `theme.css` on purpose (see "Import order" below).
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

## Consuming it — Tailwind v4 apps (Vite/React stack)

Apps on the Constellation / Time in a Bottle stack (Vite + React + Tailwind
v4): Constellation, Time in a Bottle, BrandCop.

```jsonc
// package.json
"dependencies": {
  "@partnersmg/design-system": "github:partnersmg/pmg-design-system#v0.1.1"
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
