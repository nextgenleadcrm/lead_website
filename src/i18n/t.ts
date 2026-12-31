/** The words of the page in the visitor's language (docs/plans/39-website.md, section 11). The English text is the key:
    t('Book a demo'), and t('{name} is back.', { name }) with something filled in. Its Hindi is in hi.ts and hi-live.ts. */
export type Lang = 'en' | 'hi';
type Words = Record<string, string>;

let lang: Lang = 'en', words: Words = {};
/** English texts without a Hindi one. The build and the tests stop when there is any. */
export const gaps = new Set<string>();

export const use = (to: Lang, its: Words = {}) => { lang = to; words = its; };
export const language = () => lang;

export function t(text: string, vars: Record<string, string | number> = {}): string {
  if (lang !== 'en' && !(text in words)) gaps.add(text);
  return (lang === 'en' ? text : words[text] ?? text).replace(/\{(\w+)\}/g, (all, k) => (k in vars ? String(vars[k]) : all));
}
/** The same for a table of examples: every text in it that has a Hindi one. The rest, such as an id or a message in English, stays. */
export function tAll<T>(x: T): T {
  if (lang === 'en') return x;
  if (typeof x === 'string') return (words[x] ?? x) as T;
  if (Array.isArray(x)) return x.map(tAll) as T;
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === 'id' ? v : tAll(v)])) as T;
  return x;
}
