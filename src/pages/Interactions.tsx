import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import TopNav from '../components/TopNav';
import { projects } from '../data/projects';
import './Interactions.css';

/**
 * Recordings that are only on this board. To add one: put <name>.mp4 and
 * <name>-poster.webp in src/assets/interactions/; the file name becomes its caption.
 */
const files = import.meta.glob<string>('../assets/interactions/*.{mp4,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const extras = Object.entries(files)
  .filter(([path]) => path.endsWith('.mp4'))
  .map(([path, src]) => ({
    src,
    poster: files[path.replace('.mp4', '-poster.webp')] ?? '',
    label: path.slice(path.lastIndexOf('/') + 1, -'.mp4'.length).replaceAll('-', ' '),
    wide: true,
  }));

/** Plus every screen recording used in a case study, so new ones show up here by themselves. */
const clips = [
  ...projects.flatMap((project) =>
    project.sections.flatMap((section) =>
      section.blocks.flatMap((block) =>
        block.type === 'clips' ? block.clips.map((clip) => ({ ...clip, wide: !!block.wide })) : [],
      ),
    ),
  ),
  ...extras,
];

/** pixels per second, down and to the right */
const SPEED = { x: 26, y: 20 };

const wrap = (value: number, size: number) => ((value % size) + size) % size;

type Size = { w: number; h: number };
type Tile = Size & { key: string; clip: number; x: number; y: number; tilt: number };
type Layout = { tiles: Tile[]; width: number; height: number; marginX: number; marginY: number };

/** The same "random" numbers on every visit, so the board doesn't reshuffle on resize. */
function random(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

/**
 * Lays the recordings out in loose rows, each nudged off its spot. The board is bigger
 * than the screen and joins up with itself on all sides, so it can drift for ever.
 */
function buildLayout(viewWidth: number, viewHeight: number, natural: Size[]): Layout {
  const k = viewWidth < 700 ? 0.62 : 1;
  const cell = { w: 500 * k, h: 450 * k };
  // every print keeps its recording's proportions and fits the same box
  const sizes = natural.map(({ w, h }) => {
    const scale = Math.min((400 * k) / w, (340 * k) / h);
    return { w: Math.round(w * scale), h: Math.round(h * scale) };
  });
  const marginX = cell.w;
  const marginY = cell.h;
  const columns = Math.ceil((viewWidth + marginX * 2) / cell.w);
  // enough rows to cover the screen, and to give every recording a place
  const rows = Math.max(3, Math.ceil((viewHeight + marginY * 2) / cell.h), Math.ceil(sizes.length / columns));
  const next = random(11);
  const tiles: Tile[] = [];

  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const clip = (row * columns + column) % sizes.length;
      const { w, h } = sizes[clip];
      tiles.push({
        key: `${row}-${column}`,
        clip,
        w,
        h,
        // every other row is shifted half a place, then everything is nudged a little
        x: column * cell.w + (row % 2) * (cell.w / 2) + (cell.w - w) / 2 + (next() - 0.5) * 60 * k,
        y: row * cell.h + (cell.h - h) / 2 + (next() - 0.5) * 50 * k,
        tilt: (next() - 0.5) * 6,
      });
    }
  }
  return { tiles, width: columns * cell.w, height: rows * cell.h, marginX, marginY };
}

