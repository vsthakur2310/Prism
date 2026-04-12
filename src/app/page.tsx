'use client';

import Link from 'next/link';
import { memo } from 'react';
import BrandSyncBar from '@/components/sync/BrandSyncBar';
import ShaderCard from '@/components/gallery/ShaderCard';
import { useShaderSlot } from '@/hooks/useShaderSlot';
import { CATEGORIES, getFeaturedShaders, getShadersByCategory } from '@/data/shaders';
import type { ShaderEntry } from '@/data/shaders';

const stats = [
  { value: '84', label: 'Shaders' },
  { value: '12', label: 'Techniques' },
  { value: '0', label: 'Dependencies' },
  { value: 'MIT', label: 'Licensed' },
];

export default function HomePage() {
  const featured = getFeaturedShaders();

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-[var(--prism-border)] pb-12 pt-28">
        <div className="mx-auto max-w-6xl px-6">
          <h1
            className="max-w-3xl text-5xl font-bold leading-[1.1] tracking-tight sm:text-6xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            84 handcrafted WebGL
            <br />
            <span className="text-[var(--prism-accent)]">shader experiences</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-[var(--prism-text-muted)]">
            An open-source collection of original GLSL fragment shaders, Three.js scenes, and Canvas 2D generative art. Zero libraries. All handwritten.
          </p>
          <div className="mt-8 flex items-center gap-3">
            <Link
              href="/explore"
              className="rounded-lg bg-[var(--prism-accent)] px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Explore shaders
            </Link>
            <a
              href="https://github.com/vsthakur2310/Prism"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-[var(--prism-border)] px-5 py-2.5 text-sm font-medium text-[var(--prism-text-muted)] transition-colors hover:border-[#444] hover:text-[var(--prism-text)]"
            >
              View on GitHub
            </a>
          </div>

          {/* Stats row */}
          <div className="mt-14 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {stats.map((stat, i) => (
              <div key={stat.label} className="animate-[fadeSlideIn_0.4s_ease-out_both]" style={{ animationDelay: `${i * 60}ms` }}>
                <div className="text-3xl font-bold tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>
                  {stat.value}
                </div>
                <div className="mt-1 text-sm text-[var(--prism-text-muted)]">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <BrandSyncBar />

      {/* Featured */}
      <section id="featured" className="border-b border-[var(--prism-border)] py-14">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--prism-accent)]">Featured</p>
              <h2 className="mt-1 text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                Handpicked shaders
              </h2>
            </div>
            <Link
              href="/explore"
              className="text-sm text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]"
            >
              See all →
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.slice(0, 3).map((shader, i) => (
              <div
                key={shader.slug}
                className="animate-[fadeSlideIn_0.4s_ease-out_both]"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <FeaturedCard shader={shader} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Category strips */}
      <section className="py-14">
        {CATEGORIES.map((category) => {
          const categoryShaders = getShadersByCategory(category);
          if (categoryShaders.length === 0) return null;
          return (
            <div key={category} className="mb-12 last:mb-0">
              <div className="mx-auto flex max-w-6xl items-center justify-between px-6">
                <h3 className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                  {category}
                </h3>
                <Link
                  href={`/explore?category=${encodeURIComponent(category)}`}
                  className="text-sm text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]"
                >
                  View all →
                </Link>
              </div>
              <div className="mt-5 flex gap-4 overflow-x-auto px-6 pb-4 scrollbar-none">
                {categoryShaders.slice(0, 8).map((shader, i) => (
                  <div key={shader.slug} className="flex-shrink-0">
                    <ShaderCard shader={shader} index={i} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      {/* CTA */}
      <section className="border-t border-[var(--prism-border)] py-20">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <h2
            className="text-3xl font-bold sm:text-4xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Explore the full collection
          </h2>
          <p className="mx-auto mt-4 max-w-md text-base text-[var(--prism-text-muted)]">
            84 shaders across 8 categories. Each one handcrafted, interactive, and open source.
          </p>
          <Link
            href="/explore"
            className="mt-8 inline-block rounded-lg bg-[var(--prism-accent)] px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            Open gallery
          </Link>
        </div>
      </section>
    </div>
  );
}

/* Featured card — taller, cleaner */
const FeaturedCardInner = ({ shader }: { shader: ShaderEntry }) => {
  const { ref, shouldMount, loaded, onLoad } = useShaderSlot<HTMLDivElement>();

  return (
    <Link href={`/shader/${shader.slug}`} prefetch={false} className="group block">
      <div
        ref={ref}
        className="relative overflow-hidden rounded-xl border border-[var(--prism-border)] bg-[var(--prism-surface)] transition-[border-color] duration-200 group-hover:border-[#333]"
      >
        <div className="relative h-[240px]">
          {shouldMount && (
            <iframe
              data-shader={shader.slug}
              src={`/shaders/${shader.slug}.html`}
              className="pointer-events-none absolute inset-0 h-full w-full border-0"
              style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.4s ease-out' }}
              loading="lazy"
              sandbox="allow-scripts"
              onLoad={onLoad}
              title={shader.title}
            />
          )}
          {shouldMount && !loaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#333] border-t-[var(--prism-accent)]" />
            </div>
          )}
          {!shouldMount && <div className="absolute inset-0 bg-[var(--prism-surface)]" />}
        </div>
        <div className="border-t border-[var(--prism-border)] p-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs tabular-nums text-[var(--prism-accent)]">
              #{String(shader.number).padStart(2, '0')}
            </span>
            <h3 className="text-sm font-semibold">{shader.title}</h3>
          </div>
          <p className="mt-1 line-clamp-1 text-xs text-[var(--prism-text-muted)]">{shader.description}</p>
        </div>
      </div>
    </Link>
  );
};
const FeaturedCard = memo(FeaturedCardInner);
