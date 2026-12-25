import sizesJson from '../assets/case-studies/sizes.json';

/**
 * Case studies, ported from the old site (see /old/content/*.md).
 * Each project feeds two places:
 *  - the "Featured Work" cards on the home page (src/sections/Projects.tsx)
 *  - its own page at /projects/<slug> (src/pages/ProjectPage.tsx)
 *
 * Images live in src/assets/case-studies/<slug>/ (banner.webp + 01.webp, 02.webp, ...).
 * To add a project: drop its images in a new folder, add an entry below.
 */

/* ---------- types ---------- */

export type Block =
  | { type: 'p'; text: string }
  /** a short line that stands on its own ("It was to design trust.") */
  | { type: 'punch'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'list'; items: string[] }
  | {
      type: 'image';
      src: string;
      width: number;
      height: number;
      alt: string;
      caption?: string;
      /** very tall images are shown in a scrollable frame */
      scroll?: boolean;
    }
  | { type: 'video'; youtubeId: string; poster: string; title: string; caption?: string }
  /** screen recordings stored with the project; `wide` for landscape ones */
  | { type: 'clips'; clips: { src: string; poster: string; label: string }[]; wide?: boolean; caption?: string }
  | { type: 'swatches'; items: { name: string; value: string; use: string }[] }
  /** design tokens; `size` also shows a live type specimen */
  | { type: 'tokens'; rows: { name: string; value: string; use: string; size?: number; weight?: number }[] };

export type Section = {
  /** omit for an opening section with no heading */
  heading?: string;
  blocks: Block[];
};

/** The filters on the All projects page. A project can be in several. */
export const projectGroups = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'mobile', label: 'Mobile apps' },
  { id: 'website', label: 'Websites' },
  { id: 'design-system', label: 'Design systems' },
  { id: 'research', label: 'UX research' },
  { id: 'plugin', label: 'Figma plugins' },
  { id: 'vibe-code', label: 'Vibe code' },
] as const;

export type ProjectGroup = (typeof projectGroups)[number]['id'];

export type Project = {
  slug: string;
  groups: ProjectGroup[];

  /* home-page card */
  title: string;
  subtitle: string;
  tags: string[];
  image?: string;
  video?: string;
  poster?: string;
  /** how the banner sits inside the 16:9 card ("contain" keeps baked-in text uncropped) */
  cardFit?: 'cover' | 'contain';
  /** colour behind a "contain" image, matched to the banner's edge colour */
  cardBg?: string;

  /* project page */
  /** colours used for the scattered shapes at the end of the page */
  palette: string[];
  name: string;
  client: string;
  role: string;
  date: string;
  /** what kind of project it is, e.g. "Fintech · Mobile app" */
  category: string;
  /** the headline of the case study */
  heading: string;
  banner: { src: string; width: number; height: number; alt: string };
  /** external links shown under the heading */
  links?: { label: string; href: string }[];
  summary: { tldr: string; points: string[] };
  sections: Section[];
};

/* ---------- helpers ---------- */

