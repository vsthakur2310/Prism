'use client';

import { useParams } from 'next/navigation';
import { useRef, useEffect, useCallback, useState } from 'react';
import Link from 'next/link';
import { getShaderBySlug, shaders } from '@/data/shaders';
import { usePaletteStore, type PaletteColors } from '@/store/paletteStore';

/* ── Slider component ── */
function Slider({ label, value, onChange, min, max, step, unit = '', accent = false }: {
  label: string; value: number; onChange: (v: number) => void;
  min: number; max: number; step: number; unit?: string; accent?: boolean;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="group">
      <div className="flex items-center justify-between">
        <span className="text-xs text-[var(--prism-text-muted)]">{label}</span>
        <span className="font-mono text-xs tabular-nums text-[var(--prism-text)]">
          {value.toFixed(step < 0.1 ? 2 : step < 1 ? 1 : 0)}{unit}
        </span>
      </div>
      <div className="relative mt-1.5 h-1.5 w-full rounded-full bg-[var(--prism-surface-raised)]">
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            width: `${pct}%`,
            background: accent ? 'var(--prism-accent)' : '#555',
          }}
        />
        <input
          type="range"
          min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-sm"
        />
      </div>
    </div>
  );
}

/* ── Section wrapper ── */
function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[var(--prism-border)]">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-5 py-3.5 text-xs font-semibold uppercase tracking-widest text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]"
      >
        {title}
        <span className="text-[10px]">{open ? '▾' : '▸'}</span>
      </button>
      {open && <div className="px-5 pb-4 pt-0">{children}</div>}
    </div>
  );
}

