import type { PaletteColors } from '@/store/paletteStore';

export async function fetchPalette(url: string): Promise<PaletteColors> {
  const res = await fetch(`/api/palette?url=${encodeURIComponent(url)}`);
  if (!res.ok) throw new Error('Failed to extract palette');
  const data = await res.json();
  return data.colors as PaletteColors;
}

export function broadcastPalette(colors: PaletteColors) {
  if (typeof window === 'undefined') return;
  const iframes = document.querySelectorAll('iframe[data-shader]');
  iframes.forEach((iframe) => {
    const el = iframe as HTMLIFrameElement;
    try {
      el.contentWindow?.postMessage({ type: 'palette', colors }, '*');
    } catch {
      // cross-origin
    }
  });
}

export function setCSSVariables(colors: PaletteColors) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const names = [
    '--shader-primary',
    '--shader-secondary',
    '--shader-tertiary',
    '--shader-accent',
    '--shader-background',
  ];
  names.forEach((name, i) => {
    root.style.setProperty(name, colors[i]);
  });
}
