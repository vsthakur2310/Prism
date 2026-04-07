'use client';

import { useRef, useState, useEffect, memo } from 'react';
import Link from 'next/link';
import type { ShaderEntry } from '@/data/shaders';

interface Props {
  shader: ShaderEntry;
  index?: number;
}

const COMPLEXITY_BADGE: Record<string, string> = {
  beginner:     'bg-emerald-500/10 text-emerald-400',
  intermediate: 'bg-cyan-500/10 text-cyan-400',
  advanced:     'bg-violet-500/10 text-violet-400',
  extreme:      'bg-rose-500/10 text-rose-400',
};

function ShaderCardInner({ shader, index = 0 }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: '200px 0px', threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="group/card relative animate-[fadeSlideIn_0.4s_ease-out_both]"
      style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}
    >
      <Link href={`/shader/${shader.slug}`} prefetch={false}>
        <div
          className="relative h-[200px] w-[280px] overflow-hidden rounded-xl bg-[var(--prism-surface)] transition-[transform,box-shadow] duration-200 ease-out group-hover/card:-translate-y-1"
          style={{
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {/* Always-on iframe when in viewport */}
          {isVisible && (
            <iframe
              data-shader={shader.slug}
              src={`/shaders/${shader.slug}.html`}
              className="pointer-events-none absolute inset-0 h-full w-full border-0"
              style={{
                opacity: iframeLoaded ? 1 : 0,
                transition: 'opacity 0.4s ease-out',
              }}
              loading="lazy"
              sandbox="allow-scripts"
              onLoad={() => setIframeLoaded(true)}
              title={shader.title}
            />
          )}

          {/* Minimal loading state */}
          {isVisible && !iframeLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-[var(--prism-surface)]">
              <div className="h-4 w-4 animate-spin rounded-full border-[1.5px] border-white/20 border-t-white/60" />
            </div>
          )}

          {/* Fallback when not in viewport */}
          {!isVisible && (
            <div className="absolute inset-0 bg-[var(--prism-surface)]" />
          )}

          {/* Info overlay */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 pt-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-bold tabular-nums text-[var(--prism-accent-2)]">
                  #{String(shader.number).padStart(2, '0')}
                </span>
                <h3 className="text-[13px] font-semibold leading-tight text-white/90">
                  {shader.title}
                </h3>
              </div>
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                className="flex-shrink-0 text-white/20 transition-[transform,opacity] duration-150 group-hover/card:translate-x-0.5 group-hover/card:text-white/50"
              >
                <path d="M5 2.5l4.5 4.5-4.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="rounded-md bg-[var(--prism-accent-1)]/10 px-1.5 py-0.5 text-[10px] font-medium text-[var(--prism-accent-1)]">
                {shader.technique[0]}
              </span>
              <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium ${COMPLEXITY_BADGE[shader.complexity]}`}>
                {shader.complexity}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}

const ShaderCard = memo(ShaderCardInner);
export default ShaderCard;
