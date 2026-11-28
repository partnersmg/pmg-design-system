# @partnersmg/design-system

Shared PMG brand: the "PMG 2026 Effervescent Theme" orange brand ramp, Inter
as the web font, and the PMG logo mark. One source of truth, versioned, so
every internal app can pick up a brand update on its own schedule instead of
drifting out of sync or getting broken by someone else's change.

Source of truth for the values: Constellation's `src/index.css`, extracted
here as v0.1.0.

## What's here

- `tokens.css` — plain CSS custom properties: the brand-50–900 ramp, the
  font stack, and a semantic set (`--pmg-color-background`, `-surface`,
  `-foreground`, `-muted`, `-line`, `-accent`, `-accent-soft`,
  `-accent-foreground`) that swaps to dark values under
  `prefers-color-scheme: dark` **or** a manual `data-theme="dark"` /
  `data-theme="light"` override — see "Dark mode toggle" below. No build
  step, no framework assumed. Any app can `@import` or `<link>` it directly.
- `theme.css` — the brand-50–900 ramp as a *static* Tailwind v4 `@theme`
  block. Produces utilities like `bg-brand-500`. Doesn't include the
  semantic set — a static `@theme` can't react to color scheme or the
  toggle (that's what `theme-dynamic.css` is for).
- `theme-dynamic.css` — the semantic tokens as a Tailwind v4 `@theme inline`
  block, which *does* stay reactive (it points at the custom property
  instead of copying its value at build time). Produces `bg-background`,
  `bg-surface`, `text-foreground`, `text-muted`, `border-line`, `bg-accent`,
  `text-accent`, `bg-accent-soft`, `text-accent-foreground`, etc. Every
  Tailwind app with a toggle uses this.
- `theme.js` (+ `theme.d.ts`) — plain JS toggle helpers (`getEffectiveTheme`,
  `setTheme`, `toggleTheme`, `initTheme`, `subscribeTheme`), so every app
  uses the same localStorage key and `data-theme` convention. No framework
  dependency. The `.d.ts` is picked up automatically by TypeScript — no
  per-app ambient declaration needed, unless your tsconfig has `allowJs`
  off *and* doesn't resolve sibling `.d.ts` files for some other reason.
- `base.css` — **import this in every app with a toggle.** Sets `html`'s
  `background`/`color` to the semantic tokens and sets `color-scheme` to
  match the active theme. Without it, any element that doesn't carry its
  own explicit `text-*`/`bg-*` class (easy to miss on a bare `<select>` or
  `<input>`) falls back to the browser's default black text — black text
  on a dark background in dark mode. `color-scheme` also controls what a
  native `<select>`'s own dropdown popup and `<input type="date">`'s
  calendar render like; without it they can follow the OS's preference
  instead of this app's actual active theme.
- `font.css` — the Inter Google Fonts `@import`, kept separate from
  `theme.css`/`theme-dynamic.css` on purpose (see "Import order" below).
  Next.js apps don't use this file — see their own section below.
- `assets/pmg-logo.png` — the logo mark.

Keep `tokens.css`, `theme.css`, and `theme-dynamic.css` in sync by hand —
Tailwind's `@theme` can't read custom properties from another file at build
time, so a token change (other than ones only the semantic set needs) means
checking all three.

## Dark mode toggle

Constellation, Time in a Bottle, and BrandCop all ship a manual light/dark
toggle, not just OS-level `prefers-color-scheme`. The mechanism is the same
everywhere: a `data-theme="light"` or `data-theme="dark"` attribute on
`<html>`, which `tokens.css` already reacts to (see its own comments), plus
`localStorage` so the choice persists. No attribute set = follow the OS.

1. **Toggle UI** (React): use `useSyncExternalStore`, not a mount `useEffect`
   + `setState` — that trips the `react-hooks/set-state-in-effect` lint
   rule, and more importantly it's the wrong tool: the theme is external
   state (localStorage/OS) that can differ from the server-rendered
   snapshot, which is exactly what `useSyncExternalStore` is for.

   ```tsx
   import { useSyncExternalStore } from 'react'
   import { getEffectiveTheme, subscribeTheme, toggleTheme } from '@partnersmg/design-system/theme.js'

   function ThemeToggle() {
     const theme = useSyncExternalStore(subscribeTheme, getEffectiveTheme, () => 'light')
     return <button onClick={toggleTheme}>{theme === 'dark' ? '☀️' : '🌙'}</button>
   }
   ```

2. **Avoid a flash of the wrong theme on load**: a stored preference has to
   apply *before paint*, which means a plain inline `<script>` in `<head>`,
   not a bundled import (those run after the page has already started
   rendering). Paste this verbatim near the top of `<head>`:

   ```html
   <script>
   (function () {
     try {
       var t = localStorage.getItem('pmg-theme');
       if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
     } catch (e) {}
   })();
   </script>
   ```

   The key (`'pmg-theme'`) must match `theme.js`'s `STORAGE_KEY` — it's not
   importable into a raw inline script, so it's duplicated here by hand.

3. **Vite apps**: put the snippet directly in `index.html`'s `<head>`.
   **Next.js apps**: render it as the first child of a `<head>` element in
   `app/layout.tsx` via `dangerouslySetInnerHTML` (safe here — it's a fixed
   string you wrote, not user input).

## Versioning

This isn't published to npm — apps depend on a **git tag**, not `main`, so a
change here never breaks six apps at once. To ship an update:

1. Edit the files here.
2. Bump `version` in `package.json` (semver).
3. Commit, then tag: `git tag vX.Y.Z && git push --tags`.
4. In each app you want on the new version, bump the version in the
   dependency string below and reinstall. Nothing updates automatically.

### Dependency format: use the tarball URL, not `github:` shorthand

```jsonc
// package.json
"dependencies": {
  "@partnersmg/design-system": "https://github.com/partnersmg/pmg-design-system/archive/refs/tags/v0.3.0.tar.gz"
}
```

Not `"github:partnersmg/pmg-design-system#v0.3.0"` — that broke Time in a
Bottle's Cloudflare deploy with `Permission denied (publickey)`, even after
this repo was made public. npm's `github:` shorthand (and a developer
machine's own git config, which often rewrites `https://github.com/` to
`ssh://git@github.com/` for push access) can end up resolving over SSH
regardless of repo visibility, and a CI/build container has no SSH key for
that. A plain `https://.../archive/refs/tags/vX.Y.Z.tar.gz` URL is just an
HTTP download of a tarball — no git, no SSH, works the same everywhere.
Bumping a version means changing the tag name in the URL, same as before.

