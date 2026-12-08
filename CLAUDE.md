# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A static academic project page (plain HTML + Bulma, no build step, no tests) being converted from the
**Prune-Then-Plan** template page into the page for the paper **TeleMatte: Synthesizing Video Matting
Data for Background Replacement in Video Calls**. The conversion is in progress: `index.html` already
has the TeleMatte title and some text, but still contains template leftovers.

**`handoff.md` is the spec for this work.** Read it before changing the page. It defines the section
order, which figures/videos go where, the Table 1 numbers, the BibTeX placeholder, what to strip from
the template, and a done checklist. The arXiv main paper and supplementary PDFs are the source of
truth for every sentence and number; if `handoff.md` disagrees with them, the PDFs win and the
disagreement should be flagged to the user. Local copies: `static/pdfs/CVPR___TeleMatte.pdf` and
`static/pdfs/supplementary.pdf`.

## Running it

No build. Serve the folder and open it in a browser (videos need HTTP, not `file://`):

```bash
python -m http.server 8000   # then open http://localhost:8000/
```

Check both desktop and ~375 px phone width; the page must not scroll horizontally (wide figures and
the results table scroll inside their own `overflow-x: auto` wrapper).

Asset prep commands (PDF figure → PNG with `pdftocairo`, `ffmpeg -c copy -movflags +faststart`,
poster frames) are in `handoff.md` §4.

## Structure

- `index.html` — the entire page. Page-specific CSS lives in an inline `<style>` block in `<head>`;
  shared styles are in `static/css/index.css`. Sections are Bulma `section`/`hero` blocks with
  `container is-max-desktop`.
- `static/js/index.js` — only initializes `bulmaCarousel` / `bulmaSlider` on `.carousel` elements
  (needs jQuery). Keep it only if a carousel/slider is used.
- `main.js` — WebGL point-cloud viewer from the Prune-Then-Plan page. Not used by TeleMatte; slated for
  removal.
- `static/videos/supp_videos/` — the ten supplementary MP4s (S1–S10) plus a standalone dark-theme
  `index.html` that lists them. See `handoff.md` §4.2 for what each clip shows and where it belongs.
- `static/images/`, `static/pdfs/` — page figures and paper PDFs.
- `website assests/` — template favicon; to be removed/replaced.

## Template leftovers still to remove (handoff §6)

Statcounter block at the end of `index.html` (`sc_project=13134560`, reports to the template author's
account), the Adobe View SDK script, duplicated w3.css / Font Awesome 4.7 links in `<head>`,
Prune-Then-Plan keywords and meta tags, `alt="MY ALT TEXT"` placeholders, the results-table image
(replace with an HTML table), and the footer sentence crediting Prune-Then-Plan model visualization.
Keep the Academic Project Page Template credit line in the footer.

## Content rules (from handoff §8 — these are hard constraints)

- Never name or caption people appearing in TeleMatte-GS or real-world footage; never pair footage
  with an author name. Row (c) of supp. Fig. S8 must stay face-blurred: use only the provided
  composed figure, never another frame or a crop of that person.
- Real-world footage is not a dataset/benchmark: no clip counts, no release claims.
- The paper is under review: no venue name (no "CVPR") in header, `<title>`, or BibTeX until the
  user confirms acceptance. Code and Dataset buttons are "Coming soon" with no link.
- Only claims and numbers from the arXiv PDFs; use the abstract verbatim. No "state of the art" /
  "first".
- Every image and video poster needs a descriptive alt text.
- Don't invent arXiv IDs, repo URLs, or author homepages — ask the user.

## Git

`origin` still points at the template author's repo (`NoahFrahm/Prune-Then-Plan-project-page`). Do not
push there; ask the user for the TeleMatte repo remote before pushing.
