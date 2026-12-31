# Lead Desk website

The public site for every business that gets enquiries: shops, clinics, institutes, property, home services. The idea, the pages and what the site may say are in
[`docs/plans/39-website.md`](../docs/plans/39-website.md).

```bash
npm install
npm run dev        # http://localhost:8124
npm run build      # dist/: plain files for any web host
npm run preview    # http://localhost:5301, the built site
```

| To change | Go to |
| --- | --- |
| Address, email, WhatsApp number, the list of pages | `src/lib/site.ts` |
| The "Chat with us" buttons (open WhatsApp to the number above; hidden while the number is empty): the fixed one at the bottom right of every page | `src/components/ChatFloat.astro`, placed in `Base.astro` |
| The same button in the box above the footer | `src/components/WhatsAppButton.astro`, placed in `Footer.astro` |
| The WhatsApp-style mark both buttons use | `src/components/WhatsAppMark.astro` |
| Privacy policy and terms of use (`/privacy`, `/terms`): a copy of the app's text, change both when the wording changes | `src/pages/privacy.astro`, `src/pages/terms.astro`, layout `src/layouts/LegalPage.astro`; the source is `lead_webapp/src/i18n/en/legal.json` |
| The kinds of business: their numbers, sample chat and facts | `src/lib/businesses.ts` |
| Words | the page in `src/pages/`, or its component in `src/components/` |
| Colours, type, buttons | `src/styles/site.css` |
| The scenes | `src/lib/scenes.ts` and `src/lib/floor.ts` (home page), drawn with the kit in `src/lib/iso.ts` |
| The phone on `/mobile-app` | `src/lib/phone/`: people and messages in `data.ts`, what a tap does in `model.ts`, the screens in `view.ts`; styles in `src/components/Phone.astro` |
| Who gets a lead in the two demos | `src/lib/routing.ts`; keep it equal to crmservice's routing rules |

## English and Hindi

Every page is made twice from one file in `src/pages/[...lang]/`: `/product` and `/hi/product`. The English text stays in the page and is the key:

```astro
const { t, to } = page(Astro);
<a href={to('/demo')}>{t('Book a demo')}</a>
```

- **Changing or adding a text:** put its Hindi in `src/i18n/hi.ts`, or in `src/i18n/hi-live.ts` when a script in the browser writes it (the demos, both
  playgrounds, the form). A missing one stops the build and is named. With something filled in: `t('{name} is back.', { name })`.
- **Words of the app** follow the app's own Hindi, `lead_webapp/src/i18n/hi`.
- **Privacy policy and terms** are whole documents in `src/legal/`, one per language. Change both.
- **Pictures of the app** in Hindi: `npm run shots -- --hi`, `npm run shots:mobile -- <folder> --hi`, `npm run shots:preview -- hi`.
- The alerts on a locked phone stay in English, because the app sends them in English only.

```bash
npm test                               # also plays both playgrounds in Hindi and fails on any English left over
npm run check:hi                       # needs npm run dev; every Hindi page in Chrome at four sizes (about 25 s)
npm run check:phone -- --hi            # the phone, by every stop, in Hindi; check:ai takes --hi too
```

## The assistant on /ai-assistant

No AI runs on the page. The questions, the replies and where each message goes are in `src/lib/assistant.ts`, after the real guardrails (plan 21).
The fixed texts are crmservice's `AgentTexts`, word for word: **when they or the rules change there, change them here.** The taps are in
`src/lib/assistant-play.ts`, the look in `src/components/Assistant.astro`.

```bash
npm test                               # the rules of both playgrounds
npm run check:ai                       # needs npm run dev; every message, page and switch in Chrome at seven sizes (about 30 s)
```

## The phone on /mobile-app

It stands in a **playground**. The frame (sign board, court, tiles, full screen) is shared with `/ai-assistant`: `src/styles/court.css` and
`src/lib/court.ts`. The inside of the phones is `src/styles/phone.css`.

It is a copy of the mobile app with example data, not the app itself. **When a screen, a text or a rule of `lead_mobileapp` changes, change the
copy too.** Then:

```bash
npm test                               # the rules: what each tap does
npm run check:phone                    # needs npm run dev; does every "thing to try" in Chrome at five widths, by mouse, touch and keyboard (about 40 s)
```

## Pictures of the app

All of them show example data, never a customer's. Take them again after the look of an app changes.

```bash
npm run shots                          # web app; starts a test API and the web app on ports 8299 and 5290
npm run shots:mobile -- <folder>       # mobile app, from its web export (npx expo export --platform web in lead_mobileapp)
npm run shots:preview                  # the link-preview picture; needs npm run dev
```

They use the Chrome installed on this machine; set `CHROME_PATH` for another one. The mobile script blocks every address but its own.

## Rules

- No cookies, analytics or files from other sites. A tool that needs one also needs a change of `/security` and of the privacy policy. Exception, owner's request of 30 Dec 2026: Google Tag Manager (which loads Google Analytics) and Cloudflare Web Analytics, switched on by the IDs in `SITE.analytics` (`src/lib/site.ts`); a blank ID turns one off. Those two pages now describe them.
- No prices, customer names, user counts or certificates that the owner has not confirmed.
- Every page works with the keyboard, at 375 px wide, and with "reduce motion" on.

## Publishing

Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/pages.yml`). The custom domain is `public/CNAME`, which must match `SITE.url` in `src/lib/site.ts`. DNS: point the subdomain at GitHub Pages (a CNAME record to `nextgenleadcrm.github.io`), then turn on Enforce HTTPS under Settings → Pages.
