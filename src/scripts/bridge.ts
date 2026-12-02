/**
 * Scroll engine for /what-does-a-designer-do. Progress p (0 to 1 through the
 * pinned .scene) drives both drawings through data attributes:
 *
 *  - data-draw="a b"       stroke draws in between a and b (dashed strokes
 *                          are revealed through a drawn mask)
 *  - data-fade="a b"       fades in between a and b
 *  - data-out="c d min"    fades back down to min between c and d
 *  - .bld / .hid           stroke tints from pencil grey to brass at p .74 to .8
 *  - .cam                  slow push-in
 *  - .trav / .trail        the dot that crosses from A to B
 *
 * Reads plain scroll events (Lenis still fires them) inside one rAF tick.
 * Reduced motion: no pin, one finished frame, every caption visible.
 */

import { stages } from '../data/bridge';

const scene = document.getElementById('scene');

if (scene) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STARTS = stages.map((s) => s.start);
  const TITLES = stages.map((s) => s.title);
  const LAST = stages.length - 1;
  // Captions can outnumber stages (a stage may hold a second beat), so each
  // caption carries its own start.
  const captions = Array.from(document.querySelectorAll<HTMLElement>('.br-stage'));
  const CAPTION_STARTS = captions.map((c) => Number(c.dataset.start ?? 0));
  const num = document.querySelector<HTMLElement>('[data-sheetnum]');
  const title = document.querySelector<HTMLElement>('[data-sheettitle]');
  const name = document.querySelector<HTMLElement>('[data-sheetname]');
  const sub = document.querySelector<HTMLElement>('[data-sheetsub]');

  const clamp = (v: number): number => Math.max(0, Math.min(1, v));
  const ramp = (p: number, a: number, b: number): number => clamp((p - a) / (b - a));
  const ease = (t: number): number => t * t * (3 - 2 * t);
  const PENCIL = [155, 149, 138];
  const BRASS = [200, 169, 110];
  const tint = (t: number): string =>
    'rgb(' + PENCIL.map((v, i) => Math.round(v + ((BRASS[i] ?? v) - v) * t)).join(',') + ')';
  const nums = (s: string | undefined): number[] => (s ?? '').trim().split(/\s+/).map(Number);

  interface Timed {
    el: SVGElement | HTMLElement;
    w: number[];
  }
  interface Fade extends Timed {
    o: number[] | null;
  }

  // A dashed line can't be drawn with its own dasharray, so it is revealed
  // through a mask holding a solid copy of itself, and that copy is drawn.
  const SVG_NS = 'http://www.w3.org/2000/svg';
  let maskCount = 0;
  const maskedCopy = (el: SVGElement): SVGElement | null => {
    const svg = el.ownerSVGElement;
    const defs = svg?.querySelector('defs');
    if (!defs) return null;
    const id = `br-draw-${++maskCount}`;
    const mask = document.createElementNS(SVG_NS, 'mask');
    mask.setAttribute('id', id);
    mask.setAttribute('maskUnits', 'userSpaceOnUse');
    for (const [k, v] of [['x', '-3000'], ['y', '-3000'], ['width', '9000'], ['height', '9000']] as const) {
      mask.setAttribute(k, v);
    }
    const copy = el.cloneNode(false) as SVGElement;
    for (const a of Array.from(copy.attributes)) {
      if (!['d', 'x', 'y', 'width', 'height', 'cx', 'cy', 'r', 'rx', 'ry', 'transform'].includes(a.name)) {
        copy.removeAttribute(a.name);
      }
    }
    copy.setAttribute('fill', 'none');
    copy.setAttribute('stroke', '#fff');
    copy.setAttribute('stroke-width', '16');
    mask.appendChild(copy);
    defs.appendChild(mask);
    el.setAttribute('mask', `url(#${id})`);
    return copy;
  };

  const draws: Timed[] = Array.from(document.querySelectorAll<SVGElement>('[data-draw]')).map((el) => {
    const dashed = getComputedStyle(el).strokeDasharray !== 'none';
    const target = (dashed ? maskedCopy(el) : null) ?? el;
    target.setAttribute('pathLength', '1');
    target.style.strokeDasharray = '1 1';
    return { el: target, w: nums(el.dataset.draw) };
  });
  // data-out alone (no data-fade) dims a group whose parts draw themselves in.
  // Caption copy can fade too, so this takes HTML as well as SVG.
  const fades: Fade[] = Array.from(
    document.querySelectorAll<SVGElement | HTMLElement>('[data-fade], [data-out]'),
  ).map((el) => ({
    el,
    w: el.dataset.fade ? nums(el.dataset.fade) : [-2, -1],
    o: el.dataset.out ? nums(el.dataset.out) : null,
  }));
  const blds = Array.from(document.querySelectorAll<SVGElement>('.bld, .hid'));
  const cams = Array.from(document.querySelectorAll<SVGGElement>('.cam'));
  const travs = Array.from(document.querySelectorAll<SVGCircleElement>('.trav'));
  const trails = Array.from(document.querySelectorAll<SVGPathElement>('.trail'));

  // Window edges; every tuple in the markup has 2 (or 3 for data-out) numbers.
  const at = (w: number[], i: number): number => w[i] ?? 0;

  let active = -1;
  let activeCaption = -1;
  const setCaption = (i: number): void => {
    if (i === activeCaption) return;
    activeCaption = i;
    captions.forEach((s, k) => s.classList.toggle('is-active', k === i));
  };
  const setStage = (i: number): void => {
    if (i === active) return;
    active = i;
    const t = TITLES[i] ?? '';
    if (num) num.textContent = `${i + 1} of ${stages.length}`;
    if (title) title.textContent = t;
    if (name) name.textContent = `Sheet ${i + 1} of ${stages.length}`;
    if (sub) sub.textContent = t;
  };

  const render = (p: number): void => {
    for (const d of draws) {
      d.el.style.strokeDashoffset = String(1 - ease(ramp(p, at(d.w, 0), at(d.w, 1))));
    }
    for (const f of fades) {
      let o = ease(ramp(p, at(f.w, 0), at(f.w, 1)));
      if (f.o) o *= 1 - (1 - at(f.o, 2)) * ease(ramp(p, at(f.o, 0), at(f.o, 1)));
      f.el.style.opacity = o.toFixed(3);
    }
    const c = tint(ease(ramp(p, 0.74, 0.8)));
    for (const b of blds) b.style.stroke = c;
    for (const g of cams) {
      const s = 1 + 0.035 * ease(p);
      const isPlan = g.closest('.plan') !== null;
      const cx = isPlan ? 200 : 600;
      const cy = isPlan ? 290 : 330;
      g.setAttribute('transform', `translate(${cx} ${cy}) scale(${s.toFixed(4)}) translate(${-cx} ${-cy})`);
    }
    const t = ease(ramp(p, 0.88, 0.98));
    const on = ramp(p, 0.865, 0.885);
    travs.forEach((dot, i) => {
      const trail = trails[i];
      if (dot.closest('.plan')) {
        const y = 136 + 308 * t;
        dot.setAttribute('cy', y.toFixed(1));
        trail?.setAttribute('d', `M200 ${Math.max(136, y - 46).toFixed(1)}V${y.toFixed(1)}`);
      } else {
        const x = 344 + 512 * t;
        dot.setAttribute('cx', x.toFixed(1));
        trail?.setAttribute('d', `M${Math.max(344, x - 90).toFixed(1)} 216H${x.toFixed(1)}`);
      }
      dot.style.opacity = String(on);
      if (trail) trail.style.opacity = (on * 0.5).toFixed(2);
    });
    let s = 0;
    STARTS.forEach((v, i) => {
      if (p >= v) s = i;
    });
    setStage(s);
    let cap = 0;
    CAPTION_STARTS.forEach((v, i) => {
      if (p >= v) cap = i;
    });
    setCaption(cap);
  };

  if (reduced) {
    render(0.86);
    captions.forEach((s) => s.classList.add('is-active'));
  } else {
    const progress = (): number => {
      const r = scene.getBoundingClientRect();
      const range = scene.offsetHeight - window.innerHeight;
      return range > 0 ? clamp(-r.top / range) : 0;
    };
    let queued = false;
    const tick = (): void => {
      queued = false;
      render(progress());
    };
    const ask = (): void => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(tick);
      }
    };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    render(progress());

    const go = (dir: number): void => {
      const target = Math.max(0, Math.min(LAST, active + dir));
      const range = scene.offsetHeight - window.innerHeight;
      const top = scene.getBoundingClientRect().top + window.scrollY;
      const mid = target === 0 ? 0 : ((STARTS[target] ?? 0) + (STARTS[target + 1] ?? 1)) / 2;
      const y = top + range * (target === LAST ? 0.99 : mid);
      if (window.__lenis) window.__lenis.scrollTo(y);
      else window.scrollTo({ top: y, behavior: 'smooth' });
    };
    document.querySelectorAll('[data-prev]').forEach((b) => b.addEventListener('click', () => go(-1)));
    document.querySelectorAll('[data-next]').forEach((b) => b.addEventListener('click', () => go(1)));
  }
}

export {};
