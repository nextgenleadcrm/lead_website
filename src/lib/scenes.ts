/** The scenes of the inner pages, each built from the same kit (iso.ts). */
import { t } from '../i18n/t.ts';
import type { Look } from './iso';
import { at, box, bubble, cabinet, desk, door, frame, INK, LINE, line, onFloor, onLeft, onRight, person, phone, plant, room, seats, shade, TICK, words } from './iso';

const view = (w: number, d: number, up = 150) => ({ x: Math.round(at(0, d)[0]) - 26, y: -up, w: Math.round(at(w, 0)[0] - at(0, d)[0]) + 48, h: Math.round(at(w, d)[1]) + up + 34 });
/** One person alone, for lists */
export const figure = (look: Look) => frame(person(0, 0, look), { x: -30, y: -86, w: 60, h: 96 }, '').replace('role="img" aria-label=""', 'aria-hidden="true"');
const ASK = '<text y="7" text-anchor="middle" font-size="26" font-weight="700" fill="#fff">?</text>';

/** How it works: one door, one line that forks to a team, and one person who gets it */
export function teamScene(): string {
  const [W, D] = [11, 9];
  return frame(room(W, D)
    + onFloor(line([[0.1, 6.4], [2.2, 6.4], [2.2, 3.1]], '#a8cfca') + line([[2.2, 6.4], [8.8, 6.4], [8.8, 3.1]], '#a8cfca') + line([[0.1, 6.4], [5.5, 6.4], [5.5, 3.1]], LINE.teal, { width: 15 }))
    + door(6.4, t('Sales'), LINE.teal, { sign: 2.75 }) + plant(0.7, 1) + plant(10.4, 8.3)
    + person(1.9, 1.3, { style: 'bun', shirt: '#2f6fed', skin: '#c48a5e' }) + desk(1.15, 1.9, t('Meera'))
    + person(5.2, 1.3, { shirt: LINE.teal, skin: '#a86c44' }) + desk(4.45, 1.9, t('Rahul'))
    + person(8.5, 1.3, { style: 'turban', hair: LINE.rose, shirt: '#33505a' }) + desk(7.75, 1.9, t('Dev'))
    + bubble(5.5, 4.1, 0.75, LINE.teal) + bubble(5.2, 1.3, 2.75, '#1d8a4e', TICK), view(W, D), t('A painted line leads from the Sales door to three desks. One message goes to the desk in the middle.'));
}

