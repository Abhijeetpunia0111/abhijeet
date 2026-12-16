import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Mail01Icon } from '@hugeicons-pro/core-duotone-rounded';
import { footer } from '../data/footer';
import { groundProfile } from '../data/groundProfile';
import CypressTree from './CypressTree';
import meadowImage from '../assets/footer/meadow.webp';
import photographer1 from '../assets/footer/photographer-1.webp';
import photographer2 from '../assets/footer/photographer-2.webp';
import photographer3 from '../assets/footer/photographer-3.webp';
import photographer4 from '../assets/footer/photographer-4.webp';
import photographer5 from '../assets/footer/photographer-5.webp';
import bike1 from '../assets/footer/bike-1.webp';
import bike2 from '../assets/footer/bike-2.webp';
import bike3 from '../assets/footer/bike-3.webp';
import hiker1 from '../assets/footer/hiker-1.webp';
import hiker2 from '../assets/footer/hiker-2.webp';
import hiker3 from '../assets/footer/hiker-3.webp';
import photoRest from '../assets/footer/photography-96.webp';
import photoSelected from '../assets/footer/photography-selected-96.webp';
import cyclingRest from '../assets/footer/cycling-96.webp';
import cyclingSelected from '../assets/footer/cycling-selected-96.webp';
import backpackingRest from '../assets/footer/backpacking-96.webp';
import backpackingSelected from '../assets/footer/backpacking-selected-96.webp';
import petIdle from '../assets/footer/pet-idle.png';
import petSmile from '../assets/footer/pet-smile.png';
import petLight from '../assets/footer/pet-light.png';
import petStrong from '../assets/footer/pet-strong.png';
import petStrained from '../assets/footer/pet-strained.png';
import './Footer.css';

type Kind = 'photo' | 'bike' | 'hike';
type Phase = 'idle' | 'spawn' | 'drop' | 'land' | 'act';

type ActorConfig = {
  frames: string[];
  aspect: number; // width / height of the sprite
  width: number; // sprite width as a fraction of the meadow width
  ground: number; // how far down the sprite sits relative to its height
  label: string;
  rest: string;
  selected: string;
};

const ACTORS: Record<Kind, ActorConfig> = {
  photo: {
    frames: [photographer1, photographer2, photographer3, photographer4, photographer5],
    aspect: 180 / 250,
    width: 0.046,
    ground: 0.962,
    label: 'Photographer on the meadow',
    rest: photoRest,
    selected: photoSelected,
  },
  bike: {
    frames: [bike1, bike2, bike3],
    aspect: 1,
    width: 0.059,
    ground: 0.89,
    label: 'Cyclist on the meadow',
    rest: cyclingRest,
    selected: cyclingSelected,
  },
  hike: {
    frames: [hiker1, hiker2, hiker3],
    aspect: 212 / 260,
    width: 0.055,
    ground: 0.958,
    label: 'Backpacker on the meadow',
    rest: backpackingRest,
    selected: backpackingSelected,
  },
};

const KINDS: Kind[] = ['photo', 'bike', 'hike'];

// photographer: which frame to show for how long (ms), looping
const SHOOT_STEPS = [
  { frame: 0, min: 980, max: 2100 },
  { frame: 1, min: 360, max: 680 },
  { frame: 2, min: 420, max: 720 },
  { frame: 3, min: 420, max: 560 },
  { frame: 2, min: 240, max: 380 },
  { frame: 4, min: 900, max: 1800 },
];
const WALK_PATTERN = [0, 1, 2, 1];

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const between = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

type ActorState = {
  phase: Phase;
  since: number;
  x: number;
  y: number;
  vy: number;
  dir: 1 | -1;
  dist: number;
  turnUntil: number;
  frame: number;
  step: number;
  stepUntil: number;
};

const freshState = (): ActorState => ({
  phase: 'idle',
  since: 0,
  x: 0,
  y: 0,
  vy: 0,
  dir: 1,
  dist: 0,
  turnUntil: 0,
  frame: 0,
  step: 0,
  stepUntil: 0,
});

