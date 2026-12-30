/** The few facts that change without a change of design. */
export const SITE = {
  name: 'Lead Desk',
  /** Where the site will live (the owner chose it on 27 Dec 2026). Used in the sitemap and in link previews; public/robots.txt names it too. */
  url: 'https://leaddesk.knowvasystems.com',
  company: 'Knowva Systems',
  email: 'hello@knowvasystems.com',
  privacyEmail: 'privacy@knowvasystems.com',
  /** Digits with the country code, for the "Chat with us" buttons (wa.me). Empty: the buttons are not shown. */
  whatsapp: '917827201296',
  app: 'https://leadcrm.knowvasystems.com',
  /** Visit counts. Empty: nothing is loaded from either service. Google Analytics 4 sets cookies; Cloudflare Web Analytics does not. */
  analytics: {
    /** Google Tag Manager container ID, e.g. GTM-XXXXXXX. Its tags (for example Google Analytics) are set in Google Tag Manager. */
    googleTagManagerId: 'GTM-M6GFNW6Q',
    /** Google Analytics 4 measurement ID, e.g. G-XXXXXXXXXX, when it is not run through Tag Manager. */
    googleId: '',
    /** Cloudflare Web Analytics token (the token from the site's beacon snippet). */
    cloudflareToken: 'c5f62abdc50b42d2b29d84537b5869f7',
  },
} as const;

import type { LineName } from './iso';

/** The pages, each with its own line. The menu, the directory board and the footer are made from this list. */
export const PAGES: { href: string; name: string; says: string; line: LineName }[] = [
  { href: '/how-it-works', name: 'How it works', says: 'Who gets each message, and why', line: 'teal' },
  { href: '/product', name: 'Product', says: 'Inbox, queue, appointments, reports', line: 'marigold' },
  { href: '/businesses', name: 'Who it’s for', says: 'Shops, clinics, institutes and more', line: 'blue' },
  { href: '/ai-assistant', name: 'AI assistant', says: 'Answers at night, and knows when to stop', line: 'rose' },
  { href: '/mobile-app', name: 'Mobile app', says: 'Leads in your team’s pocket', line: 'teal' },
  { href: '/security', name: 'Privacy and security', says: 'Who can see a customer’s details', line: 'blue' },
];
