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
    if (!url.trim()) {
      inputRef.current?.focus();
      return;
    }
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
      setError('Could not extract palette. Check the URL and try again.');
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
    <div
      className="sticky top-12 z-40 bg-[var(--prism-bg)]/95 backdrop-blur-sm"
      style={{ boxShadow: 'inset 0 -1px 0 0 rgba(255,255,255,0.04)' }}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-2.5 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2.5">
          <span className="hidden text-[12px] text-[var(--prism-text-muted)] sm:block">
            Brand Sync
          </span>
          <input
            ref={inputRef}
            type="url"
            placeholder="Paste any website URL..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSync()}
            className="flex-1 rounded-lg bg-[var(--prism-surface)] px-3 py-1.5 text-[13px] text-[var(--prism-text)] placeholder-[var(--prism-text-muted)]/40 outline-none transition-[box-shadow] duration-150 focus:shadow-[0_0_0_1px_rgba(124,58,237,0.4)]"
            style={{ boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06)' }}
          />
          <button
            onClick={handleSync}
            disabled={loading}
            className="flex-shrink-0 rounded-lg bg-white px-4 py-1.5 text-[13px] font-medium text-[#111113] transition-[opacity] duration-150 hover:opacity-90 disabled:opacity-40"
          >
            {loading ? (
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 animate-spin rounded-full border-[1.5px] border-[#111113]/40 border-t-[#111113]" />
                Syncing
              </span>
            ) : (
              'Sync'
            )}
          </button>
        </div>

        {error && (
          <p className="animate-[fadeSlideIn_0.3s_ease-out] text-[12px] text-rose-400">{error}</p>
        )}

        {synced && (
          <div className="flex items-center gap-2.5 animate-[fadeSlideIn_0.3s_ease-out]">
            <PaletteSwatch colors={colors as PaletteColors} />
            <button
              onClick={handleReset}
              className="flex-shrink-0 text-[12px] text-[var(--prism-text-muted)] transition-[color] duration-150 hover:text-[var(--prism-text)]"
            >
              Reset
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
