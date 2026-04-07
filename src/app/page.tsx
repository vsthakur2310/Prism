'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import BrandSyncBar from '@/components/sync/BrandSyncBar';
import ShaderCard from '@/components/gallery/ShaderCard';
import { CATEGORIES, getFeaturedShaders, getShadersByCategory } from '@/data/shaders';

const ToroidalHeroCanvas = dynamic(() => import('@/components/hero/ToroidalHeroCanvas'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 bg-[var(--prism-bg)]" />
  ),
});

const GlyphShaders = dynamic(() => import('@/components/hero/GlyphShaders'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center">
      <h1 className="text-[90px] font-black tracking-tighter sm:text-[100px]" style={{ fontFamily: 'var(--font-display)' }}>
        <span className="text-gradient-spectrum">PRISM</span>
      </h1>
    </div>
  ),
});

const stats = [
  { value: '84', label: 'Shaders' },
  { value: '12', label: 'Techniques' },
  { value: 'Zero', label: 'Dependencies' },
  { value: 'MIT', label: 'Licensed' },
];

const steps = [
  {
    step: '01',
    title: 'Write GLSL',
    description: 'Every shader is handcrafted from scratch — raw GLSL fragment and vertex shaders, no libraries.',
    code: `void main() {\n  vec2 uv = gl_FragCoord.xy / u_res;\n  float d = length(uv - 0.5);\n  vec3 col = palette(d + u_time);\n  fragColor = vec4(col, 1.0);\n}`,
  },
  {
    step: '02',
    title: 'Add Interactivity',
    description: 'Mouse, touch, gyroscope — each shader responds to user input through uniforms.',
    code: `uniform vec2 u_mouse;\nfloat influence = 0.3 /\n  (1.0 + length(uv - u_mouse)\n   * 3.0);\nvec2 distorted = uv +\n  curl(uv) * influence;`,
  },
  {
    step: '03',
    title: 'Sync Colors',
    description: 'Every shader reads from a shared palette. Change your brand colors and the entire gallery transforms.',
    code: `addEventListener('message',\n  (e) => {\n    if (e.data.type === 'palette')\n      applyPalette(e.data.colors);\n  }\n);`,
  },
];

