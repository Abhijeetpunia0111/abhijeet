import { useEffect, useMemo, useState } from 'react';
import './AiSummary.css';

type Phase = 'idle' | 'thinking' | 'streaming' | 'done';

type AiSummaryProps = {
  tldr: string;
  points: string[];
};

const THINK_MS = 650;
const WORD_MS = 28;

function SparkIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2c.5 4.6 2.2 7.1 4.7 8.3 1.4.7 3 1.1 5.3 1.7-2.3.6-3.9 1-5.3 1.7-2.5 1.2-4.2 3.7-4.7 8.3-.5-4.6-2.2-7.1-4.7-8.3C5.9 12.9 4.3 12.5 2 11.9c2.3-.6 3.9-1 5.3-1.7C9.8 9.1 11.5 6.6 12 2z" />
    </svg>
  );
}

/**
 * "Summarize this case study" card. The summary text is written in the project data
 * (see `summary` in src/data/projects.ts) and revealed word by word, so it needs no API key.
 */
export default function AiSummary({ tldr, points }: AiSummaryProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState(0);

  const units = useMemo(() => [tldr, ...points].map((text) => text.split(' ')), [tldr, points]);
  const total = useMemo(() => units.reduce((sum, words) => sum + words.length, 0), [units]);
  const plain = useMemo(() => [tldr, ...points].join(' '), [tldr, points]);

  // thinking -> streaming
  useEffect(() => {
    if (phase !== 'thinking') return;
    const timer = window.setTimeout(() => setPhase('streaming'), THINK_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  // streaming: reveal one word per tick
  useEffect(() => {
    if (phase !== 'streaming') return;
    const timer = window.setInterval(() => setRevealed((count) => count + 1), WORD_MS);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'streaming' && revealed >= total) setPhase('done');
  }, [phase, revealed, total]);

  const start = () => {
    setOpen(true);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRevealed(total);
      setPhase('done');
    } else {
      setRevealed(0);
      setPhase('thinking');
    }
  };

  const busy = phase === 'thinking' || phase === 'streaming';
  const showing = open && phase !== 'idle';

  let label = 'Summarize';
  if (busy) label = 'Summarizing…';
  else if (phase === 'done') label = open ? 'Hide' : 'Show';

  let status = '';
  if (phase === 'thinking') status = 'Reading the case study…';
  else if (phase === 'streaming') status = 'Writing…';

  let cursor = 0;
  const renderWords = (words: string[]) => {
    const first = cursor;
    cursor += words.length;
    return words.map((word, i) => (
      <span key={i} className={first + i < revealed ? 'ai__w ai__w--on' : 'ai__w'}>
        {word}{' '}
      </span>
    ));
  };

  return (
    <section className="ai" aria-label="AI summary">
      <div className="ai__head">
        <div className="ai__title">
          <span className="ai__icon">
            <SparkIcon />
          </span>
          <span>AI summary</span>
          {status && <span className="ai__status">{status}</span>}
        </div>
        <button
          type="button"
          className="ai__button"
          disabled={busy}
          aria-expanded={showing}
          onClick={() => (phase === 'idle' ? start() : setOpen((value) => !value))}
        >
          {label}
        </button>
      </div>

      {!showing && (
        <p className="ai__hint">
          {phase === 'done' ? 'Summary hidden.' : 'Short on time? Get the gist of this case study in a few lines.'}
        </p>
      )}

      <div className="ai__panel" data-open={showing}>
        <div className="ai__panel-inner">
          {/* hidden words still take up space, so the card doesn't jump while it writes */}
          <div className="ai__body" aria-hidden={phase !== 'done'}>
            <p className="ai__tldr">{renderWords(units[0])}</p>
            <ul className="ai__points">
              {units.slice(1).map((words, i) => (
                <li key={i}>{renderWords(words)}</li>
              ))}
            </ul>
          </div>
          <div className="ai__sr" aria-live="polite">
            {phase === 'done' ? plain : ''}
          </div>
          <p className="ai__note">Drafted with AI from this case study.</p>
        </div>
      </div>
    </section>
  );
}
