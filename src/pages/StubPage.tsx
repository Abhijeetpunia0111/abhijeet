import { useEffect } from 'react';
import TopNav from '../components/TopNav';
import './StubPage.css';

type StubPageProps = {
  title: string;
  description: string;
};

/** Placeholder route (Lab, Interactions) — swap the body for real content when it exists. */
export default function StubPage({ title, description }: StubPageProps) {
  useEffect(() => {
    const previous = document.title;
    document.title = `${title} – Abhijeet Punia`;
    window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, [title]);

  return (
    <div className="stub-page">
      <TopNav />

      <main className="stub" data-route-main="true">
        <h1 className="stub__title">{title}</h1>
        <p className="stub__description">{description}</p>
        <p className="stub__soon">Coming soon</p>
        <a className="stub__back" href="/">
          ← Back home
        </a>
      </main>
    </div>
  );
}
