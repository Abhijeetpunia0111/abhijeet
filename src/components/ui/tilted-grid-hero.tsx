"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ── the curved row ──────────────────────────────────────────────
 * One row of images streams from right to left around the inside of a
 * cylinder. The centre faces you flat, the ends bend toward you, and both
 * ends fade into the page.
 *
 * The row is drawn on one canvas, a device-pixel column at a time: each
 * column looks up where it lands on the cylinder and copies that sliver of
 * the image, stretched by the perspective. An earlier version built each
 * tile from 3D-transformed CSS strips, which left white hairlines between
 * strips in the browser. Whole-pixel columns on one surface can't.
 * ─────────────────────────────────────────────────────────────── */

// Camera distance from the screen, as a multiple of the cylinder's radius.
const CAMERA = 1.6;

/**
 * Cylinder radius, as a share of the hero's width, that puts the frame's
 * edge `bend` radians round the arc as seen through the camera:
 * r·sinθ · CAMERA / (CAMERA − 1 + cosθ) = width / 2, solved for r.
 */
function arc(bend: number) {
  return (CAMERA - 1 + Math.cos(bend)) / (2 * CAMERA * Math.sin(bend));
}

/** How much the perspective enlarges something `theta` round the arc. */
const magnify = (theta: number) => CAMERA / (CAMERA - 1 + Math.cos(theta));

// A tile is never wider than this share of the hero, so a phone still
// shows its neighbours instead of one tile edge to edge.
const MAX_WIDTH = 55;

// Corner radius of a tile, in CSS px.
const CORNER = 8;

/** An image cropped to the tile's shape, with its corners already rounded. */
function texture(img: HTMLImageElement, width: number, height: number, radius: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.beginPath();
  ctx.roundRect(0, 0, width, height, radius);
  ctx.clip();
  const cover = Math.max(width / img.naturalWidth, height / img.naturalHeight);
  const w = img.naturalWidth * cover;
  const h = img.naturalHeight * cover;
  ctx.drawImage(img, (width - w) / 2, (height - h) / 2, w, h);
  return canvas;
}

export type TiltedGridImage = {
  src: string;
  /** Only used if you drop the decorative treatment; the band is aria-hidden. */
  alt?: string;
};

export type TiltedGridHeroProps = {
  /** Images run along the row in order and repeat. */
  images: TiltedGridImage[];
  /**
   * Seconds for the row to advance by one tile. Speed is per tile, not per
   * crossing, so a phone and an ultrawide move at the same pace.
   * @default 4
   */
  speed?: number;
  /** Tile height, as a percentage of the hero's height. @default 26 */
  tileHeight?: number;
  /** Tile width divided by tile height. @default 16 / 9 */
  aspectRatio?: number;
  /** Space between tiles, as a percentage of a tile's height. @default 6 */
  gap?: number;
  /** Vertical centre of the row, as a percentage of the hero's height. @default 56 */
  axis?: number;
  /**
   * How far the row has bent round by the frame's edge, in degrees. Higher
   * curls the ends harder toward the viewer. Clamped to 5–85.
   * @default 80
   */
  curve?: number;
  /** Width of the fade at each end, as a percentage of the hero's width. @default 12 */
  fade?: number;
  /** Content rendered above the band. */
  children?: React.ReactNode;
  className?: string;
};

