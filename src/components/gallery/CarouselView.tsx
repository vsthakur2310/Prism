'use client';

import { useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import type { ShaderEntry } from '@/data/shaders';

interface Props {
  shaders: ShaderEntry[];
}

export default function CarouselView({ shaders }: Props) {
  const [current, setCurrent] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const next = useCallback(() => {
    setLoaded(false);
    setCurrent((prev) => (prev + 1) % shaders.length);
  }, [shaders.length]);

  const prev = useCallback(() => {
    setLoaded(false);
    setCurrent((prev) => (prev - 1 + shaders.length) % shaders.length);
  }, [shaders.length]);

  if (shaders.length === 0) return null;
  const shader = shaders[current];

  return (
    <div className="relative h-[calc(100vh-200px)] overflow-hidden">
      {/* Single iframe — only one at a time */}
      <div className="absolute inset-0">
        <iframe
          ref={iframeRef}
          key={shader.slug}
          data-shader={shader.slug}
          src={`/shaders/${shader.slug}.html`}
          className={`h-full w-full border-0 transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          sandbox="allow-scripts"
          title={shader.title}
          onLoad={() => setLoaded(true)}
        />
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--prism-surface)]">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--prism-accent-1)] border-t-transparent" />
          </div>
        )}
      </div>

      {/* Overlay info */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-8 pt-24">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-end justify-between gap-8">
            <div className="animate-[fadeSlideIn_0.4s_ease-out_both]" key={shader.slug}>
              <span className="font-mono text-sm font-bold tabular-nums text-[var(--prism-accent-2)]">
                #{String(shader.number).padStart(2, '0')}
              </span>
              <h2 className="mt-1 text-3xl font-bold text-white sm:text-4xl">{shader.title}</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/60">{shader.description}</p>
              <div className="mt-3 flex gap-2">
                {shader.technique.map((t) => (
                  <span key={t} className="rounded-lg bg-[var(--prism-accent-1)]/20 px-2 py-1 text-xs text-[var(--prism-accent-1)]">
                    {t}
                  </span>
                ))}
              </div>
              <Link
                href={`/shader/${shader.slug}`}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--prism-accent-1)] px-5 py-2.5 text-sm font-medium text-white transition-[transform] duration-200 hover:-translate-y-px active:translate-y-0"
              >
                View Details
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Link>
            </div>

            {/* Navigation — 48px min tap target (Fitts) */}
            <div className="flex flex-shrink-0 items-center gap-3">
              <button
                onClick={prev}
                className="glass flex h-12 w-12 items-center justify-center rounded-full text-white transition-[transform] duration-150 hover:scale-105 active:scale-95"
                aria-label="Previous shader"
              >
                ←
              </button>
              <span className="min-w-[4rem] text-center font-mono text-sm tabular-nums text-[var(--prism-text-muted)]">
                {current + 1} / {shaders.length}
              </span>
              <button
                onClick={next}
                className="glass flex h-12 w-12 items-center justify-center rounded-full text-white transition-[transform] duration-150 hover:scale-105 active:scale-95"
                aria-label="Next shader"
              >
                →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
