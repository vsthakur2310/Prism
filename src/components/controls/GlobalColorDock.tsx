'use client';

import { useState, useRef, useEffect } from 'react';
import { usePaletteStore, type PaletteColors } from '@/store/paletteStore';
import { generateRandomOklchPalette, generateMonoPalette, PRISM_SPECTRUM } from '@/lib/colorUtils';

export default function GlobalColorDock() {
  const { mode, setMode, setPalette, brandColors, monoBase, setMonoBase } = usePaletteStore();
  const [expanded, setExpanded] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setExpanded(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [expanded]);

  const modes: { id: typeof mode; label: string }[] = [
    { id: 'spectrum', label: 'Spectrum' },
    { id: 'mono', label: 'Mono' },
    { id: 'brand', label: 'Brand' },
    { id: 'random', label: 'Random' },
  ];

  const handleModeSelect = (m: typeof mode) => {
    setMode(m);
    switch (m) {
      case 'spectrum': setPalette([...PRISM_SPECTRUM]); break;
      case 'mono': setPalette(generateMonoPalette(monoBase) as PaletteColors); break;
      case 'brand': if (brandColors) setPalette(brandColors); break;
      case 'random': setPalette(generateRandomOklchPalette() as PaletteColors); break;
    }
    if (m !== 'mono') setExpanded(false);
  };

  return (
    <div ref={panelRef} className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">
      {expanded && (
        <div className="animate-[fadeSlideIn_0.15s_ease-out_both] rounded-xl border border-[var(--prism-border)] bg-[var(--prism-surface-raised)] p-2 shadow-xl shadow-black/40">
          <div className="flex flex-col gap-0.5">
            {modes.map((m) => (
              <button
                key={m.id}
                onClick={() => handleModeSelect(m.id)}
                className={`rounded-lg px-4 py-2 text-left text-sm transition-colors ${
                  mode === m.id
                    ? 'bg-[var(--prism-accent)]/10 font-medium text-[var(--prism-accent)]'
                    : 'text-[var(--prism-text-muted)] hover:bg-[var(--prism-surface)] hover:text-[var(--prism-text)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          {mode === 'mono' && (
            <div className="mt-1 flex items-center gap-2 border-t border-[var(--prism-border)] px-2 pt-2">
              <input
                type="color"
                value={monoBase}
                onChange={(e) => {
                  setMonoBase(e.target.value);
                  setPalette(generateMonoPalette(e.target.value) as PaletteColors);
                }}
                className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent"
              />
              <span className="font-mono text-[11px] tabular-nums text-[var(--prism-text-muted)]">{monoBase}</span>
            </div>
          )}
        </div>
      )}

      <button
        onClick={() => setExpanded(!expanded)}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--prism-border)] bg-[var(--prism-surface-raised)] transition-[border-color] hover:border-[var(--prism-accent)]"
        title="Color Mode"
        aria-label="Toggle color mode picker"
        aria-expanded={expanded}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="3" fill="var(--prism-accent)" />
          <circle cx="8" cy="8" r="6" stroke="var(--prism-accent)" strokeWidth="1" opacity="0.3" />
        </svg>
      </button>
    </div>
  );
}
