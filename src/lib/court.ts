/** What every playground does: full screen, and stops that follow the scrolling. The look is in src/styles/court.css. */

import { t } from '../i18n/live.ts';

/** Full screen: the browser's own where it has one for a part of a page (an iPhone has not), and else the court covers the page.
    Everything around it is inert meanwhile, so the Tab key stays inside. */
export function fullScreen(root: HTMLElement, opened: () => void): void {
  const button = root.querySelector<HTMLButtonElement>('[data-full]')!;
  let outside: HTMLElement[] = [], back = 0;
  const cover = (on: boolean) => {
    if (on === root.classList.contains('full')) return;
    if (on) {
      opened(); back = window.scrollY;
      for (let el = root; el !== document.body && el.parentElement; el = el.parentElement)
        for (const x of el.parentElement.children) if (x !== el && x instanceof HTMLElement && !x.inert) { x.inert = true; outside.push(x); }
    } else { outside.forEach((x) => { x.inert = false; }); outside = []; }
    root.classList.toggle('full', on);
    button.querySelector('span')!.textContent = on ? t('Exit full screen') : t('Full screen');
    if (!on) window.scrollTo({ top: back, behavior: 'instant' });
    button.focus({ preventScroll: true });
  };
  button.addEventListener('click', () => {
    if (!root.classList.contains('full')) { cover(true); root.requestFullscreen?.().catch(() => {}); }
    else if (document.fullscreenElement) document.exitFullscreen(); else cover(false);
  });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) cover(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented && !document.fullscreenElement) cover(false); });
}

/** Scrolling down goes to the next stop, one every 120 px. It starts when the court is in place, so a reader arrives at the first stop,
    and lasts until the court is nearly gone. Scrolling up does nothing. The function it gives back ends it for good: the reader has chosen. */
export function scrollSteps(root: HTMLElement, step: () => void): () => void {
  let auto = true, here = false, travelled = 0, lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const dy = window.scrollY - lastY, box = root.getBoundingClientRect(), was = here;
    lastY = window.scrollY;
    here = box.top <= innerHeight * 0.25 && box.bottom >= innerHeight * 0.2;
    if (!auto || !here || !was || dy <= 0) return;
    travelled += dy;
    if (travelled < 120) return;
    travelled = 0;
    step();
  }, { passive: true });
  return () => { auto = false; };
}
