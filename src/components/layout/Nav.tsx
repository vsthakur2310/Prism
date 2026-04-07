'use client';

import Link from 'next/link';
import { useEffect, useState, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const rafRef = useRef<number>(0);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      rafRef.current = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 50);
        ticking = false;
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const isHome = pathname === '/';

  const links = [
    { href: '/', label: 'Home' },
    { href: '/explore', label: 'Explore' },
    { href: '/about', label: 'About' },
  ];

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-200 ${
        scrolled || !isHome
          ? 'bg-[var(--prism-bg)]/95 backdrop-blur-md'
          : 'bg-transparent'
      }`}
      style={{
        boxShadow: scrolled || !isHome ? 'inset 0 -1px 0 0 rgba(255,255,255,0.04)' : 'none',
      }}
    >
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-between px-5">
        <Link href="/" className="group flex items-center gap-2 py-2">
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="opacity-60 transition-[opacity] duration-150 group-hover:opacity-100">
            <polygon points="10,2 17,7 14.5,16 5.5,16 3,7" stroke="url(#navGrad)" strokeWidth="1.5" fill="none" />
            <defs>
              <linearGradient id="navGrad" x1="0" y1="0" x2="20" y2="20">
                <stop offset="0%" stopColor="var(--prism-accent-1)" />
                <stop offset="100%" stopColor="var(--prism-accent-2)" />
              </linearGradient>
            </defs>
          </svg>
          <span className="text-sm font-semibold tracking-tight text-[var(--prism-text)]" style={{ fontFamily: 'var(--font-display)' }}>
            PRISM
          </span>
        </Link>

        <div className="flex items-center gap-0.5">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-[color,background-color] duration-150 ${
                pathname === link.href
                  ? 'text-[var(--prism-text)]'
                  : 'text-[var(--prism-text-muted)] hover:text-[var(--prism-text)]'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <span className="mx-1.5 h-3 w-px bg-white/[0.06]" />
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md px-2.5 py-1.5 text-[13px] text-[var(--prism-text-muted)] transition-[color] duration-150 hover:text-[var(--prism-text)]"
          >
            GitHub
          </a>
        </div>
      </div>
    </nav>
  );
}
