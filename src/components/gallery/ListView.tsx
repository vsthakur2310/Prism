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
      <div
        className="sticky top-[5.5rem] z-10 grid grid-cols-12 gap-4 rounded-lg bg-[var(--prism-surface)] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--prism-text-muted)]/50"
        style={{ boxShadow: 'var(--shadow-border)' }}
      >
        <div className="col-span-1">#</div>
        <div className="col-span-3">Name</div>
        <div className="col-span-3">Category</div>
        <div className="col-span-2">Technique</div>
        <div className="col-span-1">Level</div>
        <div className="col-span-2">Input</div>
      </div>

      <div className="mt-1 space-y-px">
        {shaders.map((shader, i) => (
          <Link
            key={shader.slug}
            href={`/shader/${shader.slug}`}
            prefetch={false}
            className="group/row grid grid-cols-12 items-center gap-4 rounded-lg px-4 py-2.5 transition-[background-color] duration-100 hover:bg-white/[0.02] animate-[fadeSlideIn_0.3s_ease-out_both]"
            style={{
              animationDelay: `${Math.min(i * 15, 250)}ms`,
              minHeight: '40px',
            }}
          >
            <div className="col-span-1 font-mono text-[13px] font-bold tabular-nums text-[var(--prism-text-muted)]">
              {String(shader.number).padStart(2, '0')}
            </div>
            <div className="col-span-3 text-[13px] font-medium text-[var(--prism-text)]/80 group-hover/row:text-[var(--prism-text)]">
              {shader.title}
            </div>
            <div className="col-span-3 text-[12px] text-[var(--prism-text-muted)]">
              {shader.category}
            </div>
            <div className="col-span-2 text-[12px] text-[var(--prism-text-muted)]">
              {shader.technique[0]}
            </div>
            <div className={`col-span-1 text-[12px] capitalize ${COMPLEXITY_STYLE[shader.complexity] || 'text-white'}`}>
              {shader.complexity}
            </div>
            <div className="col-span-2 flex items-center justify-between">
              <span className="text-[12px] text-[var(--prism-text-muted)]">
                {shader.interactive.filter(i => i !== 'none').join(', ') || '\u2014'}
              </span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 14 14"
                fill="none"
                className="flex-shrink-0 text-white/0 transition-[color] duration-150 group-hover/row:text-white/20"
              >
                <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
