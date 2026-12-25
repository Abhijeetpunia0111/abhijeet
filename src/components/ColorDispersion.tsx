import { useEffect, useMemo, useRef } from 'react';
import './ColorDispersion.css';

type Kind = 'circle' | 'square' | 'pill' | 'half';

type Shape = {
  kind: Kind;
  /** resting position, 0..1 across the area */
  x: number;
  y: number;
  /** size in "units" (see --u in the css) */
  size: number;
  color: string;
  /** degrees turned while it is still gathered */
  rot: number;
  /** 0..1, how late this shape starts moving */
  delay: number;
};

const KINDS: Kind[] = ['circle', 'square', 'pill', 'half', 'circle', 'square'];

/** Small seeded random so the same project always scatters the same way. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeShapes(palette: string[], key: string, count: number): Shape[] {
  const random = seeded([...key].reduce((sum, ch) => sum * 31 + ch.charCodeAt(0), 7));
  const shapes: Shape[] = [];
  while (shapes.length < count) {
    const x = random();
    // stay off the top and bottom edges so nothing is sliced flat (left/right may bleed off-screen)
    const y = 0.15 + random() * 0.7;
    // keep the middle band clear, that is where the next-project link sits
    const clear = y < 0.27 || y > 0.73 || x < 0.08 || x > 0.92;
    if (!clear) continue;
    shapes.push({
      kind: KINDS[Math.floor(random() * KINDS.length)],
      x,
      y,
      size: 3 + random() * 9,
      color: palette[Math.floor(random() * palette.length)],
      rot: (random() - 0.5) * 360,
      delay: random(),
    });
  }
  return shapes;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

type ColorDispersionProps = {
  palette: string[];
  /** anything stable per page, used to place the shapes */
  seed: string;
};

/**
 * Decorative shapes that start bunched up in the middle and drift out to their places
 * as the area scrolls into view. Fill the parent (position: relative) with it.
 */
export default function ColorDispersion({ palette, seed }: ColorDispersionProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const shapes = useMemo(() => makeShapes(palette, seed, 30), [palette, seed]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nodes = Array.from(root.children) as HTMLElement[];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame: number | null = null;

    const draw = () => {
      frame = null;
      const rect = root.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the area peeks in at the bottom of the screen, 1 once it is well inside
      const progress = reduced.matches ? 1 : clamp((vh - rect.top) / (vh * 0.8));

      nodes.forEach((node, i) => {
        const shape = shapes[i];
        const local = easeOut(clamp((progress - shape.delay * 0.35) / 0.65));
        const fromX = (0.5 - shape.x) * rect.width * (1 - local);
        const fromY = (0.5 - shape.y) * rect.height * (1 - local);
        node.style.opacity = String(clamp(local * 2.5));
        node.style.transform =
          `translate(-50%, -50%) translate(${fromX.toFixed(1)}px, ${fromY.toFixed(1)}px) ` +
          `rotate(${(shape.rot * (1 - local)).toFixed(1)}deg) scale(${(0.25 + 0.75 * local).toFixed(3)})`;
      });
    };

    const schedule = () => {
      if (frame === null) frame = requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reduced.addEventListener('change', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reduced.removeEventListener('change', schedule);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [shapes]);

  return (
    <div ref={rootRef} className="disp" aria-hidden="true">
      {shapes.map((shape, i) => (
        <span
          key={i}
          className={`disp__shape disp__shape--${shape.kind}`}
          style={{
            left: `${shape.x * 100}%`,
            top: `${shape.y * 100}%`,
            backgroundColor: shape.color,
            ['--s' as string]: shape.size,
          }}
        />
      ))}
    </div>
  );
}
