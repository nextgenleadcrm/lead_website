/** The hero's floor: where the doors, desks and seats are, the painted lines between them, and the drawing itself. */
import { t } from '../i18n/t.ts';
import { at, box, bubble, desk, door, frame, INK, LINE, line, onFloor, person, plant, room, seats, TICK, words, type LineName, type Look } from './iso';

export type Pt = [number, number];

export const DOORS: { label: string; line: LineName; color: string; y: number; call?: boolean }[] = [
  { label: 'Sales', line: 'teal', color: LINE.teal, y: 4.3 },
  { label: 'Service', line: 'marigold', color: '#e09a00', y: 7.2 },
  { label: 'Phone line', line: 'rose', color: LINE.rose, y: 10.1, call: true },
];

export const DESKS: { name: string; x: number; load: number; numbers: number[]; look: Look }[] = [
  { name: 'Meera', x: 2.6, load: 4, numbers: [0], look: { style: 'bun', shirt: '#2f6fed', skin: '#c48a5e' } },
  { name: 'Rahul', x: 5.75, load: 9, numbers: [0, 1], look: { style: 'short', shirt: '#0f8b80', skin: '#a86c44' } },
  { name: 'Sana', x: 8.9, load: 11, numbers: [1, 2], look: { style: 'scarf', hair: '#7b4bb3', shirt: '#7b4bb3', skin: '#d3a077' } },
  { name: 'Dev', x: 12.05, load: 7, numbers: [2], look: { style: 'turban', hair: '#e5476d', shirt: '#33505a', skin: '#b97a50' } },
];

export const SEATS: Pt = [2.5, 6.1];
const FRONT = 3.05;
/** Where a number's line arrives at a desk: two lines to one desk run side by side */
const arrive = (number: number, rep: number) => DESKS[rep].x + (DESKS[rep].numbers.length === 1 ? 0 : DESKS[rep].numbers[0] === number ? -0.32 : 0.32);

/** The floor points from a number's door (or from where the lead is now) to a desk */
export function routeTo(number: number, rep: number, from: Pt[] | null = null): Pt[] {
  const x = arrive(number, rep), y = DOORS[number].y;
  if (!from) return [[0.5, y], [x, y], [x, FRONT + 0.35]];
  const [fx, fy] = from[0];
  const across = fy > 4 ? fy : FRONT + 0.75;
  return [[fx, fy], [fx, across], [x, across], [x, FRONT + 0.35]];
}

const PHONE = '<path d="M-12-13c-3 2-3 6 0 12s7 9 13 11c4 1 7 0 8-3 1-2 0-4-3-5l-3-1c-2-1-3 0-4 1-3-1-6-4-7-7 1-1 2-2 1-4l-1-3c-1-2-3-2-4-1z" fill="#fff" transform="translate(1 1)"/>';

export function floorScene(): string {
  const [W, D] = [14.4, 12.4];
  let s = room(W, D);
  // The lines, each from its door to the desks of its team
  s += onFloor(DOORS.map((d, n) => DESKS.map((k, r) => (k.numbers.includes(n) ? line([[0.1, d.y], [arrive(n, r), d.y], [arrive(n, r), FRONT]], d.color) : '')).join('')).join('')
    + words(166, 252, t('Queue'), 27, '#8ba5a3', 'font-weight="600"'));
  s += DOORS.map((d, n) => `<g data-door="${n}">${door(d.y, t(d.label), d.color, { ink: d.line === 'marigold' ? INK : '#fff', sign: 2.75 })}</g>`).join('');
  s += plant(0.7, 1.1) + plant(13.8, 1.2) + plant(13.7, 11.6, 0, 1.15);
  s += seats(1.1, 5.8, 3, '#2f6fed');
  // People behind their desks. The whole group is a button: a tap sends the person on a break.
  DESKS.forEach((k, i) => {
    const [bx, by] = at(k.x - 0.35, 1.25, 2.72);
    s += `<g data-rep="${i}" role="button" tabindex="0"><g class="who">${box(k.x - 0.75, 0.75, 0, 0.8, 0.16, 1.45, '#57797b')}${person(k.x - 0.35, 1.25, k.look)}</g>${desk(k.x - 1.05, 1.9, t(k.name))}`
      + `<g transform="translate(${bx.toFixed(1)} ${by.toFixed(1)})"><rect class="plate" x="-27" y="-21" width="54" height="42" rx="21" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`
      + `<rect class="clock" x="-27" y="-21" width="54" height="42" rx="21" pathLength="1" fill="none" stroke="${LINE.rose}" stroke-width="6"/>`
      + `<text class="num" y="9" text-anchor="middle" fill="${INK}">${k.load}</text></g></g>`;
  });
  const tpl = (id: string, color: string, inner?: string) => bubble(0, 0, 0, color, inner, `id="${id}"`);
  s += `<g id="tokens"></g><defs>${tpl('tpl-text', LINE.teal)}${tpl('tpl-call', LINE.rose, PHONE)}${tpl('tpl-done', '#1d8a4e', TICK)}</defs>`;
  return frame(s, { x: -442, y: -140, w: 946, h: 700 }, t('The floor of a business. Three doors stand for three business numbers, and painted lines lead from each door to the people who answer it.'));
}
