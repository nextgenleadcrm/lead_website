/**
 * The drawing kit of every scene on the site. A scene is a small office floor seen from above, drawn as SVG when the site is
 * built. Positions are in floor units: x runs to the lower right, y to the lower left, z is up.
 */
export const U = 40;
const C = 0.866, S = 0.5;

export const at = (x: number, y: number, z = 0): [number, number] => [(x - y) * C * U, ((x + y) * S - z) * U];
const n = (v: number) => Math.round(v * 10) / 10;
const pts = (list: [number, number, number?][]) => list.map(([x, y, z]) => at(x, y, z ?? 0).map(n).join(',')).join(' ');

export const INK = '#07343a';
export const LINE = { teal: '#0f8b80', marigold: '#ffb81c', rose: '#e5476d', blue: '#2f6fed' } as const;
export type LineName = keyof typeof LINE;

/** Lighter (amount > 0) or darker (amount < 0) */
export function shade(hex: string, amount: number): string {
  const v = parseInt(hex.slice(1), 16);
  const to = amount > 0 ? 255 : 0, a = Math.abs(amount);
  const part = (s: number) => Math.round(((v >> s) & 255) * (1 - a) + to * a).toString(16).padStart(2, '0');
  return `#${part(16)}${part(8)}${part(0)}`;
}

const poly = (list: [number, number, number?][], fill: string, extra = '') => `<polygon points="${pts(list)}" fill="${fill}" ${extra}/>`;

/** A block. The top is lightest and the right side darkest, as if the light came from the left. */
export function box(x: number, y: number, z: number, w: number, d: number, h: number, color: string, top?: string): string {
  return poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], shade(color, -0.08))
    + poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], shade(color, -0.2))
    + poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top ?? shade(color, 0.12));
}

/** Things drawn flat on the floor, or on the left or right wall, in the plane's own coordinates (in pixels, U to a unit) */
export const onFloor = (inner: string) => `<g transform="matrix(${C} ${S} ${-C} ${S} 0 0)">${inner}</g>`;
/** Left wall (x = 0): right is towards the back corner. Starts at (0, y, z). */
export function onLeft(y: number, z: number, inner: string): string {
  const [ox, oy] = at(0, y, z);
  return `<g transform="matrix(${C} ${-S} 0 1 ${n(ox)} ${n(oy)})">${inner}</g>`;
}
/** Right wall, or any face that looks to the lower left (y fixed): right is away from the back corner. Starts at (x, y, z). */
export function onRight(x: number, y: number, z: number, inner: string): string {
  const [ox, oy] = at(x, y, z);
  return `<g transform="matrix(${C} ${S} 0 1 ${n(ox)} ${n(oy)})">${inner}</g>`;
}

export interface RoomLook { floor?: string; tile?: string; wall?: string; dado?: string; height?: number }

/** The floor with its tiles and the two back walls, painted half-way up */
export function room(w: number, d: number, look: RoomLook = {}): string {
  const { floor = '#fbfdfc', tile = '#e3ecea', wall = '#ffffff', dado = '#bfdfd9', height: h = 3 } = look;
  let tiles = '';
  for (let i = 1; i < w; i++) tiles += `M${i * U} 0V${d * U}`;
  for (let i = 1; i < d; i++) tiles += `M0 ${i * U}H${w * U}`;
  const t = 0.3;
  return poly([[-t, d, 0], [w, d, 0], [w, d, -0.35], [-t, d, -0.35]], shade(floor, -0.14))
    + poly([[w, -t, 0], [w, d, 0], [w, d, -0.35], [w, -t, -0.35]], shade(floor, -0.22))
    + poly([[0, 0], [w, 0], [w, d], [0, d]], floor)
    + onFloor(`<path d="${tiles}" stroke="${tile}" stroke-width="1.5" fill="none"/>`)
    + poly([[0, 0, 0], [0, d, 0], [0, d, h], [0, 0, h]], shade(wall, -0.03)) + poly([[0, 0, 0], [0, d, 0], [0, d, h * 0.42], [0, 0, h * 0.42]], dado)
    + poly([[0, 0, 0], [w, 0, 0], [w, 0, h], [0, 0, h]], shade(wall, -0.07)) + poly([[0, 0, 0], [w, 0, 0], [w, 0, h * 0.42], [0, 0, h * 0.42]], shade(dado, -0.08))
    + poly([[0, 0, h], [0, d, h], [-t, d, h], [-t, -t, h]], shade(dado, -0.18)) + poly([[0, 0, h], [w, 0, h], [w, -t, h], [-t, -t, h]], shade(dado, -0.18))
    + poly([[0, d, 0], [-t, d, 0], [-t, d, h], [0, d, h]], shade(dado, -0.28)) + poly([[w, 0, 0], [w, -t, 0], [w, -t, h], [w, 0, h]], shade(dado, -0.32));
}