export default function HomePage() {
  const featured = getFeaturedShaders();

  return (
    <div className="relative">
      <section className="relative h-screen overflow-hidden">
        <ToroidalHeroCanvas />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="animate-[fadeSlideIn_0.6s_ease-out_both]" style={{ animationDelay: '100ms' }}>
              <GlyphShaders />
            </div>
            <p
              className="mt-5 max-w-md animate-[fadeSlideIn_0.6s_ease-out_both] text-base leading-relaxed text-[var(--prism-text-muted)] sm:text-lg"
              style={{ animationDelay: '250ms' }}
            >
              84 handcrafted WebGL experiences. Zero shader libraries. Infinite spectrum.
            </p>
            <div
              className="mt-7 flex items-center justify-center gap-3 animate-[fadeSlideIn_0.6s_ease-out_both]"
              style={{ animationDelay: '400ms' }}
            >
              <Link
                href="/explore"
                className="rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-[#111113] transition-[transform,opacity] duration-150 hover:-translate-y-px hover:opacity-90"
              >
                Explore Shaders
              </Link>
              <a
                href="#featured"
                className="rounded-lg px-5 py-2.5 text-sm font-medium text-[var(--prism-text-muted)] transition-[background-color,color] duration-150 hover:bg-white/[0.05] hover:text-[var(--prism-text)]"
                style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.08)' }}
              >
                See Featured
              </a>
            </div>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--prism-bg)] to-transparent" />
      </section>

      <BrandSyncBar />

      {/* Featured */}
      <section id="featured" className="mx-auto max-w-7xl px-5 py-16">
        <h2
          className="mb-1 text-2xl font-semibold"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Featured
        </h2>
        <p className="mb-6 text-sm text-[var(--prism-text-muted)]">
          Handpicked shaders running live.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.slice(0, 3).map((shader, i) => (
            <div
              key={shader.slug}
              className="animate-[fadeSlideIn_0.5s_ease-out_both]"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <FeaturedCard shader={shader} />
            </div>
          ))}
        </div>
      </section>

      {/* Category Strips */}
      <section className="py-8">
        {CATEGORIES.map((category) => {
          const categoryShaders = getShadersByCategory(category);
          if (categoryShaders.length === 0) return null;
          return (
            <div key={category} className="mb-8">
              <div className="mx-auto flex max-w-7xl items-center justify-between px-5">
                <h3 className="text-base font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
                  {category}
                </h3>
                <Link
                  href={`/explore?category=${encodeURIComponent(category)}`}
                  className="hit-area-expand text-[13px] text-[var(--prism-text-muted)] transition-[color] duration-150 hover:text-[var(--prism-text)]"
                >
                  View All →
                </Link>
              </div>
              <div className="mt-3 flex gap-3 overflow-x-auto px-5 pb-3 scrollbar-none">
                {categoryShaders.slice(0, 6).map((shader, i) => (
                  <div key={shader.slug} className="flex-shrink-0">
                    <ShaderCard shader={shader} index={i} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      {/* Stats */}
      <section style={{ boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.04), inset 0 -1px 0 0 rgba(255,255,255,0.04)' }}>
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 px-5 py-12 md:grid-cols-4">
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className="text-center animate-[fadeSlideIn_0.4s_ease-out_both]"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="text-3xl font-bold tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>
                {stat.value}
              </div>
              <div className="mt-1 text-[13px] text-[var(--prism-text-muted)]">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-5xl px-5 py-16">
        <h2 className="mb-8 text-center text-2xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
          How It Works
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {steps.map((step, i) => (
            <div
              key={step.step}
              className="rounded-xl bg-[var(--prism-surface)] p-5 animate-[fadeSlideIn_0.5s_ease-out_both]"
              style={{
                animationDelay: `${i * 100}ms`,
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <span className="font-mono text-[11px] font-bold tabular-nums text-[var(--prism-text-muted)]">
                Step {step.step}
              </span>
              <h3 className="mt-2 text-base font-semibold">{step.title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--prism-text-muted)]">
                {step.description}
              </p>
              <pre
                className="mt-3 overflow-x-auto rounded-lg bg-[var(--prism-bg)] p-3 text-[11px] leading-relaxed text-[var(--prism-accent-3)]/70"
                style={{ boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.04)' }}
              >
                <code style={{ fontFamily: 'var(--font-mono)' }}>{step.code}</code>
              </pre>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-3xl px-5 py-16 text-center">
        <h2 className="text-2xl font-semibold sm:text-3xl" style={{ fontFamily: 'var(--font-display)' }}>
          Explore the Full Collection
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-[var(--prism-text-muted)]">
          84 shaders across 8 categories. Each one handcrafted, interactive, and infinitely customizable.
        </p>
        <Link
          href="/explore"
          className="mt-6 inline-block rounded-lg bg-white px-6 py-2.5 text-sm font-medium text-[#111113] transition-[transform,opacity] duration-150 hover:-translate-y-px hover:opacity-90"
        >
          Open Gallery
        </Link>
      </section>
    </div>
  );
}

import { useState, useEffect, useRef, memo } from 'react';
import type { ShaderEntry } from '@/data/shaders';

const FeaturedCardInner = ({ shader }: { shader: ShaderEntry }) => {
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
    <Link
      href={`/shader/${shader.slug}`}
      prefetch={false}
      className="group/feat block"
    >
      <div
        ref={cardRef}
        className="relative h-[260px] overflow-hidden rounded-xl bg-[var(--prism-surface)] transition-[transform,box-shadow] duration-200 ease-out group-hover/feat:-translate-y-1"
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

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 pt-14">
          <span className="font-mono text-[11px] font-bold tabular-nums text-[var(--prism-accent-2)]">
            #{String(shader.number).padStart(2, '0')}
          </span>
          <h3 className="mt-0.5 text-lg font-semibold text-white">{shader.title}</h3>
          <p className="mt-0.5 line-clamp-1 text-[12px] text-white/40">{shader.description}</p>
        </div>
      </div>
    </Link>
  );
};
const FeaturedCard = memo(FeaturedCardInner);
