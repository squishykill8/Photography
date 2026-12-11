# Photography portfolio

A fast, free-to-host photography site with a Squarespace-style admin panel.

- **Home**: full-screen banner and large previews of each gallery
- **Galleries**: Landscape, Interior, Portrait, Wedding (add more from the admin panel), each with a fullscreen photo viewer
- **Services & Pricing**: packages, prices and add-ons for each service
- **Contact**: your photo, bio, and a form that emails you
- **Look & feel**: light or dark theme, accent color, and fonts, all set in the admin panel. Visitors can also switch light/dark.

Photos are resized and compressed automatically, so you can upload full-size JPEGs.

---

## Part 1: How it's hosted (all free)

| Piece | Service | What it does |
|---|---|---|
| Code, text and photos | **GitHub** (`squishykill8/Photography`) | Every change, including saves from `/admin`, is stored here |
| The website | **Cloudflare Workers** (`www.dzungphotography.com`) | Rebuilds and publishes the site after every change on GitHub (free). Other addresses redirect to www |
| The domain | **Cloudflare Registrar** (`dzungphotography.com`) | Set up in `wrangler.jsonc` under `routes`; renew it yearly in Cloudflare |
| "Login with GitHub" for `/admin` | **Cloudflare Worker** (`auth-worker/`) | Small sign-in helper; only allows this site |
| Contact form emails | **Web3Forms** | Emails you each message (250 a month free) |

### If you ever need to set it up again
1. **Website:** Cloudflare dashboard → **Workers & Pages** → **Create** → **Import a repository** → pick the GitHub repo.
   Name it `photography` (it must match `name` in `wrangler.jsonc`), build command `npm run build`, deploy command `npx wrangler deploy`.
2. **Sign-in helper:** in this folder run `npx wrangler login`, then
   `npx wrangler deploy --config auth-worker/wrangler.toml` and
   `npx wrangler secret put GITHUB_CLIENT_SECRET --config auth-worker/wrangler.toml`.
   Its address (now `https://dzung-photography-admin-login.dzungphotography.workers.dev`) goes in `public/admin/config.yml` as `base_url`.
3. **GitHub OAuth app** (github.com/settings/developers → OAuth Apps): set the
   **Authorization callback URL** to the helper's address followed by `/callback`.
4. **Contact form:** get a free key at https://web3forms.com with the email that should receive messages,
   then paste it in `/admin` → **Pages → About & Contact page → Contact form key**.

Only people with write access to the GitHub repo can sign in to `/admin`.

---

## Part 2: Everyday editing (in the browser)

Go to **www.dzungphotography.com/admin/**.

| I want to… | Where |
|---|---|
| Add photos to a gallery or reorder them | **Galleries** → pick one → **Photos**: select or drag in many photos at once, then drag the handles to reorder |
| Add a caption to one photo | Same gallery → **Photo descriptions & captions** → add an item and pick that photo |
| Add a new category (e.g. "Events") | **Galleries** → **New Gallery**. It appears in the menu automatically |
| Change the banner or headline | **Pages → Home page** |
| Edit your bio, headshot, email, or form choices | **Pages → About & Contact page** |
| Change packages, prices, or add-ons | **Pages → Services & Pricing page** |
| Switch light/dark, accent color, or fonts | **Site Settings** |

Click **Publish → Publish now**. The site rebuilds and is live in about a minute.

**Tips**
- Upload JPEGs straight from Lightroom (around 2500–4000px on the long edge is plenty).
- Fill in the **Description (alt text)** fields. They help with Google and accessibility.
- Once your real photos are in, delete the `sample-…jpg` files in **Assets** (remove them from any gallery or page first).

---

## Moving from Squarespace
1. Download your original photos (from Lightroom or your archive, which are better quality than images saved off Squarespace).
2. Copy your bio and contact details into **Pages → About & Contact page**.
3. The site uses `www.dzungphotography.com`. To change domains, update `routes` and `MAIN_HOST` (in `wrangler.jsonc` and `worker/index.js`),
   `site` in `astro.config.mjs`, `site_url` in `public/admin/config.yml`, and `ALLOWED_DOMAINS` in `auth-worker/wrangler.toml`
   (then redeploy the sign-in helper).

---

## Working on your computer (optional)

Requires Node.js (`brew install node`).

```bash
npm install
npm run dev     # site at http://localhost:4321
```
Local admin: http://localhost:4321/admin/index.html → **Work with Local Repository**, then pick this folder (Chrome or Edge). Changes are saved straight into the files here. Commit and push them to publish.

`npm run build` makes the production site in `dist/`.

### Where things are
```
src/content/            ← all your text and photo lists (edited by the admin panel)
src/assets/uploads/     ← your photos
src/pages/              ← page templates
src/components/         ← header, footer, gallery grid, fullscreen viewer
src/styles/theme.css    ← light/dark colors
public/admin/config.yml ← what the admin panel lets you edit
```
