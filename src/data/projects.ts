import stillmotionVideo from '../assets/featured/stillmotion.mp4';
import stillmotionPoster from '../assets/featured/stillmotion-poster.jpg';
import breathebetterVideo from '../assets/featured/breathebetter.mp4';
import breathebetterPoster from '../assets/featured/breathebetter-poster.jpg';
import kolophonVideo from '../assets/featured/kolophon.mp4';
import kolophonPoster from '../assets/featured/kolophon-poster.jpg';
import relayImage from '../assets/featured/relay.jpg';

/**
 * Edit this file to change what shows up in "Featured Work".
 * Provide either `video` (+ optional `poster`) or `image` for each project.
 * Cards cycle through the 4 themes in `projectThemes` (src/sections/Projects.tsx).
 */
export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  href: string;
  tags: string[];
  video?: string;
  poster?: string;
  image?: string;
};

export const projects: Project[] = [
  {
    slug: 'stillmotion',
    title: 'StillMotion',
    subtitle: 'Design & Development for startups',
    href: '#',
    tags: ['Branding', 'UI/UX', 'Development'],
    video: stillmotionVideo,
    poster: stillmotionPoster,
  },
  {
    slug: 'breathebetter',
    title: 'BreatheBetter',
    subtitle: 'Air quality in your language',
    href: '#',
    tags: ['Development', 'UI/UX', 'AI'],
    video: breathebetterVideo,
    poster: breathebetterPoster,
  },
  {
    slug: 'kolophon',
    title: 'Kolophon',
    subtitle: 'Build AI agents without code',
    href: '#',
    tags: ['Development', 'AI', 'Product'],
    video: kolophonVideo,
    poster: kolophonPoster,
  },
  {
    slug: 'relay',
    title: 'Relay',
    subtitle: 'Bulk email with read receipts',
    href: '#',
    tags: ['UI/UX', 'Product Design'],
    image: relayImage,
  },
];