export function TiltedGridHero({
  images,
  speed = 4,
  tileHeight = 26,
  aspectRatio = 16 / 9,
  gap = 6,
  axis = 56,
  curve = 80,
  fade = 12,
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & TiltedGridHeroProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || images.length === 0) return;

    const bend = (Math.min(85, Math.max(5, curve)) * Math.PI) / 180;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Lengths below are in device pixels.
    let tileH = 0;
    let tileW = 0;
    let pitch = 0;
    let textures: (HTMLCanvasElement | null)[] = [];
    // Per screen column: distance along the arc, arc covered, and scale.
    let columns: { at: number; span: number; scale: number }[] = [];
    // How far the row has travelled, in tiles, so a resize keeps its place.
    let travelled = 0.5;
    let last: number | null = null;
    let frame = 0;
    let visible = false;

    const sources = images.map(({ src }, i) => {
      const img = new Image();
      img.onload = () => {
        build(i);
        draw();
      };
      img.src = src;
      return img;
    });

    function build(i: number) {
      const img = sources[i];
      if (!img.complete || !img.naturalWidth || !tileH) return;
      // Big enough for the most enlarged column, at the frame's edge.
      const height = Math.ceil(tileH * magnify(bend));
      textures[i] = texture(
        img,
        Math.ceil(height * aspectRatio),
        height,
        (CORNER * window.devicePixelRatio * height) / tileH,
      );
    }

    function draw() {
      if (!pitch) return;
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      const middle = (canvas!.height * axis) / 100;
      const offset = travelled * pitch;
      for (let x = 0; x < columns.length; x++) {
        const { at, span, scale } = columns[x];
        const along = at + offset;
        const index = Math.floor(along / pitch);
        const local = along - index * pitch;
        if (local >= tileW) continue; // the space between two tiles
        const tex = textures[((index % images.length) + images.length) % images.length];
        if (!tex) continue;
        const sx = (local / tileW) * tex.width;
        const sw = Math.min((span / tileW) * tex.width, tex.width - sx);
        const h = tileH * scale;
        ctx!.drawImage(tex, sx, 0, sw, tex.height, x, middle - h / 2, 1, h);
      }
    }

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      const width = canvas!.clientWidth;
      const height = canvas!.clientHeight;
      if (!width || !height) return;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.imageSmoothingQuality = "high";

      tileH =
        Math.min((tileHeight / 100) * height, ((MAX_WIDTH / 100) * width) / aspectRatio) * dpr;
      tileW = tileH * aspectRatio;
      pitch = tileW + (tileH * gap) / 100;

      const radius = canvas!.width * arc(bend);
      columns = Array.from({ length: canvas!.width }, (_, x) => {
        const target = x + 0.5 - canvas!.width / 2;
        // Screen position rises steadily with the angle, so bisect for it.
        let low = -bend - 0.05;
        let high = bend + 0.05;
        for (let n = 0; n < 30; n++) {
          const mid = (low + high) / 2;
          if (radius * Math.sin(mid) * magnify(mid) < target) low = mid;
          else high = mid;
        }
        return { at: radius * low, span: 0, scale: magnify(low) };
      });
      columns.forEach((c, x) => {
        const next = columns[x + 1];
        c.span = next ? next.at - c.at : c.at - columns[x - 1].at;
      });

      textures = [];
      sources.forEach((_, i) => build(i));
      draw();
    }

    function tick(now: number) {
      if (last !== null && !still.matches) {
        travelled = (travelled + (now - last) / 1000 / speed) % images.length;
        draw();
      }
      last = now;
      frame = requestAnimationFrame(tick);
    }

    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    // Only animate while the row is on screen.
    const onScreen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === visible) return;
      visible = entry.isIntersecting;
      if (visible) {
        last = null;
        frame = requestAnimationFrame(tick);
      } else cancelAnimationFrame(frame);
    });
    onScreen.observe(canvas);

    return () => {
      sizes.disconnect();
      onScreen.disconnect();
      cancelAnimationFrame(frame);
      sources.forEach((img) => (img.onload = null));
    };
  }, [images, speed, tileHeight, aspectRatio, gap, axis, curve]);

  const mask = `linear-gradient(90deg,transparent,#000 ${fade}%,#000 ${
    100 - fade
  }%,transparent)`;

  return (
    <div className={cn("relative overflow-hidden", className)} {...props}>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      />
      {children}
    </div>
  );
}

export default TiltedGridHero;
