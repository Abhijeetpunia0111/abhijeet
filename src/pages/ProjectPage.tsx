import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import TopNav from '../components/TopNav';
import CaseClips from '../components/CaseClips';
import ProjectHero from '../components/ProjectHero';
import AiSummary from '../components/AiSummary';
import ColorDispersion from '../components/ColorDispersion';
import Footer from '../sections/Footer';
import { projectPath, projects, readingMinutes } from '../data/projects';
import type { Block, Project } from '../data/projects';
import './ProjectPage.css';

/**
 * Anything marked `data-fade` starts hidden and fades up the first time it scrolls into view.
 * (One observer for the whole page; the css lives in ProjectPage.css.)
 */
function useFadeIn() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>('[data-fade]'));
    const show = (el: HTMLElement) => el.setAttribute('data-in', '');

    if (typeof IntersectionObserver === 'undefined') {
      items.forEach(show);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          show(entry.target as HTMLElement);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' },
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

/** Small stagger for items that appear together. */
const delay = (seconds: number): CSSProperties => ({ ['--d' as string]: `${seconds}s` });

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}

/** Shows a poster first; the YouTube player only loads once it is clicked. */
function VideoBlock({ block }: { block: Extract<Block, { type: 'video' }> }) {
  const [playing, setPlaying] = useState(false);
  return (
    <figure className="case__figure case__figure--video" data-fade>
      <div className="case__video">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${block.youtubeId}?autoplay=1&rel=0`}
            title={block.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Play video: ${block.title}`}>
            <img src={block.poster} alt="" loading="lazy" decoding="async" />
            <span className="case__play">
              <PlayIcon />
            </span>
          </button>
        )}
      </div>
      {block.caption && <figcaption>{block.caption}</figcaption>}
    </figure>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'p':
      return <p className="case__p" data-fade>{block.text}</p>;
    case 'punch':
      return <p className="case__punch" data-fade>{block.text}</p>;
    case 'quote':
      return <blockquote className="case__quote" data-fade>{block.text}</blockquote>;
    case 'h3':
      return <h3 className="case__h3" data-fade>{block.text}</h3>;
    case 'list':
      return (
        <ul className="case__list" data-fade>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case 'image':
      return (
        <figure className="case__figure" data-fade>
          <div
            className={block.scroll ? 'case__frame case__frame--scroll' : 'case__frame'}
            {...(block.scroll
              ? { 'data-lenis-prevent': true, tabIndex: 0, role: 'region', 'aria-label': block.alt }
              : {})}
          >
            <img
              src={block.src}
              width={block.width}
              height={block.height}
              alt={block.scroll ? '' : block.alt}
              loading="lazy"
              decoding="async"
            />
          </div>
          {block.caption && <figcaption>{block.caption}</figcaption>}
        </figure>
      );
    case 'video':
      return <VideoBlock block={block} />;
    case 'clips':
      return <CaseClips clips={block.clips} wide={block.wide} caption={block.caption} />;
    case 'swatches':
      return (
        <ul className="case__swatches" data-fade>
          {block.items.map((item) => (
            <li key={item.name}>
              <span style={{ background: item.value }} />
              <strong>{item.name}</strong>
              <code>{item.value}</code>
              <small>{item.use}</small>
            </li>
          ))}
        </ul>
      );
    case 'tokens':
      return (
        <dl className="case__tokens" data-fade>
          {block.rows.map((row) => (
            <div key={row.name}>
              <dt style={row.size ? { fontSize: row.size, fontWeight: row.weight } : undefined}>{row.name}</dt>
              <dd>
                <code>{row.value}</code>
                <span>{row.use}</span>
              </dd>
            </div>
          ))}
        </dl>
      );
  }
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="case__meta-item">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function NextProject({ project }: { project: Project }) {
  return (
    <a className="case__next" href={projectPath(project.slug)}>
      <div className="case__next-text">
        <span className="case__next-label">Next project</span>
        <span className="case__next-title">{project.title}</span>
        <span className="case__next-sub">
          {project.subtitle}
          <ArrowIcon />
        </span>
      </div>
      {project.image && (
        <div className="case__next-thumb" style={project.cardBg ? { backgroundColor: project.cardBg } : undefined}>
          <img
            src={project.image}
            alt=""
            loading="lazy"
            decoding="async"
            style={{ objectFit: project.cardFit ?? 'cover' }}
          />
        </div>
      )}
    </a>
  );
}

export default function ProjectPage({ project }: { project: Project }) {
  const minutes = readingMinutes(project);
  const next = projects[(projects.findIndex((item) => item.slug === project.slug) + 1) % projects.length];
  useFadeIn();

  useEffect(() => {
    const previous = document.title;
    document.title = `${project.name} – Abhijeet Punia`;
    window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, [project]);

  return (
    <div className="case-page">
      <TopNav />

      <main className="case" data-route-main="true">
        <ProjectHero project={project} />

        <div className="case__inner">
          <a className="case__back" href="/work" data-fade>
            <span aria-hidden="true">←</span> All work
          </a>

          <header className="case__head">
            <p className="case__kicker" data-fade>{project.name}</p>
            <h1 className="case__title" data-fade style={delay(0.08)}>{project.heading}</h1>

            <dl className="case__meta" data-fade style={delay(0.16)}>
              <MetaItem label="Project" value={project.category} />
              <MetaItem label="Client" value={project.client} />
              <MetaItem label="Role" value={project.role} />
              <MetaItem label="Time" value={project.date} />
              <MetaItem label="Read time" value={`${minutes} min read`} />
            </dl>

            {project.links && (
              <div className="case__links" data-fade style={delay(0.24)}>
                {project.links.map((link) => (
                  <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
                    {link.label}
                    <ArrowIcon />
                  </a>
                ))}
              </div>
            )}
          </header>

          <div data-fade>
            <AiSummary key={project.slug} tldr={project.summary.tldr} points={project.summary.points} />
          </div>

          <article className="case__body">
            {project.sections.map((section, index) => (
              <section key={section.heading ?? index} className="case__section">
                {section.heading && <h2 className="case__h2" data-fade>{section.heading}</h2>}
                {section.blocks.map((block, i) => (
                  <BlockView key={i} block={block} />
                ))}
              </section>
            ))}
          </article>
        </div>

        <section className="case__end" aria-label="Next project">
          <ColorDispersion palette={project.palette} seed={project.slug} />
          <div className="case__inner case__inner--end" data-fade>
            <NextProject project={next} />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
