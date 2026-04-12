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
        setScrolled(window.scrollY > 20);
        ticking = false;
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const links = [
    { href: '/', label: 'Home' },
    { href: '/explore', label: 'Explore' },
    { href: '/about', label: 'About' },
  ];

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ${
        scrolled
          ? 'border-[var(--prism-border)] bg-[var(--prism-bg)]/95 backdrop-blur-md'
          : 'border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <span
            className="text-sm font-bold tracking-[0.08em]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            PRISM
          </span>
        </Link>

        <div className="flex items-center gap-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                pathname === link.href
                  ? 'text-[var(--prism-text)]'
                  : 'text-[var(--prism-text-muted)] hover:text-[var(--prism-text)]'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <a
            href="https://github.com/vsthakur2310/Prism"
            target="_blank"
            rel="noopener noreferrer"
            className="ml-3 rounded-lg border border-[var(--prism-border)] px-3.5 py-1.5 text-sm text-[var(--prism-text-muted)] transition-colors hover:border-[#444] hover:text-[var(--prism-text)]"
          >
            GitHub
          </a>
        </div>
      </div>
    </nav>
  );
}
