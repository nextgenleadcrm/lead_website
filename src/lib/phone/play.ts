/** Puts the phone of /mobile-app on the page: taps, typing, the clock, and the dot on the painted line. What a tap means is in model.ts. */
import { t } from '../../i18n/live.ts';
import { STOPS, type KindId, type StopId } from './data.ts';
import { act, clock, start, type Later, type Role, type State } from './model.ts';
import { fullScreen, scrollSteps } from '../court.ts';
import { chime } from '../chime.ts';
import { appView, leftText, leftTone, otherName, otherView, rows } from './view.ts';

export function play(root: HTMLElement): void {
  const $ = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const app = $('[data-app]'), other = $('[data-other]'), small = $('.small-phone'), line = $('.wire'), dot = $('.wire i');
  const h = $('[data-h]'), p = $('[data-p]'), next = $<HTMLButtonElement>('[data-next]'), clinic = $<HTMLButtonElement>('[data-clinic]'), see = $<HTMLButtonElement>('[data-see]'), who = $('[data-who]'), count = $('[data-count]'), afresh = $<HTMLButtonElement>('[data-afresh]');
  const stops = $('.stops'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let s: State = start(), timers: number[] = [], typing = 0, toast = 0, toastText = '', opener = '';

  const after = (ms: number, f: () => void) => { timers.push(window.setTimeout(f, ms)); };
  const drop = () => { timers.forEach(clearTimeout); timers = []; clearInterval(typing); };

  function drawApp() {
    const had = app.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null;
    const key = had?.dataset.do, field = had && ('draft' in had.dataset ? '[data-draft]' : 'search' in had.dataset ? '[data-search]' : null);
    const caret = field ? (had as HTMLTextAreaElement).selectionStart : 0;
    const old = app.querySelector<HTMLElement>('[data-scroll]'), oldSheet = Boolean(app.querySelector('.sheet')), was = old?.dataset.scroll, y = old?.scrollTop ?? 0;
    app.innerHTML = appView(s);
    const list = app.querySelector<HTMLElement>('[data-scroll]'), sheet = app.querySelector<HTMLElement>('.sheet');
    if (list) list.scrollTop = 'end' in list.dataset ? list.scrollHeight : was === list.dataset.scroll ? y : 0;
    if (was !== list?.dataset.scroll) app.classList.toggle('turn', !app.classList.contains('turn'));
    if (sheet) {
      for (const el of app.children) if (el !== sheet && !el.matches('.scrim, .toast')) (el as HTMLElement).inert = true;
      if (!oldSheet) sheet.classList.add('up');
    }
    if (had) {
      const by = (k?: string) => (k ? app.querySelector<HTMLElement>(`${sheet ? '.sheet ' : ''}[data-do="${CSS.escape(k)}"]`) : null);
      const to = sheet && !oldSheet ? sheet : field ? app.querySelector<HTMLElement>(field) : by(key) ?? (oldSheet ? by(opener) : null) ?? app;
      to?.focus({ preventScroll: true });
      if (field && to instanceof HTMLTextAreaElement) to.setSelectionRange(caret, caret);
    }
  }
  function drawOther() {
    other.innerHTML = otherView(s);
    const end = other.querySelector<HTMLElement>('[data-end]');
    if (end) end.scrollTop = end.scrollHeight;
    who.textContent = s.reaches ? otherName(s) : t('{phone}: nothing changes here', { phone: otherName(s) });
  }
  function drawSay() {
    if (h.textContent !== s.say.h) h.textContent = s.say.h;
    if (p.textContent !== s.say.p) p.textContent = s.say.p;
    const step = STOPS.find((x) => x.id === s.say.next);
    next.hidden = !step; clinic.hidden = !s.say.toClinic;
    if (step) { next.querySelector('span')!.textContent = `: ${step.role === s.role ? t(step.name).toLowerCase() : step.role === 'manager' ? t('the manager’s phone') : t('the team member’s phone')}`; next.dataset.next = step.id; }
    see.hidden = !s.reaches; see.textContent = t('See {phone}', { phone: otherName(s) });
    stops.querySelectorAll<HTMLButtonElement>('[data-stop]').forEach((b) => {
      const id = b.dataset.stop as StopId, done = s.done.includes(id), step2 = STOPS.find((x) => x.id === id)!;
      b.parentElement!.hidden = step2.role !== s.role;
      b.classList.toggle('done', done);
      b.setAttribute('aria-current', s.stop === id && !done ? 'step' : 'false');
      b.querySelector('.hide')!.textContent = done ? t(', done') : '';
    });
    const mine = STOPS.filter((x) => x.role === s.role);
    const tried = mine.filter((x) => s.done.includes(x.id)).length;
    count.textContent = tried === mine.length ? t('All {n} tried', { n: tried }) : t('{n} of {all} tried', { n: tried, all: mine.length });
    afresh.hidden = !s.done.length;
  }
  /** The dot goes to the other phone, or comes from it. Then the message is there. */
  function travel(back: boolean, then: () => void) {
    if (still || !line.offsetParent) { then(); return; }
    const down = line.offsetHeight > line.offsetWidth, far = down ? `translateY(${line.offsetHeight - 22}px)` : `translateX(${line.offsetWidth - 22}px)`;
    const run = dot.animate([{ transform: 'none', opacity: 1 }, { transform: far, opacity: 1 }], { duration: 620, easing: 'ease-in-out', direction: back ? 'reverse' : 'normal' });
    run.finished.then(then, then);
  }
  const hit = (el: HTMLElement) => { if (!still) el.animate([{ boxShadow: '0 0 0 0 #ffb81c' }, { boxShadow: '0 0 0 9px #ffb81c' }, { boxShadow: '0 0 0 14px #ffb81c00' }], { duration: 700, easing: 'ease-out' }); };

  function show() {
    const way = s.line; s.line = null;
    if (way === 'in') { drawOther(); travel(true, () => { drawApp(); drawSay(); }); }
    else {
      drawApp(); drawSay();
      if (way === 'out') { who.textContent = otherName(s); travel(false, () => { drawOther(); hit(small); }); } else drawOther();
    }
    if (s.toast !== toastText) {
      toastText = s.toast; clearTimeout(toast); if (toastText) toast = window.setTimeout(() => { s.toast = toastText = ''; app.querySelector('.toast')?.remove(); }, 2400); }
  }
  function run(list: Later[]) { list.forEach(([ms, key]) => after(ms, () => { run(act(s, key)); show(); })); }

  function tap(key: string, value = '') {
    clearInterval(typing);
    if (['stage', 'follow', 'template', 'menu'].includes(key) || key.startsWith('assign:')) opener = key;
    const later = act(s, key, value);
    show(); run(later);
    if (key === 'box') type();
  }
  /** The example comes letter by letter, and stops as soon as the visitor writes */
  function type() {
    const box = app.querySelector<HTMLTextAreaElement>('[data-draft]'), text = s.draft;
    if (!box || still) return;
    let n = 0; box.value = '';
    typing = window.setInterval(() => {
      const now = app.querySelector<HTMLTextAreaElement>('[data-draft]');
      if (!now || n >= text.length) { clearInterval(typing); if (now) now.value = text; return; }
      n += 2; now.value = text.slice(0, n); now.scrollTop = now.scrollHeight;
    }, 28);
  }
  function again(to: State, stop?: StopId) { drop(); s = to; if (stop) run(act(s, `stop:${stop}`)); show(); }

  app.addEventListener('click', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('[data-do]');
    if (!el || el.matches(':disabled')) return;
    const key = el.dataset.do!;
    if (key === 'box') {
      if (s.draft) return;
      // A finger should see the example, and not the phone's own keyboard over it
      if (matchMedia('(pointer: coarse)').matches) (document.activeElement as HTMLElement)?.blur();
    }
    tap(key, key === 'savewon' ? app.querySelector<HTMLInputElement>('[data-value]')?.value ?? '' : '');
  });
  app.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    if ('draft' in el.dataset) {
      const was = Boolean(s.draft);
      clearInterval(typing); act(s, 'draft', el.value);
      if (was !== Boolean(s.draft) && !(e as InputEvent).isComposing) drawApp();
    } else if ('search' in el.dataset) { act(s, 'search', el.value); app.querySelector('#rows')!.innerHTML = rows(s); }
  });
  app.addEventListener('compositionend', () => setTimeout(drawApp));
  app.addEventListener('change', (e) => { const el = e.target as HTMLSelectElement; if (el.dataset.set) act(s, el.dataset.set, el.value); });
  app.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && s.sheet) { e.preventDefault(); tap('close'); }
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && 'draft' in (e.target as HTMLElement).dataset) { e.preventDefault(); if (s.draft.trim()) tap('send'); else tap('box'); }
  });

  const pickStop = (id: StopId, page = true) => {
    const role = STOPS.find((x) => x.id === id)!.role;
    if (role !== s.role) swap(role);
    again(s, id);
    const b = stops.querySelector<HTMLElement>(`[data-stop=${id}]`)!;
    const behavior = still ? 'auto' : 'smooth';
    stops.scrollTo({ left: b.offsetLeft - 20, behavior });
    // Where the stops are above the demo phone, choosing one brings the phone into view (not while the reader scrolls)
    if (page && matchMedia('(max-width: 1130px)').matches) app.parentElement!.scrollIntoView({ block: 'start', behavior });
  };
  stops.addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-stop]'); if (b) pickStop(b.dataset.stop as StopId); });
  next.addEventListener('click', () => { pickStop(next.dataset.next as StopId); app.focus({ preventScroll: true }); });
  const set = (kind: KindId, role: Role, stop?: StopId) => {
    again(start(kind, role, s.done), stop);
    root.querySelectorAll<HTMLInputElement>('[name=phone-kind], [name=phone-role]').forEach((r) => { r.checked = r.value === kind || r.value === role; });
  };
  clinic.addEventListener('click', () => { set('clinic', 'rep', 'book'); app.focus({ preventScroll: true }); });
  root.querySelectorAll<HTMLInputElement>('[name=phone-kind]').forEach((r) => r.addEventListener('change', () => set(r.value as KindId, s.role)));
  function swap(role: Role) {
    // The same day on another phone: what the team member did is there for the manager
    const to = start(s.kind, role, s.done);
    again({ ...to, sec: s.sec, leads: s.leads, queue: s.queue.length ? s.queue : to.queue, team: s.team, visits: s.visits, won: s.won, ...(role === 'rep' ? { other: { kind: 'chat', id: s.leads[0]?.id ?? 'ravi' } as State['other'], reaches: false } : {}) });
    root.querySelectorAll<HTMLInputElement>('[name=phone-role]').forEach((r) => { r.checked = r.value === role; });
  }
  root.querySelectorAll<HTMLInputElement>('[name=phone-role]').forEach((r) => r.addEventListener('change', () => {
    swap(r.value as Role);
    const first = STOPS.find((x) => x.role === s.role && !s.done.includes(x.id));
    if (first && s.role === 'rep') again(s, first.id);
  }));
  see.addEventListener('click', () => small.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }));

  // A soft chime for each press (buttons, including the phone's own) and each switch (changes)
  root.addEventListener('click', (e) => { if ((e.target as Element).closest('button')) chime(520); });
  root.addEventListener('change', (e) => { if ((e.target as Element).matches('input')) chime(460); });

  // Stops already visited by scrolling are skipped, and the reader's own choice ends the scrolling for good
  const visited = new Set<StopId | null>([s.stop]);
  const takeOver = scrollSteps(root, () => {
    const step = STOPS.find((x) => x.role === s.role && !s.done.includes(x.id) && !visited.has(x.id));
    if (!step) return;
    visited.add(step.id);
    pickStop(step.id, false);
  });
  for (const el of [stops, next, clinic, app]) el.addEventListener('click', takeOver);
  root.addEventListener('change', takeOver);

  afresh.addEventListener('click', () => { again(start(s.kind, s.role)); app.focus({ preventScroll: true }); });

  fullScreen(root, takeOver);

  // The clock runs only while the phone can be seen
  let seen = false;
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; }, { threshold: 0.25 }).observe(app);
  setInterval(() => {
    if (!seen || document.hidden) return;
    const count = s.leads.length;
    act(s, 'tick');
    if (s.leads.length !== count) { show(); return; }
    app.querySelectorAll<HTMLElement>('[data-due]').forEach((el) => {
      const left = Number(el.dataset.due) - s.sec;
      el.textContent = leftText(left, 'long' in el.dataset); el.parentElement!.className = `pill ${leftTone(left)}`;
    });
    root.querySelectorAll('[data-clock]').forEach((el) => { el.textContent = clock(s).replace(/ .m/, ''); });
  }, 1000);
  show();
  root.classList.add('on');
}