/** A path along floor points with round corners, in the floor plane's pixels */
export function track(points: [number, number][], r = 0.6): string {
  const p = points.map(([x, y]) => [x * U, y * U]);
  let d = `M${n(p[0][0])} ${n(p[0][1])}`;
  for (let i = 1; i < p.length; i++) {
    const [x, y] = p[i];
    if (i === p.length - 1) { d += `L${n(x)} ${n(y)}`; break; }
    const cut = (a: number[], b: number[]) => {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(r * U, len / 2) / len;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    };
    const a = cut(p[i], p[i - 1]), b = cut(p[i], p[i + 1]);
    d += `L${n(a[0])} ${n(a[1])}Q${n(x)} ${n(y)} ${n(b[0])} ${n(b[1])}`;
  }
  return d;
}

/** A painted line on the floor */
export const line = (points: [number, number][], color: string, o: { id?: string; width?: number; dash?: string; r?: number } = {}) =>
  `<path ${o.id ? `id="${o.id}"` : ''} class="painted" pathLength="1" d="${track(points, o.r)}" fill="none" stroke="${color}" stroke-width="${o.width ?? 11}" stroke-linejoin="round" stroke-linecap="round" ${o.dash ? `stroke-dasharray="${o.dash}"` : ''}/>`;

/** Words painted on the floor or a wall. Put inside onFloor, onLeft or onRight. */
export const words = (x: number, y: number, text: string, size: number, color: string, o = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" ${o}>${text}</text>`;

/** A door in the left wall with a sign over it in the number's colour */
export function door(y: number, label: string, color: string, o: { width?: number; ink?: string; sign?: number } = {}): string {
  const w = (o.width ?? 1.5) * U, sw = (o.sign ?? 2.5) * U, ink = o.ink ?? '#ffffff';
  return onLeft(y, 0, `<rect x="${-w / 2 - 5}" y="${-2 * U - 5}" width="${w + 10}" height="${2 * U + 5}" fill="${shade(color, -0.25)}"/>`
    + `<rect x="${-w / 2}" y="${-2 * U}" width="${w}" height="${2 * U}" fill="${shade(color, 0.55)}"/><rect x="${-w / 2}" y="${-2 * U}" width="${w * 0.5}" height="${2 * U}" fill="${shade(color, 0.7)}"/>`
    + `<rect x="${-sw / 2}" y="${-2.86 * U}" width="${sw}" height="${0.74 * U}" rx="4" fill="${color}"/>`
    + words(0, -2.35 * U, label, 20, ink, 'text-anchor="middle" font-weight="650" class="narrow"'));
}

export interface Look { skin?: string; hair?: string; shirt?: string; style?: 'short' | 'bun' | 'long' | 'scarf' | 'turban' | 'bald'; coat?: boolean; scale?: number }

/** A person, front view, standing at a floor point (hidden behind a desk from the waist down when drawn before it) */
export function person(x: number, y: number, look: Look = {}, z = 0): string {
  const { skin = '#b97a50', hair = '#2a1c18', shirt = LINE.teal, style = 'short', coat = false, scale = 1 } = look;
  const [px, py] = at(x, y, z);
  const back = style === 'long' ? `<path d="M-12-62c0-10 5-15 12-15s12 5 12 15v17h-24z" fill="${hair}"/>`
    : style === 'bun' ? `<circle cx="7" cy="-77" r="6" fill="${hair}"/>`
      : style === 'scarf' ? `<path d="M-13-62c0-10 5-16 13-16s13 6 13 16l4 19h-34z" fill="${hair}"/>` : '';
  const top = style === 'turban' ? `<path d="M-13-65c-1-12 6-16 13-16s14 4 13 16c-8-5-18-5-26 0z" fill="${hair}"/>`
    : style === 'scarf' ? `<path d="M-10-62c0-8 4-12 10-12s10 4 10 12c-6-5-14-5-20 0z" fill="${hair}"/>`
      : style === 'bald' ? '' : `<path d="M-11-62c-1-10 4-15 11-15s12 5 11 15c-3-5-6-7-11-7s-8 2-11 7z" fill="${hair}"/>`;
  const body = coat
    ? `<path d="M-16 0v-32c0-9 6-14 16-14s16 5 16 14v32z" fill="#ffffff"/><path d="M-6-46l6 14 6-14z" fill="${shirt}"/><path d="M0-32v32" stroke="#c9d8d5" stroke-width="1.5"/><path d="M-8-44c-2 14 3 16 5 18M8-44c1 8 0 10-2 14" stroke="${INK}" stroke-width="1.8" fill="none"/>`
    : `<path d="M-15 0v-32c0-9 5-14 15-14s15 5 15 14v32z" fill="${shirt}"/><path d="M-5-46l5 8 5-8z" fill="${shade(skin, -0.1)}"/>`;
  return `<g transform="translate(${n(px)} ${n(py)}) scale(${scale})"><ellipse rx="19" ry="8" fill="${INK}" opacity=".13"/>${back}${body}`
    + `<rect x="-4" y="-51" width="8" height="8" fill="${shade(skin, -0.12)}"/><circle cy="-61" r="10.5" fill="${skin}"/>${top}</g>`;
}

/** A desk that faces the room, with a screen on it. The name plate goes on its front. */
export function desk(x: number, y: number, name = '', o: { color?: string; w?: number; screen?: string; plate?: string } = {}): string {
  const { color = '#ffffff', w = 2.1, screen = '#8fd3ca', plate = INK } = o;
  const z = 0.95, top = box(x, y, 0, w, 0.95, z, color);
  const pc = box(x + w - 0.8, y + 0.36, z, 0.62, 0.06, 0.5, INK) + poly([[x + w - 0.74, y + 0.42, z + 0.06], [x + w - 0.24, y + 0.42, z + 0.06], [x + w - 0.24, y + 0.42, z + 0.44], [x + w - 0.74, y + 0.42, z + 0.44]], screen);
  return top + pc + (name ? onRight(x + w / 2, y + 0.95, z, words(0, 26, name, 21, plate, 'text-anchor="middle" font-weight="600" class="narrow"')) : '');
}

export function plant(x: number, y: number, z = 0, s = 1): string {
  const [px, py] = at(x, y, z);
  return `<g transform="translate(${n(px)} ${n(py)}) scale(${s})"><ellipse rx="15" ry="6" fill="${INK}" opacity=".12"/><path d="M0-14c-3-14-15-20-21-18 0 10 9 18 21 18zM0-14c3-18 14-25 22-23 0 13-10 22-22 23zM0-14c-4-16 0-30 4-34 7 9 5 25-4 34z" fill="#2f8f63"/><path d="M0-14c3-18 14-25 22-23 0 13-10 22-22 23z" fill="#3fa877"/><path d="M-10-16h20l-3 16H-7z" fill="#d9793f"/><path d="M-10-16h20l-1 5H-9z" fill="#c0642e"/></g>`;
}

/** A row of waiting-room seats along x */
export function seats(x: number, y: number, count: number, color: string = LINE.blue): string {
  let s = box(x, y, 0.42, count * 0.95, 0.12, 0.08, '#9fb4b1');
  for (let i = 0; i < count; i++) {
    const a = x + i * 0.95 + 0.06;
    s += box(a, y - 0.12, 0.5, 0.83, 0.12, 0.7, color) + box(a, y, 0.5, 0.83, 0.75, 0.12, color);
  }
  return s;
}

export function bed(x: number, y: number, blanket: string = LINE.teal): string {
  return box(x, y, 0.4, 3, 1.35, 0.14, '#9fb4b1') + box(x, y, 0.54, 3, 1.35, 0.26, '#ffffff') + box(x + 1.05, y - 0.01, 0.56, 1.96, 1.37, 0.28, shade(blanket, 0.35))
    + box(x + 0.15, y + 0.3, 0.8, 0.6, 0.75, 0.14, '#ffffff') + box(x - 0.08, y, 0.2, 0.08, 1.35, 1.15, '#7f9a96') + box(x + 3, y, 0.2, 0.08, 1.35, 0.85, '#7f9a96');
}

export function cabinet(x: number, y: number, color: string, o: { h?: number; w?: number; drawers?: number } = {}): string {
  const { h = 2.1, w = 1.1, drawers = 4 } = o;
  let s = box(x, y, 0, w, 0.9, h, color);
  const step = (h * U - 8) / drawers;
  s += onRight(x, y + 0.9, h, Array.from({ length: drawers }, (_, i) => `<rect x="5" y="${n(6 + i * step)}" width="${n(w * U - 10)}" height="${n(step - 5)}" rx="2" fill="${shade(color, 0.1)}"/><rect x="${n(w * U / 2 - 6)}" y="${n(6 + i * step + step / 2 - 5)}" width="12" height="4" rx="2" fill="${shade(color, -0.4)}"/>`).join(''));
  return s;
}

/** A phone standing on the floor as tall as a person, its screen to the lower left */
export function phone(x: number, y: number, screen: string, o: { w?: number; h?: number; color?: string } = {}): string {
  const { w = 2.6, h = 5, color = INK } = o;
  return box(x, y, 0, w, 0.32, h, color) + onRight(x, y + 0.32, h, `<rect x="5" y="6" width="${n(w * U - 10)}" height="${n(h * U - 12)}" rx="9" fill="#ffffff"/>${screen}`);
}

/** A speech bubble that floats over a floor point, upright */
export function bubble(x: number, y: number, z: number, color: string, inner = '<path d="M-15-8h30M-15 2h19" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>', o = ''): string {
  const [px, py] = at(x, y, z);
  return `<g transform="translate(${n(px)} ${n(py)})" ${o}><path d="M-20-20h40a8 8 0 0 1 8 8v18a8 8 0 0 1-8 8H-4l-11 10V14h-5a8 8 0 0 1-8-8v-18a8 8 0 0 1 8-8z" fill="${color}"/>${inner}</g>`;
}

export const TICK = '<path d="M-10-3l7 7 13-14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';

/** The picture: a viewBox around the given floor area, with room for the walls and what floats above them */
export function frame(inner: string, area: { x: number; y: number; w: number; h: number }, title: string, cls = ''): string {
  return `<svg class="scene ${cls}" viewBox="${area.x} ${area.y} ${area.w} ${area.h}" role="img" aria-label="${title}">${inner}</svg>`;
}
