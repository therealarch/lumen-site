# Lumen&Co: Astro + Sanity portfolio site

Static Astro site, Sanity CMS for posts, hosted free on Cloudflare Pages.

Without any setup the site shows built-in **sample content** (`src/data/demo.ts`), so you can run it immediately:

```bash
npm install
npm run dev        # http://localhost:4321
```

## What the client controls (Sanity) vs. what stays in code

| In the CMS | In code (`src/data/site.ts`) |
|---|---|
| Posts: title, description, date, many images, featured image, categories, film link | Brand, hero text, stats, client strip |
| Categories (name, description, homepage panel image) | About, Services, Contact details, navigation |
| **Homepage feature**: the client picks the featured post (not auto-newest) | |

## 1. Create the Sanity project (free plan)

1. `cd studio && npm install && npx sanity login`
2. `npx sanity init --env --create-project "Lumen&Co" --dataset production` (or create one at sanity.io/manage). Note the **project ID**.
3. Copy `studio/.env.example` → `studio/.env`, fill `SANITY_STUDIO_PROJECT_ID`.
4. `npm run dev` to try the studio locally, then `npm run deploy` to host it at `https://<name>.sanity.studio`. **This is the URL the client logs in to.**
5. In sanity.io/manage → *API → CORS origins*, add the studio and site URLs. Invite the client under *Members* (Editor role).
6. In the studio, create the categories first, then posts, then open **Homepage feature** and choose the featured post. Click **Publish** on each.

## 2. Push to GitHub

```bash
git remote add origin git@github.com:<you>/lumen-site.git
git push -u origin main
```

## 3. Deploy on Cloudflare Pages

Workers & Pages → Create → Pages → Connect to Git → choose the repo.

- Framework preset: **Astro**; build command `npm run build`; output `dist`; Node 22 (`.node-version` is included)
- Environment variables (Production *and* Preview):
  - `SANITY_PROJECT_ID`: from step 1
  - `SANITY_DATASET`: `production`
  - `PUBLIC_SITE_URL`: your final domain, e.g. `https://www.lumenandco.com`
  - `PUBLIC_WEB3FORMS_KEY`: optional; free key from web3forms.com so the contact form emails the studio
  - `SANITY_READ_TOKEN`: only if you make the dataset private

## 4. Auto-publish when the client edits

The site is static, so it rebuilds after content changes:

1. Cloudflare Pages → Settings → Builds → **Deploy hooks** → create one, copy the URL.
2. sanity.io/manage → API → **Webhooks** → Create: URL = the deploy hook, Trigger on *Create, Update, Delete*, Dataset `production`, HTTP method `POST`, **Drafts: off**.

Edits go live about a minute after the client clicks Publish.

## 5. Custom domain

Pages project → Custom domains → Set up a domain. Then set `PUBLIC_SITE_URL` to it and redeploy.

## Replacing placeholders

- Hero: put `showreel.mp4` in `public/media/` and set `hero.video` in `src/data/site.ts` (plus `reelUrl` for the button).
- Client logos: add SVGs to `public/clients/`, then add `logo: '/clients/name.svg'` to each client.
- Delete `public/placeholder/` and `src/data/demo.ts` once real content is in Sanity.
