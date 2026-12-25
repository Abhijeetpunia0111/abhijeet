import { useEffect, useState } from 'react';
import TopNav from '../components/TopNav';
import Footer from '../sections/Footer';
import { projectGroups, projectPath, projects } from '../data/projects';
import type { ProjectGroup } from '../data/projects';
import { websites } from '../data/websites';
import './Work.css';

type Filter = ProjectGroup | 'all';

const filters: { id: Filter; label: string }[] = [{ id: 'all', label: 'All' }, ...projectGroups];

/** The filter lives in the address, so a filtered view can be shared and survives "back". */
function readFilter(): Filter {
  const value = new URLSearchParams(window.location.search).get('type');
  return filters.find((filter) => filter.id === value)?.id ?? 'all';
}

type Card = {
  key: string;
  groups: ProjectGroup[];
  title: string;
  text: string;
  tags: string[];
  image?: string;
  fit?: 'cover' | 'contain';
  bg?: string;
  href: string;
  /** opens the live site in a new tab */
  external?: boolean;
};

/** Case studies first, then the live websites. */
const cards: Card[] = [
  ...projects.map((project) => ({
    key: project.slug,
    groups: project.groups,
    title: project.title,
    text: project.heading,
    tags: project.tags,
    image: project.image,
    fit: project.cardFit,
    bg: project.cardBg,
    href: projectPath(project.slug),
  })),
  ...websites.map((site) => ({
    key: site.url,
    groups: ['website' as const],
    title: site.name,
    text: site.text,
    tags: site.tags,
    image: site.image,
    href: site.url,
    external: true,
  })),
];

const inFilter = (filter: Filter) => cards.filter((card) => filter === 'all' || card.groups.includes(filter));

export default function Work() {
  const [active, setActive] = useState(readFilter);
  const shown = inFilter(active);

  useEffect(() => {
    document.title = 'All projects – Abhijeet Punia';
  }, []);

  const choose = (filter: Filter) => {
    setActive(filter);
    window.history.replaceState(null, '', filter === 'all' ? '/work' : `/work?type=${filter}`);
  };

  return (
    <div className="work">
      <TopNav />
      <main className="work__inner" data-route-main="true">
        <header className="work__head">
          <p>Case studies and websites · ({cards.length})</p>
          <h1 className="work__title">All projects</h1>
        </header>

        <div className="work__filters" role="group" aria-label="Filter projects">
          {filters.map((filter) => (
            <button key={filter.id} type="button" aria-pressed={active === filter.id} onClick={() => choose(filter.id)}>
              {filter.label}
              <sup>{inFilter(filter.id).length}</sup>
            </button>
          ))}
        </div>

        {shown.length ? (
          <ul className="work__grid">
            {shown.map((card, index) => (
              <li key={card.key}>
                <a className="work__item" href={card.href} {...(card.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                  <div className="work__cover" style={{ backgroundColor: card.bg }}>
                    {card.image && (
                      <img src={card.image} alt="" loading="lazy" decoding="async" style={{ objectFit: card.fit ?? 'cover' }} />
                    )}
                  </div>
                  <span className="work__number">({String(index + 1).padStart(2, '0')})</span>
                  <h2>{card.title}</h2>
                  <p>{card.text}</p>
                  <ul className="work__tags">
                    {card.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  <span className="work__open">
                    {card.external ? 'Visit website' : 'Open'} <span aria-hidden="true">↗</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="work__empty">Nothing here yet.</p>
        )}
      </main>
      <Footer />
    </div>
  );
}
