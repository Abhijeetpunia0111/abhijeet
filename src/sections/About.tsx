import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { File02Icon, Mail01Icon } from '@hugeicons-pro/core-duotone-rounded';
import { useScrollReveal } from '../hooks/useScrollReveal';
import './About.css';

/* ------------------------------------------------------------------ */
/* Copy                                                               */
/* ------------------------------------------------------------------ */

type Tone = 'strong' | 'soft';
type MarkColor = 'purple' | 'amber' | 'blue' | 'green';
/** `left` puts the note outside the text column, in the margin, level with the highlight */
type NoteSide = 'above' | 'below' | 'left';

type Piece =
  /** plain words — `strong` ends bright, `soft` stays muted once revealed */
  | { kind: 'text'; tone: Tone; text: string }
  /** a highlighter-marked phrase, optionally with a hand-written note + arrow */
  | {
      kind: 'mark';
      color: MarkColor;
      text: string;
      note?: { text: string; side: NoteSide; anchor?: number };
    }
  /** a word that gets struck through and written again */
  | { kind: 'rewrite'; tone: Tone; from: string; to: string };

const PARAGRAPHS: Piece[][] = [
  [
    { kind: 'text', tone: 'strong', text: 'I believe' },
    { kind: 'mark', color: 'purple', text: 'great products' },
    { kind: 'text', tone: 'strong', text: 'start with' },
    { kind: 'text', tone: 'soft', text: 'finding what’s' },
    {
      kind: 'mark',
      color: 'amber',
      text: 'holding them back,',
      note: { text: 'the real problem', side: 'below' },
    },
    { kind: 'text', tone: 'strong', text: 'then redesigning and building them to be' },
    { kind: 'text', tone: 'soft', text: 'clearer, smoother, and more' },
    { kind: 'rewrite', tone: 'soft', from: 'useful.', to: 'human.' },
  ],
  [
    { kind: 'text', tone: 'strong', text: 'Anyone can ship a' },
    { kind: 'rewrite', tone: 'strong', from: 'screen', to: 'system' },
    { kind: 'text', tone: 'strong', text: 'now, so the whole job is' },
    {
      kind: 'mark',
      color: 'blue',
      text: 'judgment:',
      note: { text: 'the actual job', side: 'left' },
    },
    { kind: 'text', tone: 'strong', text: 'what to keep,' },
    {
      kind: 'mark',
      color: 'green',
      text: 'what to cut,',
      note: { text: 'still learning this :)', side: 'below', anchor: 1 },
    },
    { kind: 'text', tone: 'soft', text: 'what good actually looks like.' },
  ],
];

/* ------------------------------------------------------------------ */
/* Timeline                                                           */
/*                                                                    */
/* Everything is driven by one number, `position`, that moves from 0  */
/* to TOTAL as you scroll. Each animated element declares                */
/* [cssVar, start, span]: its var goes 0→1 while position is between  */
/* start and start + span.                                            */
/* ------------------------------------------------------------------ */

type Var = [name: string, start: number, span: number];

/** Words mid-fade at once — higher = softer, more overlapping reveal. */
const FADE = 3;
/** Gap (in words) between a word showing up and it being struck through. */
const STRIKE_AT = FADE + 3;
const STRIKE_SPAN = 4;
const REWRITE_SPAN = 4;
const NOTE_SPAN = 4;

type WordNode = { text: string; index: number };

type Node =
  | { kind: 'text'; tone: Tone; words: WordNode[] }
  | {
      kind: 'mark';
      color: MarkColor;
      words: WordNode[];
      note?: { text: string; side: NoteSide; anchor: number };
    }
  | { kind: 'rewrite'; tone: Tone; from: WordNode; to: string };

let cursor = 0;
const take = (text: string): WordNode[] => text.split(' ').map((word) => ({ text: word, index: cursor++ }));

