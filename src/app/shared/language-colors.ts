/** A few well-known language colours (same idea GitHub uses for its language dots). */
const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572a5',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#8a8a8a',
  'C#': '#178600',
  Go: '#00add8',
  Rust: '#dea584',
  Ruby: '#701516',
  PHP: '#4f5d95',
  Swift: '#f05138',
  Kotlin: '#a97bff',
  Dart: '#00b4ab',
  HTML: '#e34c26',
  CSS: '#7e57c2',
  SCSS: '#c6538c',
  Shell: '#89e051',
  Vue: '#41b883',
  Jupyter: '#da5b0b',
  'Jupyter Notebook': '#da5b0b',
  Other: '#94a3b8',
};

const FALLBACK_PALETTE = ['#6366f1', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16'];

/** Colour for a small dot next to a language name. */
export function languageColor(language: string | null): string {
  return (language && LANGUAGE_COLORS[language]) || '#94a3b8';
}

/** Colour for a chart slice: the known language colour, or a stable fallback by position. */
export function chartColor(language: string, index: number): string {
  return LANGUAGE_COLORS[language] ?? FALLBACK_PALETTE[index % FALLBACK_PALETTE.length];
}
