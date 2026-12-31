// Both playgrounds in Hindi: nothing may be left in English but what stays English on purpose. Run with: npm test
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { ASKS, DOCS, outcome, type DocId } from '../lib/assistant.ts';
import { BUSINESSES } from '../lib/businesses.ts';
import { KINDS, STOPS, type KindId, type StopId } from '../lib/phone/data.ts';
import { act, ring, start, type State } from '../lib/phone/model.ts';
import { appView, otherName, otherView } from '../lib/phone/view.ts';
import { HI } from './hi.ts';
import { HI_LIVE } from './hi-live.ts';
import { gaps, t, tAll, use } from './t.ts';

/** Names of products and services, words the app itself keeps in English, its alerts (PushType), and Vikas, who writes in English */
const FINE = /Lead Desk|WhatsApp Business Platform|WhatsApp|Meta Platforms, Inc\.|Meta|Google Tag Manager|Google Analytics|Cloudflare Web Analytics|JavaScript|Android|iPhone|Exotel|Excel|CSV|STOP|Lead_Desk|KPIs|SLA|IVR|BHK|\bAC\b|\bAI\b|\bIT\b|IST|LD-2041|New lead|Reply within 5 minutes\.|\b[ap]m\b|\{\w+\}|<[^>]*>/g;
const vikas = Object.values(KINDS).map((k) => k.queue.find((q) => q.id === 'vikas')!.text);
const english = (html: string) => {
  let text = html.replace(/<[^>]*?(?:aria-label|placeholder)="([^"]*)"[^>]*>/g, ' $1 ').replace(/<[^>]*>/g, ' ').replace(/&#?\w+;/g, ' ');
  for (const v of vikas) text = text.replaceAll(v, '');
  return text.replace(FINE, '').match(/[A-Za-z]{2,}/g);
};
const tap = (s: State, key: string) => { for (const [, k] of act(s, key)) tap(s, k); };
const kinds = Object.keys(KINDS) as KindId[];
before(() => use('hi', HI_LIVE));
after(() => use('en'));

test('every Hindi text is Hindi, and keeps what is filled in', () => {
  const holes = (x: string) => [...new Set(x.match(/\{\w+\}/g) ?? [])].sort().join();
  for (const [en, hi] of Object.entries({ ...HI, ...HI_LIVE })) {
    assert.equal(holes(hi), holes(en), en);
    assert.ok(!hi.replace(FINE, '').match(/[A-Za-z]{2,}/), `English in: ${hi}`);
    assert.ok(!/undefined|\s{2}/.test(hi), hi);
  }
  for (const key of Object.keys(HI)) assert.ok(!(key in HI_LIVE), `Twice: ${key}`);
});

test('every kind of business is in Hindi', () => { for (const b of tAll(BUSINESSES)) assert.equal(english([b.name, b.short, ...b.doors, b.ask, b.reply, ...b.points, b.who].join(' ')), null); });

test('every message to the assistant, by night, by day and without its page', () => {
  const all = new Set<DocId>(DOCS.map((d) => d.id));
  for (const a of ASKS) for (const shift of [false, true]) for (const docs of [all, new Set<DocId>()]) for (const lang of ['hi', 'en'] as const) {
    const o = outcome(a.id, { lang, shift, docs });
    assert.equal(english([t(a.name), t(a.who), o.h, o.p, o.chip, o.note, typeof o.swap === 'object' ? o.swap.text : '', ...(lang === 'hi' ? o.reply ?? [] : [])].join(' ')), null, a.id);
  }
  assert.deepEqual([...gaps], []);
});

test('every stop of the phone in every business can be finished, all in Hindi', () => {
  for (const kind of kinds) for (const stop of STOPS) {
    if (stop.id === 'late' || (stop.id === 'book' && kind !== 'clinic')) continue;
    const s = start(kind, stop.role);
    tap(s, `stop:${stop.id}`);
    for (let i = 0; i < 12 && !s.done.includes(stop.id as StopId); i++) { const key = ring(s); assert.ok(key && appView(s).includes(`data-do="${key}"`), `${kind} ${stop.id}: ${key}`); tap(s, key); }
    assert.ok(s.done.includes(stop.id as StopId), `${kind} ${stop.id} never ends`);
  }
  assert.deepEqual([...gaps], []);
});

test('any order of taps shows no English', () => {
  let seed = 11;
  const random = (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
  for (const kind of kinds) for (const role of ['rep', 'manager'] as const) for (let round = 0; round < 12; round++) {
    const s = start(kind, role), trail: string[] = [];
    for (let i = 0; i < 100; i++) {
      const keys = [...appView(s).matchAll(/<(?:button|span|div)[^>]*data-do="([^"]+)"[^>]*>/g)].filter((m) => !m[0].includes(' disabled')).map((m) => m[1]);
      const stops = STOPS.filter((x) => x.role === role).map((x) => `stop:${x.id}`);
      const key = random(12) === 0 ? stops[random(stops.length)] : random(9) === 0 ? 'tick' : keys[random(keys.length)];
      trail.push(key); tap(s, key);
      const all = [appView(s), otherView(s), otherName(s), s.say.h, s.say.p, s.toast].join(' ');
      assert.equal(english(all)?.join(' ') ?? null, null, `${kind} ${role}: ${trail.slice(-5).join(' > ')}`);
    }
  }
  assert.deepEqual([...gaps], []);
});
