'use client';

import { useParams } from 'next/navigation';
import { useRef, useEffect, useCallback, useState } from 'react';
import Link from 'next/link';
import { getShaderBySlug, shaders } from '@/data/shaders';
import ShaderControls from '@/components/controls/ShaderControls';
import { usePaletteStore, type PaletteColors } from '@/store/paletteStore';

export default function ShaderDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const shader = getShaderBySlug(slug);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [showSource, setShowSource] = useState(false);
  const { colors } = usePaletteStore();
  const [customColors, setCustomColors] = useState<PaletteColors | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const iframe = iframeRef.current;
      switch (e.key) {
        case ' ':
          e.preventDefault();
          iframe?.contentWindow?.postMessage({ type: 'toggle' }, '*');
          break;
        case 'f':
        case 'F':
          iframe?.requestFullscreen();
          break;
        case 'r':
        case 'R':
          iframe?.contentWindow?.postMessage({ type: 'reset' }, '*');
          break;
        case 's':
        case 'S': {
          try {
            const canvas = iframe?.contentDocument?.querySelector('canvas');
            if (canvas) {
              const link = document.createElement('a');
              link.download = `${slug}.png`;
              link.href = canvas.toDataURL('image/png');
              link.click();
            }
          } catch { /* cross-origin */ }
          break;
        }
        case 'c':
        case 'C':
          navigator.clipboard.writeText(
            `<iframe src="${window.location.origin}/shaders/${slug}.html" width="800" height="600" frameborder="0"></iframe>`
          );
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slug]);

  const applyCustomColor = useCallback(
    (index: number, hex: string) => {
      const newColors = [...(customColors || colors)] as PaletteColors;
      newColors[index] = hex;
      setCustomColors(newColors);
      iframeRef.current?.contentWindow?.postMessage({ type: 'palette', colors: newColors }, '*');
    },
    [customColors, colors]
  );

  const handleCopyHTML = useCallback(() => {
    const url = `${window.location.origin}/shaders/${slug}.html`;
    window.open(url, '_blank');
  }, [slug]);

  if (!shader) {
    return (
      <div className="flex min-h-screen items-center justify-center pt-12">
        <div className="text-center">
          <h1 className="text-3xl font-semibold">Shader Not Found</h1>
          <Link href="/explore" className="mt-3 inline-block text-[13px] text-[var(--prism-text-muted)] hover:text-[var(--prism-text)]">
            Back to Gallery
          </Link>
        </div>
      </div>
    );
  }

  const currentIndex = shaders.findIndex((s) => s.slug === slug);
  const prevShader = currentIndex > 0 ? shaders[currentIndex - 1] : null;
  const nextShader = currentIndex < shaders.length - 1 ? shaders[currentIndex + 1] : null;

  const colorLabels = ['Primary', 'Secondary', 'Tertiary', 'Accent', 'Background'];

  return (
    <div className="min-h-screen pt-12">
      <div className="flex flex-col lg:flex-row">
        <div className="relative lg:w-[60%]">
          <div className="relative aspect-video w-full lg:sticky lg:top-12 lg:h-[calc(100vh-3rem)]">
            <iframe
              ref={iframeRef}
              data-shader={shader.slug}
              src={`/shaders/${shader.slug}.html`}
              className="h-full w-full border-0"
              sandbox="allow-scripts allow-same-origin"
              title={shader.title}
            />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
              <ShaderControls iframeRef={iframeRef} shaderSlug={shader.slug} />
            </div>
          </div>
        </div>

        <div
          className="flex-1 bg-[var(--prism-surface)]/50 p-5 lg:h-[calc(100vh-3rem)] lg:overflow-y-auto"
          style={{ boxShadow: 'inset 1px 0 0 0 rgba(255,255,255,0.04)' }}
        >
          <div className="flex items-center gap-2">
            <span className="font-mono text-base font-bold tabular-nums text-[var(--prism-text-muted)]">
              #{String(shader.number).padStart(2, '0')}
            </span>
            <h1 className="text-xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
              {shader.title}
            </h1>
          </div>

          <p className="mt-2 text-[13px] leading-relaxed text-[var(--prism-text-muted)]">{shader.description}</p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {shader.technique.map((t) => (
              <span key={t} className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-[var(--prism-text-muted)]">
                {t}
              </span>
            ))}
            <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium capitalize ${
              { beginner: 'text-emerald-400', intermediate: 'text-cyan-400', advanced: 'text-violet-400', extreme: 'text-rose-400' }[shader.complexity]
            }`}>
              {shader.complexity}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap gap-1">
            {shader.tags.map((tag) => (
              <span key={tag} className="rounded bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-[var(--prism-text-muted)]/60">
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-5 pt-4" style={{ boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.04)' }}>
            <h3 className="mb-2 text-[13px] font-medium">Color Palette</h3>
            <div className="grid grid-cols-5 gap-2">
              {colorLabels.map((label, i) => (
                <div key={label} className="text-center">
                  <input
                    type="color"
                    value={(customColors || colors)[i]}
                    onChange={(e) => applyCustomColor(i, e.target.value)}
                    className="mb-0.5 h-7 w-7 cursor-pointer rounded border-0 bg-transparent"
                  />
                  <div className="text-[9px] text-[var(--prism-text-muted)]/50">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-1.5">
            <button
              onClick={handleCopyHTML}
              className="rounded-lg bg-white px-3 py-2 text-[13px] font-medium text-[#111113] transition-[opacity] duration-150 hover:opacity-90"
            >
              Open Standalone HTML
            </button>
            <button
              onClick={() => {
                const code = `<iframe src="${typeof window !== 'undefined' ? window.location.origin : ''}/shaders/${shader.slug}.html" width="800" height="600" frameborder="0"></iframe>`;
                navigator.clipboard.writeText(code);
              }}
              className="rounded-lg px-3 py-2 text-[13px] text-[var(--prism-text-muted)] transition-[background-color,color] duration-150 hover:bg-white/[0.03] hover:text-[var(--prism-text)]"
              style={{ boxShadow: 'var(--shadow-border)' }}
            >
              Copy Embed Code
            </button>
          </div>

          <div className="mt-5 pt-4" style={{ boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.04)' }}>
            <button
              onClick={() => setShowSource(!showSource)}
              className="flex w-full items-center justify-between py-0.5 text-[13px] font-medium"
            >
              View Source
              <span className="text-[var(--prism-text-muted)]">{showSource ? '\u25BE' : '\u25B8'}</span>
            </button>
            {showSource && (
              <pre
                className="mt-2 max-h-80 overflow-auto rounded-lg bg-[var(--prism-bg)] p-3 text-[11px] text-[var(--prism-accent-3)]/60"
                style={{ boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.04)' }}
              >
                <code style={{ fontFamily: 'var(--font-mono)' }}>
                  {`// Shader: ${shader.title}\n// Source: /public/shaders/${shader.slug}.html\n// View the full standalone HTML file for complete GLSL source`}
                </code>
              </pre>
            )}
          </div>

          <div className="mt-5 pt-4" style={{ boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.04)' }}>
            <h3 className="mb-1.5 text-[13px] font-medium">Keyboard Shortcuts</h3>
            <div className="grid grid-cols-2 gap-1 text-[12px] text-[var(--prism-text-muted)]">
              {[
                ['Space', 'Pause / Play'],
                ['F', 'Fullscreen'],
                ['R', 'Reset'],
                ['S', 'Screenshot'],
                ['C', 'Copy Embed'],
              ].map(([key, label]) => (
                <div key={key} className="flex items-center gap-1.5">
                  <kbd
                    className="rounded px-1 py-0.5 font-mono text-[10px]"
                    style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.08)' }}
                  >
                    {key}
                  </kbd>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between pt-4" style={{ boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.04)' }}>
            {prevShader ? (
              <Link href={`/shader/${prevShader.slug}`} className="text-[13px] text-[var(--prism-text-muted)] transition-[color] duration-150 hover:text-[var(--prism-text)]">
                \u2190 {prevShader.title}
              </Link>
            ) : <span />}
            {nextShader ? (
              <Link href={`/shader/${nextShader.slug}`} className="text-[13px] text-[var(--prism-text-muted)] transition-[color] duration-150 hover:text-[var(--prism-text)]">
                {nextShader.title} \u2192
              </Link>
            ) : <span />}
          </div>
        </div>
      </div>
    </div>
  );
}
