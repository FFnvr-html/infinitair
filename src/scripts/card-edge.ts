/**
 * Card hover: a single red line sweeps along the top edge, rounds the corner and runs down
 * the right edge in one continuous motion. On leave it keeps going and slides off the end
 * rather than rewinding, so a fast in-and-out never strands a piece of the line.
 *
 * One path, one property (stroke-dashoffset), driven by the Web Animations API, which always
 * starts from the line's current position: no stacked CSS transitions, no delays to race.
 * Desktop with a fine pointer only (spec: phones get no hover effects).
 */

const NS = 'http://www.w3.org/2000/svg';
const RADIUS = 4; // matches --radius
const IN = { duration: 760, easing: 'cubic-bezier(0.65, 0, 0.2, 1)' }; // slow start, fast middle, soft landing
const OUT = { duration: 520, easing: 'cubic-bezier(0.55, 0, 0.45, 1)' };

export function initCardEdges() {
  document.querySelectorAll<HTMLElement>('.card.hoverable').forEach((card) => {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'card-edge');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(NS, 'path');
    svg.append(path);
    card.append(svg);

    let len = 0;
    let anim: Animation | null = null;
    let hovered = false;

    const offsetNow = () => parseFloat(getComputedStyle(path).strokeDashoffset) || 0;

    /** Fit the path to the card's current size, in real pixels so the sweep speed is even. */
    const fit = () => {
      const w = card.offsetWidth;
      const h = card.offsetHeight;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      // 1px inset keeps the 2px stroke inside the card's clipped edge.
      path.setAttribute('d', `M0 1 H${w - 1 - RADIUS} Q${w - 1} 1 ${w - 1} ${1 + RADIUS} V${h}`);
      len = path.getTotalLength();
      path.style.strokeDasharray = `${len} ${len}`;
    };

    const run = (from: number, to: number, timing: KeyframeAnimationOptions) => {
      anim?.cancel();
      anim = path.animate([{ strokeDashoffset: `${from}px` }, { strokeDashoffset: `${to}px` }], {
        ...timing,
        fill: 'forwards',
      });
    };

    fit();
    path.style.strokeDashoffset = `${len}px`; // hidden at rest

    card.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      hovered = true;
      let from = offsetNow();
      fit();
      // The dash pattern repeats every 2 x len, so an offset of -x looks identical to 2len - x.
      // Re-entering mid-exit therefore lets the old tail finish sliding off and flows straight
      // into a fresh sweep, as one motion with no jump.
      if (from < 0) from += 2 * len;
      if (from === 0 && !anim) from = len;
      from = Math.min(Math.max(from, 0), 2 * len);
      run(from, 0, { ...IN, duration: Math.max(240, IN.duration * Math.min(from / len, 1.35)) });
    });

    card.addEventListener('pointerleave', () => {
      if (!hovered) return;
      hovered = false;
      const from = offsetNow();
      // Slide whatever is drawn off the end of the path.
      run(from, -len, OUT);
      anim!.onfinish = () => {
        if (hovered) return;
        anim?.cancel();
        anim = null;
        path.style.strokeDashoffset = `${len}px`;
      };
    });
  });
}
