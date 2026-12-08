# Handoff: TeleMatte project page

This file is for the agent building the project website for the paper
**TeleMatte: Synthesizing Video Matting Data for Background Replacement in Video Calls**.
Start from the template repository
`https://github.com/NoahFrahm/Prune-Then-Plan-project-page.git`, a static Bulma page derived from
the Academic Project Page Template.

You will also get the arXiv versions of the **main paper** and the **supplementary material** as PDFs.
They are the source of truth for every sentence, number and caption on the page. This file tells you
what to take from them, which assets to use, what to remove from the template, and which rules the
page must follow. If this file and the arXiv PDFs disagree on a fact, the PDFs win; flag the
disagreement to the user.

---

## 1. Project in brief

- **Problem.** Real-time background replacement in video calls (Google Meet, etc.) cuts off held
  objects, misses fingers during gestures, and keeps people in the background. The paper argues this
  is a data problem: existing matting datasets rarely contain object interactions, pose variation,
  hard lighting and cluttered backgrounds.
- **TeleMatte (the dataset and pipeline).** A closed loop that
  1. samples attribute tuples from a grid (scene, lighting, subject appearance, camera framing,
     gesture/pose, held and worn objects),
  2. has a VLM (Qwen3-VL-8B) write a prompt for each tuple,
  3. generates a 5-second webcam-style clip with LTX-2 (1920×1088, 120 frames at 24 fps),
  4. segments the subject and held/worn objects with SAM 3 and turns the masks into alpha mattes
     with VideoMaMa,
  5. checks each clip and its matte with a quality judge (human reviewers for the first 360 clips,
     then a VLM judge),
  6. plans the next batch from the attribute distribution of the accepted clips.
  The released dataset has **950 clips**, grown in three VLM rounds to about 460, 700 and 950 clips.
- **TeleMatte-GS (the benchmark).** 24 green-screen clips of three participants, captured with a
  Logitech C920, keyed in DaVinci Resolve, composited onto 29 background images. Objects not in
  TeleMatte (orange ball, soda can, sunglasses); three lighting conditions (direct sun outdoors,
  uniform indoor light, low diffuse light on a staircase).
- **Evaluation.** Six methods, before and after finetuning on TeleMatte, on MS-VCD (pseudo ground
  truth from VideoMaMa) and TeleMatte-GS (chroma-key ground truth, the main benchmark). Metrics: MAD,
  MSE, Grad, dtSSD, all lower is better.
  - Auxiliary-free: RVM (MobileNet), RVM (ResNet), BiRefNet.
  - Guided: VideoMaMa driven by GFM, SAM2-UNet or SAM3-UNet masks.
- **Headline result (abstract).** Finetuning on TeleMatte reduces MAD by 60% and MSE by 70% on
  real-world captures with chroma-keyed ground truth. On TeleMatte-GS, RVM MAD drops by 48%
  (MobileNet) and 62% (ResNet); the guided pipelines' MAD drops by 75–88%.

Use the arXiv abstract **verbatim** in the Abstract section. Do not paraphrase numbers.

## 2. Header block

- **Title:** TeleMatte: Synthesizing Video Matting Data for Background Replacement in Video Calls
- **Authors and affiliations:** copy them exactly from the arXiv main paper, including the
  equal-contribution (*) and corresponding-author (†) marks. At the time of writing the list was:
  Prakrut Patel¹†, Ryan Krasinski¹, Haoze Li¹, Katie Sugg¹*, Shikha Vyas¹*, Shreya Ravi¹*,
  Mengnan Wang², Miao Song², Roni Sengupta¹†.
  ¹ University of North Carolina at Chapel Hill, ² Lenovo Group Limited.
  Do not put email addresses on the page unless the user asks. Ask the user for author homepage
  links; leave names unlinked if none are given.
- **Venue:** the paper is under review. Do **not** show a conference badge or "CVPR 2027" in the
  header, title tag or BibTeX until the user confirms acceptance.
- **Link buttons:**
  - Paper (arXiv PDF) and arXiv (abstract page): ask the user for the arXiv ID.
  - Supplementary: link the arXiv supplementary, or host the PDF under `static/pdfs/`.
  - Code and Dataset: "Coming soon" buttons with no link. Both are released upon publication; do
    not invent repository URLs.

## 3. Suggested page structure

Keep the template's look (Bulma, centered `container is-max-desktop` sections). Suggested order:

1. **Hero:** title, authors, affiliations, link buttons.
2. **Teaser:** main-paper Figure 1 with its caption shortened to one or two sentences. Optionally a
   short looping video above or below it (S9 or S10, see §4.2).
