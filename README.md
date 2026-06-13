# 🛒 Toolmandi — Pakistan's Animated Digital Marketplace

A heavily-animated, g2g/g2a-style digital products marketplace focused on the
**Pakistani market** (all prices in **Rs / PKR**). Built as a fast, dependency-free
static site (HTML / CSS / vanilla JS) so it runs anywhere and deploys free on GitHub Pages.

> ⚠️ **About the data:** g2g.com blocks automated access (HTTP 403 / bot protection),
> so live prices cannot be scraped. This catalog rebuilds g2g's **real category
> taxonomy** (Top-Ups, Gift Cards, Game Accounts, In-Game Items, Boosting) with
> **representative, market-typical PKR prices** for demonstration — it is **not** a
> live seller feed. Edit `assets/js/data.js` to plug in real prices any time.

## ✨ Features

- **Scroll-changing hero "video"** — layered animated backdrops swap as you scroll.
- **Animated particle canvas** background with connecting lines.
- **Scroll-reveal** animations on every section (fade / slide / scale / stagger).
- **Parallax**, count-up stats, animated marquee, scroll progress bar, scroll-spy nav.
- **Micro-interactions** — card lift/glow, button shine sweep + ripple, cursor glow, hover tilt.
- **Full marketplace** — landing page, catalog with category filter + search + sort,
  product detail pages, and a localStorage **cart** with a slide-in drawer + toasts.
- **Responsive** and respects `prefers-reduced-motion`.

## 📁 Structure

```
index.html        Landing page (hero, categories, cheapest deals, stats, why-us, CTA)
products.html     Catalog (filter / search / sort by cheapest PKR price)
product.html      Product detail (driven by ?id=)
assets/css/       styles.css (design system) + animations.css (motion layer)
assets/js/        data.js (catalog) · animations.js (engine) · app.js (catalog + cart)
```

## ▶️ Run locally

No build step. From the repo root:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

(or use any static server, e.g. `npx serve`).

## 🌐 Live link via GitHub Pages

This repo includes a `.nojekyll` file so `assets/` is served correctly.

1. Push this branch to GitHub.
2. In the repo: **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Pick the branch (`claude/pk-digital-marketplace-site-czw5w7` or `main`) and folder **/ (root)**, then **Save**.
5. Wait ~1 minute. Your site will be live at:
   `https://<your-username>.github.io/<repo-name>/`

## 🛠️ Customising the catalog

Open `assets/js/data.js`:
- `CATEGORIES` — the five top-level categories.
- `RAW_PRODUCTS` — add/edit products. `listUSD` + `disc` auto-convert to PKR
  (baseline `1 USD ≈ Rs 278`, configurable via `USD_TO_PKR`).

The rest of the site re-renders automatically.
