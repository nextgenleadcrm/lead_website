import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE } from './src/lib/site.ts';

export default defineConfig({
  site: SITE.url,
  integrations: [sitemap({ filter: (page) => !page.includes('404'), i18n: { defaultLocale: 'en', locales: { en: 'en-IN', hi: 'hi-IN' } } })],
  devToolbar: { enabled: false },
});
