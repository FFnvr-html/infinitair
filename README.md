# Infinitair website

Astro + GSAP/ScrollTrigger + Lenis + inline SVG, built from the master build spec
(https://claude.ai/artifact/RmugUUupBQ63EyjgaT6Hko).

```
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
npm run og       # regenerate public/og.png
```

## Where things live

| What | File |
| --- | --- |
| Every open fact (phone, Viber, city, years, reply hours, coverage) and copy toggles | `src/config/site.ts` |
| Product range and spec values (placeholders until Guillermo signs off) | `src/data/products.ts` |
| Maintenance checklist items (Guillermo) | `src/pages/service.astro` (`checklist`) |
| Design tokens (palette, type scale) | `src/styles/global.css` |
| Logo mark: source PNG, traced SVG, paths used by `<LogoMark>` | `src/assets/brand/` |
| Favicon, touch icon, share image | `public/favicon.svg`; `npm run og` renders `og.png` and `apple-touch-icon.png` |
| Motion system "Pressure" | `src/scripts/motion.ts`, `src/scripts/airpath.ts` |
| Contact form logic, prefill map, routing | `src/scripts/contact-form.ts`, `src/pages/contact.astro` |
| Privacy Notice (draft, needs review) | `src/pages/privacy.astro` |

## Toggles (`features` in `src/config/site.ts`)

- `freeAssessment`: shows the free assessment band on Home and Service, the chip on Contact, and enables `?type=audit`. While off, `?type=audit` falls back to Maintenance plan.
- `showBrandsLine`: "We service Sollant and other major screw compressor brands." on Service.
- `showAccreditation`: vendor accreditation line on About (after incorporation).
- `specsSignedOff`: removes the "Draft figures, pending engineering sign-off" note under spec tables.

## Forms

Copy `.env.example` to `.env` and set two Formspree-compatible endpoints:
`PUBLIC_FORM_SALES` (quote, sizing, parts → Joseph) and `PUBLIC_FORM_SERVICE`
(maintenance, installation, assessment, breakdown → Guillermo). Add the shared CC inbox and the
auto-reply in each form's dashboard. With no endpoint set, the form logs the payload to the console
and shows the thank-you state (development only).

Spam: hidden honeypot (`_gotcha`) is always on. Set `PUBLIC_TURNSTILE_SITE_KEY` to render Cloudflare
Turnstile; the token still has to be verified server-side by whichever backend receives the form.

## Motion rules (from the spec)

- Reduced motion: GSAP and Lenis never load; all content is visible and static.
- Phones and touch: no pin, no tilt, no hover effects. The air-path becomes a plain stacked list.
- Only transform and opacity animate (plus SVG stroke offsets in the air-path diagram, paint only).
- Preloader runs once per browser, on Home only, under 1.5 s.

## Before launch

- Replace every `[bracket]` placeholder (search the repo for `[X]`, `[City]`, `[confirmed areas]`, `9XX`).
- Set `site` in `astro.config.mjs` and `public/robots.txt` once the domain is chosen.
- Swap `PhotoSlot` placeholders for Apertra photos.
- Run Lighthouse (mobile) on every page; 90+ is a launch blocker.
- Test the Viber button on a phone with Viber and on a PC without it.
