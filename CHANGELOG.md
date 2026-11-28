# Changelog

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
