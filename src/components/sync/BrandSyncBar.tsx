'use client';

import { useState, useRef } from 'react';
import { usePaletteStore, type PaletteColors } from '@/store/paletteStore';
import { fetchPalette } from '@/lib/paletteSync';
import PaletteSwatch from './PaletteSwatch';

export default function BrandSyncBar() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [synced, setSynced] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { colors, setPalette, setBrandColors, setMode, resetToSpectrum } = usePaletteStore();

  const handleSync = async () => {
    if (!url.trim()) { inputRef.current?.focus(); return; }
    setLoading(true);
    setError('');
    try {
      let target = url.trim();
      if (!target.startsWith('http')) target = 'https://' + target;
      const palette = await fetchPalette(target);
      setPalette(palette);
      setBrandColors(palette);
      setMode('brand');
      setSynced(true);
    } catch {
      setError('Could not extract palette. Try a different URL.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    resetToSpectrum();
    setSynced(false);
    setUrl('');
    setError('');
  };

  return (
    <div className="border-b border-[var(--prism-border)] bg-[var(--prism-surface)]">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-3">
        <span className="hidden text-xs font-semibold uppercase tracking-widest text-[var(--prism-text-muted)] sm:block">
          Brand Sync
        </span>
        <div className="flex flex-1 items-center gap-2">
          <input
            ref={inputRef}
            type="url"
            placeholder="Paste any website URL to sync colors..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSync()}
            className="flex-1 rounded-lg border border-[var(--prism-border)] bg-[var(--prism-bg)] px-3.5 py-2 text-sm text-[var(--prism-text)] placeholder-[var(--prism-text-muted)]/50 outline-none transition-[border-color] focus:border-[var(--prism-accent)]"
          />
          <button
            onClick={handleSync}
            disabled={loading}
            className="rounded-lg bg-[var(--prism-accent)] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {loading ? 'Syncing…' : 'Sync'}
          </button>
        </div>

        {error && <p className="text-xs text-red-400">{error}</p>}

        {synced && (
          <div className="flex items-center gap-3">
            <PaletteSwatch colors={colors as PaletteColors} />
            <button
              onClick={handleReset}
              className="text-xs text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]"
            >
              Reset
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
