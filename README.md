# M.V.TECHNICS — website redesign

Modern rebuild of [mvtechnics.in](https://mvtechnics.in) with **Next.js 16 (App Router)**, **Tailwind CSS v4** and **Motion** (framer-motion successor). All original content, products, images and contact details are preserved; only the design and technology changed.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
npm run lint
```

## Project structure

```
src/
  app/                      # routes (App Router)
    page.tsx                # Home
    about-us/               # About, vision, mission, quality policy, expansion, core values
    products/               # Product catalogue (index + /products/[slug])
    manufacturing-facilities/
    research-development/
    our-machinery/
    industry/
    innovation/
    career/
    clients/
    contact-us/
    social-responsibility/
    women-empowerment/
    api/contact/route.ts    # Contact + quotation form endpoint
    sitemap.ts, robots.ts   # SEO
  components/
    layout/                 # Header (mega menu, mobile drawer), Footer
    home/                   # Home page sections
    products/               # ProductCard, ProductSidebar, EnquireButton
    forms/                  # ContactForm, QuoteModal (+ QuoteProvider context)
    ui/                     # Reveal/Stagger (motion), Button, PageHero, SectionHeading, Gallery
  data/
    site.ts                 # Company details, navigation
    products.ts             # All 22 products with descriptions and key benefits
    content.ts              # Page copy: vision, mission, machinery, industries, CSR, etc.
public/images/              # Original site assets (logo, banners, products, facilities...)
```

To edit text or add a product, change the files in `src/data/` — no component changes are needed.

## Forms

The contact form and the "Get a Quote" modal POST to `/api/contact`. Set `CONTACT_WEBHOOK_URL` in `.env.local` (see `.env.example`) to forward submissions as JSON to any endpoint (Formspree, Zapier, Google Apps Script, your own mailer). Without it, submissions are logged to the server console. A honeypot field replaces the old image captcha.

## Legacy URLs

Every old `page.html` URL from the previous static site is permanently redirected (308) to its new route in `next.config.ts`, so existing links and search results keep working.

## Deploying

Any Node host works (`npm run build && npm start`). On Vercel or Netlify, import the repo and deploy with defaults. Add the `CONTACT_WEBHOOK_URL` environment variable in the host's settings if you want form delivery.
