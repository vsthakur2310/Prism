'use client';

import { useState, useEffect, useRef, memo } from 'react';
import Link from 'next/link';
import ShaderCard from './ShaderCard';
import type { ShaderEntry } from '@/data/shaders';

interface Props {
  shaders: ShaderEntry[];
}

const BentoHeroCard = memo(function BentoHeroCard({ shader }: { shader: ShaderEntry }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: '200px 0px', threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Link href={`/shader/${shader.slug}`} prefetch={false} className="group/bento block">
      <div
        ref={cardRef}
        className="relative h-[420px] overflow-hidden rounded-xl bg-[var(--prism-surface)] transition-[transform,box-shadow] duration-200 ease-out group-hover/bento:-translate-y-1"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {isVisible && (
          <iframe
            data-shader={shader.slug}
            src={`/shaders/${shader.slug}.html`}
            className="pointer-events-none absolute inset-0 h-full w-full border-0"
            style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.4s ease-out' }}
            loading="lazy"
            sandbox="allow-scripts"
            onLoad={() => setLoaded(true)}
            title={shader.title}
          />
        )}
        {isVisible && !loaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-4 w-4 animate-spin rounded-full border-[1.5px] border-white/20 border-t-white/60" />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 pt-16">
          <span className="font-mono text-sm font-bold tabular-nums text-[var(--prism-accent-2)]">
            #{String(shader.number).padStart(2, '0')}
          </span>
          <h3 className="mt-1 text-2xl font-semibold text-white">{shader.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-white/50">{shader.description}</p>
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
    <div className="space-y-4 px-4">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3 lg:grid-rows-2">
        <div className="lg:col-span-2 lg:row-span-2">
          <BentoHeroCard shader={hero} />
        </div>
        {supporting.map((shader) => (
          <div key={shader.slug} className="h-[200px]">
            <ShaderCard shader={shader} />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {rest.map((shader, i) => (
          <ShaderCard key={shader.slug} shader={shader} index={i} />
        ))}
      </div>
    </div>
  );
}