/** Four building fronts and a van: the businesses of BUSINESSES, each in a group that can be clicked (data-b), with a message over the chosen one (data-mark) */
export function streetScene(): string {
  const [W, D] = [18.6, 9.4];
  const front = (x: number, y: number, z: number, inner: string) => onRight(x, y, z, inner);
  const side = (x: number, y: number, z: number, inner: string) => `<g transform="matrix(.866 -.5 0 1 ${at(x, y, z).join(' ')})">${inner}</g>`;
  const pane = (x: number, y: number, w: number, h: number, c = '#9fd6dd') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/>`;
  const rows = (cols: number, n: number, w: number, step: number, c?: string) => Array.from({ length: cols * n }, (_, i) => pane(14 + (i % cols) * w, 16 + Math.floor(i / cols) * step, w - 13, step - 20, c)).join('');
  const doorway = (mid: number, c: string) => `<rect x="${mid - 24}" y="-62" width="48" height="62" fill="${c}"/>${pane(mid - 19, -56, 18, 56, '#c3ebe5')}${pane(mid + 1, -56, 18, 56, '#dff4f0')}`;
  const sign = (w: number, text: string, c: string, ink = '#fff') => `<rect x="4" y="0" width="${w * 40 - 8}" height="34" rx="4" fill="${c}"/>${words(w * 20, 24, text, 23, ink, 'text-anchor="middle" font-weight="660"')}`;
  const house = (id: string, x: number, w: number, d: number, h: number, wall: string, name: string, c: string, inner: string, ink?: string) => `<g data-b="${id}">${box(x, 5.4 - d, 0, w, d, h, wall)}`
    + `${front(x, 5.4, h - 0.3, sign(w, name, c, ink))}${inner}</g>`;
  const y = 5.4;
  return frame(`<polygon points="${[[0, 0], [W, 0], [W, D], [0, D]].map(([a, b]) => at(a, b).join(',')).join(' ')}" fill="#dcebe5"/>`
    + onFloor(`<rect x="0" y="${7.1 * 40}" width="${W * 40}" height="${1.6 * 40}" fill="#b9c9c8"/><path d="M0 ${7.9 * 40}H${W * 40}" stroke="#fff" stroke-width="4" stroke-dasharray="26 20"/>`
      + line([[0.3, 6.4], [W - 0.2, 6.4]], LINE.marigold, { width: 12 }))
    + house('institute', 0.7, 3.9, 3.6, 5.6, '#eef3fc', t('Institute'), LINE.blue, front(0.7, y, 5.6 - 1.25, rows(4, 2, 36, 62)) + side(4.6, y, 5.6 - 0.5, rows(3, 3, 44, 62)) + front(0.7, y, 0, doorway(78, INK)))
    + house('clinic', 5.2, 3.9, 3.6, 4.3, '#f4faf8', t('Clinic'), LINE.teal, front(5.2, y, 4.3 - 1.2, rows(4, 1, 36, 58)) + side(9.1, y, 4.3 - 0.5, rows(3, 2, 44, 62)) + front(5.2, y, 0, doorway(78, INK))
      + front(8.1, y, 1.55, `<rect width="34" height="34" rx="5" fill="${LINE.teal}"/><path d="M13 6h8v7h7v8h-7v7h-8v-7H6v-8h7z" fill="#fff"/>`))
    + house('shop', 9.7, 4.3, 3.6, 3, '#fff6e2', t('Showroom'), LINE.marigold, front(9.7, y, 1.85, `${pane(12, 0, 78, 62, '#c9ecef')}<path d="M24 50v-13q0-6 6-6h42q6 0 6 6v13z" fill="${LINE.rose}"/><path d="M20 40h8v14h-8zM74 40h8v14h-8z" fill="${shade(LINE.rose, -0.15)}"/>`)
      + front(9.7, y, 0, doorway(130, INK)) + side(14, y, 3 - 0.6, pane(16, 0, 110, 62, '#c9ecef')), INK)
    + house('property', 14.6, 3.4, 3.6, 4.9, '#fdeef2', t('Homes'), LINE.rose, front(14.6, y, 4.9 - 1.25, rows(3, 1, 41, 60)) + side(18, y, 4.9 - 0.5, rows(3, 3, 44, 58)) + front(14.6, y, 1.9, `${pane(12, 8, 44, 40, '#fff')}<path d="M20 32l14-12 14 12v12H20z" fill="${LINE.rose}"/>`) + front(14.6, y, 0, doorway(94, INK)))
    + `<g data-b="service">${box(6.4, 7.45, 0.25, 3, 1, 1.25, '#ffffff')}${front(6.4, 8.45, 1.5, `<rect x="74" y="7" width="38" height="18" rx="3" fill="#9fd6dd"/>${words(8, 25, t('Repairs'), 19, LINE.teal, 'font-weight="700"')}<rect x="0" y="33" width="120" height="6" fill="${LINE.teal}"/><circle cx="24" cy="52" r="9" fill="${INK}"/><circle cx="96" cy="52" r="9" fill="${INK}"/>`)}</g>`
    + plant(4.9, 5.9, 0, 1.1) + plant(14.2, 5.9, 0, 1.1) + plant(0.5, 8.9, 0, 1.2)
    + person(11.6, 6.9, { style: 'long', shirt: LINE.blue, skin: '#c48a5e' }) + person(3.3, 9, { style: 'turban', hair: LINE.marigold, shirt: '#33505a' })
    + ([['institute', 2.6, 3.6, 6.7, LINE.blue], ['clinic', 7.1, 3.6, 5.4, LINE.teal], ['shop', 11.8, 3.6, 4.1, LINE.rose], ['property', 16.3, 3.6, 6, LINE.rose], ['service', 7.9, 8, 2.6, LINE.teal]] as const)
      .map(([id, x, by, z, c]) => `<g data-mark="${id}"><g transform="translate(${at(x, by, z).map((v) => v.toFixed(1)).join(' ')}) scale(1.5)">${bubble(0, 0, 0, c)}</g></g>`).join(''),
  { x: -345, y: -235, w: 1010, h: 770 }, t('A street with an institute, a clinic, a showroom, a property office and a repair van, joined by one painted line'), 'street');
}

/** A day at the desk: one shop front. The windows and the lamp follow the hour (classes win and w0 to w4). */
export function frontScene(): string {
  const [W, D] = [10.6, 8.6];
  const win = (i: number, x: number, y: number, w: number, h: number) => `<rect class="win w${i}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
  return frame(`<polygon points="${[[0, 0], [W, 0], [W, D], [0, D]].map(([x, y]) => at(x, y).join(',')).join(' ')}" fill="#dcebe5"/>`
    + onFloor(`<rect x="0" y="${7 * 40}" width="${W * 40}" height="${1.6 * 40}" fill="#b9c9c8"/><path d="M0 ${7.8 * 40}H${W * 40}" stroke="#fff" stroke-width="4" stroke-dasharray="26 20"/>` + line([[W - 0.1, 6.3], [4.9, 6.3], [4.9, 5.4]], LINE.marigold, { width: 14 }))
    + box(1.4, 1.2, 0, 6.8, 4, 4.9, '#f7faf9')
    + onRight(1.4, 5.2, 4.6, [0, 1, 2, 3].map((i) => win((i * 2) % 5, 20 + i * 62, 0, 46, 56)).join(''))
    + onRight(1.4, 5.2, 2.95, `<rect x="6" y="0" width="260" height="42" rx="5" fill="${INK}"/>${words(136, 30, t('Your business'), 30, '#fff', 'text-anchor="middle" font-weight="660"')}`)
    + onRight(1.4, 5.2, 1.65, `${win(0, 18, 0, 84, 58)}${win(2, 176, 0, 82, 58)}<rect x="112" y="-6" width="56" height="72" fill="${INK}"/><rect x="117" y="-1" width="22" height="67" fill="#9fdcd3"/><rect x="141" y="-1" width="22" height="67" fill="#c3ebe5"/>`)
    + `<g transform="matrix(.866 -.5 0 1 ${at(8.2, 5.2, 4.6).join(' ')})">${win(3, 18, 0, 50, 56)}${win(1, 88, 0, 50, 56)}${win(2, 18, 112, 120, 58)}</g>`
    + plant(0.8, 5.8, 0, 1.2) + plant(8.9, 5.4, 0, 1.2)
    + box(9.6, 6.5, 0, 0.12, 0.12, 3.1, '#57797b') + `<circle class="win w0" cx="${at(9.66, 6.56)[0].toFixed(1)}" cy="${at(9.66, 6.56, 3.25)[1].toFixed(1)}" r="13"/>`
    + person(6.2, 6.6, { style: 'long', shirt: LINE.rose, skin: '#c48a5e' }) + person(2.2, 7.6, { style: 'short', shirt: LINE.blue, skin: '#a86c44' }),
  { x: -330, y: -215, w: 730, h: 640 }, t('The front of a business with lit windows, a street lamp and a painted line that leads to its door'));
}

