/** What a page needs to speak the visitor's language. In a page or component: const { t, to } = page(Astro); */
import { gaps, t as say, use, type Lang } from './t.ts';
import { HI } from './hi.ts';
import { HI_LIVE } from './hi-live.ts';

const ALL = { ...HI, ...HI_LIVE };
/** Every page is made once for each: no `lang` is English, at the address it always had */
export const both = () => [{ params: { lang: undefined } }, { params: { lang: 'hi' } }];

export function page({ url }: { url: URL }) {
  const lang: Lang = /^\/hi(\/|$)/.test(url.pathname) ? 'hi' : 'en';
  /** Runs something that makes texts by itself, such as a drawing. It must not wait for anything: pages are made side by side. */
  const within = <T>(make: () => T): T => {
    use(lang, ALL);
    try {
      const made = make();
      if (gaps.size) throw new Error(`No Hindi in src/i18n for: ${[...gaps].map((g) => JSON.stringify(g)).join(', ')}`);
      return made;
    } finally { use('en'); gaps.clear(); }
  };
  const bare = url.pathname.replace(/^\/hi(?=\/|$)/, '') || '/';
  return {
    lang, within, hi: lang === 'hi',
    t: (text: string, vars?: Record<string, string | number>) => within(() => say(text, vars)),
    /** The address of a page of this site, in this language */
    to: (href: string) => (lang === 'hi' ? `/hi${href}` : href),
    /** This page without its language, as in the list PAGES */
    here: bare.replace(/\/$/, '') || '/',
    /** This page in each language */
    in: { en: bare, hi: `/hi${bare}` } as Record<Lang, string>,
  };
}
