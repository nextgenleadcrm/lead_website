/** The pictures of the app: src/assets/shots, and the same ones in Hindi in src/assets/shots/hi */
import type { ImageMetadata } from 'astro';
import type { Lang } from './t.ts';
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/shots/**/*.png', { eager: true });
export function shot(name: string, lang: Lang): ImageMetadata {
  const file = files[`../assets/shots/${lang === 'hi' ? 'hi/' : ''}${name}.png`];
  if (!file) throw new Error(`No picture ${name} for ${lang}: npm run shots${lang === 'hi' ? ' -- --hi' : ''}`);
  return file.default;
}
