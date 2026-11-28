# Changelog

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