3. **Abstract:** verbatim.
4. **Pipeline:** main-paper Figure 2 (`pipeline`) with a 2–3 sentence description (the loop in §1).
5. **The dataset:** main-paper Figure 3 (`attr_dist`, attribute distribution with generated
   examples), plus Videos S1–S3 showing prompt → SAM 3 masks → VideoMaMa matte.
   Key facts: 950 clips, 1920×1088, 5 s at 24 fps, 39% of clips include an object interaction,
   CC BY-NC 4.0.
6. **TeleMatte-GS benchmark:** Videos S4–S6 (one per lighting condition) with one-line captions.
7. **Results:** main-paper Table 1 as an HTML table (data in §5), then main-paper Figure 4
   (`main`, qualitative), then Videos S7–S10 (before/after on full clips).
8. **Real-world footage:** supplementary Figure S8 (`supp_real_examples`). Caption: footage
   recorded without a green screen, no reference matte; red boxes = errors of a pretrained method
   that finetuning removes, yellow boxes = errors that remain or appear after finetuning.
9. **Scaling with the VLM judge:** main-paper Figure 5 (`fig_vlm_mse_1col`). MSE keeps dropping as
   VLM-judged rounds are added beyond the 360 human-judged clips.
10. **Limitations:** 3–4 bullets from supplementary Section S7.1 (labels limited by VideoMaMa and
    SAM 3; generated clips inherit LTX-2's look and biases; TeleMatte-GS is small; the guided
    pipelines are not real time).
11. **BibTeX:** see §7.
12. **Footer:** template credit (see §6).

Optional extra if the user wants more depth: supplementary Figure S2 (rejected generations, one
column per artifact type), as a short "Quality judge" section.

## 4. Assets

All source assets are in the paper repository at `/playpen-nas-ssd4/prakrut/Telematte/author-kit-main/`
on the authors' machine. If you cannot reach that path, ask the user to copy the files listed below
into the new project, or extract the figures from the arXiv PDFs.

### 4.1 Figures (vector PDFs → web images)

| Page use | Source file | Paper reference |
|---|---|---|
| Teaser | `fig/teaser.pdf` | Main Fig. 1 |
| Pipeline | `fig/pipeline.pdf` | Main Fig. 2 |
| Attribute distribution | `fig/attr_dist.pdf` | Main Fig. 3 |
| Qualitative results | `fig/main.pdf` | Main Fig. 4 |
| Data scaling | `fig/fig_vlm_mse_1col.pdf` | Main Fig. 5 |
| Real-world footage | `fig/supp/supp_real_examples.pdf` (all 5 rows); `_1.pdf` = rows a–c, `_2.pdf` = rows d–e | Supp. Fig. S8 |
| Rejected generations (optional) | `fig/supp/supp_artifacts.pdf` (a `.png` exists too) | Supp. Fig. S2 |

Convert each to PNG at roughly 2× display width, then optionally to WebP:

```bash
pdftocairo -png -singlefile -r 220 fig/teaser.pdf static/images/teaser
# optional: cwebp -q 85 static/images/teaser.png -o static/images/teaser.webp
```

For `supp_real_examples.pdf` use `-r 300`; the tiles are small and the boxes must stay readable.
Make the social-preview images from the teaser: 1200×630 (`og:image`) and 1200×600 (`twitter:image`).

### 4.2 Videos

Ten H.264 MP4s in `supp_videos/`, about 20 MB in total. All are 1920 px wide.

| File | Size | Content | Use |
|---|---|---|---|
| `S1_matting_cup.mp4` | 1920×916, 24 fps, 5 s | Generated clip: man drinks from a cup in a home library, bright window behind | Dataset |
| `S2_matting_pen.mp4` | 1920×916, 24 fps, 5 s | Generated clip: man holds a pen in a sunlit classroom | Dataset |
| `S3_matting_headphones.mp4` | 1920×916, 24 fps, 5 s | Generated clip: man with headphones in a busy café; people behind him stay background | Dataset |
| `S4_gs_daylight_sunglasses.mp4` | 1920×520, 30 fps, 5 s | GS capture → keyed matte → composite; natural outdoor light, sunglasses on/off | Benchmark |
| `S5_gs_directional_hands.mp4` | 1920×520, 30 fps, 5 s | Same; directional light, hands through hair | Benchmark |
| `S6_gs_lowlight_bottle.mp4` | 1920×520, 30 fps, 5 s | Same; diffused low light, drinking from a bottle | Benchmark |
| `S7_compare_msvcd_1.mp4` | 1920×1080, 12 fps, 8.8 s | MS-VCD: input, reference, MediaPipe, six methods before/after | Results |
| `S8_compare_msvcd_2.mp4` | 1920×1080, 12 fps, 9.7 s | MS-VCD, fast wide arm movements | Results |
| `S9_compare_gs_1.mp4` | 1920×1080, 30 fps, 5 s | TeleMatte-GS, before/after | Results / teaser |
| `S10_compare_gs_2.mp4` | 1920×1080, 30 fps, 5 s | TeleMatte-GS, a different participant | Results |