const MODEL: Node[][] = PARAGRAPHS.map((paragraph) =>
  paragraph.map((piece): Node => {
    if (piece.kind === 'text') return { kind: 'text', tone: piece.tone, words: take(piece.text) };
    if (piece.kind === 'mark') {
      return {
        kind: 'mark',
        color: piece.color,
        words: take(piece.text),
        note: piece.note && { ...piece.note, anchor: piece.note.anchor ?? 0 },
      };
    }
    return { kind: 'rewrite', tone: piece.tone, from: take(piece.from)[0], to: piece.to };
  }),
);

/** Position at which the very last animation (word fade, note, or rewrite) has finished. */
const TOTAL = Math.max(
  ...MODEL.flat().map((node) => {
    if (node.kind === 'rewrite') return node.from.index + STRIKE_AT + STRIKE_SPAN + REWRITE_SPAN;
    const last = node.words[node.words.length - 1].index;
    return last + FADE + (node.kind === 'mark' && node.note ? NOTE_SPAN : 0);
  }),
);

const vars = (list: Var[]) => JSON.stringify(list);

/* ------------------------------------------------------------------ */
/* Pieces                                                             */
/* ------------------------------------------------------------------ */

function Word({ word, className, children }: { word: WordNode; className: string; children?: ReactNode }) {
  return (
    <span className={`about__word ${className}`} data-vars={vars([['--p', word.index, FADE]])}>
      {word.text}
      {children}
    </span>
  );
}

function Arrow() {
  return (
    <svg className="about__arrow" viewBox="0 0 14 34" aria-hidden="true">
      <path d="M7 1 C 3 10, 11 20, 7 31" pathLength="1" />
      <path d="M2.5 25 L7 32 L11.5 25" pathLength="1" />
    </svg>
  );
}

function SideArrow() {
  return (
    <svg className="about__arrow about__arrow--side" viewBox="0 0 34 14" aria-hidden="true">
      <path d="M1 7 C 10 3, 20 11, 31 7" pathLength="1" />
      <path d="M25 2.5 L32 7 L25 11.5" pathLength="1" />
    </svg>
  );
}

