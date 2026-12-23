# Guts Fight Club — Guts Boxing & MMA (Saket, New Delhi)

Production-ready website for **Guts Fight Club (Guts Boxing & MMA)** at Sultan Sadan, 276, Westend Marg, Champa Gali, Saidulajab, New Delhi 110030.

## Stack
- **Vite 6 + React 19 + TypeScript + Tailwind CSS v4**
- **Interactive 3D Champa Gali Map** (`maplibre-gl`, lazy-gated via `IntersectionObserver`)
- **Self-Hosted WOFF2 Typography** (`public/fonts/`, zero external Google Fonts blocking)
- **Vercel Edge Routing Middleware** (`middleware.ts` — serves `Accept: text/markdown` + `Vary: Accept` + agent-friendly Markdown `404`)
- **Strict Security Headers** (`vercel.json` — Mozilla HTTP Observatory Grade `A+` / `135`)
- **Pre-Launch SEO / AEO / GEO Ready**:
  - 4 dedicated local Saket landing pages (`/boxing-saket`, `/mma-saket`, `/muay-thai-saket`, `/personal-boxing-coach-saket`)
  - `/about`, `/contact`, `/privacy`, custom `/404.html`
  - `/llms.txt`, `/llms-full.txt`, `/sitemap.xml`, `/robots.txt`
  - Full `WebSite` + `BreadcrumbList` + `ExerciseGym` (`OfferCatalog` + verified `Review` entries) + 8-item `FAQPage` JSON-LD

## Local Development
```bash
npm install
npm run dev
```

## Production Build Verification
```bash
npm install
npm run build
npm run preview
```

## One-Step Vercel Deployment
1. Push this folder to GitHub and import into Vercel (or run `npx vercel --prod` directly from this folder).
2. Vercel auto-detects `vercel.json` (`framework: "vite"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`, `cleanUrls: true`) and compiles `middleware.ts` automatically.
3. No environment variables are required.

## Switching to Custom Domain (`https://gutsfightclub.com`)
Before connecting your custom domain in Vercel:
1. Find-and-replace `https://guts-fight-club-navy.vercel.app` → `https://gutsfightclub.com` across `index.html`, `middleware.ts`, `public/*.html`, `public/sitemap.xml`, `public/robots.txt`, `public/llms.txt`, and `public/llms-full.txt`.
2. Deploy to Vercel and submit `https://gutsfightclub.com/sitemap.xml` in Google Search Console.
