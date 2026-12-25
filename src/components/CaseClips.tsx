import { useEffect, useRef } from 'react';

export type Clip = { src: string; poster: string; label: string };

/** A silent screen recording: plays while it is on screen, loads only when needed. */
function Recording({ clip }: { clip: Clip }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.35 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video ref={ref} src={clip.src} poster={clip.poster} preload="none" muted loop playsInline controls aria-label={clip.label} />
  );
}

export default function CaseClips({ clips, wide, caption }: { clips: Clip[]; wide?: boolean; caption?: string }) {
  return (
    <figure className="case__figure" data-fade>
      <div className={wide ? 'case__clips case__clips--wide' : 'case__clips'}>
        {clips.map((clip) => (
          <div key={clip.src} className="case__clip">
            <Recording clip={clip} />
            <span>{clip.label}</span>
          </div>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
