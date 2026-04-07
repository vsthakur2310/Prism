import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="mx-auto max-w-2xl px-5">
        <h1
          className="text-3xl font-semibold animate-[fadeSlideIn_0.5s_ease-out_both]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          About PRISM
        </h1>

        <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-[var(--prism-text-muted)]">
          <p className="animate-[fadeSlideIn_0.5s_ease-out_both]" style={{ animationDelay: '80ms' }}>
            PRISM is an open-source creative engineering platform showcasing 84 fully original,
            handcrafted WebGL experiences. Every shader, every particle system, every fluid simulation
            is written from scratch — zero shader libraries, zero copy-paste.
          </p>

          <p className="animate-[fadeSlideIn_0.5s_ease-out_both]" style={{ animationDelay: '160ms' }}>
            The platform spans eight categories: Fluid & Flow, Geometric & Math, Space & Cosmos,
            Organic & Biology, Data & Network, Retro & Glitch, Physics Simulations, and Three.js
            Signature Experiences.
          </p>

          <h2 className="!mt-10 text-xl font-semibold text-[var(--prism-text)]" style={{ fontFamily: 'var(--font-display)' }}>
            Brand Color Sync
          </h2>
          <p>
            Paste any website URL into the sync bar, and the entire gallery transforms to match
            that site&apos;s color palette. Server-side extraction via node-vibrant analyzes images
            and CSS to produce five dominant colors, then broadcasts them to every shader via postMessage.
          </p>

          <h2 className="!mt-10 text-xl font-semibold text-[var(--prism-text)]" style={{ fontFamily: 'var(--font-display)' }}>
            Tech Stack
          </h2>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
            {[
              'Next.js 14', 'TypeScript', 'Tailwind CSS', 'Three.js', 'Raw WebGL2',
              'GLSL ES 3.0', 'GSAP 3', 'Framer Motion', 'node-vibrant',
              'Zustand', 'react-virtual', 'Canvas 2D',
            ].map((tech, i) => (
              <div
                key={tech}
                className="rounded-lg bg-[var(--prism-surface)] px-3 py-2 text-[13px] text-[var(--prism-text)]/80 animate-[fadeSlideIn_0.3s_ease-out_both]"
                style={{ boxShadow: 'var(--shadow-border)', animationDelay: `${i * 30}ms` }}
              >
                {tech}
              </div>
            ))}
          </div>

          <h2 className="!mt-10 text-xl font-semibold text-[var(--prism-text)]" style={{ fontFamily: 'var(--font-display)' }}>
            Performance
          </h2>
          <p>
            Shaders auto-play when visible using IntersectionObserver. The gallery uses
            virtual scrolling. Three.js scenes dispose assets on unmount.
            Target: 60fps on M2 Mac, 30fps on mid-range Android.
          </p>

          <h2 className="!mt-10 text-xl font-semibold text-[var(--prism-text)]" style={{ fontFamily: 'var(--font-display)' }}>
            License
          </h2>
          <p>
            MIT License. Use any shader in your own projects.
          </p>

          <div className="!mt-10 flex gap-3">
            <Link
              href="/explore"
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-[#111113] transition-[opacity] duration-150 hover:opacity-90"
            >
              Explore Shaders
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg px-5 py-2.5 text-sm font-medium text-[var(--prism-text-muted)] transition-[color] duration-150 hover:text-[var(--prism-text)]"
              style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.08)' }}
            >
              View on GitHub
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