const urls = import.meta.glob<string>('../assets/case-studies/*/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
const sizes: Record<string, number[]> = sizesJson;

function asset(slug: string, name: string) {
  const src = urls[`../assets/case-studies/${slug}/${name}.webp`];
  const size = sizes[`${slug}/${name}`];
  if (!src || !size) throw new Error(`Missing case-study image: ${slug}/${name}`);
  return { src, width: size[0], height: size[1] };
}

const p = (text: string): Block => ({ type: 'p', text });
const punch = (text: string): Block => ({ type: 'punch', text });
const quote = (text: string): Block => ({ type: 'quote', text });
const h3 = (text: string): Block => ({ type: 'h3', text });
const list = (...items: string[]): Block => ({ type: 'list', items });

/** An image from this project's folder. */
const img =
  (slug: string) =>
  (name: string, alt: string, caption?: string, scroll = false): Block => ({
    type: 'image',
    ...asset(slug, name),
    alt,
    caption,
    scroll,
  });

const banner = (slug: string, alt: string) => ({ ...asset(slug, 'banner'), alt });

const recordings = import.meta.glob<string>('../assets/case-studies/*/*.mp4', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** A recording from this project's folder: <name>.mp4 with <name>-poster.webp. */
function clip(slug: string, name: string, label: string) {
  const src = recordings[`../assets/case-studies/${slug}/${name}.mp4`];
  const poster = urls[`../assets/case-studies/${slug}/${name}-poster.webp`];
  if (!src || !poster) throw new Error(`Missing case-study recording: ${slug}/${name}`);
  return { src, poster, label };
}

const swatches = (...items: [name: string, value: string, use: string][]): Block => ({
  type: 'swatches',
  items: items.map(([name, value, use]) => ({ name, value, use })),
});

/** Home-page URL of a project. */
export const projectPath = (slug: string) => `/projects/${slug}`;

/** Rough reading time from the page text (about 220 words a minute). */
export function readingMinutes(project: Project): number {
  const words = project.sections
    .flatMap((section) => [section.heading ?? '', ...section.blocks.map(blockText)])
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

function blockText(block: Block): string {
  switch (block.type) {
    case 'list':
      return block.items.join(' ');
    case 'image':
    case 'video':
    case 'clips':
      return '';
    case 'swatches':
      return block.items.map((item) => item.use).join(' ');
    case 'tokens':
      return block.rows.map((row) => row.use).join(' ');
    default:
      return block.text;
  }
}

/* ---------- projects ---------- */

const gamexo = img('gamexo');
const sony = img('sony');
const bread = img('bread');
const finjoy = img('finjoy');
const ds = img('designsystem');
const medical = img('medical');
const plugin = img('plugin');

export const projects: Project[] = [
  /* ===== GameXO ===== */
  {
    slug: 'gamexo',
    groups: ['dashboard', 'design-system'],
    palette: ['#b5e770', '#06393c', '#2d9f75', '#ffc233', '#232323'],
    title: 'GameXO',
    subtitle: 'One platform to run a sports venue',
    tags: ['Product Design', 'SaaS', 'Sports tech'],
    image: asset('gamexo', 'banner').src,
    cardFit: 'contain',
    cardBg: '#b5e770',

    name: 'GameXO',
    client: 'GameXO',
    role: 'Product Designer',
    date: '2026',
    category: 'SaaS · Sports venue management',
    heading: 'One platform to run a sports venue, from first booking to last bill',
    banner: banner('gamexo', 'GameXO owner dashboard on a laptop and the counter tablet home screen.'),
    summary: {
      tldr: 'GameXO gives a turf, a badminton hall or a coaching academy one calm system for bookings, the front desk, memberships, equipment, invoices and reports. I designed the owner dashboard, the counter tablet, the onboarding and a white-label design system, so the same language works for an owner at a laptop and a receptionist with a queue.',
      points: [
        'The problem: courts sold twice, kit rented and never billed, dues remembered by one person, and no single place to see what the day earned.',
        'Three surfaces, one system: a dashboard for owners, a forgiving tablet for the counter and a self-serve onboarding.',
        'A walk-in is booked in five steps, one decision each, and overlapping bookings are refused by design.',
        'Still ongoing: the impact measures are targets, not yet results. Figures on the screens are demo data.',
      ],
    },
    sections: [
      {
        heading: 'Overview',
        blocks: [
          p('A venue is a small business with a very perishable product: the next hour on a court.'),
          p('I designed GameXO end to end, from information architecture and user flows to UI, design system and a prototype in code.'),
          punch('Time, money and trust leak at the counter.'),
          {
            type: 'clips',
            wide: true,
            clips: [
              clip('gamexo', 'story', 'The GameXO story'),
              clip('gamexo', 'launch', 'Launch film'),
            ],
          },
        ],
      },
      {
        heading: 'The problem space',
        blocks: [
          p('Before drawing anything I wrote down how a typical independent venue runs a day. These are the problems the design had to remove:'),
          list(
            'Bookings lived in too many places: phone calls, WhatsApp, a paper register and aggregator apps.',
            'Double-booking was a daily risk, and the apology happened in front of the customer.',
            'The front desk ran on memory: extensions, kit rentals, dues and check-ins.',
            'Money leaked quietly, and nobody owned reconciling cash and equipment.',
            'Owners could not see which court or hour paid.',
            'Existing tools assumed one kind of venue.',
          ),
          quote('How might we give an owner the calm of knowing what is happening on every court, without asking the front desk to learn software?'),
        ],
      },
      {
        heading: 'Who we are solving for',
        blocks: [
          p('Owners and managers of independent turfs, courts and academies. They work thin margins and long hours, hire front-desk staff who change often, sell at their own counter and through aggregators, and need GST-clean invoices without an accountant.'),
          gamexo('01', 'Jobs-to-be-done wheel for the venue owner, front-desk staff and player, with the screen each job lands on.', 'Jobs-to-be-Done, to avoid designing by feature list.'),
          h3('The buyer is not the heaviest user'),
          p('The owner signs up, but the receptionist lives in the product all day. So the dashboard is built for scanning and the counter for forgiveness.'),
          h3('A counter tablet is a shared, public device'),
          p('It needs its own kiosk role, no history it should not show, large touch targets and screens that put themselves away.'),
          h3('A slot is perishable inventory'),
          p('An hour sold twice is a refund and a lost customer. The design prevents conflict instead of explaining it afterwards.'),
        ],
      },
      {
        heading: 'Process',
        blocks: [
          list(
            'Understand: walk the venue day, map roles and audit how Playo, Hudle and District sell courts.',
            'Define: Jobs-to-be-Done, principles and the scope of version one.',
            'Structure: information architecture, flows and edge cases.',
            'Design: wireframes to hi-fi, tokens, components and themes.',
            'Validate and ship: a coded prototype on real data, tablet walkthroughs and iteration.',
          ),
        ],
      },
      {
        heading: 'One backend, four front doors',
        blocks: [
          p('Day-to-day records live under Manage, and anything that configures the venue lives under Settings, so there is one route to each place. The counter tablet reaches only what it needs: no money history, staff or settings.'),
          gamexo('02', 'Information architecture: marketing site, dashboard, counter tablet and partner channels around one API.'),
        ],
      },
      {
        heading: 'Design the unhappy path first',
        blocks: [
          p('For each core flow I drew the ideal route, asked what the person does when it goes wrong, and designed that screen before polishing the happy one.'),
          gamexo('03', 'Flow diagram of a walk-in at the counter, from check-in to ticket.', 'A walk-in: sport, court, time, then person. The soonest free slot is already selected.'),
          gamexo('04', 'Flow diagram of an owner signing up and paying.', 'Onboarding: progress is saved on the server, so a closed tab loses nothing.'),
          gamexo('05', 'Flow diagram of settling a booking by UPI or cash.', 'Checkout: UPI by QR, or cash with a second person signing off.'),
        ],
      },
      {
        heading: 'The owner dashboard',
        blocks: [
          p('It answers four questions in the order an owner asks them: how much have I made, how busy am I, which courts are free, and who owes me money.'),
          gamexo('06', 'Dashboard overview with revenue, bookings, available courts, dues and trends.', 'Big figures first, charts as the proof. Scroll inside the frame.', true),
          gamexo('07', 'New booking screen with sport, court, date and time on one page.', 'New booking as one page or a guided stepper; the choice is remembered.'),
          gamexo('08', 'Active courts board showing courts in play and free.', 'Active courts: dark means occupied, readable from across the room.'),
          gamexo('09', 'Bookings table with paid and due states.', 'Bookings: a dense table where each row opens its own page.'),
        ],
      },
      {
        heading: 'The counter tablet',
        blocks: [
          p('The person at the counter is standing, being watched by a customer, and has done this fifty times today. So every screen asks for one thing.'),
          list(
            'One decision per screen, with progress dots',
            'Large targets for a thumb at arm’s length',
            'Back and Home in the same place everywhere',
            'English, Hindi and Telugu one tap away',
            'A finished ticket returns to Home on a visible countdown',
          ),
          gamexo('10', 'Walk-in booking flow on three tablets: sport, date and time, payment.', 'Choose the sport, pick the time, take payment.'),
          gamexo('11', 'Counter home screen with check in, shop, academy and membership tiles.', 'Four tiles, one per service.'),
          gamexo('12', 'Date and time picker with taken hours struck through.'),
          gamexo('13', 'Payment screen with a price breakdown and payment methods.', 'A live quote with the tax split; pay now or later.'),
          gamexo('14', 'Check-in confirmation showing the booking paid in full.'),
          gamexo('15', 'Shop screen with equipment to rent or buy.', 'Kit is two taps, so it stays on the invoice.'),
        ],
      },
      {
        heading: 'A design system that re-skins per venue',
        blocks: [
          p('Flat, bordered and quiet. A venue can change the accent and its ink, and nothing else, so contrast and hierarchy survive. If a pale accent would make text unreadable, the system falls back to dark ink.'),
          swatches(
            ['page', '#FAFAF9', 'Page background'],
            ['surface', '#FFFFFF', 'Cards'],
            ['border', '#E7E7E4', 'Hairlines'],
            ['ink', '#232323', 'Text'],
            ['accent', '#B5E770', 'Primary action'],
            ['accent-ink', '#06393C', 'Text on accent'],
            ['positive', '#2D9F75', 'Paid, up'],
            ['negative', '#FF383C', 'Due, down'],
          ),
          p('Manrope for display and DM Sans for working text, with one easing curve everywhere.'),
          gamexo('16', 'Appearance settings with colour themes and a custom picker.', 'Four palettes and a custom picker.'),
        ],
      },
      {
        heading: 'In context',
        blocks: [
          gamexo('17', 'Bookings table on a laptop.'),
          gamexo('18', 'Counter shop and ticket screens on two tablets.'),
          gamexo('19', 'Marketing site, dashboard and counter tablet together.', 'One brand, one data model.'),
          gamexo('20', 'The full marketing landing page.', 'The marketing site. Scroll inside the frame.', true),
        ],
      },
      {
        heading: 'How I will know it is working',
        blocks: [
          p('These are targets set before launch, to be replaced with measured results.'),
          list(
            'Time to book a walk-in: under 60 seconds',
            'Onboarding completion: over 60%',
            'Overlapping bookings: zero',
            'Due bookings settled within 24 hours: over 90%',
            'A new hire takes a first booking unaided: under 10 minutes',
            'Owners opening the overview each week: over 80%',
          ),
        ],
      },
      {
        heading: 'What I am taking away',
        blocks: [
          list(
            'Constraints are design material.',
            'Design for the shared device, not the demo.',
            'White-label means tokens, not themes.',
            'Prototype with real data.',
          ),
        ],
      },
    ],
  },

  /* ===== Sony LIV ===== */
  {
    slug: 'sony',
    groups: ['mobile', 'design-system', 'vibe-code'],
    palette: ['#ffd600', '#101010', '#7818b4', '#f53131', '#ffec28'],
    title: 'Sony LIV',
    subtitle: 'Design system for a streaming app',
    tags: ['Design System', 'OTT', 'Mobile'],
    image: asset('sony', 'banner').src,
    cardFit: 'cover',

    name: 'Sony LIV',
    client: 'Sony LIV',
    role: 'Product Designer',
    date: 'Sep 2026',
    category: 'Design system · Streaming app',
    heading: 'One dark, content-first system for a streaming app on iOS and Android',
    banner: banner('sony', 'Three Sony LIV mobile screens: a movie detail page, the home screen and the downloads list.'),
    links: [{ label: 'View the live design system', href: 'https://sony-qp-ds.vercel.app/' }],
    summary: {
      tldr: 'A design system for the Sony LIV mobile app: colour, type, spacing, radius and elevation tokens, a set of React components and the screens built from them. The canvas is dark so artwork leads, white is the one action colour and gold marks the paywall.',
      points: [
        'Two layers of colour tokens: raw primitives, and semantic names that the screens actually use.',
        'One type family (Inter), eight text styles and a 4px grid.',
        'Every plan and watch state of a title page is designed, from new free user to repeat subscriber.',
        'Motion is prototyped for search, downloads, the home hero and the video player.',
      ],
    },
    sections: [
      {
        heading: 'Overview',
        blocks: [
          p('A streaming app is mostly other people’s artwork. Posters arrive in every colour, so the interface around them has to stay quiet and predictable.'),
          p('This system covers the Sony LIV mobile experience: browsing, searching, title pages, sign-in, downloads, profiles and the video player.'),
          punch('The content is the colour. The interface gets out of its way.'),
          sony('01', 'Home, search and search-results screens side by side.', 'Browse, search and results.'),
        ],
      },
      {
        heading: 'Three rules for colour',
        blocks: [
          h3('White carries priority'),
          p('The most important control on any screen is the white one, and there is never more than one per view.'),
          h3('Gold means money'),
          p('Logo, Subscribe, crown, premium content and the active navigation item. If something is gold, it is the brand or it sits behind the paywall.'),
          h3('Surface means depth'),
          p('This is a dark-only system. A card one step lighter than its parent reads as one step closer, so shadows are only a supporting cue.'),
          swatches(
            ['bg', '#0A0A0A', 'App background'],
            ['surface-1', '#101010', 'Sheets and panels'],
            ['surface-2', '#161616', 'Cards and list rows'],
            ['surface-3', '#282828', 'Floating navigation'],
            ['border-subtle', '#303030', 'Hairline dividers'],
            ['action-primary', '#FFFFFF', 'Primary button'],
            ['text-secondary', '#ACACAC', 'Synopsis and metadata'],
            ['text-tertiary', '#8C8E8E', 'Subtitles, inactive icons'],
            ['gold', '#FFD600', 'Logo, Subscribe, active tab'],
            ['premium-start', '#7818B4', 'Upgrade badge gradient'],
            ['premium-end', '#A21CAF', 'Upgrade badge gradient'],
            ['live', '#F53131', 'Live broadcast only'],
          ),
          p('Primitives are the only place a raw hex value appears. Semantic tokens point at them by name, the way Figma Variables expects, so a palette change happens in one place.'),
        ],
      },
      {
        heading: 'Type',
        blocks: [
          p('Inter throughout, in four weights. Eight styles cover everything from a title page to a badge.'),
          {
            type: 'tokens',
            rows: [
              { name: 'display-24', value: '24 / 32 · Bold', use: 'Title without title art', size: 24, weight: 700 },
              { name: 'title-20', value: '20 / 28 · SemiBold', use: 'Screen titles', size: 20, weight: 600 },
              { name: 'title-18', value: '18 / 24 · Medium', use: 'Settings rows, plan name', size: 18, weight: 500 },
              { name: 'title-16', value: '16 / 24 · SemiBold', use: 'Section headers, primary button', size: 16, weight: 600 },
              { name: 'label-14', value: '14 / 20 · Medium', use: 'Chips, tabs, card titles', size: 14, weight: 500 },
              { name: 'body-14', value: '14 / 20 · Regular', use: 'Synopsis', size: 14, weight: 400 },
              { name: 'body-12', value: '12 / 16 · Regular', use: 'Metadata', size: 12, weight: 400 },
              { name: 'caption-10', value: '10 / 16 · SemiBold', use: 'Badges and certification tags', size: 10, weight: 600 },
            ],
          },
        ],
      },
      {
        heading: 'Spacing, radius and elevation',
        blocks: [
          p('Spacing sits on a 4px grid, with a single 2px step for optical nudges. The screen gutter is 16px everywhere.'),
          {
            type: 'tokens',
            rows: [
              { name: 'spacing', value: '0 · 2 · 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64', use: 'Twelve steps' },
              { name: 'radius', value: '0 · 4 · 8 · 12 · 16 · 20 · 28 · pill', use: 'Posters 8, buttons 12, hero 20, navigation 28' },
              { name: 'elevation', value: 'e1 · e2 · e3 · nav', use: 'Badge, lifted card, sheet, floating navigation' },
            ],
          },
        ],
      },
      {
        heading: 'Components',
        blocks: [
          p('The system is built in React with Tailwind, so what is documented is what renders. Screens are assembled from the same parts:'),
          list(
            'Buttons, chips, badges and circle buttons',
            'Poster, landscape and banner cards, arranged in rails with section headers',
            'List rows, search field and tab bar',
            'Floating bottom navigation and status bar',
            'Metadata row, progress bar, avatar and empty state',
          ),
          p('Tokens export three ways: Figma Variables, a Tailwind theme and flat JSON.'),
        ],
      },
      {
        heading: 'One title page, every plan',
        blocks: [
          p('What a viewer can do on a title page depends on their plan, on the title and on whether they have already started watching. The primary button changes; the layout does not.'),
          sony('02', 'Five versions of a movie page with different primary buttons: Watch Now, Resume, Subscribe Now, Watch Free Preview and Resume Preview.', 'Watch now, resume, subscribe, free preview and resume preview.'),
          sony('03', 'Four sign-in screens: choose a saved number, enter a mobile number, continue and enter the one-time code.', 'Sign-in by mobile number and one-time code.'),
          sony('04', 'Downloads list, empty downloads state and the profile screen.', 'Downloads, the empty state and profiles. An unavailable title stays listed and says why.'),
          sony('05', 'The home screen and a series page shown on iOS and on Android.', 'The same screens on iOS and Android.'),
        ],
      },
      {
        heading: 'Motion',
        blocks: [
          p('The flows that depend on timing were prototyped and recorded rather than described.'),
          {
            type: 'clips',
            clips: [
              clip('sony', 'home-search-download', 'Home to search to downloads'),
              clip('sony', 'search', 'Search'),
              clip('sony', 'download-video', 'Downloading an episode'),
              clip('sony', 'detail-screen', 'Title page'),
              clip('sony', 'hero-banner-vertical-buttons', 'Home hero'),
            ],
          },
          h3('In the player'),
          p('Audio and subtitle choices open in a sheet over the video, so the viewer never leaves what they are watching. Two treatments were explored.'),
          {
            type: 'clips',
            wide: true,
            clips: [
              clip('sony', 'glass-macos', 'Translucent sheet'),
              clip('sony', 'web-apple', 'Solid sheet'),
            ],
          },
        ],
      },
    ],
  },

  /* ===== Bread ===== */
  {
    slug: 'bread',
    groups: ['mobile'],
    palette: ['#acff00', '#051d10', '#2f6bff', '#ff6a13', '#ffd91a', '#8b7cf6'],
    title: 'Bread',
    subtitle: 'Brutalism UI for money management',
    tags: ['Fintech', 'UI/UX', 'AI'],
    image: asset('bread', 'banner').src,
    cardFit: 'cover',

    name: 'Bread',
    client: 'Bread',
    role: 'UX/UI Designer',
    date: 'Dec 2023',
    category: 'Fintech · Mobile app',
    heading: 'Designing a budgeting experience that people would actually use',
    banner: banner('bread', 'Two Bread app screens, one dark and one light, with the line "Track your budget with Bread".'),
    links: [
      {
        label: 'View full study on Behance',
        href: 'https://www.behance.net/gallery/216628255/Budget-Tracking-App-UI-Abhijeet-Punia',
      },
    ],
    summary: {
      tldr: 'Bread is a budgeting app built on one observation: people abandon finance apps because they feel anxious, not because features are missing. The design swaps spreadsheets and charts for colourful budget tiles, syncs transactions automatically through Plaid, and adds Breaddy, an AI assistant that talks like a friend instead of an advisor.',
      points: [
        'The problem: finance apps felt cold and technical, and jargon created fear, so people postponed budgeting.',
        'Visual-first budget tiles show income, spending and savings at a glance.',
        'Plaid bank sync removes manual tracking, and Breaddy explains spending habits and nudges small improvements.',
        'The result: users could see where their money went, set realistic goals and build small saving habits.',
      ],
    },
    sections: [
      {
        heading: 'Overview',
        blocks: [
          quote('Most budgeting apps don’t fail because they lack features. They fail because people feel overwhelmed the moment they open them.'),
          p('When we started working on Bread, we spoke with users who had already tried multiple finance apps. They downloaded them with good intentions, opened them once or twice, and quietly abandoned them.'),
          p('Spreadsheets were confusing. Charts felt intimidating. Financial language sounded like it belonged in a bank meeting, not everyday life.'),
          punch('People didn’t want more data. They wanted clarity.'),
          p('Bread was built to change that.'),
          bread('01', 'Slide titled "The Problem isn’t the Math. It’s the Mess." next to a hand-drawn map of money flows.', 'Users described spreadsheets as confusing and charts as intimidating.'),
        ],
      },
      {
        heading: 'The problem we saw',
        blocks: [
          p('Users weren’t avoiding budgeting because they didn’t care about money. They were avoiding it because the experience made them feel anxious, guilty, or lost.'),
          p('Common pain points emerged:'),
          list(
            'Finance apps felt technical and cold',
            'Expense categories were hard to understand',
            'Users couldn’t quickly see where money went',
            'Setting goals felt complicated',
            'Financial jargon created fear instead of confidence',
          ),
          p('Budgeting had become something people postponed instead of practiced. We needed to make money management feel approachable.'),
          bread('12', 'Hand-drawn diagram of income sources flowing into a checking account and out to spending and savings.', 'An early sketch of how money moves between accounts, the "mental load" users described.'),
        ],
      },
      {
        heading: 'Designing Bread',
        blocks: [
          p('We reimagined budgeting as a visual, friendly, and interactive experience.'),
          p('Instead of static spreadsheets, Bread introduced colorful “budget tiles” that showed income, spending, and savings in a way users could understand instantly. Each tile represented a part of their financial life — rent, groceries, travel, subscriptions — all visible at a glance.'),
          punch('Money stopped feeling abstract. It became something users could see and manage.'),
          bread('02', 'Slide titled "The Architecture of Financial Clarity".'),
          bread('03', 'Slide titled "Visual-First Budgeting" with a phone showing the budget tiles.', 'From tracking lines to managing tiles.'),
          bread('04', 'Annotated budget tiles showing at-a-glance status, smart categorization and visual feedback.', 'Deconstructing the interface: each tile is one part of a financial life.'),
        ],
      },
      {
        heading: 'Bringing automation and clarity together',
        blocks: [
          p('With seamless bank syncing through Plaid, transactions flowed into Bread automatically. Users didn’t have to manually track every purchase. They could simply open the app and understand their spending patterns.'),
          bread('05', 'Slide titled "Seamless Connection" with a phone showing the bank connection screen.'),
          bread('13', 'Two phones showing the Plaid connection flow and the Breaddy chat.'),
          bread('07', 'Slide titled "Finally See Where Money Goes" with a phone showing income branching into needs, savings and investments.', 'Income, needs and savings as one clear map.'),
          p('But insight alone wasn’t enough. People needed guidance.'),
          p('So we introduced “Breaddy,” an AI assistant designed to talk like a helpful friend, not a financial advisor. Breaddy explained spending habits, suggested small improvements, and helped users stay on track with goals — one step at a time.'),
          punch('Instead of feeling judged, users felt supported.'),
          bread('06', 'Slide titled "A Friend, Not a Bank Manager" with the Breaddy toast character and a chat screen.'),
        ],
      },
      {
        heading: 'What made Bread different',
        blocks: [
          p('Bread focused on emotional clarity as much as financial clarity.'),
          list(
            'Visual-first budgeting simplified complex money tracking.',
            'Smart categorization helped users understand real spending patterns.',
            'An AI companion guided users through decisions without overwhelming them.',
            'Friendly characters and approachable design replaced intimidating finance dashboards.',
          ),
          p('The app became something users wanted to check — not something they avoided.'),
          bread('08', 'Comparison of traditional tools with Bread.'),
          bread('09', 'Slide titled "Designing for Confidence" with friendly illustrated characters around the Bread mascot.'),
          bread('10', 'Three Bread screens under the title "The Bread Ecosystem".'),
        ],
      },
      {
        heading: 'The real impact',
        blocks: [
          p('When budgeting becomes understandable, people stay consistent.'),
          p('Users could finally see where their money went each month. They started setting realistic goals. Small savings habits formed naturally.'),
          p('More importantly, users felt in control.'),
          bread('11', 'Slide reading "Financial literacy is about confidence".'),
          punch('Bread didn’t just track money. It changed how people felt about managing it.'),
          bread('14', 'A phone showing the money map beside a Bread card, with the line "Track your money".'),
        ],
      },
    ],
  },

  /* ===== Finjoy ===== */
  {
    slug: 'finjoy',
    groups: ['mobile', 'research'],
    palette: ['#1a56a8', '#ee5b27', '#2fd35a', '#ffc233', '#cfe0f5'],
    title: 'Finjoy',
    subtitle: 'UX case study',
    tags: ['Fintech', 'UX Research', 'UI Design'],
    image: asset('finjoy', 'banner').src,
    cardFit: 'contain',
    cardBg: '#ffffff',

    name: 'Finjoy',
    client: 'Finjoy',
    role: 'UI Designer',
    date: 'May 2024',
    category: 'Fintech · Mobile app',
    heading: 'Designing a financial empowerment platform for first-time earners',
    banner: banner('finjoy', 'Three Finjoy app screens under the headline "Unleash your financial potential with no investment".'),
    links: [
      {
        label: 'View on Google Play',
        href: 'https://play.google.com/store/apps/details?id=com.spreadit.finjoy&hl=en_IN&pli=1',
      },
    ],
    summary: {
      tldr: 'Finjoy lets people earn by sharing financial products while they learn. Research showed that existing apps lost users not through technology problems but through a lack of confidence, so the redesign was built on clarity, confidence and community: guided onboarding, visual-first learning, transparent earnings and peer support.',
      points: [
        'The problem: unclear navigation, intimidating jargon, no onboarding guidance, confusing earnings dashboards and weak community features.',
        'Users want clarity before commitment, prefer visuals to text, and trust communities more than marketing.',
        'Four moves: frictionless onboarding, visual-first learning, transparent earnings tracking and community trust.',
        'The outcome: people started earning faster, understood products better and stayed engaged longer.',
      ],
    },
    sections: [
      {
        heading: 'Overview',
        blocks: [
          p('Finjoy was created with a bold ambition: make financial earning opportunities accessible to anyone, regardless of background, experience, or investment capacity.'),
          p('In India’s rapidly growing digital economy, millions of people want to improve their income but feel locked out by complex financial systems, confusing apps, and lack of guidance. Finjoy set out to change that by creating a platform where users could earn by sharing financial products while also learning, growing, and building confidence.'),
          p('The challenge was not only to design a functional app.'),
          punch('It was to design trust.'),
          finjoy('07', 'Project introduction slide with the objective and target audience next to the Finjoy app.'),
          finjoy('08', 'Project goals slide: enhance user experience and empower users to succeed.'),
        ],
      },
      {
        heading: 'The problem we saw',
        blocks: [
          p('During early research and competitive analysis, we studied several financial affiliate and advisor apps used by urban and semi-urban users.'),
          p('We found recurring issues across platforms:'),
          list(
            'Navigation flows were unclear and intimidating for new users',
            'Financial terminology created anxiety and hesitation',
            'Onboarding lacked guidance, leaving users unsure how to start',
            'Earnings dashboards were confusing, reducing motivation',
            'Community features were weak or absent, causing drop-off',
          ),
          p('Many users installed these apps with hope, but abandoned them within days because they felt overwhelmed or unsure.'),
          p('This was not a technology problem.'),
          punch('It was a user confidence problem.'),
          finjoy('02', 'Problem statement slide with reviews of competing apps.', 'The problem statement, with reviews from competing apps.'),
          finjoy('09', 'Competitive analysis table comparing Finjoy with Gromo, BankSathi and Zet.', 'Competitive analysis across accessibility, interface, navigation, training and reward system.'),
        ],
      },
      {
        heading: 'Understanding the users',
        blocks: [
          p('Our target users were first-time earners, part-time advisors, students, homemakers, and professionals looking for flexible income.'),
          p('They had diverse education levels, varying familiarity with finance, and limited tolerance for complex interfaces.'),
          p('Through interviews and journey mapping, we learned:'),
          list(
            'Users want clarity before commitment',
            'They need visual explanations more than text-heavy instructions',
            'They are motivated by flexible earning potential',
            'They trust communities more than marketing claims',
          ),
          p('Most importantly, they needed reassurance that they were doing things correctly.'),
          finjoy('03', 'Empathy map for a user named Babita Devi, showing what she says, thinks, does and feels.', 'An empathy map built from user interviews.'),
        ],
      },
      {
        heading: 'Designing the experience',
        blocks: [
          p('We reimagined Finjoy around three principles:'),
          punch('Clarity. Confidence. Community.'),
          finjoy('01', 'Project timeline showing the research and UI process across eight weeks.', 'The project timeline, from research to high-fidelity prototype.'),
          h3('1. Frictionless onboarding'),
          p('We simplified onboarding into small, guided steps with visual cues and real examples.'),
          p('Instead of overwhelming users with product catalogs, we introduced earning concepts gradually, using short learning modules and clear action prompts.'),
          p('Users understood what they could earn, how it worked, and what to do next. This reduced early drop-off and increased first-task completion.'),
          finjoy('04', 'Information architecture map of the whole Finjoy app.', 'Information architecture. Scroll inside the frame to explore it.', true),
          h3('2. Visual-first learning'),
          p('Financial education is often text-heavy and intimidating.'),
          p('We replaced dense explanations with diagrams, short walkthroughs, and interactive modules that matched users’ mental models.'),
          p('Users could learn at their own pace, revisit topics, and see how their actions connected to results. Learning became part of earning, not a separate step.'),
          h3('3. Transparent earnings and progress tracking'),
          p('Many users lose motivation when they cannot clearly see results.'),
          p('We redesigned dashboards to show earnings, milestones, and next steps in a simple, visual format. Users could track performance easily and understand how small actions led to income growth.'),
          p('This created a sense of progress and ownership.'),
          h3('4. Building community trust'),
          p('Financial confidence grows faster in supportive environments.'),
          p('We integrated peer learning spaces, mentor guidance, and success stories to help users feel part of something larger.'),
          p('When users saw people like themselves succeeding, their confidence increased. Community became a driver of retention.'),
          finjoy('05', 'Sheet of Finjoy UI cards: offer cards, business cards, status cards, investment cards and benefit cards.', 'The card components used across the app.'),
        ],
      },
      {
        heading: 'Key insights',
        blocks: [
          list(
            'Users prefer visual, simple interfaces because education levels vary widely.',
            'Flexible income opportunities motivate adoption, especially when accessible on mobile.',
            'Community support builds trust faster than promotional messaging.',
            'Interactive training improves user success rates and long-term engagement.',
          ),
          finjoy('06', 'Key insights slide: user-centric approach, engagement and community building, flexible income opportunities and comprehensive financial education.'),
        ],
      },
      {
        heading: 'Impact of the redesign',
        blocks: [
          p('After refining the experience, Finjoy evolved from a transactional earning tool into a confidence-building ecosystem.'),
          p('Users were able to start earning faster, understand financial products better, and stay engaged longer. The platform became approachable for beginners while still powerful for experienced users.'),
          p('Most importantly, people felt capable.'),
          p('They were not just using an app. They were building financial independence step by step.'),
          finjoy('10', 'Finjoy mission slide: "Our goal is to offer smart financial solutions".'),
        ],
      },
    ],
  },

  /* ===== OTT Design System ===== */
  {
    slug: 'designsystem',
    groups: ['design-system'],
    palette: ['#1fe01f', '#ff2a2a', '#d51ad5', '#1a1515', '#e9e6e1'],
    title: 'OTT Design System',
    subtitle: 'A system for the video player',
    tags: ['Design System', 'OTT', 'Figma'],
    image: asset('designsystem', 'banner').src,
    cardFit: 'cover',

    name: 'OTT Design System',
    client: 'Quickplay',
    role: 'Design system support',
    date: 'Oct 2025',
    category: 'Design system · OTT video player',
    heading: 'Building a scalable design system for seamless streaming',
    banner: banner('designsystem', 'Tilted Figma screens of the OTT player design system with labels for tokens and component library.'),
    summary: {
      tldr: 'A unified design system for the OTT video player, so one playback experience can scale across TV, mobile, web and consoles for hundreds of brands. It combines a component library, token-driven theming, adaptive layouts and built-in accessibility, configured through Figma variables and variants instead of rebuilding components.',
      points: [
        'The problem: players were rebuilt for every product and device, which caused inconsistent scrubbing, overlays and accessibility.',
        'A component library covers playback, scrubbing, subtitles, metadata, episode navigation and control hubs.',
        'Design tokens let teams re-theme the player for new channels and partners without redesigning layouts.',
        'The result: components get reused, new channels onboard faster and engineering handoff improved.',
      ],
    },
    sections: [
      {
        heading: 'Overview',
        blocks: [
          p('As OTT platforms expand across Smart TVs, mobile apps, web players, and gaming consoles, one challenge becomes unavoidable: how do you keep the video experience consistent, intuitive, and adaptable across hundreds of brands, devices, and content formats?'),
          p('While working on large-scale OTT platforms supporting multi-tenant applications and hundreds of live channels, it became clear that player experiences were often rebuilt repeatedly for each product, device, or business requirement. This caused inconsistency, slower releases, and usability issues for viewers.'),
          p('The goal of this project was to create a unified OTT video player design system that could scale across platforms while maintaining a simple, interruption-free viewing experience.'),
          ds('01', 'Infographic on adaptive streaming and the OTT era.', 'Research infographic: the state of adaptive streaming.'),
          ds('02', 'Infographic on global viewing growth and the continued reign of the big screen.', 'Research infographic: the viewer, global growth and the big screen.'),
        ],
      },
      {
        heading: 'The problem',
        blocks: [
          p('Streaming users interact with video players more than any other feature, yet player UX is frequently inconsistent across devices.'),
          p('During audits and stakeholder workshops, we observed recurring issues:'),
          list(
            'Different scrubbing behavior across TV, mobile, and web',
            'Confusing overlays that blocked important content',
            'Accessibility gaps in subtitles and controls',
            'Rework needed for each new brand or channel',
            'Difficulty supporting complex features like DVR, ads, or multi-camera streams',
          ),
          p('Engineering teams were duplicating UI work. Product teams struggled to maintain consistency. Users experienced friction during playback.'),
          punch('The player was treated as a component, not a system.'),
        ],
      },
      {
        heading: 'Understanding the viewing context',
        blocks: [
          p('OTT users interact with players differently depending on device and situation.'),
          list(
            'On TV, navigation depends on remote controls and focus states.',
            'On mobile, gestures and quick actions dominate.',
            'On web, keyboard shortcuts and multi-window viewing are common.',
          ),
          p('Meanwhile, business requirements constantly evolve: ad-supported streams, live sports with multiple camera angles, catch-up TV and DVR, fast channel previews and contextual metadata overlays.'),
          p('A scalable player had to support all of this without overwhelming users.'),
          ds('03', 'Infographic on adaptive bitrate technology and its market impact.', 'Research infographic: how adaptive bitrate streaming works and why it matters.'),
        ],
      },
      {
        heading: 'Designing the system',
        blocks: [
          p('We approached the problem by building a modular design system tailored specifically for OTT playback experiences.'),
          h3('1. A component library for every playback scenario'),
          p('We created a complete library covering playback controls, progress scrubbing, subtitles and accessibility options, ratings and metadata panels, episode navigation and content rails, and control hubs for advanced settings.'),
          p('Each component was tested across TV remote navigation, touch gestures, and keyboard interaction to ensure consistent behavior. This reduced design duplication and improved usability across platforms.'),
          ds('04', 'Figma board of player controls: volume, scrubber, timers and playback buttons.', 'Player controls in the component library.'),
          ds('05', 'Figma board of media cards, buttons and next-show components.', 'Cards, buttons and next-show components.'),
          h3('2. Token-driven theming'),
          p('OTT platforms often serve multiple brands within one infrastructure. To support this, we introduced design tokens for color, typography, spacing, and states.'),
          p('Teams could instantly theme the player for new channels or partners without redesigning layouts. This approach reduced onboarding time for new channels and allowed faster experimentation with branding.'),
          ds('07', 'Figma variables panel with boolean properties controlling player elements.', 'Figma variables and boolean properties drive each configuration.'),
          h3('3. Adaptive layouts across devices'),
          p('We built responsive layouts that adapted to resolution, device type, and viewing mode. Examples included compact overlays for live sports, expanded metadata panels for movies, minimal controls for immersive viewing, and multi-camera selection for live events.'),
          p('Variants and boolean properties in Figma allowed product teams to configure players based on business rules without rebuilding components.'),
          ds('06', 'Figma board of card rails and control hubs in several layouts.', 'Card rails and control hubs in their layout variants.'),
          h3('4. Accessibility and performance by default'),
          p('Streaming platforms serve millions of users, including those with accessibility needs. The system included readable subtitle options, high-contrast themes, remote-friendly focus navigation and consistent interaction feedback.'),
          p('By embedding accessibility into components, we avoided costly redesigns later.'),
        ],
      },
      {
        heading: 'Key strengths of the system',
        blocks: [
          list(
            'A complete UX component library for playback and content navigation',
            'Token-based theming for rapid branding changes',
            'Flexible configuration using Figma variables and smart properties',
            'Built-in support for Live TV, DVR, Ads, and Multi-CAM scenarios',
            'Designed for multi-platform OTT ecosystems from the start',
          ),
        ],
      },
      {
        heading: 'Real impact',
        blocks: [
          p('After implementing the design system:'),
          list(
            'Product teams reused player components instead of redesigning them.',
            'New channel onboarding became faster due to token-based theming.',
            'Design inconsistencies dropped across platforms.',
            'Engineering handoff improved because interaction patterns were standardized.',
          ),
          p('Most importantly, viewers experienced a smoother playback journey with fewer interruptions and clearer controls.'),
        ],
      },
      {
        heading: 'Why this matters',
        blocks: [
          p('Video players are the heart of OTT platforms. Every usability issue in playback directly affects watch time, retention, and satisfaction.'),
          p('By treating the player as a scalable system rather than isolated screens, we ensured that new features, brands, and formats could be introduced without compromising user experience.'),
          p('A strong design system does not just improve design efficiency.'),
          punch('It protects the viewing experience as platforms grow.'),
        ],
      },
    ],
  },

  /* ===== Medical skincare ===== */
  {
    slug: 'medical',
    groups: ['research'],
    palette: ['#f08a5d', '#fbc9a8', '#f4eae0', '#d9d9d8', '#2b2b2b'],
    title: 'Medical Skincare',
    subtitle: 'Research on skincare decisions in India',
    tags: ['UX Research', 'Healthcare'],
    image: asset('medical', 'banner').src,
    cardFit: 'cover',

    name: 'Medical-based Skincare Industry in India',
    client: 'Mentor project (UX Academia)',
    role: 'UX Design Scientist | UXED',
    date: 'Jul – Nov 2025',
    category: 'UX research · Healthcare',
    heading: 'Understanding medical-based skincare decisions in urban India',
    banner: banner('medical', 'Title card for the medical-based skincare industry in India study, with a skincare dropper bottle.'),
    links: [
      {
        label: 'Request Figma access to the full study',
        href: 'https://www.figma.com/design/GG4xbrWVsltVL1jSxLmlxf/Skincare-Industry-in-India?node-id=262-782&t=BIBGXjWF1WhtX88J-1',
      },
    ],
    summary: {
      tldr: 'A UX research study into why urban Indians who are actively treating their skin end up frustrated, out of pocket and distrustful of medical skincare. The research found a systemic failure across diagnosis, product discovery, guidance and follow-up care, not a single usability problem.',
      points: [
        'Three failures stood out: prescription-grade products used without guidance, unawareness of environmental and dietary triggers, and decisions driven by trends and influencers.',
        'The underlying cause: users decided without a clear mental model of their problem, the product, lifestyle factors or realistic timelines.',
        'The impact is both financial and emotional: wasted spend, side effects, abandoned treatments and lost trust.',
        'The full case study, with the research data, is available on request through Figma.',
      ],
    },
    sections: [
      {
        heading: 'Overview',
        blocks: [
          p('When we began studying India’s medical-based skincare ecosystem, our goal was simple: understand why users who were actively trying to improve their skin were ending up frustrated, financially drained, and distrustful of treatment.'),
          p('What we found was not a single usability problem, but a systemic UX failure across diagnosis, product discovery, guidance, and follow-up care.'),
          p('Just like in OTT platforms where poor navigation leads to churn, poor decision flows in skincare were leading to emotional stress, wasted money, and harmful outcomes.'),
          medical('01', 'Market size pages of the study, with figures for the medical-based skincare industry.', 'Market size of the medical-based skincare industry.'),
        ],
      },
      {
        heading: 'Research approach',
        blocks: [
          p('We conducted structured research with urban skincare consumers using an evidence-based CORE UX framework that combines behavioral interviews, journey mapping, and validation loops.'),
          p('The study identified eight critical failure points across the user journey with extremely high detection confidence and strong validation agreement from participants.'),
          p('These issues were not isolated usability problems. They were patterns repeated across cities, income groups, and product categories.'),
          medical('02', 'Primary research and exploratory survey plans for the study.', 'Primary research: interviews and an exploratory survey.'),
          medical('03', 'Survey result charts next to interview notes with users.', 'Survey results and interview findings.'),
        ],
      },
      {
        heading: 'What we discovered',
        blocks: [
          h3('1. Misuse of medical skincare products'),
          p('Many users were applying prescription-grade products without proper guidance. They relied on social media, friends, or online reviews rather than dermatological context.'),
          list(
            'Severe adverse reactions in multiple participants',
            'Large numbers abandoning treatment halfway',
            'Re-purchasing new products repeatedly hoping for improvement',
          ),
          p('The economic impact of misuse alone was estimated to be in the hundreds of thousands of crores annually. But beyond money, the emotional impact was stronger.'),
          p('Users described feeling “helpless,” “guilty,” and “confused” after spending heavily on treatments that worsened their skin. This mirrors what we see in OTT UX when users cannot understand why recommendations feel wrong. Trust collapses.'),
          h3('2. Lack of awareness of environmental and dietary triggers'),
          p('Users believed skincare products were the only solution, ignoring lifestyle and environmental causes such as pollution, sleep, diet, or stress.'),
          p('Because these triggers were invisible in their mental model, users kept switching products instead of addressing root causes.'),
          list('Recurring skin problems', 'Chronic product spending', 'Growing skepticism toward medical skincare'),
          p('From a UX perspective, the system failed to educate users at the right moment in their journey. Information existed, but not in a usable, actionable form. The estimated economic burden from these invisible triggers reached tens of lakh crores annually.'),
          h3('3. Trend-driven skincare decisions'),
          p('Users were heavily influenced by influencers, reels, and trending products. Products were chosen because they were popular, not appropriate.'),
          p('This created a cycle of experimentation: buy → react → stop → try something new.'),
          p('Millions of users experienced negative outcomes due to trend-driven choices, and hundreds of billions were wasted on ineffective products. In UX terms, discovery systems were optimized for popularity, not relevance.'),
          p('The same failure pattern exists in poorly tuned OTT recommendation engines that promote trending content instead of personalized content.'),
        ],
      },
      {
        heading: 'Why this matters',
        blocks: [
          p('Urban skincare users operate under constant pressure. Pollution exposure, work stress, and social expectations create urgency to “fix” visible skin issues quickly.'),
          p('When users enter a confusing ecosystem filled with misinformation, complex medical terms, and influencer noise, they rely on shortcuts. These shortcuts lead to misdiagnosis, misuse, and mistrust.'),
          p('The result is not just financial loss. It is reduced confidence in healthcare systems, emotional distress, and long-term skin damage.'),
          p('From a business standpoint, this also means churn, brand distrust, and reduced lifetime value.'),
        ],
      },
      {
        heading: 'The UX insight',
        blocks: [
          p('Across all three business cases, one theme was consistent: users were making decisions without a clear mental model.'),
          p('They did not understand:'),
          list(
            'what problem they actually had',
            'what product was meant to solve',
            'how lifestyle factors interacted with treatment',
            'how long results should take',
          ),
          p('The ecosystem forced users into guesswork.'),
          punch('Good UX replaces guesswork with guided clarity.'),
          medical('04', 'User flows, a user journey map and flow types from the study.', 'User flows and the user journey.'),
        ],
      },
      {
        heading: 'Actual impact',
        blocks: [
          p('This research quantified not just usability issues, but real-world consequences:'),
          list(
            'Massive national-scale financial waste',
            'Millions of affected users',
            'High product discontinuation due to side effects',
            'Loss of trust in medical skincare solutions',
          ),
          p('These are not abstract UX problems. They are measurable economic and behavioral outcomes.'),
        ],
      },
    ],
  },

  /* ===== Figma plugin ===== */
  {
    slug: 'plugin',
    groups: ['plugin'],
    palette: ['#ff6a00', '#0a0a0a', '#ffc233', '#ececec', '#2f6bff'],
    title: 'Figma Plugin',
    subtitle: 'Prototypes linked to a live CMS',
    tags: ['UI/UX', 'Development', 'OTT'],
    image: asset('plugin', 'banner').src,
    cardFit: 'contain',
    cardBg: '#f3f3f3',

    name: 'Figma plugin linked to a CMS',
    client: 'Quickplay',
    role: 'UI/UX, Development',
    date: 'Mar 2025',
    category: 'Figma plugin · OTT',
    heading: 'In OTT, content is everything… and I learned that lesson the hard way',
    banner: banner('plugin', 'A TV interface in Figma next to a plugin panel listing movies, with the title "How I made a Figma plugin".'),
    links: [
      {
        label: 'Read the write-up on Medium',
        href: 'https://medium.com/@abhijeetpunia01/how-we-made-content-cards-click-build-a-figma-plugin-for-real-ott-experiences-3a5c661e9912',
      },
    ],
    summary: {
      tldr: 'Polished Figma prototypes for an OTT product still felt fake because they were full of placeholder posters and static titles. A Figma plugin connected the prototypes to a live CMS, so stakeholders could switch between Movies, Shows, Games and Live TV and watch real content fill the interface.',
      points: [
        'The problem: static mockups showed a picture of the product, not the product, so reviews felt unreal.',
        'The fix: a plugin that pulls live CMS content into rails, metadata and recommendations.',
        'Review meetings changed: clients asked "what if" questions and engineers caught edge cases before development.',
        'The lesson: stop telling static stories and start building prototypes that breathe.',
      ],
    },
    sections: [
      {
        blocks: [
          p('We had spent weeks polishing the UI. The layouts were clean, typography sharp, flows perfectly aligned. On paper, everything looked great.'),
          p('But something felt wrong.'),
          p('During reviews, stakeholders would pause and say, “It looks nice… but it doesn’t feel real.”'),
          p('And they were right.'),
          p('Our Figma screens were filled with placeholder posters, repeated thumbnails, fake titles. A platform built for dynamic content was being shown through static frames. Genres didn’t change. Filters didn’t behave naturally. Live content didn’t feel live.'),
          p('The experience had no authenticity. That was the low point.'),
          p('We realized we weren’t showing the product.'),
          punch('We were showing a picture of the product.'),
        ],
      },
      {
        heading: 'So we changed the workflow',
        blocks: [
          p('Instead of static mockups, we connected our prototypes to a live CMS. Suddenly, designs came alive. Stakeholders could switch between Movies, Shows, Games, or Live TV and watch real content populate the interface. Rails shifted. Metadata updated. Recommendations changed.'),
          plugin('01', 'A TV screen with an avatar selection grid next to a screen playing a video.', 'The same prototype, populated with live content.'),
          plugin('02', 'An avatar selection screen next to a sports event details screen on a TV.', 'Switching content changes rails, metadata and recommendations.'),
          { type: 'video', youtubeId: 'MbEkoSYwMYU', poster: asset('plugin', 'video-thumb').src, title: 'The plugin in action', caption: 'The plugin at work.' },
          p('For the first time, people weren’t reviewing screens. They were experiencing the product.'),
          p('The tone of meetings changed completely. Clients started saying, “What happens if this show moves to Trending?” Product managers asked, “Can we test a kids-only mode?” Engineers pointed out edge cases before development even began.'),
          p('Design reviews became real conversations. Clients felt ownership. Teams felt clarity. And trust grew naturally.'),
          p('That was the high point.'),
        ],
      },
      {
        heading: 'What I took from it',
        blocks: [
          p('The biggest lesson I took from that experience was simple:'),
          quote('Stop telling static stories. Start building prototypes that breathe.'),
          p('Because in OTT, the interface is only half the experience. Content behavior is the other half.'),
          punch('When you design with real content, you stop designing screens… and start designing reality.'),
        ],
      },
    ],
  },
];
