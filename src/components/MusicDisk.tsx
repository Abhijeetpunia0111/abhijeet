import { useEffect, useRef, useState } from 'react';
import './MusicDisk.css';

/**
 * The little record player in the bottom-right corner.
 * Your own music: put the files in src/assets/sounds/. They play in file-name order, and
 * the name is the title ("02-night-drive.mp3" is listed as "Night drive").
 */
const files = import.meta.glob<string>('../assets/sounds/*.{mp3,m4a,ogg,wav}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const tracks = Object.keys(files)
  .sort()
  .map((path) => {
    const name = path.split('/').pop()!.replace(/\.[^.]+$/, '').replace(/^\d+[-_ ]*/, '').replace(/[-_]+/g, ' ');
    return { src: files[path], title: name.charAt(0).toUpperCase() + name.slice(1) };
  });

/** Every page is a fresh load, so remember where the music was. */
const STORE = 'music-disk';
type Saved = { index: number; time: number; playing: boolean };

function readSaved(): Saved {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE) ?? '') as Saved;
    if (tracks[saved.index]) return saved;
  } catch {
    /* first visit, or storage is blocked */
  }
  return { index: 0, time: 0, playing: false };
}

export default function MusicDisk() {
  const [saved] = useState(readSaved);
  const [index, setIndex] = useState(saved.index);
  const [wanted, setWanted] = useState(saved.playing); // should it be playing?
  const [listOpen, setListOpen] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const resumeAt = useRef(saved.time);

  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    el.volume = 0.5;
    if (!wanted) return el.pause();
    // browsers block sound until the visitor has clicked something on the page
    el.play().catch((error: DOMException) => {
      if (error.name === 'NotAllowedError') setWanted(false);
    });
  }, [wanted, index]);

  useEffect(() => {
    const save = () => {
      try {
        sessionStorage.setItem(STORE, JSON.stringify({ index, time: resumeAt.current || (audio.current?.currentTime ?? 0), playing: wanted }));
      } catch {
        /* storage is blocked */
      }
    };
    window.addEventListener('pagehide', save);
    return () => window.removeEventListener('pagehide', save);
  }, [index, wanted]);

  // make way for a video that has its own sound
  useEffect(() => {
    const yieldTo = (event: Event) => {
      const el = event.target;
      if (el instanceof HTMLVideoElement && !el.muted && !el.paused) setWanted(false);
    };
    document.addEventListener('play', yieldTo, true);
    document.addEventListener('volumechange', yieldTo, true);
    return () => {
      document.removeEventListener('play', yieldTo, true);
      document.removeEventListener('volumechange', yieldTo, true);
    };
  }, []);

  // the list closes on Escape or a click elsewhere
  useEffect(() => {
    if (!listOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setListOpen(false);
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setListOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown, true);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown, true);
    };
  }, [listOpen]);

  if (!tracks.length) return null;
  const track = tracks[index];

  const choose = (next: number) => {
    resumeAt.current = 0;
    setIndex(next);
    setWanted(true);
  };

  return (
    <div ref={root} className={wanted ? 'disk disk--playing' : 'disk'} data-lenis-prevent>
      <audio
        ref={audio}
        src={track.src}
        preload="none"
        onLoadedMetadata={(event) => {
          event.currentTarget.currentTime = resumeAt.current;
          resumeAt.current = 0;
        }}
        onEnded={() => {
          if (tracks.length === 1) audio.current?.play().catch(() => {});
          else choose((index + 1) % tracks.length);
        }}
      />

      {listOpen && (
        <ul className="disk__list" aria-label="Tracks">
          {tracks.map((item, i) => (
            <li key={item.src}>
              <button type="button" aria-current={i === index} onClick={() => choose(i)}>
                <span>{i + 1}</span>
                {item.title}
              </button>
            </li>
          ))}
        </ul>
      )}

      <button type="button" className="disk__menu" onClick={() => setListOpen(!listOpen)} aria-expanded={listOpen} aria-label="Track list">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M8 6h12M8 12h12M8 18h12M3.5 6h.01M3.5 12h.01M3.5 18h.01" />
        </svg>
      </button>

      <div className="disk__record">
        <span className="disk__vinyl" aria-hidden="true" />
        <span className="disk__shine" aria-hidden="true" />
        <button type="button" className="disk__play" onClick={() => setWanted(!wanted)} aria-label={`${wanted ? 'Pause' : 'Play'} ${track.title}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={wanted ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5.5v13l11-6.5z'} />
          </svg>
        </button>
      </div>
    </div>
  );
}