In S1–S3 each frame shows the generated frame, the SAM 3 mask for each prompt, the composite mask,
the VideoMaMa matte and the foreground on green. In S7–S10 the first column is input, reference
matte and MediaPipe, and each method column shows before (top) and after (bottom) finetuning.

Prepare them for the web without re-encoding, and make a poster frame for each:

```bash
ffmpeg -i in.mp4 -c copy -movflags +faststart static/videos/out.mp4
ffmpeg -ss 1 -i in.mp4 -frames:v 1 -q:v 3 static/videos/out_poster.jpg
```

Embed as `<video autoplay muted loop playsinline preload="metadata" poster="...">`. The template's
Bulma video carousel works for S7–S10; S1–S3 and S4–S6 are wide strips and read better stacked
full-width than in a carousel. Rename files to descriptive names if you like; the S-numbers are the
supplementary's numbering and may appear in captions ("Supplementary Video S7").

### 4.3 What not to use

- `fig/supp/real_examples/` holds the individual tiles of Figure S8. Use the composed figure, not
  the tiles, unless the user asks for an interactive comparison; if you do use tiles, use only the
  ones in that folder (they already have the face blur, see §8).
- Do not use any other frame from the real-world footage, the TeleMatte-GS raw captures, or the
  repository's scripts (`tools/make_videos.py`, `fig/supp/make_*.py`): they contain lab paths and
  participant names.

## 5. Results table (main paper Table 1)

Copy the numbers below, then check them against Table 1 of the arXiv PDF. Show the "+TeleMatte" rows
with the relative change from the row above, computed as (finetuned − pretrained) / pretrained,
rounded to whole percent; color improvements green and regressions red, as the paper does. Mark
TeleMatte-GS as the main benchmark and MS-VCD as pseudo ground truth.

| Method | Training | MS-VCD MAD | MSE | Grad | dtSSD | GS MAD | MSE | Grad | dtSSD |
|---|---|---|---|---|---|---|---|---|---|
| *Guided: VideoMaMa +* | | | | | | | | | |
| GFM | VideoMatte240K | 135.26 | 124.06 | 40.57 | 2.92 | 134.45 | 119.75 | 34.54 | 4.18 |
| | + TeleMatte | 7.11 | 4.55 | 3.85 | 1.53 | 15.77 | 10.86 | 7.61 | 3.55 |
| SAM2-UNet | VideoMatte240K | 20.56 | 17.72 | 12.11 | 1.45 | 48.84 | 41.92 | 30.15 | 3.38 |
| | + TeleMatte | 1.09 | 0.36 | 0.94 | 0.82 | 12.22 | 7.95 | 6.66 | 3.06 |
| SAM3-UNet | VideoMatte240K | 51.08 | 44.55 | 26.67 | 1.93 | 77.22 | 68.98 | 44.69 | 3.38 |
| | + TeleMatte | 1.11 | 0.33 | 0.88 | 0.63 | 13.73 | 9.45 | 6.66 | 3.09 |
| SAM 3 | prompt `person` | 9.08 | 7.05 | 6.52 | 1.78 | 23.66 | 18.48 | 9.11 | 4.51 |
| *Auxiliary-free* | | | | | | | | | |
| RVM (MobileNet) | Pretrained | 8.27 | 4.15 | 9.06 | 3.19 | 15.98 | 9.76 | 18.82 | 4.94 |
| | + TeleMatte | 7.40 | 3.41 | 11.67 | 3.18 | 8.30 | 3.02 | 13.32 | 3.32 |
| RVM (ResNet) | Pretrained | 7.68 | 3.53 | 8.67 | 2.96 | 24.31 | 16.79 | 17.62 | 5.14 |
| | + TeleMatte | 7.04 | 3.24 | 10.42 | 3.01 | 9.22 | 4.00 | 12.67 | 3.29 |
| BiRefNet | Pretrained | 4.62 | 2.38 | 2.97 | 2.85 | 15.61 | 10.58 | 11.39 | 5.30 |
| | + TeleMatte | 2.93 | 0.86 | 3.80 | 1.83 | 14.74 | 8.54 | 10.61 | 4.34 |

Put the paper's caption caveat under the table: MS-VCD references are generated by VideoMaMa, so
the guided rows on MS-VCD mainly measure mask agreement. Make the table scroll horizontally on
phones (`overflow-x: auto` wrapper) rather than shrinking the text.

