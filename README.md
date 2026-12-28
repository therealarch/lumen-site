# River Street Pictures: Astro + Sanity

An Astro site where **everything is edited in a Sanity dashboard**: the homepage layout, menu, videos, photo projects, blog, pages and SEO.

Without a Sanity project connected, the site shows built-in **sample content** (`src/data/demo.ts`) so you can preview it right away:

```bash
npm install
npm run dev        # http://localhost:4321
```

## What is editable in the CMS

| Area | What the client controls |
|---|---|
| **Homepage** | Banner headline, text, button, background image or looping video, showreel link, and an **ordered list of sections** they can add, remove and drag: featured item, row of work, full-screen panels, intro with numbers, scrolling client logos, text block, call to action |
| **Videos** | YouTube or Gumlet link, thumbnail, client, categories, date, description, SEO |
| **Photos** | Upload many photos, pick the featured photo, categories, date, description, SEO |
| **Blog posts** | Rich text article with headings, lists, quotes, links, photos and YouTube/Gumlet videos, cover, author, summary, categories, SEO |
| **Apps** | Installer file or link, version, icon, screenshot, description, setup guide, SEO |
| **Categories** | Names used for the filter buttons |
| **Other pages** | About, Services, Contact: all text, photo, SEO |
| **Site settings** | Business name, logo, menu items, contact details, social links, footer note, default SEO |

Anything the client leaves blank falls back to sensible defaults (`src/data/defaults.ts`), so the site never renders broken.

## SEO built in

Per-page title and description (with a Google-style length check in the CMS), social sharing image, "hide from search" switch, canonical URLs, Open Graph and Twitter cards, JSON-LD structured data (Organization, WebSite, VideoObject, BlogPosting, ImageGallery, BreadcrumbList), `/sitemap.xml`, `/robots.txt`, a blog RSS feed at `/blog/rss.xml`, descriptive image alt text fields, and responsive images served as AVIF/WebP.

## Video links

Paste any of these into a video field:
- YouTube: `youtube.com/watch?v=…`, `youtu.be/…`, Shorts, Live. Shown with a fast click-to-play poster.
- Gumlet: `play.gumlet.io/embed/…` or a `…/main.m3u8` link. Upload a thumbnail for these.
- A direct `.mp4` or `.m3u8` file.

## Setup

1. **Sanity project:** create one at sanity.io/manage and note the project ID.
2. **Studio:** in `studio/`, create `.env` with `SANITY_STUDIO_PROJECT_ID=<id>` and `SANITY_STUDIO_DATASET=production`. Then `npm install && npm run dev` (http://localhost:3333). Publish it with `npm run deploy`. In sanity.io/manage → API → CORS origins add `http://localhost:3333` (allow credentials) and the studio URL.
3. **Site:** set these environment variables on your host (Vercel / Cloudflare Pages):
   - `SANITY_PROJECT_ID`: the project ID
   - `SANITY_DATASET`: `production`
   - `PUBLIC_SITE_URL`: the live domain, e.g. `https://www.example.com`
   - `PUBLIC_WEB3FORMS_KEY`: optional, a free key from web3forms.com so the contact form sends email
4. **Auto-update:** nothing to set up. Pages are cached and refreshed from the dashboard at most once a minute (`isr` in `astro.config.mjs`), so published changes appear without a rebuild or webhook.

See `CLIENT-GUIDE.md` for the editor's instructions.
