/** Puts the assistant's playground on the page: asking, the pages it knows, the time of day, and the dot on the line. The rules are in assistant.ts. */
import { language, t } from '../i18n/live.ts';
import type { Lang } from '../i18n/t.ts';
import { ASKS, outcome, type DocId, type Outcome } from './assistant.ts';
import { fullScreen, scrollSteps } from './court.ts';
import { esc } from './phone/view.ts';
import { chime } from './chime.ts';

export function play(root: HTMLElement): void {
  const $ = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!, all = <T extends Element>(q: string) => [...root.querySelectorAll<T>(q)];
  const thread = $('[data-thread]'), send = $<HTMLButtonElement>('[data-send]'), swap = $<HTMLButtonElement>('[data-swap]'), afresh = $<HTMLButtonElement>('[data-afresh]'), desk = $('[data-desk]'), dot = $('.dot'), stops = $('.stops');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const intro = [$('[data-h]').textContent!, $('[data-p]').textContent!];
  let lang: Lang = 'en', shift = false, now: string | null = null, timers: number[] = [], flight: Animation | undefined;
  const docs = new Set<DocId>(), asked = new Set<string>(), seen = new Set<string>();

  const after = (ms: number, f: () => void) => { if (still) f(); else timers.push(window.setTimeout(f, ms)); };
  const time = () => (shift ? '10:14' : '22:14');
  const bubble = (t: string, mine = false) => `<p class="msg${mine ? ' mine' : ''}"${lang === 'hi' ? ' lang="hi"' : ''}>${esc(t)}<time>${time()}</time></p>`;
  const waiting = () => ASKS.find((a) => !asked.has(a.id));
  const put = (html: string) => { thread.insertAdjacentHTML('beforeend', html); thread.scrollTop = thread.scrollHeight; };
  const light = (door: string | null) => {
    all('[data-door]').forEach((d) => d.classList.toggle('lit', d.getAttribute('data-door') === door));
    all('[data-line]').forEach((d) => { d.classList.toggle('lit', d.getAttribute('data-line') === door); if (d.getAttribute('data-line') === door) d.parentElement!.append(d); });
  };
  const say = (h: string, p: string) => { $('[data-h]').textContent = h; $('[data-p]').textContent = p; };

  /** The list, the message that is ready to send, and the pages. Only what the reader sent counts as asked. */
  function drawList() {
    const next = waiting(), at = now && !asked.has(now) ? now : next?.id;
    all<HTMLButtonElement>('[data-ask]').forEach((b) => {
      const done = asked.has(b.dataset.ask!);
      b.classList.toggle('done', done); b.setAttribute('aria-current', b.dataset.ask === at ? 'step' : 'false');
      b.querySelector('.hide')!.textContent = done ? t(', asked') : '';
    });
    $('[data-count]').textContent = next ? t('{n} of {all} asked', { n: asked.size, all: ASKS.length }) : t('All {n} asked', { n: ASKS.length });
    const draft = $('[data-draft]');
    draft.textContent = next ? next.text[lang] : t('All sent. Choose one to ask again.'); draft.lang = next ? lang : language();
    send.disabled = !next; send.classList.toggle('spent', !next); send.querySelector('.round')!.classList.toggle('ring', Boolean(next));
    afresh.hidden = !asked.size;
    const doc = !shift && ASKS.find((a) => a.id === now)?.doc;
    all<HTMLElement>('[data-page]').forEach((l) => l.classList.toggle('used', l.dataset.page === doc));
  }
  function drawDesk(o?: Outcome) {
    const other = `<li><b>${t(shift ? 'Neha Pillai' : 'Leena Thomas')}</b><span class="chip">${t('New')}</span></li>`, who = ASKS.find((a) => a.id === now)?.who;
    const mine = o ? `<li class="mine"><b>${esc(t(who!))}</b><span class="chip ${o.door}">${o.chip}</span><small>${esc(o.note)}</small></li>` : '';
    desk.innerHTML = o?.first ? mine + other : other + mine;
    if (o && !still) desk.querySelector('.mine')!.animate([{ transform: `translateY(${o.first ? 40 : 10}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1.1)' });
  }
  function drop() { timers.forEach(clearTimeout); timers = []; flight?.cancel(); }

  /** One message from the phone to its sign, and the answer back */
  function run() {
    const had = document.activeElement === swap;
    drop(); light(null); drawList(); drawDesk(); swap.hidden = true; thread.innerHTML = '';
    if (!now) { say(intro[0], shift ? t('It is 10:14 and Asha is at the desk. Press send on the phone, and watch where your message goes.') : intro[1]); return; }
    const a = ASKS.find((x) => x.id === now)!, o = outcome(now, { lang, shift, docs });
    put(bubble(a.text[lang], true));
    after(250, () => { if (o.reply && o.door !== 'alarm') put('<p class="msg typing" aria-hidden="true"><i></i><i></i><i></i></p>'); fly(o.door); });
    after(900, () => {
      thread.querySelector('.typing')?.remove(); light(o.door); say(o.h, o.p);
      if (o.reply) put(bubble(o.reply.join('\n\n')));
      drawDesk(o);
      if (o.swap) { swap.textContent = o.swap === 'night' ? t('Back to the night') : o.swap.text; swap.hidden = false; if (had) swap.focus({ preventScroll: true }); }
    });
  }
  function fly(door: string) {
    const path = root.querySelector<SVGPathElement>(`[data-line=${door}]`)!, box = $('.doors'), gap = parseFloat(getComputedStyle(root.querySelector('.floor')!).columnGap);
    if (still || getComputedStyle(dot).display === 'none') return;
    const end = path.getTotalLength(), steps = Array.from({ length: 13 }, (_, i) => path.getPointAtLength((end * i) / 12));
    flight = dot.animate(steps.map((q) => ({ transform: `translate(${(q.x / 100 - 1) * gap}px, ${(q.y / 100) * box.offsetHeight}px)`, opacity: 1 })), { duration: 640, easing: 'ease-in-out' });
  }
  function ask(id: string, count = true) {
    now = id; seen.add(id); if (count) asked.add(id);
    run();
    const b = stops.querySelector<HTMLElement>(`[data-ask=${id}]`)!;
    stops.scrollTo({ left: b.offsetLeft - 20, behavior: still ? 'auto' : 'smooth' });
  }

  const boxes = all<HTMLInputElement>('[name=ai-doc]');
  const readPages = () => { docs.clear(); boxes.forEach((b) => { if (b.checked) docs.add(b.value as DocId); }); };
  const setShift = (day: boolean) => { shift = day; root.classList.toggle('night', !day); all<HTMLInputElement>('[name=ai-shift]').forEach((r) => { r.checked = (r.value === 'day') === day; }); };

  // A soft chime for each press (buttons) and each switch or box (changes)
  root.addEventListener('click', (e) => { if ((e.target as Element).closest('button')) chime(520); });
  root.addEventListener('change', (e) => { if ((e.target as Element).matches('input')) chime(460); });

  const takeOver = scrollSteps(root, () => { const a = ASKS.find((x) => !asked.has(x.id) && !seen.has(x.id)); if (a) ask(a.id, false); });
  for (const type of ['click', 'change'] as const) root.addEventListener(type, takeOver);
  stops.addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-ask]'); if (b) ask(b.dataset.ask!); });
  send.addEventListener('click', () => { const a = waiting(); if (a) ask(a.id); });
  boxes.forEach((b) => b.addEventListener('change', () => {
    readPages();
    // Taking a page away shows what that does: the question it answers is asked again
    const about = ASKS.find((a) => a.doc === b.value)!;
    if (now && ASKS.find((a) => a.id === now)!.doc !== b.value && !shift) ask(about.id); else run();
  }));
  all<HTMLInputElement>('[name=ai-shift]').forEach((r) => r.addEventListener('change', () => { setShift(r.value === 'day'); run(); }));
  all<HTMLInputElement>('[name=ai-lang]').forEach((r) => r.addEventListener('change', () => { lang = r.value as Lang; run(); }));
  swap.addEventListener('click', () => {
    const o = outcome(now!, { lang, shift, docs });
    if (o.swap === 'night') setShift(false);
    else if (o.swap) { const b = boxes.find((x) => x.value === (o.swap as { doc: DocId }).doc)!; b.checked = !b.checked; readPages(); }
    run();
  });
  afresh.addEventListener('click', () => { asked.clear(); seen.clear(); now = null; boxes.forEach((b) => { b.checked = true; }); readPages(); setShift(false); run(); send.focus({ preventScroll: true }); });
  fullScreen(root, takeOver);

  // The browser may have kept the switches of an earlier visit
  lang = all<HTMLInputElement>('[name=ai-lang]').find((r) => r.checked)!.value as Lang;
  setShift(all<HTMLInputElement>('[name=ai-shift]').find((r) => r.checked)!.value === 'day');
  readPages(); run();
  root.classList.add('on');
}
