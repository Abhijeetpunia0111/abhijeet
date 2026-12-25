import redape from '../assets/websites/redape.webp';
import plucia from '../assets/websites/plucia.webp';
import suryam from '../assets/websites/suryam.webp';
import sonyLibrary from '../assets/websites/sony-design-library.webp';
import tvAssetTools from '../assets/websites/tv-asset-tools.webp';
import crosscourt from '../assets/websites/crosscourt.webp';

/**
 * Live sites shown on the Work page. They have no case study: the card opens the site.
 * To add one: put a 4:3 screenshot in src/assets/websites/ and add an entry here.
 */
export type Website = {
  name: string;
  url: string;
  image: string;
  text: string;
  tags: string[];
};

export const websites: Website[] = [
  {
    name: 'Plucia',
    url: 'https://plucia.com/',
    image: plucia,
    text: 'AI company brain in one inbox, for sales teams',
    tags: ['AI', 'SaaS', 'Landing page'],
  },
  {
    name: 'RedApe',
    url: 'https://redape.in/',
    image: redape,
    text: 'An AI sales workforce that chases cold leads for you',
    tags: ['AI', 'Sales', 'Landing page'],
  },
  {
    name: 'Suryam Child Development Clinic',
    url: 'https://suryamclinic.com/',
    image: suryam,
    text: 'Website for a children’s therapy clinic',
    tags: ['Healthcare', 'Website'],
  },
  {
    name: 'TV Asset Tools',
    url: 'https://apple-mu-blue.vercel.app/',
    image: tvAssetTools,
    text: 'Make icons, banners and splash images for TV apps in the browser',
    tags: ['Web tool', 'OTT'],
  },
  {
    name: 'Sony LIV Design Library',
    url: 'https://sony-qp-ds.vercel.app/',
    image: sonyLibrary,
    text: 'The live design system, with its screens, components and tokens',
    tags: ['Design System', 'OTT'],
  },
  {
    name: 'Crosscourt Sports Club',
    url: 'https://xcourtweb-xi.vercel.app/',
    image: crosscourt,
    text: 'Court booking website for a sports club in Hyderabad',
    tags: ['Sports', 'Booking', 'Website'],
  },
];