## Consuming it — Vite + Tailwind v4 apps

Apps on the Constellation / Time in a Bottle stack (Vite + React + Tailwind
v4): Constellation, Time in a Bottle.

```jsonc
// package.json — see "Dependency format" above for why this isn't github:...
"dependencies": {
  "@partnersmg/design-system": "https://github.com/partnersmg/pmg-design-system/archive/refs/tags/v0.3.0.tar.gz"
}
```

```css
/* src/index.css */
@import "@partnersmg/design-system/font.css";
@import "@partnersmg/design-system/tokens.css";
@import "tailwindcss";
@import "@partnersmg/design-system/theme.css";
@import "@partnersmg/design-system/theme-dynamic.css";
@import "@partnersmg/design-system/base.css";
```

### Import order matters

`font.css` must come first, before `"tailwindcss"`. CSS requires every
`@import` to precede all other rules in the final stylesheet; once nested
inside another file's `@import`, a font import placed *after* Tailwind ends
up after Tailwind's expanded rules in the output, which browsers reject.
Putting the lone `@import url(...)` in its own file and importing it first
keeps it first no matter what it's nested inside. `tokens.css` needs to
come before `theme-dynamic.css` reads its custom properties too, though in
practice Tailwind resolves custom properties lazily enough that this is
more a readability convention than a hard requirement — `font.css` first is
the one that actually breaks the build if it moves.

```ts
// wherever the logo is imported
import pmgLogo from '@partnersmg/design-system/assets/pmg-logo.png'
```

Then use the semantic utilities (`bg-background`, `text-foreground`,
`bg-surface`, `text-muted`, `border-line`, `bg-accent`
`text-accent-foreground`, etc.) instead of hardcoded Tailwind colors
(`bg-white`, `text-slate-900`, `bg-slate-50`, …) anywhere the toggle should
affect that element. The brand-50–900 ramp (`bg-brand-600` etc. from
`theme.css`) is still there for anything that should look the same in both
modes — rare, but e.g. a logo badge's own fixed backdrop.

## Consuming it — Next.js apps with a light/dark theme

BrandCop is the model for this: a CSS-variable theme fed into Tailwind via
`@theme inline` so the utilities stay reactive — now just pointed at the
shared tokens instead of hand-written values. Two differences from the Vite
apps above:

- **Font:** don't use `font.css` — it's a render-blocking `<link>`-style
  import, and Next.js apps already get a better mechanism for free.
  Use `next/font/google` with Inter instead:

  ```ts
  // app/layout.tsx
  import { Inter } from "next/font/google";
  const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
  // then: className={inter.variable}, and --font-sans: var(--font-inter)
  ```

- **Theme wiring:** import `tokens.css` and `theme-dynamic.css` directly —
  no need to hand-write the `@theme inline` mapping apps did before v0.3.0:

  ```css
  /* globals.css */
  @import "tailwindcss";
  @import "@partnersmg/design-system/tokens.css";
  @import "@partnersmg/design-system/theme-dynamic.css";
  @import "@partnersmg/design-system/base.css";

  @theme inline {
    /* only the font stays app-specific (next/font's variable name) */
    --font-sans: var(--font-inter);
  }
  ```

  The brand-50–900 ramp itself doesn't need dark variants (it's used as a
  static scale), but the semantic set does, and `tokens.css` already
  handles that internally, toggle included.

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

So far this is tokens, logo, and small JS/CSS helpers — no React components
yet. If shared ones (buttons,
cards, nav chrome) are worth extracting later, add them here as additional
entry points under `files` in `package.json`, and bump a minor/major version
per semver.