## 6. Cleaning up the template

The template is a copy of another paper's page. Remove everything that belongs to it:

- **Text:** every Prune-Then-Plan title, abstract, author, affiliation, caption, keyword and meta
  tag; the arXiv links to 2505.06219.
- **Analytics:** delete the Statcounter block at the end of `index.html` (`sc_project=13134560`). It
  reports visits to the template author's account. Add analytics only if the user asks, with their
  own account.
- **Scripts not needed:** `main.js` (a point-cloud viewer for the other project, ~376 lines), the
  Adobe View SDK script, and the duplicated w3schools/Font Awesome 4.7 links in `<head>` if nothing
  uses them after the rewrite. Keep jQuery, Bulma, bulma-carousel/slider and Font Awesome only if a
  section uses them. The arXiv button uses the Academicons font (`ai ai-arxiv`); keep that stylesheet
  link if you keep the button.
- **Assets:** `overleaf_figures_final/`, `static/images/*`, `static/videos/*`, `static/pdfs/sample.pdf`
  and `website assests/` (including `.DS_Store` files). The repository is ~134 MB, mostly these files.
- **Favicon:** replace it; the template README warns that the default is the template author's image.
- **Footer:** keep the credit line for the Academic Project Page Template; drop the "Model
  Visualization code was adopted from NFL-BA" sentence, since that code is removed.
- **Meta tags:** fill `description`, `og:*`, `twitter:*` and `keywords` (e.g. video matting,
  background replacement, video conferencing, synthetic data, dataset, alpha matting) for TeleMatte,
  and set `og:url` once the user gives the page URL.

## 7. BibTeX

Use the arXiv entry once the ID exists. Until then, leave a placeholder the user can fill:

```bibtex
@article{patel2026telematte,
  title   = {TeleMatte: Synthesizing Video Matting Data for Background Replacement in Video Calls},
  author  = {Patel, Prakrut and Krasinski, Ryan and Li, Haoze and Sugg, Katie and Vyas, Shikha and
             Ravi, Shreya and Wang, Mengnan and Song, Miao and Sengupta, Roni},
  journal = {arXiv preprint arXiv:XXXX.XXXXX},
  year    = {2026}
}
```

Check the year and author order against the arXiv listing, and keep "CVPR" out of it until the user
confirms acceptance.

## 8. Rules the page must follow

1. **People in the footage.** Do not name, caption or otherwise identify the people who appear in
   TeleMatte-GS or in the real-world footage. Refer to them as "a participant" or "the subject",
   even though some are authors. Do not pair any video or frame with an author name.
2. **Face blur.** The participant in row (c) of the real-world figure agreed to appear only with
   their face blurred. Use only the provided figure or tiles, which are already blurred; never crop,
   enlarge or use another frame of that person.
3. **Real-world footage is not a dataset.** It is used only to show that the improvements hold on
   real recordings with object interactions and real backgrounds. Do not call it a benchmark or
   dataset, do not give clip counts, and do not say it will be released.
4. **Release status.** TeleMatte, TeleMatte-GS and the code will be released upon publication under
   CC BY-NC 4.0 (code under licenses compatible with its components). Until then, "Coming soon"
   buttons only; no download links, no dataset size claims beyond what the paper states.
5. **Claims.** Only claims and numbers that appear in the arXiv papers. No "state of the art",
   "first", or comparisons the paper does not make. MediaPipe and Google Meet can be named as the
   paper names them, but no third-party logos.
6. **Venue and publicity.** The paper is under review. Do not show a venue, and remind the user to
   check the conference's policy on publicizing papers under review before they make the page
   public or announce it.
7. **Accessibility and layout.** Alt text on every image and video poster (describe what it shows,
   not "MY ALT TEXT" as in the template). The page must work at phone width without horizontal page
   scroll (wide figures and the table can scroll inside their own container).

## 9. Done checklist

- [ ] No Prune-Then-Plan text, links, images, videos, analytics or `main.js` remain.
- [ ] Title, authors, affiliations and abstract match the arXiv PDF exactly.
- [ ] Every number on the page appears in the arXiv main paper or supplementary.
- [ ] arXiv/PDF links work; Code and Dataset are "Coming soon" with no link.
- [ ] All figures are sharp at 2× and have alt text; Figure S8's boxes are readable.
- [ ] Videos autoplay muted inline on mobile, loop, have posters, and are `+faststart`.
- [ ] No participant is named; the row (c) face blur is intact; no unused real-world frames.
- [ ] No venue name anywhere; BibTeX is the arXiv entry.
- [ ] Meta/OG tags and favicon are TeleMatte's own.
- [ ] Page checked at 375 px and desktop widths; total repository size is reasonable (tens of MB).
