import { useEffect, useRef, useState } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
// inlined so the wordmark can follow the nav colour (its text paths are drawn in currentColor)
import brandLogoSvg from '../assets/hero/brand-logo.svg?raw';
import './TopNav.css';

const BRAND_LOGO = brandLogoSvg.replaceAll('fill="black"', 'fill="currentColor"');

type NavTheme = 'light' | 'dark';

const PAGES = [
  { href: '/work', label: 'Works' },
  { href: '/lab', label: 'Lab' },
  { href: '/interactions', label: 'Interactions' },
  { href: '/resume', label: 'Resume' },
];

export default function TopNav() {
  // a case study belongs to Works
  const path = window.location.pathname.replace(/^\/projects(?=\/)/, '/work');
  const links = useScrollReveal<HTMLElement>();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<NavTheme>('light'); // light = dark text on a light background
  const headerRef = useRef<HTMLElement>(null);

  // Pick the nav colours from whatever section is currently underneath it.
  // Sections declare `data-nav-theme="light|dark"`; no declaration means a light page.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    let frame: number | null = null;

    const measure = () => {
      frame = null;
      const { top, height } = header.getBoundingClientRect();
      const y = Math.min(window.innerHeight - 1, Math.max(0, top + height / 2));
      const under = document
        .elementsFromPoint(window.innerWidth / 2, y)
        .find((el) => !header.contains(el));
      const declared = under?.closest<HTMLElement>('[data-nav-theme]')?.dataset.navTheme;
      setTheme(declared === 'dark' ? 'dark' : 'light');
    };

    const schedule = () => {
      if (frame === null) frame = requestAnimationFrame(measure);
    };

    // a section can change its own theme without any scrolling (e.g. the project backdrop colours)
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-nav-theme'] });

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    measure();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  // Close the mobile menu on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="top-nav" data-theme={theme} ref={headerRef}>
      <a className="top-nav__brand" href="/" aria-label="Abhijeet Punia">
        <span
          className="top-nav__brand-logo"
          role="img"
          aria-label="Abhijeet Punia"
          dangerouslySetInnerHTML={{ __html: BRAND_LOGO }}
        />
      </a>

      <button
        type="button"
        className={`top-nav__toggle ${open ? 'top-nav__toggle--open' : ''}`}
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="primary-nav"
        onClick={() => setOpen((value) => !value)}
      >
        <span />
        <span />
      </button>

      <nav
        id="primary-nav"
        className={`top-nav__links reveal ${links.visible ? 'reveal--visible' : ''} ${
          open ? 'top-nav__links--open' : ''
        }`}
        ref={links.ref}
        aria-label="Primary"
        onClick={() => setOpen(false)}
      >
        <span className="top-nav__group">
          {PAGES.map((page) => (
            <a key={page.href} href={page.href} aria-current={path.startsWith(page.href) ? 'page' : undefined}>
              {page.label}
            </a>
          ))}
        </span>
        <a className="top-nav__cta" href="/#contact">
          <span className="top-nav__cta-label">Contact me</span>
        </a>
      </nav>
    </header>
  );
}
