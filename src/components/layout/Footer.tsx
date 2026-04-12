import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-[var(--prism-border)]">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <span className="text-sm font-bold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
              PRISM
            </span>
            <p className="mt-3 text-sm leading-relaxed text-[var(--prism-text-muted)]">
              84 handcrafted WebGL experiences.<br />Zero shader libraries. MIT Licensed.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--prism-text-muted)]">Platform</h4>
            <div className="mt-3 flex flex-col gap-2">
              <Link href="/explore" className="text-sm text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]">Explore</Link>
              <Link href="/about" className="text-sm text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]">About</Link>
            </div>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--prism-text-muted)]">Categories</h4>
            <div className="mt-3 flex flex-col gap-2">
              <Link href="/explore?category=Fluid+%26+Flow" className="text-sm text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]">Fluid & Flow</Link>
              <Link href="/explore?category=Geometric+%26+Math" className="text-sm text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]">Geometric & Math</Link>
              <Link href="/explore?category=Space+%26+Cosmos" className="text-sm text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]">Space & Cosmos</Link>
            </div>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--prism-text-muted)]">Open Source</h4>
            <div className="mt-3 flex flex-col gap-2">
              <a href="https://github.com/vsthakur2310/Prism" target="_blank" rel="noopener noreferrer" className="text-sm text-[var(--prism-text-muted)] transition-colors hover:text-[var(--prism-text)]">GitHub</a>
              <span className="text-sm text-[var(--prism-text-muted)]">MIT License</span>
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-[var(--prism-border)] pt-6 text-center text-xs text-[var(--prism-text-muted)]">
          Built with Next.js, Three.js, and raw GLSL.
        </div>
      </div>
    </footer>
  );
}