function renderNode(node: Node, key: number) {
  if (node.kind === 'text') {
    return node.words.map((word, i) => (
      <span key={`${key}-${i}`}>
        <Word word={word} className={`about__word--${node.tone}`} />{' '}
      </span>
    ));
  }

  if (node.kind === 'mark') {
    const first = node.words[0].index;
    const last = node.words[node.words.length - 1].index;
    return (
      <span key={key}>
        <span
          className="about__mark"
          data-color={node.color}
          data-vars={vars([['--h', first, node.words.length - 1 + FADE]])}
        >
          {node.words.map((word, i) => (
            <span key={i}>
              <Word word={word} className="about__word--mark">
                {node.note && node.note.anchor === i && (
                  <span
                    className={`about__note about__note--${node.note.side}`}
                    data-vars={vars([['--a', last + FADE, NOTE_SPAN]])}
                    aria-hidden="true"
                  >
                    <span className="about__note-label">{node.note.text}</span>
                    {node.note.side === 'left' ? <SideArrow /> : <Arrow />}
                  </span>
                )}
              </Word>
              {i < node.words.length - 1 ? ' ' : ''}
            </span>
          ))}
        </span>{' '}
      </span>
    );
  }

  const { from } = node;
  const strikeStart = from.index + STRIKE_AT;
  return (
    <span key={key}>
      <span
        className="about__rewrite"
        data-vars={vars([['--r', strikeStart + STRIKE_SPAN, REWRITE_SPAN]])}
      >
        <span
          className={`about__word about__old about__word--${node.tone}`}
          data-vars={vars([
            ['--p', from.index, FADE],
            ['--s', strikeStart, STRIKE_SPAN],
          ])}
          aria-hidden="true"
        >
          {from.text}
          <span className="about__strike" />
        </span>
        <span className="about__new">{node.to}</span>
      </span>{' '}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                            */
/* ------------------------------------------------------------------ */

const EMAIL = 'abhijeetpunia01@gmail.com';

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const cta = useScrollReveal<HTMLDivElement>();

  // cursor glow + lit grid: follow the mouse. Vars live on the fx layer (not the section)
  // so moving the cursor never restyles the text.
  useEffect(() => {
    const section = sectionRef.current;
    const fx = fxRef.current;
    if (!section || !fx) return;

    let x = 0;
    let y = 0;
    let frame: number | null = null;

    const paint = () => {
      frame = null;
      const rect = section.getBoundingClientRect();
      fx.style.setProperty('--mx', `${x - rect.left}px`);
      fx.style.setProperty('--my', `${y - rect.top}px`);
    };
    const schedule = () => {
      if (frame === null) frame = requestAnimationFrame(paint);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      fx.classList.add('is-active');
      schedule();
    };
    const onLeave = () => fx.classList.remove('is-active');

    section.addEventListener('pointermove', onMove);
    section.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', schedule, { passive: true }); // keep the glow under a still cursor

    return () => {
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', schedule);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const block = textRef.current;
    if (!block) return;

    const items = Array.from(block.querySelectorAll<HTMLElement>('[data-vars]')).map((el) => ({
      el,
      vars: JSON.parse(el.dataset.vars ?? '[]') as Var[],
    }));

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) {
      items.forEach(({ el, vars: list }) => list.forEach(([name]) => el.style.setProperty(name, '1')));
      return;
    }

    // notes that live outside the text column: park them just left of the column
    const marginNotes = items.map(({ el }) => el).filter((el) => el.classList.contains('about__note--left'));
    const layoutNotes = () => {
      const column = block.getBoundingClientRect();
      for (const note of marginNotes) {
        const word = note.parentElement?.getBoundingClientRect();
        if (word) note.style.left = `${column.left - word.left - 20}px`;
      }
    };
    layoutNotes();
    document.fonts?.ready.then(layoutNotes);
    const observer = new ResizeObserver(layoutNotes);
    observer.observe(block);

    let frame: number | null = null;

    const update = () => {
      frame = null;
      const vh = window.innerHeight;
      const { top, height } = block.getBoundingClientRect();

      // 0 when the block's top enters at 80% of the viewport, 1 once its bottom reaches the middle
      const progress = Math.min(1, Math.max(0, (vh * 0.8 - top) / (height + vh * 0.3)));
      const position = progress * TOTAL;

      for (const { el, vars: list } of items) {
        for (const [name, start, span] of list) {
          const value = Math.min(1, Math.max(0, (position - start) / span));
          el.style.setProperty(name, value.toFixed(3));
        }
      }
    };

    const schedule = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="about" id="about" aria-label="About" ref={sectionRef} data-nav-theme="dark">
      <div className="about__fx" ref={fxRef} aria-hidden="true">
        <div className="about__bg">
          <div className="about__grid" />
          <div className="about__grid about__grid--lit" />
        </div>
        <div className="about__glow" />
      </div>
      <div className="about__inner">
        <div className="about__text" ref={textRef}>
          {MODEL.map((paragraph, p) => (
            <p className="about__paragraph" key={p}>
              {paragraph.map((node, n) => renderNode(node, n))}
            </p>
          ))}
        </div>

        <div
          className={`about__cta reveal ${cta.visible ? 'reveal--visible' : ''}`}
          ref={cta.ref}
        >
          <a className="about__button" href={`mailto:${EMAIL}`}>
            <HugeiconsIcon icon={Mail01Icon} size={20} strokeWidth={1.5} aria-hidden="true" />
            Get in touch
          </a>
          <a className="about__button about__button--secondary" href="/resume">
            <HugeiconsIcon icon={File02Icon} size={20} strokeWidth={1.5} aria-hidden="true" />
            Resume
          </a>
        </div>
      </div>
    </section>
  );
}
