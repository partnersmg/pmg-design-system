# Changelog

## 0.3.3 — 2026-11-28

- Added `base.css` — a real production bug found live in Time in a Bottle's
  dark mode: a `<select>`/`<input>` styled with only `bg-surface` (no
  explicit `text-*` class) rendered black text on a dark background, since
  nothing set a page-wide foreground color for it to inherit. `base.css`
  sets `html`'s `background`/`color` from the semantic tokens, plus
  `color-scheme` (light/dark, following the same toggle override as
  everything else) so native form-control chrome — a `<select>`'s own
  dropdown popup, `<input type="date">`'s calendar — matches the app's
  actual active theme instead of the OS's. Recommended for every app with
  the toggle; added to the README's import snippets for both stacks.

## 0.3.2 — 2026-11-27

- Added `theme.d.ts`, shipped alongside `theme.js`. Both Constellation and
  Time in a Bottle independently had to hand-write the same ambient module
  declaration (their tsconfigs lack `allowJs`, unlike BrandCop's Next.js
  setup) — shipped here so no future consumer repeats that.

## 0.3.1 — 2026-11-27

- Added `subscribeTheme` to `theme.js`, for `useSyncExternalStore` — found
  while wiring BrandCop's toggle that the obvious `useEffect` + `setState`
  implementation trips the `react-hooks/set-state-in-effect` lint rule, and
  is the wrong tool anyway (theme is external client state that can differ
  from the server snapshot). `setTheme` now also dispatches a
  `pmg-theme-change` event so the same tab's own toggle click is observable,
  not just other tabs' via `storage`.
- Documented the tarball-URL dependency format instead of `github:`
  shorthand — a separate session found the shorthand (and a dev machine's
  own git config) can resolve over SSH even for a public repo, breaking a
  Cloudflare build with no SSH key. See "Dependency format" in the README.

## 0.3.0 — 2026-11-27

- Extended `tokens.css`'s semantic set from just `accent`/`accent-soft` to a
  full theme: `background`, `surface`, `foreground`, `muted`, `line`, plus a
  new `accent-foreground` (what to put on top of an accent background —
  white in light mode, near-black in dark — replacing a literal `text-white`
  so accent buttons work in both modes without Tailwind's `dark:` variant).
  Values are BrandCop's original dark palette, reused as the fleet-wide
  neutral scale.
- Added **manual override** support: the semantic tokens now also react to
  a `data-theme="dark"` / `data-theme="light"` attribute on `<html>`, not
  just `prefers-color-scheme`, so apps can ship a real light/dark toggle
  instead of only following the OS.
- Added `theme-dynamic.css`: the semantic tokens as a Tailwind v4
  `@theme inline` block, so Tailwind apps get `bg-background`,
  `text-foreground`, etc. without hand-writing the mapping (BrandCop's own
  globals.css did this by hand before; now it can import this instead).
- Added `theme.js`: shared vanilla-JS toggle helpers (`getEffectiveTheme`,
  `setTheme`, `toggleTheme`, `initTheme`) so every app uses the same
  localStorage key and attribute convention. See the README's "Dark mode
  toggle" section, including the required inline anti-flash snippet.

## 0.2.0 — 2026-11-27

- Added `--pmg-color-accent` / `--pmg-color-accent-soft` to `tokens.css`: a
  semantic pair that resolves to brand-600/brand-50 in light mode and
  brand-400/a new dark warm tint (`#3a2510`) under
  `prefers-color-scheme: dark`. For apps with a real light/dark theme
  (BrandCop first) that can't use the static brand ramp directly. See the
  README's "Next.js apps with a light/dark theme" section.
- Documented `next/font/google` as the right way to get Inter into a
  Next.js app, instead of `font.css` (which is a render-blocking import,
  the wrong tool once a framework already optimizes fonts).

## 0.1.1 — 2026-11-27

- Fixed: moved the Inter `@import url(...)` out of `theme.css` into its own
  `font.css`. Nested inside another file's `@import`, it was landing after
  Tailwind's expanded rules in the output — invalid CSS (`@import must
  precede all other statements`), caught while wiring up Constellation.
  Consuming apps now import `font.css` first, then `tailwindcss`, then
  `theme.css`.

## 0.1.0 — 2026-11-27

Initial extraction from Constellation's "PMG 2026 Effervescent Theme" work:

- `tokens.css`: Inter font stack, brand-50 through brand-900 orange ramp.
- `theme.css`: the same values as a Tailwind v4 `@theme` block.
- `assets/pmg-logo.png`: the PMG logo mark.
