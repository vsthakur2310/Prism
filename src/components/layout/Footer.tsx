import Link from 'next/link';

export default function Footer() {
  return (
    <footer style={{ boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.04)' }}>
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div>
            <span className="text-sm font-semibold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
              PRISM
            </span>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--prism-text-muted)]">
              84 handcrafted WebGL experiences. Zero shader libraries. MIT Licensed.
            </p>
          </div>
          <div>
            <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--prism-text-muted)]/50">Platform</h4>
            <div className="flex flex-col gap-1.5">
              <Link href="/explore" className="text-[13px] text-[var(--prism-text-muted)] transition-[color] duration-150 hover:text-[var(--prism-text)]">Explore Shaders</Link>
              <Link href="/about" className="text-[13px] text-[var(--prism-text-muted)] transition-[color] duration-150 hover:text-[var(--prism-text)]">About</Link>
            </div>
          </div>
          <div>
            <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--prism-text-muted)]/50">Categories</h4>
            <div className="flex flex-col gap-1.5">
              <Link href="/explore?category=Fluid+%26+Flow" className="text-[13px] text-[var(--prism-text-muted)] transition-[color] duration-150 hover:text-[var(--prism-text)]">Fluid & Flow</Link>
              <Link href="/explore?category=Geometric+%26+Math" className="text-[13px] text-[var(--prism-text-muted)] transition-[color] duration-150 hover:text-[var(--prism-text)]">Geometric & Math</Link>
              <Link href="/explore?category=Space+%26+Cosmos" className="text-[13px] text-[var(--prism-text-muted)] transition-[color] duration-150 hover:text-[var(--prism-text)]">Space & Cosmos</Link>
              <Link href="/explore?category=Three.js+Experiences" className="text-[13px] text-[var(--prism-text-muted)] transition-[color] duration-150 hover:text-[var(--prism-text)]">Three.js Experiences</Link>
            </div>
          </div>
          <div>
            <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--prism-text-muted)]/50">Open Source</h4>
            <div className="flex flex-col gap-1.5">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-[13px] text-[var(--prism-text-muted)] transition-[color] duration-150 hover:text-[var(--prism-text)]">GitHub</a>
              <span className="text-[13px] text-[var(--prism-text-muted)]">MIT License</span>
            </div>
          </div>
        </div>
        <div
          className="mt-8 pt-4 text-center text-[11px] text-[var(--prism-text-muted)]/40"
          style={{ boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.04)' }}
        >
          Built with Next.js, Three.js, and raw GLSL. No shader libraries.
        </div>
      </div>
    </footer>
  );
}
