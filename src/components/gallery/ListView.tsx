'use client';

import Link from 'next/link';
import type { ShaderEntry } from '@/data/shaders';

interface Props {
  shaders: ShaderEntry[];
}

const COMPLEXITY_STYLE: Record<string, string> = {
  beginner: 'text-emerald-400',
  intermediate: 'text-cyan-400',
  advanced: 'text-violet-400',
  extreme: 'text-rose-400',
};

export default function ListView({ shaders }: Props) {
  return (
    <div className="mx-auto max-w-5xl px-4">
      <div className="sticky top-[6rem] z-10 grid grid-cols-12 gap-4 border-b border-[var(--prism-border)] bg-[var(--prism-bg)] px-4 py-2.5 text-xs font-semibold uppercase tracking-widest text-[var(--prism-text-muted)]">
        <div className="col-span-1">#</div>
        <div className="col-span-3">Name</div>
        <div className="col-span-3">Category</div>
        <div className="col-span-2">Technique</div>
        <div className="col-span-1">Level</div>
        <div className="col-span-2">Input</div>
      </div>

      <div className="divide-y divide-[var(--prism-border)]/50">
        {shaders.map((shader, i) => (
          <Link
            key={shader.slug}
            href={`/shader/${shader.slug}`}
            prefetch={false}
            className="group grid grid-cols-12 items-center gap-4 px-4 py-3 transition-colors hover:bg-[var(--prism-surface)] animate-[fadeSlideIn_0.3s_ease-out_both]"
            style={{ animationDelay: `${Math.min(i * 15, 250)}ms` }}
          >
            <div className="col-span-1 font-mono text-sm tabular-nums text-[var(--prism-text-muted)]">
              {String(shader.number).padStart(2, '0')}
            </div>
            <div className="col-span-3 text-sm font-medium text-[var(--prism-text-muted)] group-hover:text-[var(--prism-text)]">
              {shader.title}
            </div>
            <div className="col-span-3 text-xs text-[var(--prism-text-muted)]">
              {shader.category}
            </div>
            <div className="col-span-2 text-xs text-[var(--prism-text-muted)]">
              {shader.technique[0]}
            </div>
            <div className={`col-span-1 text-xs capitalize ${COMPLEXITY_STYLE[shader.complexity] || 'text-white'}`}>
              {shader.complexity}
            </div>
            <div className="col-span-2 flex items-center justify-between">
              <span className="text-xs text-[var(--prism-text-muted)]">
                {shader.interactive.filter(i => i !== 'none').join(', ') || '—'}
              </span>
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none"
                className="text-transparent transition-colors group-hover:text-[var(--prism-text-muted)]">
                <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
