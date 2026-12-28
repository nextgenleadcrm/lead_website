// The rules of the phone on /mobile-app. Run with: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KINDS, STOPS, type KindId, type StopId } from './data.ts';
import { act, leadOf, open, ring, start, tasks, type State } from './model.ts';
import { appView, otherView } from './view.ts';

const kinds = Object.keys(KINDS) as KindId[];
const lead = (s: State, id: string) => s.leads.find((l) => l.id === id)!;
/** Does what a tap and everything after it does */
const tap = (s: State, key: string, value?: string) => { for (const [, k] of act(s, key, value)) tap(s, k); };

test('the first reply stops the clock and moves New to Contacted, and Ravi answers', () => {
  const s = start();
  tap(s, 'open:ravi'); tap(s, 'box'); tap(s, 'send');
  const l = lead(s, 'ravi');
  assert.equal(l.due, null); assert.equal(l.stage, 'CONTACTED'); assert.equal(l.msgs.at(-1)!.by, 'customer');
  assert.ok(s.done.includes('reply'));
});

test('no reply in time moves the lead to Neha, also when it is on the screen', () => {
  const s = start();
  tap(s, 'open:ravi');
  for (let i = 0; i < 252; i++) act(s, 'tick');
  assert.equal(s.screen.name, 'gone'); assert.equal(lead(s, 'ravi'), undefined);
  assert.equal(s.other.kind === 'mate' && s.other.alert, 'New lead');
  tap(s, 'back'); assert.equal(s.screen.name, 'inbox');
});

test('after 24 hours nothing can be sent but a template, and an answer opens the box again', () => {
  const s = start();
  tap(s, 'open:meena'); s.draft = 'Hello'; act(s, 'send');
  assert.equal(lead(s, 'meena').msgs.length, 2);
  tap(s, 'template'); tap(s, 'sendtpl');
  assert.equal(lead(s, 'meena').window, true); assert.equal(lead(s, 'meena').msgs.length, 4);
});

test('a booking makes the lead Qualified, tells the customer and is a task and a visit', () => {
  const s = start('clinic');
  tap(s, 'stop:book'); tap(s, 'open:ravi'); tap(s, 'book'); tap(s, 'doctor:rohan'); tap(s, 'slot:11:00 am'); tap(s, 'savebook');
  const l = leadOf(s)!;
  assert.equal(l.stage, 'QUALIFIED'); assert.equal(l.msgs.at(-1)!.by, 'auto'); assert.match(l.msgs.at(-1)!.text, /tomorrow, 11:00 am/);
  assert.ok(s.visits.some((v) => v.who === 'Ravi Kumar')); assert.ok(tasks(s).some((t) => t.lead === l && t.group === 2));
});

test('only the clinic books; the others offer to switch', () => {
  for (const kind of kinds) {
    const s = start(kind);
    tap(s, 'stop:book');
    assert.equal(Boolean(s.say.toClinic), kind !== 'clinic', kind);
  }
});

test('with the app closed the one who waited longest comes as an alert without a name', () => {
  const s = start();
  const longest = s.queue.reduce((a, b) => (a.wait > b.wait ? a : b));
  tap(s, 'tab:me'); tap(s, 'away');
  assert.deepEqual(s.screen, { name: 'locked', alert: longest.id }); assert.ok(!appView(s).includes(longest.name.split(' ')[0]));
  tap(s, `wake:${longest.id}`);
  assert.equal(leadOf(s)!.id, longest.id); assert.equal(s.queue.length, 2);
});

test('a closed sale leaves the inbox and counts; a lost lead needs a reason', () => {
  const s = start();
  tap(s, 'open:suresh'); tap(s, 'lost'); tap(s, 'savelost');
  assert.equal(lead(s, 'suresh').status, 'open');
  tap(s, 'won'); tap(s, 'savewon', '38000');
  assert.equal(s.won, 1); assert.equal(lead(s, 'suresh').end, 'Converted · ₹38,000'); assert.ok(!open(s).some((l) => l.id === 'suresh'));
});

test('assigning takes the lead out of the queue and rings the colleague, without a name', () => {
  const s = start('shop', 'manager');
  tap(s, 'assign:anita'); tap(s, 'pick:neha'); tap(s, 'saveassign');
  assert.equal(s.queue.length, 2); assert.ok(!otherView(s).includes('Anita'));
});

test('the ring leads through every stop of every business, and always marks a control that is there', () => {
  for (const kind of kinds) for (const stop of STOPS) {
    if (stop.id === 'late' || (stop.id === 'book' && kind !== 'clinic')) continue;
    const s = start(kind, stop.role);
    // From an awkward place: a conversation that is not the one of the stop
    if (stop.role === 'rep') { tap(s, 'open:arjun'); }
    tap(s, `stop:${stop.id}`);
    for (let i = 0; i < 12 && !s.done.includes(stop.id as StopId); i++) {
      const key = ring(s);
      assert.ok(key, `${kind} ${stop.id}: no ring at ${s.screen.name}`);
      assert.ok(appView(s).includes(`data-do="${key}"`), `${kind} ${stop.id}: "${key}" is not on ${s.screen.name}`);
      tap(s, key);
    }
    assert.ok(s.done.includes(stop.id as StopId), `${kind} ${stop.id} never ends`);
  }
});

test('a follow-up and a visit start after the first reply, so no clock can take Ravi away', () => {
  for (const stop of ['follow', 'book']) {
    const s = start('clinic'); tap(s, `stop:${stop}`);
    assert.equal(lead(s, 'ravi').due, null); assert.equal(lead(s, 'ravi').stage, 'CONTACTED');
  }
});

test('after the last stop of the team member the manager is next, and then nobody', () => {
  const s = start('shop', 'rep', STOPS.filter((x) => x.role === 'rep' && x.id !== 'close').map((x) => x.id));
  tap(s, 'open:suresh'); tap(s, 'savewon');
  assert.equal(s.say.next, 'queue');
});

test('what a visitor types is shown as text', () => {
  const s = start();
  tap(s, 'open:ravi'); s.draft = '<img src=x onerror=alert(1)>'; tap(s, 'send');
  for (const html of [appView(s), otherView(s)]) { assert.ok(!html.includes('<img')); assert.ok(html.includes('&lt;img')); }
});

test('any order of taps works: nothing breaks and no text is missing', () => {
  let seed = 7;
  const random = (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
  for (const kind of Object.keys(KINDS) as KindId[]) for (const role of ['rep', 'manager'] as const) for (let round = 0; round < 12; round++) {
    const s = start(kind, role), trail: string[] = [];
    for (let i = 0; i < 120; i++) {
      const html = appView(s), keys = [...html.matchAll(/<(?:button|span|div)[^>]*data-do="([^"]+)"[^>]*>/g)].filter((m) => !m[0].includes(' disabled')).map((m) => m[1].replaceAll('&amp;', '&').replaceAll('&#39;', "'"));
      const stops = STOPS.filter((x) => x.role === role).map((x) => `stop:${x.id}`);
      const key = random(12) === 0 ? stops[random(stops.length)] : random(9) === 0 ? 'tick' : keys[random(keys.length)];
      trail.push(key);
      try { tap(s, key); } catch (e) { assert.fail(`${kind} ${role}: ${trail.slice(-6).join(' > ')}: ${e}`); }
      const all = appView(s) + otherView(s) + s.say.h + s.say.p;
      const gap = all.search(/undefined|NaN|\[object|null/);
      if (gap >= 0) assert.fail(`${kind} ${role}: ${trail.slice(-6).join(' > ')}: ${all.slice(Math.max(0, gap - 40), gap + 20)}`);
    }
  }
});
