/**
 * Site-wide behaviour that must work with motion off: mobile menu, Viber popover,
 * contact form. Motion (GSAP, Lenis) loads separately and only when allowed.
 */

const root = document.documentElement;

// ---------- Mobile menu ----------
const toggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
const menu = document.querySelector<HTMLElement>('[data-mobile-menu]');
if (toggle && menu) {
  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });
  matchMedia('(min-width: 1080px)').addEventListener('change', (e) => e.matches && setOpen(false));
}

// ---------- Viber: app on touch devices, QR popover on desktop ----------
const pop = document.querySelector<HTMLElement>('[data-viber-pop]');
const isTouch = () => matchMedia('(pointer: coarse)').matches;
let lastTrigger: HTMLElement | null = null;

function closePop() {
  if (!pop || pop.hidden) return;
  pop.hidden = true;
  lastTrigger?.focus();
}
document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement;
  const trigger = target.closest<HTMLAnchorElement>('[data-viber]');
  if (trigger && pop && !isTouch()) {
    e.preventDefault();
    lastTrigger = trigger;
    pop.hidden = false;
    pop.querySelector<HTMLElement>('[data-viber-close]')?.focus();
    return;
  }
  if (pop && !pop.hidden && !target.closest('[data-viber-pop]')) closePop();
  if (target.closest('[data-viber-close]')) closePop();
});
document.addEventListener('keydown', (e) => e.key === 'Escape' && closePop());

// ---------- Page modules ----------
if (document.querySelector('[data-rfq]')) import('./contact-form');

// ---------- Motion ----------
if (root.classList.contains('motion')) {
  import('./motion').catch(() => root.classList.remove('motion', 'preload', 'pt-in'));
}
