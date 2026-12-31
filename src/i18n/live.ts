/** For scripts in the browser. Import it first: it waits for the Hindi words, which an English page never loads. */
import { use } from './t.ts';
if (document.documentElement.lang.startsWith('hi')) use('hi', (await import('./hi-live.ts')).HI_LIVE);
export { language, t, tAll } from './t.ts';
