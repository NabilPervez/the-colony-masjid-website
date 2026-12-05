// Page motion (GSAP). Full page loads only (no ClientRouter), so setup runs once per page.
// Phases: initial state (CSS .motion-pending) → intro (hero) → settled; scroll reveals as sections enter.
// Reduced motion or any failure: everything is shown at its final state.
import { gsap } from 'gsap';

const root = document.documentElement;
const w = window as unknown as { __motionOk?: boolean };

const settleBars = () => {
  for (const bar of document.querySelectorAll<HTMLElement>('[data-fill]')) bar.style.width = `${bar.dataset.fill}%`;
};

function run() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !root.classList.contains('motion-pending')) { settleBars(); root.classList.remove('motion-pending'); return; }
  w.__motionOk = true;

  const hero = gsap.utils.toArray<HTMLElement>('[data-hero]');
  const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]');
  gsap.set(hero, { autoAlpha: 0, y: 28 });
  gsap.set(reveals, { autoAlpha: 0, y: 36 });
  for (const r of reveals) {
    const kids = r.querySelectorAll<HTMLElement>('[data-stagger] > *');
    if (kids.length) gsap.set(kids, { autoAlpha: 0, y: 20 });
  }
  for (const bar of document.querySelectorAll<HTMLElement>('[data-fill]')) bar.style.width = '0%';
  root.classList.remove('motion-pending');

  // Intro: greeting → title → text → actions, then the overlapping prayer panel.
  gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.9 } })
    .to(hero, { autoAlpha: 1, y: 0, stagger: 0.09, clearProps: 'transform,opacity,visibility' });

  // Slow drift on the hero lattice: barely perceptible, gives the band some life.
  const lattice = document.querySelector('.hero-band .pattern-layer');
  if (lattice) gsap.fromTo(lattice, { x: 0, y: 0 }, { x: -56, y: -56, duration: 60, ease: 'none', repeat: -1 });

  const reveal = (el: HTMLElement) => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.to(el, { autoAlpha: 1, y: 0, duration: 0.8, clearProps: 'transform,opacity,visibility' });
    const kids = el.querySelectorAll<HTMLElement>('[data-stagger] > *');
    if (kids.length) tl.to(kids, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.07, clearProps: 'transform,opacity,visibility' }, '-=0.55');
    for (const bar of el.querySelectorAll<HTMLElement>('[data-fill]')) {
      tl.to(bar, { width: `${bar.dataset.fill}%`, duration: 1.6, ease: 'power2.out' }, 0.2);
    }
    for (const n of el.querySelectorAll<HTMLElement>('[data-countup]')) {
      const end = Number(n.dataset.countup); const fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
      const o = { v: 0 };
      tl.to(o, { v: end, duration: 1.6, ease: 'power2.out', onUpdate: () => { n.textContent = fmt.format(Math.round(o.v)); }, onComplete: () => { n.textContent = fmt.format(end); } }, 0.2);
    }
  };

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); reveal(e.target as HTMLElement); }
  }, { rootMargin: '0px 0px -8% 0px' });
  reveals.forEach((r) => io.observe(r));
}

try { run(); } catch {
  root.classList.remove('motion-pending');
  gsap.set('[data-hero],[data-reveal],[data-stagger] > *', { clearProps: 'all' });
  settleBars();
}
