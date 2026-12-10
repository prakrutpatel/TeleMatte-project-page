# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

The static project page (plain HTML + Bulma, no build step, no tests) for the paper **TeleMatte:
Synthesizing Video Matting Data for Background Replacement in Video Calls**, built from the Academic
Project Page Template. `README.md` is the template's own README, not TeleMatte documentation.

The paper PDFs are the source of truth for every sentence and number on the page:
`static/pdfs/TeleMatte.pdf` (main paper) and `static/pdfs/TeleMatte_supplementary.pdf`.

## Running and deploying

No build. Serve the folder and open it in a browser (videos and the canvas sliders need HTTP, not `file://`):

```bash
python -m http.server 8000   # then open http://localhost:8000/
```

Check both desktop and ~375 px phone width; the page must not scroll horizontally (the results table
sits in a `.table-scroll` wrapper with `overflow-x: auto`).

`.github/workflows/static.yml` deploys the whole repo root to GitHub Pages on every push to `main`
(`origin` = `prakrutpatel/TeleMatte-project-page`). A push to `main` is a public release of the page;
confirm with the user first.

## Structure

- `index.html`: the entire page. Page-specific CSS (carousels, comparison slider, results table,
  "coming soon" buttons) is in the inline `<style>` block in `<head>`; `static/css/index.css` holds the
  template's shared styles. Section order: header/buttons → teaser → abstract → pipeline (+ `web_videos`
  pipeline clips) → TeleMatte-GS benchmark (`gs_videos`) → results table (HTML) → qualitative
  comparison (images) → video comparisons → real-world footage → BibTeX → footer.
- `static/js/index.js`: attaches `bulmaCarousel` to every `.carousel` with `infinite: false`, so
  slides (and the videos in them) are not cloned. Keep this setting. It also moves each carousel's
  prev/next arrows out of `.slider` (which clips the slides) into side gutters of `.tm-carousel`
  (`--nav-gutter` / `--nav-size` in the inline CSS) and keeps them vertically centred on the visible
  slide's media. bulma's `.is-current` lags one slide behind, so the visible slide is found by position.
- `static/js/video-compare.js`: the input + before/after slider used in the `comparison-carousel` and
  `real-carousel` sections. It must load after `index.js` (both queue on jQuery ready, in script order).

### Comparison-slider video format

Each `.vc` element points at one MP4 (`static/videos/comparison_slider/`, `static/videos/real_slider/`)
that is a **4×4 grid of equal panes from the same frame**: pane 0 = input, pane `1+2k` = method *k*
pretrained, pane `2+2k` = method *k* + TeleMatte (k = 0..5), panes 13–15 empty. The script draws panes
onto `<canvas>` elements from a hidden `<video>` appended to `<body>`. Videos load lazily when their
slide becomes visible, play only while visible, and fall back to `data-poster` until a frame is
decoded. The `data-method` index on the `.vc-methods` buttons must match this pane order: RVM
MobileNet, RVM ResNet, BiRefNet, VideoMaMa + GFM, + SAM2-UNet, + SAM3-UNet. A new comparison clip must
use the same grid, or the script needs changing.

## Open items

- Qualitative-comparison images `static/images/results/*.png` don't exist yet. Each `<img>` has an
  `onerror` that adds `.is-missing` to its slide.
- BibTeX uses `arXiv:XXXX.XXXXX`, and the arXiv button says "coming soon" with no link; both wait on
  the real arXiv ID.
- The favicon link is commented out (no TeleMatte favicon yet).
- `static/videos/web_videos/real_*.mp4` are not referenced by the page (the real-world section uses
  `real_slider/`).

## Content rules (hard constraints)

- Never name or caption people appearing in TeleMatte-GS or real-world footage; never pair footage
  with an author name. Row (c) of supp. Fig. S8 must stay face-blurred: use only the provided
  composed figure, never another frame or a crop of that person.
- Real-world footage is not a dataset/benchmark: no clip counts, no release claims.
- The paper is under review: no venue name (no "CVPR") in the header, `<title>`, meta tags, or BibTeX
  until the user confirms acceptance. Code and Dataset buttons stay "coming soon" with no link.
- Only claims and numbers from the PDFs; use the abstract verbatim. No "state of the art" / "first".
- Every image, video poster and canvas slider needs descriptive alt / aria text.
- Don't invent arXiv IDs, repo URLs, or author homepages: ask the user.
- Don't reintroduce template tracking (Statcounter) or Prune-Then-Plan leftovers. Keep the
  Academic Project Page Template credit line in the footer.
