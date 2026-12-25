import type { Project } from './projects';

/**
 * Colours and pictures for the opening animation of a project page.
 *
 * Your own pictures: drop reel-1.webp ... reel-6.webp (square works best) into
 * src/assets/case-studies/<slug>/ and they replace the dummy patterns.
 * The banner always sits in the centre.
 */

/** paper/ink match the project's card on the home page; accent draws the frame. */
export const introThemes: Record<string, { paper: string; ink: string; accent: string }> = {
  gamexo: { paper: '#b5e770', ink: '#06393c', accent: '#06393c' },
  sony: { paper: '#ffd600', ink: '#0a0a0a', accent: '#0a0a0a' },
  bread: { paper: '#e6412a', ink: '#1a0300', accent: '#340500' },
  finjoy: { paper: '#fcfbf8', ink: '#070707', accent: '#1a56a8' },
  designsystem: { paper: '#f6fe99', ink: '#070707', accent: '#1a1515' },
  medical: { paper: '#fbf8f2', ink: '#070707', accent: '#c8643a' },
  plugin: { paper: '#ffd9c2', ink: '#1f0d03', accent: '#c94f00' },
};

const reelUrls = import.meta.glob<string>('../assets/case-studies/*/reel-*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** Dummy tiles: simple repeating shapes in two of the project's colours. */
const SHAPES = [
  '<path d="M-10 10L10-10M0 40L40 0M30 50L50 30" stroke="FG" stroke-width="10"/>',
  '<circle cx="20" cy="20" r="9" fill="FG"/>',
  '<path d="M0 0H20V20H0zM20 20H40V40H20z" fill="FG"/>',
  '<path d="M0 40A40 40 0 0 1 40 0V40z" fill="FG"/>',
  '<path d="M0 20Q10 6 20 20T40 20" fill="none" stroke="FG" stroke-width="6"/>',
  '<path d="M20 6L34 32H6z" fill="FG"/>',
];

function pattern(shape: string, bg: string, fg: string) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480">` +
    `<pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="scale(2)">` +
    `<rect width="40" height="40" fill="${bg}"/>${shape.replace(/FG/g, fg)}</pattern>` +
    `<rect width="480" height="480" fill="url(#p)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Seven pictures for the fan; index 3 is the centre card. */
export function introImages(project: Project): string[] {
  const colours = project.palette;
  const sides = SHAPES.map(
    (shape, i) =>
      reelUrls[`../assets/case-studies/${project.slug}/reel-${i + 1}.webp`] ??
      pattern(shape, colours[i % colours.length], colours[(i + 1) % colours.length]),
  );
  return [...sides.slice(0, 3), project.banner.src, ...sides.slice(3)];
}
