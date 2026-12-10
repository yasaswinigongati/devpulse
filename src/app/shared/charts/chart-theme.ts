import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';

// Register only what we draw (tree-shaking keeps the bundle small).
Chart.register(
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  DoughnutController,
  Legend,
  LinearScale,
  Tooltip,
);

export interface ChartColors {
  text: string;
  grid: string;
  surface: string;
  accent: string;
}

/** Reads the active theme's CSS variables so charts match light and dark mode. */
export function readChartColors(doc: Document): ChartColors {
  const styles = doc.defaultView?.getComputedStyle(doc.documentElement);
  const read = (name: string, fallback: string) =>
    styles?.getPropertyValue(name).trim() || fallback;

  return {
    text: read('--text-muted', '#566580'),
    grid: read('--border', '#dde3ee'),
    surface: read('--surface', '#ffffff'),
    accent: read('--accent', '#4f46e5'),
  };
}
