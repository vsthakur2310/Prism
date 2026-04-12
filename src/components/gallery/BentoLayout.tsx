'use client';

import { memo } from 'react';
import Link from 'next/link';
import ShaderCard from './ShaderCard';
import { useShaderSlot } from '@/hooks/useShaderSlot';
import type { ShaderEntry } from '@/data/shaders';

interface Props {
  shaders: ShaderEntry[];
}

const BentoHeroCard = memo(function BentoHeroCard({ shader }: { shader: ShaderEntry }) {
  const { ref, shouldMount, loaded, onLoad } = useShaderSlot<HTMLDivElement>();

  return (
    <Link href={`/shader/${shader.slug}`} prefetch={false} className="group block h-full">
      <div
        ref={ref}
        className="relative h-full min-h-[360px] overflow-hidden rounded-xl border border-[var(--prism-border)] bg-[var(--prism-surface)] transition-all duration-200 group-hover:border-[#444]"
      >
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
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#333] border-t-[var(--prism-accent)]" />
          </div>
        )}
        {!shouldMount && (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--prism-surface)]">
            <span className="font-mono text-4xl font-bold text-[var(--prism-border)]">
              {String(shader.number).padStart(2, '0')}
            </span>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 pt-20">
          <span className="font-mono text-sm font-bold tabular-nums text-[var(--prism-accent)]">
            #{String(shader.number).padStart(2, '0')}
          </span>
          <h3 className="mt-1 text-2xl font-bold text-white">{shader.title}</h3>
          <p className="mt-1 text-sm text-white/50">{shader.description}</p>
        </div>
      </div>
    </Link>
  );
});

export default function BentoLayout({ shaders }: Props) {
  if (shaders.length === 0) return null;

  const hero = shaders[0];
  const supporting = shaders.slice(1, 5);
  const rest = shaders.slice(5);

  return (
    <div className="space-y-4 px-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:grid-rows-2">
        <div className="lg:col-span-2 lg:row-span-2">
          <BentoHeroCard shader={hero} />
        </div>
        {supporting.map((shader, i) => (
          <ShaderCard key={shader.slug} shader={shader} index={i} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {rest.map((shader, i) => (
          <ShaderCard key={shader.slug} shader={shader} index={i + 4} />
        ))}
      </div>
    </div>
  );
}
