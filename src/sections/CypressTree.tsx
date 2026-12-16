import { useEffect, useRef } from 'react';

/**
 * A procedurally drawn Monterey cypress that sways in the wind.
 * `gust` (0..1) is read every frame, so a parent can make it blow harder.
 */
const W = 300;
const H = 376;

type Pad = { x: number; y: number; rx: number; ry: number; n: number };

// foliage pads of the flat-topped crown, back to front
const PADS: Pad[] = [
  { x: 150, y: 112, rx: 68, ry: 26, n: 240 },
  { x: 60, y: 168, rx: 42, ry: 17, n: 150 },
  { x: 258, y: 152, rx: 38, ry: 16, n: 140 },
  { x: 96, y: 112, rx: 60, ry: 22, n: 200 },
  { x: 214, y: 104, rx: 62, ry: 22, n: 200 },
  { x: 150, y: 50, rx: 64, ry: 24, n: 230 },
  { x: 62, y: 98, rx: 46, ry: 18, n: 150 },
  { x: 238, y: 88, rx: 48, ry: 18, n: 150 },
  { x: 112, y: 188, rx: 40, ry: 14, n: 110 },
  { x: 206, y: 192, rx: 44, ry: 15, n: 120 },
];

// limbs: from a point on the trunk to the underside of a pad
const LIMBS: [number, number, number, number, number, number, number][] = [
  // x0,y0, cx,cy, x1,y1, width
  [148, 262, 120, 230, 66, 176, 7],
  [150, 250, 190, 222, 254, 158, 6.5],
  [148, 236, 128, 214, 110, 196, 5],
  [150, 232, 176, 214, 204, 200, 5],
  [147, 220, 118, 180, 100, 120, 5.5],
  [150, 216, 186, 170, 214, 114, 5.5],
  [148, 206, 146, 150, 150, 62, 6],
  [147, 200, 100, 150, 64, 106, 4.5],
  [150, 198, 200, 146, 236, 96, 4.5],
];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Leaf = { x: number; y: number; r: number; l: number; w: number; a: number; phase: number; color: string };

function buildLeaves(): Leaf[] {
  const rand = mulberry32(7);
  const leaves: Leaf[] = [];
  PADS.forEach((pad, padIndex) => {
    for (let i = 0; i < pad.n; i += 1) {
      // random point in an ellipse, flatter on the underside
      const angle = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand());
      const px = Math.cos(angle) * dist;
      let py = Math.sin(angle) * dist;
      if (py > 0) py *= 0.55;
      const x = pad.x + px * pad.rx;
      const y = pad.y + py * pad.ry;
      const lightness = (1 - (py + 1) / 2) * 0.7 + rand() * 0.3; // top is brighter
      const hue = 78 + rand() * 18;
      const sat = 38 + rand() * 18;
      const light = 22 + lightness * 30;
      leaves.push({
        x,
        y,
        r: (rand() - 0.5) * 0.9,
        l: 5 + rand() * 6,
        w: 2.4 + rand() * 2,
        a: 0.82 + rand() * 0.18,
        phase: rand() * Math.PI * 2 + padIndex,
        color: `hsl(${hue.toFixed(0)} ${sat.toFixed(0)}% ${light.toFixed(0)}%)`,
      });
    }
  });
  return leaves;
}

export default function CypressTree({ gust }: { gust: { current: number } }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    const leaves = buildLeaves();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let visible = true;
    let smoothGust = 0;

    const sway = (x: number, y: number, t: number, phase: number, amp: number) => {
      const height = 1 - y / H; // more movement towards the crown
      return Math.sin(t * 1.15 + phase + y * 0.012) * amp * height * height + Math.sin(t * 0.45 + x * 0.01) * amp * 0.5 * height;
    };

    const draw = (time: number) => {
      const t = time / 1000;
      smoothGust += (gust.current - smoothGust) * 0.06;
      const amp = reduced.matches ? 0 : 2.4 + smoothGust * 9;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // trunk and limbs
      ctx.lineCap = 'round';
      const trunkSway = (y: number) => sway(150, y, t, 0, amp * 0.5);
      for (const pass of [0, 1]) {
        ctx.strokeStyle = pass === 0 ? '#5b4a32' : '#9a8561';
        const widthScale = pass === 0 ? 1 : 0.55;
        // main trunk
        ctx.lineWidth = 15 * widthScale;
        ctx.beginPath();
        ctx.moveTo(150, H);
        ctx.bezierCurveTo(146, 330, 152, 290, 148 + trunkSway(240), 198);
        ctx.stroke();
        ctx.lineWidth = 9 * widthScale;
        ctx.beginPath();
        ctx.moveTo(149, 270);
        ctx.quadraticCurveTo(149, 230, 148 + trunkSway(200), 196);
        ctx.stroke();
        for (const [x0, y0, cx, cy, x1, y1, w] of LIMBS) {
          ctx.lineWidth = w * widthScale;
          ctx.beginPath();
          ctx.moveTo(x0 + trunkSway(y0), y0);
          ctx.quadraticCurveTo(cx + sway(cx, cy, t, 0.4, amp), cy, x1 + sway(x1, y1, t, 0.9, amp), y1);
          ctx.stroke();
        }
      }

      // foliage
      for (const leaf of leaves) {
        const dx = sway(leaf.x, leaf.y, t, leaf.phase, amp);
        const dy = Math.cos(t * 1.3 + leaf.phase) * amp * 0.12 * (1 - leaf.y / H);
        ctx.save();
        ctx.translate(leaf.x + dx, leaf.y + dy);
        ctx.rotate(leaf.r + dx * 0.04);
        ctx.globalAlpha = leaf.a;
        ctx.fillStyle = leaf.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, leaf.l, leaf.w, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const loop = (time: number) => {
      frame = 0;
      if (!visible) return;
      draw(time);
      if (!reduced.matches) frame = requestAnimationFrame(loop);
    };

    const start = () => {
      if (frame === 0) frame = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    observer.observe(canvas);
    start();

    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [gust]);

  return <canvas ref={canvasRef} className="ft-tree__canvas" aria-hidden="true" />;
}
