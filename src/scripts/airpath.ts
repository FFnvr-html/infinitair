/**
 * Signature air-path sequence on Home.
 * Desktop: pinned scroll; a red pressure line traces Intake, Compression, Drying, Storage, Your line.
 * Phones and touch: no pin, just a light progress line and step reveals.
 */
import type { gsap as GSAP } from 'gsap';
import type { ScrollTrigger as ST } from 'gsap/ScrollTrigger';

export function initAirPath(gsap: typeof GSAP, ScrollTrigger: typeof ST, desktopQuery: string) {
  const section = document.querySelector<HTMLElement>('[data-airpath]');
  if (!section) return;
  const pin = section.querySelector<HTMLElement>('[data-ap-pin]')!;
  const read = section.querySelector<HTMLElement>('[data-ap-read]');
  const steps = Array.from(section.querySelectorAll<HTMLElement>('[data-step]'));
  const bars = steps.map((s) => Number(s.dataset.bar ?? 0));
  const q = <T extends Element>(sel: string) => Array.from(section.querySelectorAll<T>(sel));

  const mm = gsap.matchMedia();

  mm.add(desktopQuery, () => {
    const allSegs = q<SVGPathElement>('[data-seg]');
    gsap.set(allSegs, { strokeDashoffset: 1 });
    gsap.set(q('[data-node]'), { opacity: 0.25 });
    gsap.set(q('.ap-tick'), { scaleX: 0 });
    gsap.set(steps, { opacity: 0.28 });

    const reading = { v: 0 };
    const setRead = () => read && (read.textContent = reading.v.toFixed(1));
    setRead();

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: pin,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * 3.2)}`,
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });

    steps.forEach((step, i) => {
      const segs = q<SVGPathElement>(`[data-seg="${i}"]`);
      const [main, ...drops] = segs;
      tl.to(main, { strokeDashoffset: 0, duration: 1 });
      if (drops.length) tl.to(drops, { strokeDashoffset: 0, duration: 0.5, stagger: 0.1 });
      tl.to(q(`[data-node="${i}"]`), { opacity: 1, duration: 0.3 }, '-=0.25')
        .to(step.querySelector('.ap-tick'), { scaleX: 1, duration: 0.3 }, '<')
        .to(step, { opacity: 1, duration: 0.3 }, '<')
        .to(reading, { v: bars[i], duration: 0.5, ease: 'power2.out', onUpdate: setRead }, '<');
    });
    tl.to({}, { duration: 0.6 }); // hold on the finished system before releasing

    return () => {
      gsap.set([...allSegs, ...q('[data-node]'), ...q('.ap-tick'), ...steps], { clearProps: 'all' });
      if (read) read.textContent = bars.at(-1)!.toFixed(1);
    };
  });

  mm.add(`not all and ${desktopQuery}`, () => {
    const bar = section.querySelector('[data-ap-progress]');
    const wrap = section.querySelector('.ap-steps-wrap');
    if (bar && wrap) {
      gsap.fromTo(
        bar,
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: wrap, start: 'top 75%', end: 'bottom 65%', scrub: true } },
      );
    }
    steps.forEach((s) =>
      gsap.from(s, {
        opacity: 0,
        y: 16,
        duration: 0.6,
        ease: 'power3.out',
        scrollTrigger: { trigger: s, start: 'top 88%', once: true },
      }),
    );
  });

  ScrollTrigger.refresh();
}