/** AI assistant: one lamp and one screen on at night */
export function nightScene(): string {
  const [W, D] = [9, 8];
  const [lx, ly] = at(4.6, 3.6);
  return frame(room(W, D, { floor: '#12444c', tile: '#1a525b', wall: '#0d3b43', dado: '#15525a' })
    + onRight(5.6, 0, 2.5, '<rect width="92" height="62" fill="#0a2a3c" stroke="#2a6a72" stroke-width="5"/><path d="M46 0v62" stroke="#2a6a72" stroke-width="4"/><circle cx="68" cy="20" r="10" fill="#ffe9b0"/><circle cx="18" cy="16" r="2" fill="#fff"/><circle cx="32" cy="38" r="1.6" fill="#fff"/><circle cx="82" cy="46" r="1.6" fill="#fff"/>')
    + `<ellipse cx="${lx}" cy="${ly - 4}" rx="190" ry="98" fill="#ffd36b" opacity=".16"/>`
    + onFloor(line([[0.1, 5.6], [4.4, 5.6], [4.4, 3.5]], LINE.rose, { width: 13 })) + door(5.6, t('Enquiries'), LINE.rose, { sign: 2.3 })
    + box(4.05, 0.9, 0, 0.8, 0.16, 1.45, '#3f6a70') + desk(3.4, 2.1, t('Night desk'), { color: '#1f5a62', plate: '#fff', screen: '#ffd36b', w: 2.4 })
    + seats(5.8, 6.4, 3, '#2a5f86') + plant(8.4, 0.8)
    + bubble(4.4, 4.4, 0.7, LINE.rose, ASK) + bubble(5.3, 2.1, 2.35, LINE.marigold, `<path d="M-15-8h30M-15 2h19" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`), view(W, D), t('An empty desk at night. A lamp and a screen are on, and a message arrives at the desk.'));
}

