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

  const modes: { id: typeof mode; label: string; desc: string }[] = [
    { id: 'spectrum', label: 'Spectrum', desc: 'Default neon palette' },
    { id: 'mono', label: 'Mono', desc: 'Single-hue tints' },
    { id: 'brand', label: 'Brand', desc: 'Synced URL palette' },
    { id: 'random', label: 'Random', desc: 'Distinct colors' },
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
        <div
          className="animate-[fadeSlideIn_0.15s_ease-out_both] rounded-xl bg-[var(--prism-surface-raised)] p-3"
          style={{
            boxShadow: '0 0 0 1px rgba(255,255,255,0.06), 0 12px 40px -8px rgba(0,0,0,0.7)',
          }}
        >
          <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--prism-text-muted)]/50">
            Color Mode
          </div>
          <div className="flex flex-col gap-px">
            {modes.map((m) => (
              <button
                key={m.id}
                onClick={() => handleModeSelect(m.id)}
                className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-[background-color,color] duration-100 ${
                  mode === m.id
                    ? 'bg-white/[0.06] text-[var(--prism-text)]'
                    : 'text-[var(--prism-text-muted)] hover:bg-white/[0.03] hover:text-[var(--prism-text)]'
                }`}
                style={{ minWidth: '160px' }}
              >
                <div>
                  <div className="text-[13px] font-medium">{m.label}</div>
                  <div className="text-[10px] opacity-40">{m.desc}</div>
                </div>
              </button>
            ))}
          </div>
          {mode === 'mono' && (
            <div
              className="mt-2 flex items-center gap-2 pt-2"
              style={{ boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.04)' }}
            >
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
        className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--prism-surface-raised)] transition-[transform,box-shadow] duration-150 hover:scale-105"
        style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.06), 0 4px 12px rgba(0,0,0,0.4)' }}
        title="Color Mode"
        aria-label="Toggle color mode picker"
        aria-expanded={expanded}
      >
        <span className="text-gradient-spectrum text-xs font-bold">{'\u25C6'}</span>
      </button>
    </div>
  );
}
