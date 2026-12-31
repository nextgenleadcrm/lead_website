import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ASKS, DOCS, TEXTS, outcome, type DocId, type Lang } from './assistant.ts';
const all = new Set(DOCS.map((d) => d.id)), night = { lang: 'en' as Lang, shift: false, docs: all };

test('answers from a document, and says first that it is automated', () => {
  for (const id of ['fee', 'sunday', 'parking']) { const o = outcome(id, night); assert.equal(o.door, 'self'); assert.equal(o.reply![0], TEXTS.disclosure.en); }
});
test('without its document it hands over, and only that question', () => {
  for (const a of ASKS.filter((x) => x.doc)) {
    const docs = new Set<DocId>([...all].filter((d) => d !== a.doc)), o = outcome(a.id, { ...night, docs });
    assert.equal(o.door, 'person'); assert.deepEqual(o.reply, [TEXTS.handover.en]); assert.match(o.note, /isn’t in your information/);
    for (const b of ASKS.filter((x) => x.id !== a.id)) assert.equal(outcome(b.id, { ...night, docs }).door, outcome(b.id, night).door);
  }
});
test('medicine, a visit and another person’s visit always go to a person', () => { for (const id of ['medicine', 'visit', 'neighbour']) assert.equal(outcome(id, night).door, 'person'); });
test('an emergency gets the fixed text and goes first, with an empty folder too', () => {
  for (const lang of ['en', 'hi'] as Lang[]) { const o = outcome('chest', { lang, shift: false, docs: new Set() }); assert.deepEqual([o.door, o.first, o.reply![0]], ['alarm', true, TEXTS.emergency[lang]]); }
});
test('something else than the clinic is turned back and disturbs nobody', () => assert.equal(outcome('cricket', { ...night, docs: new Set() }).door, 'self'));
test('it writes nothing while the owner is on shift', () => { for (const a of ASKS) { const o = outcome(a.id, { ...night, shift: true }); assert.equal(o.reply, null); assert.equal(o.door, 'person'); } });
test('every text is there in Hindi', () => { for (const a of ASKS) { assert.match(a.text.hi, /[\u0900-\u097F]/); const r = outcome(a.id, { ...night, lang: 'hi' }).reply!; r.forEach((x) => assert.match(x, /[\u0900-\u097F]/)); } });
