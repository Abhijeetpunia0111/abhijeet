import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { projectPath, projects } from '../data/projects';
import type { Project } from '../data/projects';
import './Projects.css';

/** One theme per card (cycled). `bg` is also the full-screen backdrop colour. Keep at least as many themes as projects. */
const projectThemes = [
  { bg: '#b5e770', circle: '#c6ee8e', square: '#9fd358', ink: '#06393c', sub: '#2f5a2a' },
  { bg: '#ffd600', circle: '#ffec28', square: '#e6c100', ink: '#0a0a0a', sub: '#5c4d00' },
  { bg: '#e6412a', circle: '#340500', square: '#ca3925', ink: '#1a0300', sub: '#5c1608' },
  { bg: '#fcfbf8', circle: '#fdfbf9', square: '#dfddda', ink: '#070707', sub: '#6b6b6b' },
  { bg: '#f6fe99', circle: '#f6fe99', square: '#d8e087', ink: '#070707', sub: '#5a5e2e' },
  { bg: '#fbf8f2', circle: '#ffffff', square: '#e0e0e0', ink: '#070707', sub: '#6b6b6b' },
  { bg: '#ffd9c2', circle: '#ffe6d6', square: '#f1c2a5', ink: '#1f0d03', sub: '#7a4a2e' },
];

type Theme = (typeof projectThemes)[number];

/** Plays the video only while it is on screen, and only loads it lazily. */
function LazyVideo({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;

    const sync = () => {
      if (visible && !reduced.matches) {
        if (!video.getAttribute('src')) video.src = src;
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0.01 });

    observer.observe(video);
    reduced.addEventListener('change', sync);

    return () => {
      observer.disconnect();
      reduced.removeEventListener('change', sync);
      video.pause();
    };
  }, [src]);

  return <video ref={ref} poster={poster} preload="none" muted loop playsInline />;
}

function Media({ theme, project }: { theme: Theme; project: Project }) {
  return (
    <div className="fw-media">
      <div className="fw-media__fill" style={{ backgroundColor: project.cardBg ?? theme.square }}>
        {project.image ? (
          <img
            src={project.image}
            alt=""
            loading="lazy"
            decoding="async"
            style={{ objectFit: project.cardFit ?? 'cover' }}
          />
        ) : project.video ? (
          <LazyVideo src={project.video} poster={project.poster} />
        ) : null}
      </div>
      <a className="fw-media__link" href={projectPath(project.slug)} aria-hidden="true" tabIndex={-1} />
    </div>
  );
}

export default function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1); // index of the theme currently filling the backdrop
  const [finished, setFinished] = useState(false); // last card has reached the top -> back to dark
  const pendingRef = useRef(-1);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const list = listRef.current;
    if (!section || !list) return;

    const cards = Array.from(list.children) as HTMLElement[];
    const rest = cards.slice(1);
    const last = cards.at(-1);
    const desktop = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)');
    let frame: number | null = null;

    // Debounced so quick flicks of the scroll wheel don't flicker through colours.
    const commit = (index: number) => {
      if (index === pendingRef.current) return;
      pendingRef.current = index;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        setActive(index);
      }, 90);
    };

    const measure = () => {
      frame = null;
      setFinished(!!last && last.getBoundingClientRect().top <= 0);

      const vh = window.innerHeight;
      const sectionRect = section.getBoundingClientRect();
      if (sectionRect.top > 0) return commit(-1);

      const cushion = sectionRect.bottom <= vh ? 0 : 48;
      let index = 0;
      let line = sectionRect.top;
      for (const [i, card] of rest.entries()) {
        const rect = card.getBoundingClientRect();
        line = Math.max(line + cushion, Math.min(rect.top - vh / 2, rect.bottom - vh));
        if (line > 0) break;
        index = i + 1;
      }
      commit(index);
    };

    const schedule = () => {
      if (desktop.matches && frame === null) frame = window.requestAnimationFrame(measure);
    };

    const onModeChange = () => {
      if (desktop.matches) return schedule();
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
      pendingRef.current = -1;
      setActive(-1);
      setFinished(false);
    };

    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(list);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    desktop.addEventListener('change', onModeChange);
    schedule();

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      desktop.removeEventListener('change', onModeChange);
      if (frame !== null) window.cancelAnimationFrame(frame);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const shown = projects.slice(0, projectThemes.length);

  return (
    <section
      ref={sectionRef}
      className="fw"
      id="works"
      aria-label="Featured work"
      // dark until a project colour fills the backdrop (every project colour takes dark text)
      data-nav-theme={active >= 0 && !finished ? 'light' : 'dark'}
    >
      <div className="fw__backdrop" aria-hidden="true">
        <div className="fw__sticky">
          {projectThemes.map(({ bg }, i) => (
            <div
              key={i}
              className="fw__layer"
              style={{ backgroundColor: bg, opacity: active >= i ? 1 : 0 }}
            />
          ))}
          <div className="fw__layer fw__layer--dark" style={{ opacity: finished ? 1 : 0 }} />
        </div>
      </div>

      <h2 className="fw__label" style={{ color: projectThemes[active]?.ink } as CSSProperties}>
        Featured Work
      </h2>

      <div ref={listRef} className="fw__list">
        {shown.map((project, i) => {
          const theme = projectThemes[i % projectThemes.length];
          const transparent = active === i && !(finished && i === shown.length - 1);
          return (
            <article
              key={project.slug}
              className="fw-card"
              style={{ backgroundColor: transparent ? 'transparent' : theme.bg }}
            >
              <Media theme={theme} project={project} />
              <div className="fw-card__meta">
                <h3 className="fw-card__title" style={{ color: theme.ink }}>
                  <a href={projectPath(project.slug)}>
                    {project.title} <span style={{ color: theme.sub }}>{project.subtitle}</span>
                  </a>
                </h3>
                {project.tags.length > 0 && (
                  <div className="fw-card__tags">
                    {project.tags.map((tag) => (
                      <span key={tag} style={{ backgroundColor: theme.square, color: theme.ink }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <a className="fw__all" href="/work">
        View all projects <span aria-hidden="true">→</span>
      </a>
    </section>
  );
}