export default function ShaderDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const shader = getShaderBySlug(slug);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { colors } = usePaletteStore();
  const [customColors, setCustomColors] = useState<PaletteColors | null>(null);

  // Playback
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [zoom, setZoom] = useState(1);

  // Visual filters
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [hueRotate, setHueRotate] = useState(0);
  const [blur, setBlur] = useState(0);
  const [invert, setInvert] = useState(0);

  const postMsg = useCallback((msg: Record<string, unknown>) => {
    iframeRef.current?.contentWindow?.postMessage(msg, '*');
  }, []);

  const handleSpeedChange = useCallback((val: number) => {
    setSpeed(val);
    postMsg({ type: 'speed', value: val });
  }, [postMsg]);

  const handleZoomChange = useCallback((val: number) => {
    setZoom(val);
  }, []);

  const handleTogglePlay = useCallback(() => {
    const next = !playing;
    setPlaying(next);
    postMsg({ type: next ? 'play' : 'pause' });
  }, [playing, postMsg]);

  const handleReset = useCallback(() => {
    setSpeed(1);
    setZoom(1);
    setPlaying(true);
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setHueRotate(0);
    setBlur(0);
    setInvert(0);
    setCustomColors(null);
    postMsg({ type: 'reset' });
  }, [postMsg]);

  const handleFullscreen = useCallback(() => {
    const el = iframeRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen();
  }, []);

  const handleScreenshot = useCallback(() => {
    try {
      const canvas = iframeRef.current?.contentDocument?.querySelector('canvas');
      if (canvas) {
        const link = document.createElement('a');
        link.download = `${slug}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      }
    } catch { /* cross-origin */ }
  }, [slug]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      switch (e.key) {
        case ' ': e.preventDefault(); handleTogglePlay(); break;
        case 'f': case 'F': handleFullscreen(); break;
        case 'r': case 'R': handleReset(); break;
        case 's': case 'S': handleScreenshot(); break;
        case 'c': case 'C':
          navigator.clipboard.writeText(
            `<iframe src="${window.location.origin}/shaders/${slug}.html" width="800" height="600" frameborder="0"></iframe>`
          );
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slug, handleTogglePlay, handleFullscreen, handleReset, handleScreenshot]);

  const applyCustomColor = useCallback(
    (index: number, hex: string) => {
      const newColors = [...(customColors || colors)] as PaletteColors;
      newColors[index] = hex;
      setCustomColors(newColors);
      postMsg({ type: 'palette', colors: newColors });
    },
    [customColors, colors, postMsg]
  );

  const cssFilter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) hue-rotate(${hueRotate}deg) blur(${blur}px) invert(${invert}%)`;

  if (!shader) {
    return (
      <div className="flex min-h-screen items-center justify-center pt-14">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Shader not found</h1>
          <Link href="/explore" className="mt-3 inline-block text-sm text-[var(--prism-text-muted)] hover:text-[var(--prism-text)]">← Back to gallery</Link>
        </div>
      </div>
    );
  }

  const currentIndex = shaders.findIndex((s) => s.slug === slug);
  const prevShader = currentIndex > 0 ? shaders[currentIndex - 1] : null;
  const nextShader = currentIndex < shaders.length - 1 ? shaders[currentIndex + 1] : null;
  const colorLabels = ['Primary', 'Secondary', 'Tertiary', 'Accent', 'Background'];

  return (
    <div className="min-h-screen pt-14">
      <div className="flex flex-col lg:flex-row">
        {/* Canvas */}
        <div className="relative lg:w-[60%]">
          <div className="relative h-[50vh] w-full overflow-hidden bg-[#050508] lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)]">
            <iframe
              ref={iframeRef}
              data-shader={shader.slug}
              src={`/shaders/${shader.slug}.html`}
              className="absolute inset-0 h-full w-full border-0"
              style={{
                filter: cssFilter,
                transform: zoom !== 1 ? `scale(${zoom})` : undefined,
                transformOrigin: 'center center',
              }}
              sandbox="allow-scripts allow-same-origin"
              title={shader.title}
            />
          </div>
        </div>

        {/* Control panel */}
        <div className="flex-1 border-l border-[var(--prism-border)] bg-[var(--prism-bg)] lg:h-[calc(100vh-3.5rem)] lg:overflow-y-auto">
          {/* Header */}
          <div className="border-b border-[var(--prism-border)] p-5">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-sm font-bold tabular-nums text-[var(--prism-accent)]">
                #{String(shader.number).padStart(2, '0')}
              </span>
              <h1 className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                {shader.title}
              </h1>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--prism-text-muted)]">{shader.description}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {shader.technique.map((t) => (
                <span key={t} className="rounded-md border border-[var(--prism-border)] px-2 py-0.5 text-xs text-[var(--prism-text-muted)]">{t}</span>
              ))}
              <span className={`rounded-md px-2 py-0.5 text-xs font-medium capitalize ${
                { beginner: 'text-emerald-400', intermediate: 'text-cyan-400', advanced: 'text-violet-400', extreme: 'text-rose-400' }[shader.complexity]
              }`}>
                {shader.complexity}
              </span>
            </div>
          </div>

          {/* Playback */}
          <Section title="Playback">
            <div className="flex gap-2">
              <button
                onClick={handleTogglePlay}
                className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                  playing
                    ? 'border border-[var(--prism-border)] text-[var(--prism-text-muted)] hover:text-[var(--prism-text)]'
                    : 'bg-[var(--prism-accent)] text-white'
                }`}
              >
                {playing ? 'Pause' : 'Play'}
              </button>
              <button onClick={handleReset} className="flex-1 rounded-lg border border-[var(--prism-border)] py-2 text-sm text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]">
                Reset All
              </button>
              <button onClick={handleFullscreen} className="rounded-lg border border-[var(--prism-border)] px-3 py-2 text-sm text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]" title="Fullscreen (F)">
                ⛶
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <Slider label="Speed" value={speed} onChange={handleSpeedChange} min={0} max={3} step={0.05} unit="×" accent />
              <Slider label="Zoom" value={zoom} onChange={handleZoomChange} min={1} max={5} step={0.1} unit="×" accent />
            </div>
          </Section>

          {/* Visual / Post-processing */}
          <Section title="Visual Effects">
            <div className="space-y-3">
              <Slider label="Brightness" value={brightness} onChange={setBrightness} min={0} max={300} step={5} unit="%" />
              <Slider label="Contrast" value={contrast} onChange={setContrast} min={0} max={300} step={5} unit="%" />
              <Slider label="Saturation" value={saturation} onChange={setSaturation} min={0} max={300} step={5} unit="%" />
              <Slider label="Hue Shift" value={hueRotate} onChange={setHueRotate} min={0} max={360} step={5} unit="°" />
              <Slider label="Blur" value={blur} onChange={setBlur} min={0} max={20} step={0.5} unit="px" />
              <Slider label="Invert" value={invert} onChange={setInvert} min={0} max={100} step={5} unit="%" />
            </div>
          </Section>

          {/* Color Palette */}
          <Section title="Color Palette">
            <div className="space-y-2.5">
              {colorLabels.map((label, i) => (
                <div key={label} className="flex items-center gap-3">
                  <input
                    type="color"
                    value={(customColors || colors)[i]}
                    onChange={(e) => applyCustomColor(i, e.target.value)}
                    className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent"
                  />
                  <div className="flex-1 flex items-center justify-between">
                    <span className="text-sm">{label}</span>
                    <span className="font-mono text-[10px] text-[var(--prism-text-muted)]">
                      {(customColors || colors)[i]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* Export */}
          <Section title="Export">
            <div className="space-y-2">
              <button onClick={handleScreenshot} className="w-full rounded-lg border border-[var(--prism-border)] py-2 text-sm text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]">
                Save screenshot
              </button>
              <button
                onClick={() => window.open(`${window.location.origin}/shaders/${shader.slug}.html`, '_blank')}
                className="w-full rounded-lg bg-[var(--prism-accent)] py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
              >
                Open standalone
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(
                    `<iframe src="${window.location.origin}/shaders/${shader.slug}.html" width="800" height="600" frameborder="0"></iframe>`
                  );
                }}
                className="w-full rounded-lg border border-[var(--prism-border)] py-2 text-sm text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]"
              >
                Copy embed code
              </button>
            </div>
          </Section>

          {/* Shortcuts */}
          <Section title="Shortcuts" defaultOpen={false}>
            <div className="grid grid-cols-2 gap-2 text-xs text-[var(--prism-text-muted)]">
              {[
                ['Space', 'Pause / Play'], ['F', 'Fullscreen'], ['R', 'Reset'],
                ['S', 'Screenshot'], ['C', 'Copy Embed'],
              ].map(([key, label]) => (
                <div key={key} className="flex items-center gap-2">
                  <kbd className="rounded border border-[var(--prism-border)] bg-[var(--prism-surface)] px-1.5 py-0.5 font-mono text-[10px]">{key}</kbd>
                  {label}
                </div>
              ))}
            </div>
          </Section>

          {/* Tags */}
          {shader.tags.length > 0 && (
            <Section title="Tags" defaultOpen={false}>
              <div className="flex flex-wrap gap-1.5">
                {shader.tags.map((tag) => (
                  <span key={tag} className="rounded border border-[var(--prism-border)] px-2 py-0.5 text-xs text-[var(--prism-text-muted)]">{tag}</span>
                ))}
              </div>
            </Section>
          )}

          {/* Navigation */}
          <div className="p-5">
            <div className="flex items-center justify-between">
              {prevShader ? (
                <Link href={`/shader/${prevShader.slug}`} className="text-sm text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]">
                  ← {prevShader.title}
                </Link>
              ) : <span />}
              {nextShader ? (
                <Link href={`/shader/${nextShader.slug}`} className="text-sm text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]">
                  {nextShader.title} →
                </Link>
              ) : <span />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