const Icon = ({ d, filled }: { d: string; filled?: boolean }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const PAUSE = 'M8 5h2v14H8zM14 5h2v14h-2z';
const PLAY = 'M8 5.5v13l11-6.5z';
const RESET = 'M3 12a9 9 0 1 0 2.600-6.400L3 8m0-5v5h5';

function CanvasTile({ tile, onExpand, register }: { tile: Tile; onExpand: () => void; register: (el: HTMLDivElement | null) => void }) {
  const clip = clips[tile.clip];
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);

  const toggle = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
    setPaused(!paused);
  };

  // a tile can hang off the screen: keep its buttons on the part you can see
  const keepInView = (el: HTMLElement) => {
    const box = el.getBoundingClientRect();
    const top = Math.max(0, -box.top);
    const bottom = Math.min(box.height, window.innerHeight - box.top);
    el.style.setProperty('--top', `${Math.min(top, box.height - 54) + 10}px`);
    el.style.setProperty('--right', `${Math.max(0, Math.min(box.right - window.innerWidth, box.width - 54)) + 10}px`);
    el.style.setProperty('--middle', `${(Math.max(0, -box.top) + bottom) / 2}px`);
    el.style.setProperty('--centre', `${(Math.max(0, -box.left) + Math.min(box.width, window.innerWidth - box.left)) / 2}px`);
  };

  return (
    <div ref={register} className={paused ? 'ix-tile ix-tile--paused' : 'ix-tile'} style={{ width: tile.w + 16 }}>
      {/* the tilt lives on an inner layer: the outer one is moved every frame */}
      <figure className="ix-tile__card" style={{ '--tilt': `${tile.tilt}deg` } as CSSProperties}>
        <div
          className="ix-tile__print"
          onPointerEnter={(event) => keepInView(event.currentTarget)}
          onFocus={(event) => keepInView(event.currentTarget)}
        >
          <div className="ix-tile__screen" style={{ width: tile.w, height: tile.h }}>
            <video ref={video} src={clip.src} poster={clip.poster} preload="none" muted loop playsInline />
          </div>
          {/* touch screens have no hover: a tap opens the clip */}
          <button type="button" className="ix-tile__tap" onClick={onExpand} aria-label={`Open ${clip.label}`} />
          <button type="button" className="ix-btn ix-tile__toggle" onClick={toggle} aria-label={`${paused ? 'Play' : 'Pause'} ${clip.label}`}>
            <Icon d={paused ? PLAY : PAUSE} filled />
          </button>
          <button type="button" className="ix-btn ix-tile__expand" onClick={onExpand} aria-label={`Expand ${clip.label}`}>
            <Icon d="M15 3h6v6M21 3l-7 7M9 21H3v-6M3 21l7-7" />
          </button>
        </div>
        <figcaption>{clip.label}</figcaption>
      </figure>
    </div>
  );
}

function Lightbox({ wide, index, onChange, onClose }: { wide: boolean; index: number; onChange: (next: number) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const clip = clips[index];
  const move = (by: number) => onChange(wrap(index + by, clips.length));

  const video = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(false); // opened on purpose, so the sound is on

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    el.muted = muted;
    el.play().catch((error: DOMException) => {
      // the browser refused to start with sound: play silently instead
      if (error.name !== 'NotAllowedError') return;
      setMuted(true);
      el.muted = true;
      el.play().catch(() => {});
    });
  }, [clip.src, muted]);

  return (
    <dialog
      ref={dialog}
      className="ix-box"
      aria-label={clip.label}
      data-lenis-prevent
      onClose={onClose}
      // a click on the blurred backdrop closes it
      onClick={(event) => event.target === event.currentTarget && onClose()}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') move(-1);
        if (event.key === 'ArrowRight') move(1);
      }}
    >
      <video
        ref={video}
        key={clip.src}
        className={wide ? 'ix-box__video ix-box__video--wide' : 'ix-box__video'}
        src={clip.src}
        poster={clip.poster}
        loop
        playsInline
        onClick={(event) => (event.currentTarget.paused ? event.currentTarget.play() : event.currentTarget.pause())}
      />
      <p className="ix-box__label" aria-live="polite">
        {clip.label} <span>{index + 1} / {clips.length}</span>
      </p>
      <button type="button" className="ix-btn ix-box__sound" onClick={() => setMuted(!muted)} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>
        <Icon d={muted ? 'M11 5 6 9H3v6h3l5 4zM22 9l-6 6M16 9l6 6' : 'M11 5 6 9H3v6h3l5 4zM15.500 8.500a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14'} />
      </button>
      <button type="button" className="ix-btn ix-box__close" onClick={onClose} aria-label="Close">
        <Icon d="M6 6l12 12M18 6 6 18" />
      </button>
      <button type="button" className="ix-btn ix-box__prev" onClick={() => move(-1)} aria-label="Previous">
        <Icon d="m15 5-7 7 7 7" />
      </button>
      <button type="button" className="ix-btn ix-box__next" onClick={() => move(1)} aria-label="Next">
        <Icon d="m9 5 7 7-7 7" />
      </button>
    </dialog>
  );
}

