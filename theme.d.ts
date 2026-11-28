// Type declarations for theme.js. Two apps independently had to hand-write
// this ambient module declaration (Constellation and Time in a Bottle both
// lack `allowJs`/a lenient tsconfig, unlike BrandCop's Next.js setup) before
// this file existed — shipped here so no third consumer has to do it again.
export type Theme = 'light' | 'dark';

export function getStoredTheme(): Theme | null;
export function getEffectiveTheme(): Theme;
export function setTheme(theme: Theme | null): void;
export function toggleTheme(): void;
export function initTheme(): void;
export function subscribeTheme(callback: () => void): () => void;
