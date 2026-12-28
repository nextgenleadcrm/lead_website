# Lead Desk website

The public site for every business that gets enquiries: shops, clinics, institutes, property, home services. The idea, the pages and what the site may say are in
[`docs/plans/39-website.md`](../docs/plans/39-website.md).

```bash
npm install
npm run dev        # http://localhost:5300
npm run build      # dist/: plain files for any web host
npm run preview    # http://localhost:5301, the built site
```

| To change | Go to |
| --- | --- |
| Address, email, WhatsApp number, the list of pages | `src/lib/site.ts` |
| The kinds of business: their numbers, sample chat and facts | `src/lib/businesses.ts` |
| Words | the page in `src/pages/`, or its component in `src/components/` |
| Colours, type, buttons | `src/styles/site.css` |
| The scenes | `src/lib/scenes.ts` and `src/lib/floor.ts` (home page), drawn with the kit in `src/lib/iso.ts` |
| The phone on `/mobile-app` | `src/lib/phone/`: people and messages in `data.ts`, what a tap does in `model.ts`, the screens in `view.ts`; styles in `src/components/Phone.astro` |
| Who gets a lead in the two demos | `src/lib/routing.ts`; keep it equal to crmservice's routing rules |

## The phone on /mobile-app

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

- No cookies, analytics or files from other sites. A tool that needs one also needs a change of `/security` and of the privacy policy.
- No prices, customer names, user counts or certificates that the owner has not confirmed.
- Every page works with the keyboard, at 375 px wide, and with "reduce motion" on.