function PixelFace({ state }: { state: 'idle' | 'smile' | 'light' | 'strong' | 'strained' }) {
  const src = { idle: petIdle, smile: petSmile, light: petLight, strong: petStrong, strained: petStrained }[state];
  return <img className={`ft-pet__img ft-pet__img--${state}`} src={src} alt="" draggable={false} />;
}

export default function Footer() {
  const sectionRef = useRef<HTMLElement>(null);
  const meadowRef = useRef<HTMLDivElement>(null);
  const treeRef = useRef<HTMLDivElement>(null);
  const actorRefs = useRef<Record<Kind, HTMLSpanElement | null>>({ photo: null, bike: null, hike: null });
  const spriteRefs = useRef<Record<Kind, HTMLImageElement | null>>({ photo: null, bike: null, hike: null });
  const buttonRefs = useRef<Record<Kind, HTMLButtonElement | null>>({ photo: null, bike: null, hike: null });
  const states = useRef<Record<Kind, ActorState>>({ photo: freshState(), bike: freshState(), hike: freshState() });
  const selectedRef = useRef<Kind | null>('photo');
  const gust = useRef(0);
  const petRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<() => void>(() => undefined);

  const [selected, setSelected] = useState<Kind | null>('photo');
  const [petState, setPetState] = useState<'idle' | 'smile' | 'light' | 'strong' | 'strained'>('idle');
  const [clock, setClock] = useState('');

  // ---- "write me a mail" form -------------------------------------------------------------
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (status === 'sent' || status === 'error') setStatus('idle');
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'sending') return;

    const fail = (message: string) => {
      setError(message);
      setStatus('error');
    };
    if (!form.name.trim()) return fail('Please add your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) return fail('That email doesn’t look right.');
    if (!form.message.trim()) return fail('Write a message first.');

    setStatus('sending');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) return fail(result.error ?? 'Couldn’t send that. Please try again.');
      setForm({ name: '', email: '', message: '', website: '' });
      setStatus('sent');
    } catch {
      fail('Couldn’t reach the server. Please try again.');
    }
  };

  // ---- live local time -------------------------------------------------------------------
  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: footer.timeZone,
        timeZoneName: 'short',
      })
        .format(new Date())
        .replace(/\b(am|pm)\b/, (m) => m.toUpperCase());
    setClock(format());
    const id = window.setInterval(() => setClock(format()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  // ---- ground + geometry helpers ----------------------------------------------------------
  /** y (relative to the section) of the grass surface at section-x. */
  const groundAt = useCallback((x: number) => {
    const section = sectionRef.current;
    const meadow = meadowRef.current;
    if (!section || !meadow) return 0;
    const layer = section.getBoundingClientRect();
    const m = meadow.getBoundingClientRect();
    const a = clamp((layer.left + x - m.left) / Math.max(1, m.width), 0, 1);
    const frac = groundProfile[Math.round(a * (groundProfile.length - 1))];
    return m.top + frac * m.height - layer.top;
  }, []);

  /** Plant the tree on the grass and size it relative to the meadow. */
  const placeTree = useCallback(() => {
    const tree = treeRef.current;
    const section = sectionRef.current;
    if (!tree || !section) return;
    const width = tree.offsetWidth;
    const height = tree.offsetHeight;
    const cx = section.clientWidth - parseFloat(getComputedStyle(tree).right) - width / 2;
    tree.style.top = `${groundAt(cx) - height + height * 0.035}px`;
  }, [groundAt]);

  // ---- actor animation --------------------------------------------------------------------
  useEffect(() => {
    const section = sectionRef.current;
    const meadow = meadowRef.current;
    if (!section || !meadow) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let visible = true;
    let last = 0;

    const size = (kind: Kind) => {
      const cfg = ACTORS[kind];
      const width = meadow.getBoundingClientRect().width * cfg.width;
      return { width, height: width / cfg.aspect };
    };

    const setFrame = (kind: Kind, index: number) => {
      const img = spriteRefs.current[kind];
      const frames = ACTORS[kind].frames;
      const src = frames[((index % frames.length) + frames.length) % frames.length];
      if (img && img.getAttribute('data-src') !== src) {
        img.src = src;
        img.setAttribute('data-src', src);
      }
    };

    const slope = (kind: Kind, x: number, width: number) => {
      const d = Math.max(8, width * 0.18);
      const angle = Math.atan2(groundAt(x + d) - groundAt(x - d), d * 2);
      return kind === 'hike' ? clamp(angle * 0.38, -0.07, 0.07) : kind === 'bike' ? clamp(angle, -0.25, 0.25) : 0;
    };

    const place = (kind: Kind, tilt = 0) => {
      const el = actorRefs.current[kind];
      const st = states.current[kind];
      if (!el) return;
      const { width, height } = size(kind);
      el.style.width = `${width}px`;
      el.style.height = `${height}px`;
      el.style.transform = `translate3d(${st.x - width / 2}px, ${st.y}px, 0) rotate(${tilt}rad)`;
      const facing = kind === 'bike' ? st.dir : kind === 'hike' ? -st.dir : 1;
      el.style.setProperty('--facing', String(facing));
    };

    const groundY = (kind: Kind, x: number) => groundAt(x) - size(kind).height * ACTORS[kind].ground;

    const settle = (kind: Kind, now: number) => {
      const st = states.current[kind];
      st.phase = 'act';
      st.since = now;
      st.step = 0;
      st.stepUntil = now + between(SHOOT_STEPS[0].min, SHOOT_STEPS[0].max);
      st.dist = 0;
    };

    const tick = (now: number) => {
      frame = 0;
      if (!visible) return;
      const dt = last ? Math.min(0.034, Math.max(0.001, (now - last) / 1000)) : 0;
      last = now;
      const layerWidth = section.clientWidth;
      let busy = false;

      for (const kind of KINDS) {
        const st = states.current[kind];
        const el = actorRefs.current[kind];
        if (!el) continue;
        const on = selectedRef.current === kind && st.phase !== 'idle';
        el.style.visibility = on ? 'visible' : 'hidden';
        if (!on) continue;
        busy = true;
        const { width } = size(kind);

        if (reduced.matches && st.phase !== 'act') {
          st.y = groundY(kind, st.x);
          settle(kind, now);
        }

        if (st.phase === 'spawn') {
          if (now - st.since >= 220) {
            st.phase = 'drop';
            st.vy = kind === 'bike' ? -18 : -12;
          }
        } else if (st.phase === 'drop') {
          const g = Math.max(980, section.clientHeight * 2.15);
          st.vy += g * dt;
          st.y += st.vy * dt;
          const floor = groundY(kind, st.x);
          if (st.y >= floor) {
            st.y = floor;
            st.vy = 0;
            st.phase = 'land';
            st.since = now;
          }
        } else if (st.phase === 'land') {
          st.y = groundY(kind, st.x);
          if (now - st.since >= (kind === 'bike' ? 170 : 180)) settle(kind, now);
        } else if (st.phase === 'act') {
          if (kind === 'photo') {
            st.y = groundY(kind, st.x);
            if (now >= st.stepUntil && !reduced.matches) {
              st.step = (st.step + 1) % SHOOT_STEPS.length;
              const s = SHOOT_STEPS[st.step];
              st.stepUntil = now + between(s.min, s.max);
            }
            setFrame(kind, SHOOT_STEPS[st.step].frame);
          } else {
            const speed =
              kind === 'bike' ? clamp(layerWidth * 0.068, 60, 92) : clamp(layerWidth * 0.041, 38, 56);
            const half = width * (kind === 'bike' ? 0.54 : 0.52);
            if (!reduced.matches && now >= st.turnUntil) {
              st.x += st.dir * speed * dt;
              st.dist += speed * dt;
              if (st.x >= layerWidth - half) {
                st.x = layerWidth - half;
                st.dir = -1;
                st.turnUntil = now + 260;
              } else if (st.x <= half) {
                st.x = half;
                st.dir = 1;
                st.turnUntil = now + 260;
              }
            }
            st.y = groundY(kind, st.x);
            const index = Math.floor(st.dist / 9);
            setFrame(kind, kind === 'hike' ? WALK_PATTERN[index % WALK_PATTERN.length] : index);
          }
        }

        place(kind, st.phase === 'act' || st.phase === 'land' ? slope(kind, st.x, width) : 0);
      }

      if (busy && !reduced.matches) frame = requestAnimationFrame(tick);
    };

    const start = () => {
      last = 0;
      if (frame === 0) frame = requestAnimationFrame(tick);
    };
    startRef.current = start;

    // the photographer is already out on the meadow when the page loads
    const initial = () => {
      const st = states.current.photo;
      st.x = section.clientWidth * 0.44;
      st.y = groundY('photo', st.x);
      st.dir = 1;
      settle('photo', performance.now());
      start();
    };
    initial();

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
      },
      { rootMargin: '80px 0px' },
    );
    observer.observe(section);

    const resize = new ResizeObserver(() => {
      placeTree();
      for (const kind of KINDS) {
        const st = states.current[kind];
        if (st.phase === 'act' || st.phase === 'land') {
          const { width } = size(kind);
          st.x = clamp(st.x, width * 0.5, section.clientWidth - width * 0.5);
          st.y = groundY(kind, st.x);
          place(kind);
        }
      }
      start();
    });
    resize.observe(section);
    placeTree();

    return () => {
      observer.disconnect();
      resize.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [groundAt, placeTree]);

  useLayoutEffect(() => {
    placeTree();
  }, [placeTree]);

  // ---- hobby buttons ----------------------------------------------------------------------
  const activate = (kind: Kind) => {
    const section = sectionRef.current;
    const meadow = meadowRef.current;
    const button = buttonRefs.current[kind];
    if (!section || !meadow || !button) return;

    // clicking the active hobby sends it away
    if (selectedRef.current === kind) {
      selectedRef.current = null;
      states.current[kind].phase = 'idle';
      setSelected(null);
      startRef.current();
      return;
    }

    for (const other of KINDS) if (other !== kind) states.current[other].phase = 'idle';
    selectedRef.current = kind;
    setSelected(kind);

    const layer = section.getBoundingClientRect();
    const b = button.getBoundingClientRect();
    const cfg = ACTORS[kind];
    const width = meadow.getBoundingClientRect().width * cfg.width;
    const height = width / cfg.aspect;
    const st = states.current[kind];
    st.x = clamp(b.left + b.width / 2 - layer.left, width * 0.5, section.clientWidth - width * 0.5);
    st.y = b.top + b.height / 2 - layer.top - height * 0.5;
    st.vy = 0;
    st.dir = kind === 'hike' ? -1 : 1;
    st.dist = 0;
    st.turnUntil = 0;
    st.phase = 'spawn';
    st.since = performance.now();
    startRef.current();
  };

  // ---- pointer "pet": a little face that follows the cursor and blows wind -----------------
  useEffect(() => {
    const section = sectionRef.current;
    const pet = petRef.current;
    if (!section || !pet) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let inside = false;
    let pressedAt = 0;
    let frame = 0;
    let current: typeof petState = 'idle';
    let overButton = false;
    let overForm = false; // over the mail form: show the normal text cursor instead of the pet

    const apply = (next: typeof petState) => {
      if (next !== current) {
        current = next;
        setPetState(next);
      }
    };

    const loop = (now: number) => {
      x += (tx - x) * 0.28;
      y += (ty - y) * 0.28;
      pet.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      pet.style.opacity = inside && !overForm ? '1' : '0';

      if (pressedAt) {
        const held = now - pressedAt;
        const level = held > 1000 ? 'strained' : held > 450 ? 'strong' : 'light';
        apply(level);
        gust.current = level === 'strained' ? 1 : level === 'strong' ? 0.7 : 0.4;
      } else {
        gust.current *= 0.94;
        apply(overButton ? 'smile' : 'idle');
      }
      frame = requestAnimationFrame(loop);
    };

    const move = (event: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      tx = event.clientX - rect.left - 16;
      ty = event.clientY - rect.top - 20;
      if (!inside) {
        x = tx;
        y = ty;
      }
      inside = true;
      const target = event.target as HTMLElement | null;
      overButton = !!target?.closest?.('.ft-hobby');
      overForm = !!target?.closest?.('.ft-mail');
    };
    const leave = () => {
      inside = false;
      pressedAt = 0;
    };
    const down = (event: PointerEvent) => {
      if ((event.target as HTMLElement | null)?.closest?.('.ft-mail')) return; // no wind while typing
      pressedAt = performance.now();
    };
    const up = () => {
      pressedAt = 0;
    };

    section.addEventListener('pointermove', move);
    section.addEventListener('pointerleave', leave);
    section.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    frame = requestAnimationFrame(loop);
    return () => {
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', leave);
      section.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <footer ref={sectionRef} id="contact" className="ft" data-nav-theme="dark" aria-label="About and contact">
      <div className="ft__copy">
        <p className="ft__name">{footer.mail.heading}</p>
        <div className="ft__bio">
          <form className="ft-mail" onSubmit={submit} noValidate>
            <p className="ft__line ft-mail__intro">
              {footer.mail.greeting}{' '}
              <input
                className="ft-mail__field ft-mail__field--name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder={footer.mail.namePlaceholder}
                aria-label="Your name"
                maxLength={80}
                required
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
              />
              {footer.mail.middle}{' '}
              <input
                className="ft-mail__field ft-mail__field--email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder={footer.mail.emailPlaceholder}
                aria-label="Your email"
                maxLength={120}
                required
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
              />
              .
            </p>

            <textarea
              className="ft-mail__message"
              name="message"
              rows={4}
              placeholder={footer.mail.messagePlaceholder}
              aria-label="Your message"
              maxLength={4000}
              required
              data-lenis-prevent
              value={form.message}
              onChange={(e) => update('message', e.target.value)}
            />

            {/* honeypot: hidden from people, bots fill it in */}
            <input
              className="ft-mail__trap"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={form.website}
              onChange={(e) => update('website', e.target.value)}
            />

            <div className="ft-mail__actions">
              <button className="ft-mail__send" type="submit" disabled={status === 'sending'}>
                <HugeiconsIcon icon={Mail01Icon} size={20} strokeWidth={1.5} aria-hidden="true" />
                {status === 'sending' ? footer.mail.sending : footer.mail.send}
              </button>
              <p
                className={`ft-mail__status ${status === 'error' ? 'ft-mail__status--error' : ''}`}
                role="status"
                aria-live="polite"
              >
                {status === 'sent' ? footer.mail.sent : status === 'error' ? error : ''}
              </p>
            </div>
          </form>
          <p className="ft__line ft__activities">
            <span>{footer.freeTime}</span>
            <span className="ft__icons">
              {KINDS.map((kind) => (
                <button
                  key={kind}
                  ref={(el) => {
                    buttonRefs.current[kind] = el;
                  }}
                  type="button"
                  className="ft-hobby"
                  aria-pressed={selected === kind}
                  aria-label={ACTORS[kind].label}
                  onClick={() => activate(kind)}
                >
                  <img className="ft-hobby__rest" src={ACTORS[kind].rest} width={48} height={48} alt="" draggable={false} />
                  <img
                    className="ft-hobby__selected"
                    src={ACTORS[kind].selected}
                    width={48}
                    height={48}
                    alt=""
                    draggable={false}
                  />
                </button>
              ))}
            </span>
          </p>
        </div>
      </div>

      <div ref={meadowRef} className="ft__meadow" aria-hidden="true">
        <img src={meadowImage} alt="" draggable={false} />
      </div>

      <div ref={treeRef} className="ft-tree" aria-hidden="true">
        <CypressTree gust={gust} />
      </div>

      <div className="ft__actors" aria-hidden="true">
        {KINDS.map((kind) => (
          <span
            key={kind}
            ref={(el) => {
              actorRefs.current[kind] = el;
            }}
            className={`ft-actor ft-actor--${kind}`}
            style={{ visibility: 'hidden' } as CSSProperties}
          >
            <span className="ft-actor__shadow" />
            <img
              ref={(el) => {
                spriteRefs.current[kind] = el;
              }}
              className="ft-actor__sprite"
              src={ACTORS[kind].frames[0]}
              alt=""
              draggable={false}
            />
          </span>
        ))}
      </div>

      <aside className="ft-weather" aria-live="polite">
        <span className="ft-weather__primary">{footer.caption}</span>
        <span className="ft-weather__secondary">
          {clock} in {footer.place}
        </span>
      </aside>

      <div ref={petRef} className="ft-pet" aria-hidden="true">
        <PixelFace state={petState} />
      </div>
    </footer>
  );
}
