'use client';

import { create } from 'zustand';
import { PRISM_SPECTRUM } from '@/lib/colorUtils';

export type PaletteColors = [string, string, string, string, string];

export type ColorMode = 'spectrum' | 'mono' | 'brand' | 'random';

interface PaletteState {
  colors: PaletteColors;
  mode: ColorMode;
  brandColors: PaletteColors | null;
  monoBase: string;
  setPalette: (colors: PaletteColors) => void;
  setMode: (mode: ColorMode) => void;
  setBrandColors: (colors: PaletteColors) => void;
  setMonoBase: (hex: string) => void;
  resetToSpectrum: () => void;
}

function applyColorsToDOM(colors: PaletteColors) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const vars = ['--shader-primary', '--shader-secondary', '--shader-tertiary', '--shader-accent', '--shader-background'];
  vars.forEach((v, i) => {
    root.style.setProperty(v, colors[i]);
  });
}

function broadcastToIframes(colors: PaletteColors) {
  if (typeof window === 'undefined') return;
  const iframes = document.querySelectorAll('iframe[data-shader]');
  iframes.forEach((iframe) => {
    const el = iframe as HTMLIFrameElement;
    try {
      el.contentWindow?.postMessage({ type: 'palette', colors }, '*');
    } catch {
      // cross-origin, ignore
    }
  });
}

export const usePaletteStore = create<PaletteState>((set) => ({
  colors: [...PRISM_SPECTRUM],
  mode: 'spectrum',
  brandColors: null,
  monoBase: '#7c3aed',

  setPalette: (colors) => {
    applyColorsToDOM(colors);
    broadcastToIframes(colors);
    set({ colors });
  },

  setMode: (mode) => set({ mode }),

  setBrandColors: (colors) => {
    set({ brandColors: colors });
  },

  setMonoBase: (hex) => set({ monoBase: hex }),

  resetToSpectrum: () => {
    const colors: PaletteColors = [...PRISM_SPECTRUM];
    applyColorsToDOM(colors);
    broadcastToIframes(colors);
    set({ colors, mode: 'spectrum' });
  },
}));
