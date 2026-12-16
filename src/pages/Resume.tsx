import { useEffect } from 'react';
import TopNav from '../components/TopNav';
import { resume, resumePdf, resumePdfName } from '../data/resume';
import type { Link, ProjectItem } from '../data/resume';
import './Resume.css';

function DownloadIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function ExternalLinks({ links }: { links: Link[] }) {
  if (links.length === 0) return null;
  return (
    <span className="resume__links">
      {links.map((link) => (
        <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
          {link.label}
        </a>
      ))}
    </span>
  );
}

function ProjectList({ items }: { items: ProjectItem[] }) {
  return (
    <div className="resume__stack">
      {items.map((project) => (
        <div key={project.name}>
          <div className="resume__row">
            <h3 className="resume__title">{project.name}</h3>
            <ExternalLinks links={project.links} />
          </div>
          <p className="resume__text">{project.description}</p>
        </div>
      ))}
    </div>
  );
}

export default function Resume() {
  useEffect(() => {
    const previous = document.title;
    document.title = `${resume.name} – Resume`;
    window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div className="resume-page">
      <TopNav />

      <main className="resume" data-route-main="true">
        <div className="resume__inner">
          <header>
            <div className="resume__head">
              <h1 className="resume__name">{resume.name}</h1>
              <a className="resume__download" href={resumePdf} download={resumePdfName}>
                Download
                <DownloadIcon />
              </a>
            </div>
            <p className="resume__meta">{resume.headline}</p>
            <p className="resume__meta">{resume.location}</p>
            <p className="resume__meta">
              <a href={`mailto:${resume.email}`}>{resume.email}</a>
              {' · '}
              <a href={`tel:${resume.phone.replace(/\s/g, '')}`}>{resume.phone}</a>
            </p>
            <p className="resume__meta resume__meta--links">
              {resume.links.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
                  {link.label}
                </a>
              ))}
            </p>
          </header>

          <section className="resume__section">
            <h2 className="resume__heading resume__heading--tight">Summary</h2>
            <p className="resume__summary">{resume.summary}</p>
          </section>

          <section className="resume__section">
            <h2 className="resume__heading">Work Experience</h2>
            <div className="resume__stack">
              {resume.experience.map((job) => (
                <div key={`${job.role}-${job.period}`}>
                  <div className="resume__row">
                    <h3 className="resume__title">{job.role}</h3>
                    <span className="resume__period">{job.period}</span>
                  </div>
                  <p className="resume__company">{job.company}</p>
                  {job.blurb && <p className="resume__blurb">{job.blurb}</p>}
                  <ul className="resume__bullets">
                    {job.bullets.map((bullet) => (
                      <li key={bullet.text}>
                        {bullet.lead && <strong>{bullet.lead} </strong>}
                        {bullet.text}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="resume__section">
            <h2 className="resume__heading">Products Built</h2>
            <ProjectList items={resume.productsBuilt} />
          </section>

          <section className="resume__section">
            <h2 className="resume__heading">Key Projects</h2>
            <ProjectList items={resume.keyProjects} />
          </section>

          <section className="resume__section">
            <h2 className="resume__heading resume__heading--tight">Skills</h2>
            <div className="resume__skills">
              {resume.skills.map((group) => (
                <div key={group.label} className="resume__skill">
                  <p className="resume__skill-label">{group.label}</p>
                  <p className="resume__skill-items">{group.items}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="resume__section">
            <h2 className="resume__heading">Education</h2>
            <div className="resume__stack resume__stack--tight">
              {resume.education.map((edu) => (
                <div key={edu.degree}>
                  <h3 className="resume__title">{edu.degree}</h3>
                  <p className="resume__company">{edu.school}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
