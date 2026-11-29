/**
 * Motion theme "Pressure". Loaded only when prefers-reduced-motion is off.
 * Rules: animate transform and opacity only; phones get the lighter set
 * (no pin, no tilt, no hover); nothing delays content or form submission.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
root.classList.add('motion-ready');

const desktop = '(min-width: 900px) and (pointer: fine)';
const isDesktop = matchMedia(desktop).matches;

// ---------- Smooth scroll ----------
const navH = () => (document.querySelector('[data-nav]') as HTMLElement | null)?.offsetHeight ?? 68;
const lenis = new Lenis({
  duration: 1.05,
  anchors: { offset: -(navH() + 56) },
});
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
(window as unknown as { lenis: Lenis }).lenis = lenis;

// Pause smooth scroll while the mobile menu is open.
const toggle = document.querySelector('[data-nav-toggle]');
if (toggle) {
  new MutationObserver(() =>
    toggle.getAttribute('aria-expanded') === 'true' ? lenis.stop() : lenis.start(),
  ).observe(toggle, { attributes: true, attributeFilter: ['aria-expanded'] });
}

// ---------- Page transitions: Carbon panel led by a red line ----------
const panel = document.querySelector<HTMLElement>('.pt-panel');
if (panel) {
  if (root.classList.contains('pt-in')) {
    gsap.set(panel, { xPercent: 0, visibility: 'visible' });
    root.classList.remove('pt-in');
    panel.classList.add('pt-out');
    gsap.to(panel, {
      xPercent: 100,
      duration: 0.6,
      ease: 'power3.inOut',
      delay: 0.05,
      onComplete: () => {
        panel.classList.remove('pt-out');
        gsap.set(panel, { xPercent: -100, visibility: 'hidden' });
      },
    });
  } else {
    gsap.set(panel, { xPercent: -100, visibility: 'hidden' });
  }

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest('a');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault();
    try {
      sessionStorage.setItem('ia-pt', '1');
    } catch {}
    gsap.fromTo(
      panel,
      { xPercent: -100, visibility: 'visible' },
      { xPercent: 0, duration: 0.42, ease: 'power3.in', onComplete: () => location.assign(url.href) },
    );
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      panel.classList.remove('pt-out');
      gsap.set(panel, { xPercent: -100, visibility: 'hidden' });
    }
  });
}

// ---------- Preloader + intro ----------
const intro = gsap.timeline({ paused: true });
const introEls = document.querySelectorAll('[data-intro]');
introEls.forEach((el) => {
  const lines = el.querySelectorAll('.mask-line > span');
  const fades = el.querySelectorAll('[data-reveal]');
  if (lines.length) intro.to(lines, { y: 0, duration: 0.75, ease: 'power4.out', stagger: 0.09 }, 0.05);
  if (fades.length)
    intro.to(fades, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.07 }, lines.length ? 0.35 : 0.05);
});

const preloader = document.querySelector<HTMLElement>('.preloader');
if (preloader && root.classList.contains('preload')) {
  lenis.stop();
  const num = preloader.querySelector('.pl-num')!;
  const reading = { v: 0 };
  const plNeedle = preloader.querySelector('.pl-needle')!;
  // The logo's needle rests at 8 bar. 0 bar sits 180° back, at the ring's lower left.
  // It rotates around the hub at (512, 539) in the mark's artwork coordinates.
  const setPl = () => {
    num.textContent = Math.max(0, reading.v).toFixed(1);
    plNeedle.setAttribute('transform', `rotate(${((reading.v - 8) * 22.5).toFixed(2)} 512 539)`);
  };
  gsap
    .timeline({
      onComplete: () => {
        root.classList.remove('preload');
        gsap.set(preloader, { clearProps: 'all' });
        lenis.start();
      },
    })
    .from('.pl-body', { opacity: 0, duration: 0.3, ease: 'power1.out' }, 0)
    // Climbs fast, overshoots a touch, settles on the logo pose: like a real gauge.
    .to(reading, { v: 8, duration: 0.85, ease: 'back.out(1.6)', onUpdate: setPl }, 0.1)
    .to(preloader, { yPercent: -100, duration: 0.5, ease: 'power3.inOut' }, 1.0)
    .add(() => intro.play(), 1.15);
} else {
  intro.play();
}

// ---------- Scroll reveals ----------
const revealTargets = gsap.utils
  .toArray<HTMLElement>('[data-reveal]')
  .filter((el) => !el.closest('[data-intro]'));
ScrollTrigger.batch(revealTargets, {
  start: 'top 88%',
  once: true,
  onEnter: (batch) =>
    gsap.to(batch, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
      stagger: 0.08,
      // Mark as revealed and hand transform back to CSS; a leftover inline transform
      // would block the hover lift on cards.
      onComplete: () => {
        batch.forEach((el) => el.classList.add('is-in'));
        gsap.set(batch, { clearProps: 'transform,opacity' });
      },
    }),
});
gsap.utils
  .toArray<HTMLElement>('[data-mask]')
  .filter((el) => !el.closest('[data-intro]'))
  .forEach((el) => {
    gsap.to(el.querySelectorAll('.mask-line > span'), {
      y: 0,
      duration: 0.8,
      ease: 'power4.out',
      stagger: 0.08,
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    });
  });

// ---------- Count-up stats, like a gauge settling on its reading ----------
gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix ?? '';
  const state = { v: 0 };
  el.textContent = `0${suffix}`;
  ScrollTrigger.create({
    trigger: el,
    start: 'top 90%',
    once: true,
    onEnter: () =>
      gsap.to(state, {
        v: target,
        duration: 1.6,
        ease: 'power3.out',
        onUpdate: () => (el.textContent = `${Math.round(state.v)}${suffix}`),
      }),
  });
});

// ---------- Home hero: gauge needle settles, tilts with the mouse ----------
const heroNeedle = document.querySelector('[data-hero-needle]');
if (heroNeedle) {
  const read = document.querySelector('[data-hero-read]');
  const state = { v: 0 };
  const setV = (v: number) => {
    heroNeedle.setAttribute('transform', `rotate(${(-135 + v * 27).toFixed(2)} 250 250)`);
    if (read) read.textContent = v.toFixed(1);
  };
  setV(0);
  intro.add(
    gsap
      .timeline()
      .to(state, { v: 7.4, duration: 1.6, ease: 'power3.out', onUpdate: () => setV(state.v) })
      .to(state, {
        v: 7.1,
        duration: 2.4,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        onUpdate: () => setV(state.v),
      }),
    0.3,
  );
}
const tilt = document.querySelector<HTMLElement>('[data-tilt]');
if (tilt && isDesktop) {
  const rx = gsap.quickTo(tilt, 'rotationX', { duration: 0.8, ease: 'power3.out' });
  const ry = gsap.quickTo(tilt, 'rotationY', { duration: 0.8, ease: 'power3.out' });
  gsap.set(tilt, { transformPerspective: 900 });
  const hero = tilt.closest('section') ?? document.body;
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry(px * 10);
    rx(-py * 8);
  });
  hero.addEventListener('pointerleave', () => {
    rx(0);
    ry(0);
  });
}

// ---------- Products: Carbon morphs to Bone, quiet row stagger ----------
const veil = document.querySelector('[data-dark-veil]');
if (veil) {
  gsap.fromTo(
    veil,
    { opacity: 1 },
    {
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: veil.parentElement, start: 'top bottom', end: 'top 35%', scrub: true },
    },
  );
}
const rows = gsap.utils.toArray<HTMLElement>('[data-row]');
if (rows.length) {
  gsap.set(rows, { opacity: 0, y: 10 });
  ScrollTrigger.batch(rows, {
    start: 'top 94%',
    once: true,
    onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', stagger: 0.05 }),
  });
}

// ---------- Card hover: one continuous red edge sweep (desktop only) ----------
if (isDesktop) import('./card-edge').then((m) => m.initCardEdges());

// ---------- Signature air-path section ----------
if (document.querySelector('[data-airpath]')) {
  import('./airpath').then((m) => m.initAirPath(gsap, ScrollTrigger, desktop));
}

document.fonts?.ready.then(() => ScrollTrigger.refresh());
