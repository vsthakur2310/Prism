'use client';

import { memo } from 'react';
import Link from 'next/link';
import { useShaderSlot } from '@/hooks/useShaderSlot';
import type { ShaderEntry } from '@/data/shaders';

interface Props {
  shader: ShaderEntry;
  index?: number;
}

function ShaderCardInner({ shader, index = 0 }: Props) {
  const { ref, shouldMount, loaded, onLoad } = useShaderSlot<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className="animate-[fadeSlideIn_0.35s_ease-out_both]"
      style={{ animationDelay: `${Math.min(index * 30, 250)}ms` }}
    >
      <Link href={`/shader/${shader.slug}`} prefetch={false} className="group block">
        <div className="overflow-hidden rounded-xl border border-[var(--prism-border)] bg-[var(--prism-surface)] transition-all duration-200 group-hover:border-[#444] group-hover:bg-[var(--prism-surface-raised)]">
          <div className="relative aspect-[16/10]">
            {shouldMount && (
              <iframe
                data-shader={shader.slug}
                src={`/shaders/${shader.slug}.html`}
                className="pointer-events-none absolute inset-0 h-full w-full border-0"
                style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.5s ease-out' }}
                loading="lazy"
                sandbox="allow-scripts"
                onLoad={onLoad}
                title={shader.title}
              />
            )}
            {shouldMount && !loaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-[var(--prism-surface)]">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#333] border-t-[var(--prism-accent)]" />
              </div>
            )}
            {!shouldMount && (
              <div className="absolute inset-0 flex items-center justify-center bg-[var(--prism-surface)]">
                <span className="font-mono text-2xl font-bold text-[var(--prism-border)]">
                  {String(shader.number).padStart(2, '0')}
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-[var(--prism-border)] px-3.5 py-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] tabular-nums text-[var(--prism-accent)]">
                  #{String(shader.number).padStart(2, '0')}
                </span>
                <h3 className="truncate text-sm font-medium">{shader.title}</h3>
              </div>
            </div>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
              className="ml-2 flex-shrink-0 text-transparent transition-colors group-hover:text-[var(--prism-text-muted)]">
              <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>
      </Link>
    </div>
  );
}

const ShaderCard = memo(ShaderCardInner);
export default ShaderCard;
