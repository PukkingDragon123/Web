# Hobbysmith SALAYA · Gundamsmith — one-page site

A fast, responsive, bilingual (ไทย / EN) one-page website for **Hobbysmith SALAYA**
(branded *Gundamsmith*) — a Gunpla & action-figure hobby shop in Salaya, Nakhon Pathom.

Design concept: a **"mobile-suit hangar console"** — HUD corner brackets, panel-line
seams as dividers, monospace data readouts of the real shop info, a targeting reticle
that tracks the product cards, and the real Gunpla grade taxonomy (HG / RG / MG / PG)
used as the structural numbering.

## Run it

It's plain static HTML/CSS/JS — no build step.

```bash
python3 -m http.server 8099    # then open http://localhost:8099
```

> Open it over `http://` (not `file://`): the SVG logo is referenced cross-file with
> `<use href="…#mark">`, and the Google Fonts + Google Maps embed need network.

## Structure

```
index.html               # markup, bilingual via data-th / data-en, JSON-LD LocalBusiness
assets/css/styles.css    # design system + responsive + reduced-motion
assets/js/main.js        # canvas hero, i18n, tilt, carousel, reveal, status badge
assets/img/              # generated visuals (see below)
```

## Visuals — how they were generated

The brief asked for these to be produced with the **Higgsfield MCP**. That MCP server
was **not connected to the build session**, so every visual was instead generated
**procedurally** (HTML5 Canvas + SVG) — which keeps the site dependency-free, fast, and
free of broken external links:

| Asset | What it is | How |
| --- | --- | --- |
| Hero "background video" | Cinematic mecha hangar — parallax starfield, panelled mobile-suit, pulsing thruster, sweeping HUD scanline | Live `<canvas>` loop in `main.js` (`hero()`), pauses off-screen / on hidden tab / reduced-motion |
| `hero-fallback.svg` | Still hero for reduced-motion / no-JS | Generated from the **same geometry** as the canvas (`scratchpad/gen.js`) |
| `cat-gunpla / cat-figures / cat-tools .svg` | 3 product-category banners | Hand-built SVG illustrations |
| `logo.svg` / `favicon.svg` | Animated logo / intro mark | SVG crest, animated via CSS intro flourish |
| Starfield / particles | Section atmosphere | Canvas (hero) + CSS gradients |
| `og-image.svg` | Social share card | Generated |

### Swapping in Higgsfield assets later

When the Higgsfield MCP is available, drop the generated files into `assets/img/` and:

- **Hero video:** replace the `<canvas id="heroCanvas">` + `<img class="hero__fallback">`
  in `index.html` with a `<video autoplay muted loop playsinline poster="…">`, and remove
  the `hero()` IIFE in `main.js`.
- **Category banners:** replace `cat-*.svg` (the `<img>` `src`s already point at them).

## Business info

- **Phone:** 088 019 0186 — `tel:+66880190186` (click-to-call everywhere)
- **Address:** 54, Hobbysmith, Salaya, Phutthamonthon District, Nakhon Pathom 73170
- **Plus code:** R833+8F Salaya, Phutthamonthon, Nakhon Pathom
- **Hours:** open daily 10:00–19:00 — the status badge computes open/closed in
  **Asia/Bangkok** time, so it's correct for any visitor.
- **Rating:** 5.0 ★ (6 reviews)
- **Website:** hobby-smith.com

## Palette & type

- Ground `#070B16` · text `#EAF1FF` · electric blue `#3DA5FF` · hot orange `#FF6A1A`
- Display **Chakra Petch** · body **IBM Plex Sans Thai** · data **Share Tech Mono**

## Accessibility & performance

- Thai-primary with an EN toggle (persists in `localStorage`); semantic landmarks, skip link.
- Visible keyboard focus, `prefers-reduced-motion` fully respected (canvas off, static hero).
- No frameworks, no bundler; SVG/Canvas art instead of heavy media; lazy-loaded images & map.