/** Mobile app: a phone as tall as the team */
export function phoneScene(): string {
  const [W, D] = [9.5, 8.5];
  const row = (y: number, c: string, name: string, w: number) => `<circle cx="27" cy="${y}" r="11" fill="${shade(c, 0.6)}"/><text x="27" y="${y + 5}" font-size="12" font-weight="650" text-anchor="middle" fill="${shade(c, -0.25)}">${name[0]}</text><rect x="46" y="${y - 9}" width="${w}" height="7" rx="3.500" fill="#33505a"/><rect x="46" y="${y + 4}" width="${w - 14}" height="6" rx="3" fill="#c2d1ce"/>`;
  const screen = `<path d="M5 15a9 9 0 0 1 9-9h95a9 9 0 0 1 9 9v27H5z" fill="${LINE.teal}"/>${words(17, 32, t('My leads'), 18, '#fff', 'font-weight="650"')}`
    + row(66, LINE.rose, t('Ravi'), 58) + row(100, LINE.blue, t('Fatima'), 48) + row(134, LINE.marigold, t('Meena'), 56) + row(168, LINE.teal, t('Arjun'), 44);
  return frame(room(W, D) + plant(8.9, 0.9) + onFloor(line([[W, 6.2], [4.4, 6.2], [4.4, 3.4]], LINE.teal, { width: 14 }))
    + phone(3.1, 2.3, screen, { w: 3.1, h: 5.4 })
    + person(1.5, 4.9, { style: 'bun', shirt: '#2f6fed', skin: '#c48a5e' }) + person(6.2, 4.4, { style: 'short', shirt: LINE.marigold, skin: '#a86c44' }) + person(2.9, 6.9, { style: 'scarf', hair: '#7b4bb3', shirt: '#7b4bb3', skin: '#d3a077' })
    + bubble(6.2, 4.4, 2.6, LINE.rose) + bubble(1.5, 4.9, 2.6, '#1d8a4e', TICK), { ...view(W, D, 190) }, t('A phone as tall as a person shows a list of leads. Three members of the team stand around it.'));
}

/** Privacy and security: the records room. One cabinet is open to one person. */
export function recordsScene(): string {
  const [W, D] = [10.5, 8.5];
  const row = Array.from({ length: 6 }, (_, i) => cabinet(1.2 + i * 1.35, 0.5, i === 3 ? LINE.blue : '#a9c1c4')).join('');
  return frame(room(W, D, { dado: '#bcd0ee' }) + onFloor(line([[0.1, 5.6], [5.8, 5.6], [5.8, 2]], LINE.blue, { width: 13 }))
    + door(5.6, t('Records'), LINE.blue, { sign: 2 }) + row
    + onLeft(2.4, 2.05, `<rect x="-20" y="0" width="40" height="34" rx="6" fill="${INK}"/><path d="M-11 0v-9a11 11 0 0 1 22 0v9" fill="none" stroke="${INK}" stroke-width="6"/><circle cy="14" r="5" fill="${LINE.marigold}"/><path d="M0 14v11" stroke="${LINE.marigold}" stroke-width="4"/>`)
    + person(5.8, 3.4, { style: 'long', shirt: LINE.blue, skin: '#c48a5e' }) + person(2, 6.7, { style: 'short', shirt: '#7c9497', skin: '#a86c44' }) + plant(9.8, 7.6), view(W, D), t('A records room with six cabinets. The blue line leads one person to the one blue cabinet.'));
}

/** Book a demo: the reception */
export function receptionScene(): string {
  const [W, D] = [9.5, 8.5];
  return frame(room(W, D) + onFloor(line([[W, 6.4], [4.4, 6.4], [4.4, 3.6]], LINE.marigold, { width: 14 }))
    + onRight(1.7, 0, 2.6, `<rect width="230" height="40" rx="5" fill="${INK}"/>${words(115, 28, t('Reception'), 27, '#fff', 'text-anchor="middle" font-weight="650"')}`)
    + person(2.9, 1.3, { style: 'bun', shirt: LINE.teal, skin: '#c48a5e' }) + person(5.3, 1.3, { style: 'turban', hair: LINE.marigold, shirt: '#33505a' })
    + box(1.6, 2, 0, 5.4, 1, 1.05, '#ffffff', '#cfe5e0') + box(1.6, 3, 0, 5.4, 0.06, 0.18, LINE.teal)
    + person(4.4, 4.6, { style: 'short', shirt: LINE.rose, skin: '#a86c44' }) + seats(0.9, 6.2, 2) + plant(0.6, 0.8) + plant(8.8, 0.9), view(W, D), t('A reception with two people behind the counter. A marigold line leads a visitor to it.'));
}

/** 404: the line stops */
export function deadEndScene(): string {
  const [W, D] = [11, 6];
  return frame(room(W, D) + onFloor(line([[W, 3.4], [4.6, 3.4]], LINE.rose, { width: 15 }) + `<circle cx="184" cy="136" r="13" fill="${LINE.rose}"/>`)
    + person(3.3, 3.4, { shirt: LINE.marigold, skin: '#a86c44' }) + bubble(3.3, 3.4, 2.65, INK, ASK) + plant(0.8, 5.2) + seats(6.6, 0.7, 3), view(W, D), t('A painted line that ends in the middle of an empty corridor. A visitor stands at its end.'));
}
