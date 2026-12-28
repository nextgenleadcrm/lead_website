/** The few facts that change without a change of design. */
export const SITE = {
  name: 'Lead Desk',
  /** Where the site will live (the owner chose it on 27 Dec 2026). Used in the sitemap and in link previews; public/robots.txt names it too. */
  url: 'https://leaddesk.knowvasystems.com',
  company: 'Knowva Systems',
  email: 'hello@knowvasystems.com',
  privacyEmail: 'privacy@knowvasystems.com',
  /** Digits with the country code, for a "Write on WhatsApp" button. Empty: the button is not shown. */
  whatsapp: '',
  app: 'https://leadcrm.knowvasystems.com',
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