export default function Interactions() {
  const canvas = useRef<HTMLDivElement>(null);
  const tileEls = useRef(new Map<string, HTMLDivElement>());
  const offset = useRef({ x: 0, y: 0 });
  const [layout, setLayout] = useState<Layout | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const expanded = open !== null;
  const [moving, setMoving] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const redraw = useRef(() => {});

  const reset = () => {
    offset.current = { x: 0, y: 0 };
    redraw.current();
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'r' && !event.ctrlKey && !event.metaKey && !event.altKey && !document.querySelector('.ix-box')) reset();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const [sizes, setSizes] = useState<Size[] | null>(null);

  // each poster has its recording's own dimensions
  useEffect(() => {
    let alive = true;
    Promise.all(
      clips.map(
        (clip) =>
          new Promise<Size>((resolve) => {
            const image = new Image();
            image.onload = () => resolve({ w: image.naturalWidth, h: image.naturalHeight });
            image.onerror = () => resolve(clip.wide ? { w: 1280, h: 720 } : { w: 414, h: 920 });
            image.src = clip.poster;
          }),
      ),
    ).then((loaded) => alive && setSizes(loaded));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    document.title = 'Interactions – Abhijeet Punia';
    const el = canvas.current;
    if (!el || !sizes) return;
    const measure = () => setLayout(buildLayout(el.clientWidth, el.clientHeight, sizes));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [sizes]);

  // the drifting canvas
  useEffect(() => {
    const root = canvas.current;
    if (!layout || !root) return;
    // the wall keeps drifting under the pointer; only keyboard focus holds it, so a focused button can't slide away
    const hold = '.ix-tile:has(:focus-visible)';

    const place = () => {
      for (const tile of layout.tiles) {
        const el = tileEls.current.get(tile.key);
        if (!el) continue;
        const x = wrap(tile.x + offset.current.x, layout.width) - layout.marginX;
        const y = wrap(tile.y + offset.current.y, layout.height) - layout.marginY;
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      // the dots travel with the board
      root.style.backgroundPosition = `${offset.current.x}px ${offset.current.y}px`;
    };

    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const seconds = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (moving && !expanded && !drag.current?.moved && !root.querySelector(hold)) {
        offset.current.x += SPEED.x * seconds;
        offset.current.y += SPEED.y * seconds;
        place();
      }
      frame = requestAnimationFrame(tick);
    });
    place();
    redraw.current = place;

    // scroll or swipe to travel around the canvas yourself
    const onWheel = (event: WheelEvent) => {
      offset.current.x -= event.deltaX;
      offset.current.y -= event.deltaY;
      place();
    };
    root.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener('wheel', onWheel);
    };
  }, [layout, expanded, moving]);

  // only the clips you can see are playing
  useEffect(() => {
    if (!layout || expanded || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const video = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) video.play().catch(() => {});
          else video.pause();
        }
      },
      { threshold: 0.15 },
    );
    const videos = canvas.current?.querySelectorAll('video') ?? [];
    videos.forEach((video) => observer.observe(video));
    return () => {
      observer.disconnect();
      videos.forEach((video) => video.pause());
    };
  }, [layout, expanded]);

  return (
    <div className="ix">
      <TopNav />

      <main
        ref={canvas}
        className="ix-canvas"
        data-lenis-prevent
        data-route-main="true"
        onPointerDown={(event) => {
          if (event.button === 0) drag.current = { x: event.clientX, y: event.clientY, moved: false };
        }}
        onPointerMove={(event) => {
          const from = drag.current;
          if (!from) return;
          const dx = event.clientX - from.x;
          const dy = event.clientY - from.y;
          if (!from.moved) {
            if (Math.hypot(dx, dy) < 5) return;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          offset.current.x += dx;
          offset.current.y += dy;
          drag.current = { x: event.clientX, y: event.clientY, moved: true };
          redraw.current();
        }}
        onPointerUp={() => {
          // forget the drag after the click it may produce has been swallowed
          window.setTimeout(() => (drag.current = null), 0);
        }}
        onPointerCancel={() => (drag.current = null)}
        onClickCapture={(event) => {
          if (drag.current?.moved) event.stopPropagation();
        }}
      >
        {layout?.tiles.map((tile) => (
          <CanvasTile
            key={tile.key}
            tile={tile}
            onExpand={() => setOpen(tile.clip)}
            register={(el) => {
              if (el) tileEls.current.set(tile.key, el);
              else tileEls.current.delete(tile.key);
            }}
          />
        ))}
      </main>

      <div className="ix-fade" aria-hidden="true" />

      <header className="ix-card ix-head">
        <h1>Interactions</h1>
        <p>{clips.length} recordings, on a loop</p>
      </header>

      <div className="ix-bar" role="toolbar" aria-label="Board controls">
        <button type="button" onClick={() => setMoving(!moving)} aria-label={moving ? 'Pause movement' : 'Start movement'} title={moving ? 'Pause movement' : 'Start movement'}>
          <Icon d={moving ? PAUSE : PLAY} filled />
        </button>
        <button type="button" onClick={reset} aria-label="Reset the board" title="Reset (R)">
          <Icon d={RESET} />
        </button>
      </div>

      {open !== null && sizes && <Lightbox wide={sizes[open].w > sizes[open].h} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </div>
  );
}
