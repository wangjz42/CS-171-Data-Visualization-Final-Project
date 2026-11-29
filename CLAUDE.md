# Prototype 1: project context

## Audience
- The visualization audience is New Yorkers. Our audience sees and experiences the effects of remote work
  but is not aware of its effects on the macro scale.
- Our audience is curious about and interested in urban economics.

## Stack
- SvelteKit (runs on Vite). Dev server: `npm run dev`, http://localhost:5173.
- Svelte 5 runes (`$state`, `$derived`, `$props`; not legacy `$:`).
- D3 for scales, axes, CSV loading, and path calculations. Svelte renders data
  marks in markup, using `{#each}` for repeated marks. D3 may draw axes in dedicated `<g>` elements.
- Scrollama for scroll steps. It is BROWSER-ONLY (Intersection Observer): call
  `scrollama()` inside `onMount`, never at module top level, or SSR crashes with
  "window is not defined".

## Scrollytelling architecture
- One shared scene state: `let step = $state(0)`. Scrollama's `onStepEnter` sets it to
  the active step index. Keep one owner for this value; in the core version, only `onStepEnter` updates it.
- Derive the measure, x-domain/zoom, and highlighted year from `step` in
  `+page.svelte`. Pass them to `LineChart` as `measure`, `xDomain`, and `highlightedYear`
  props alongside `data`. Keep `step` in the page; `LineChart` renders the supplied
  settings and never updates itself imperatively. Optional progress animation can also depend on a
  separate progress value; navigation controls scroll to a step rather than setting `step`.
- Layout: a `.graphic` div with `position: sticky; top: 0; height: 100vh`, and a
  `.steps` column of `<div class="step">` blocks (~90vh each), one per scene.
- The New Yorker story lives in `src/lib/stories/NewYorkerStory.svelte` (the landing page in
  `src/routes/+page.svelte` loads it); "the page" above means that component.

## Visual storytelling style (reference: NYT, "Extreme Heat Will Change Us", 2022)
- Three layers per scene:
  1. **Visualization** fills the screen as the background layer (sticky, full-bleed).
  2. **Narrative**: short insight sentences, centre-aligned, dark text straight on the page (no box). It
     scrolls in and rests above the centre of the screen. One idea per step; one or two short sentences.
     Highlight the key phrase with a green underline (`<span class="hl">`), not coloured text.
  3. **Data label** centred under the narrative, with a clear gap between them: the current value (large, green) and the date
     shown. A one-line key sits at the bottom of the screen.
- Keep the middle of the screen clear for layers 2 and 3: the visualization leaves an empty space there
  (e.g. the isotype grid is built from even, complete rows around a centred hole) so text never covers marks.
- The audience is New Yorkers, not analysts: make the visualization entertaining and easy to grasp at a
  glance (pictograms / isotypes, people, everyday objects) rather than chart-reading tasks. Isotype figures
  are one image repeated (`static/iso_figure.png`: a white cutout person on a photo); the highlighted state
  adds a green object in front (e.g. a laptop). Keep precise
  values in the data label and on hover.
- Scene sequence (renumbered Nov 29; STORYBOARD.md "Scene sequence"): 0 title, 1 isotype of job ads, 2 occupation
  line-up (white cutouts whose height = remote share, against horizontal rule lines marked in %), 3 day grid and who
  benefits. Archived work (A city ranking, B time-use bars, C figure props, D population map and rents) sits outside
  the numbering.

## Pacing
- The first step establishes the graphic. Each later step changes ONE thing:
  add a line, change a measure, zoom, or highlight a year. Split independent changes.

## Claims and evidence
- Every scene must make clear which claim it shows.
- Check every trend against the relevant years. The presence of a column does not
  establish a cause. This dataset supports descriptions and comparisons, not causal claims.
- Data accuracy is required. A documented, sentence-by-sentence review using Claude
  is an optional stretch goal.

## Writing
- Maintain visual clarity by minimizing the text a reader has to read on the page.
- Use succinct and precise language.

## Data (in static/, load with d3.csv in onMount)
- The .xlsx files are the source of truth (written by the R scripts in Final Project); the .csv files are copies the R scripts write alongside them.
- `top10_remote_cities_2019_2026.csv`: cities, year, month, percent. Starts in 2019.
- `top25_remote_occupations_2019_2026_summary.csv` / `_monthly.csv`: US occupations by share of remote/hybrid job ads
  (scene 2 uses the summary).
- `atus_demographics_outputs/02_group_summary.csv` (scene 3): American Time Use Survey (IPUMS), five boroughs 2020–2025,
  weighted group means; G1 = worked at home on the diary day, G2 = worked, none at home. Written by
  `atus_demographics_g1_g2.R` (Final Project). Only this summary is committed; person-level outputs and the ATUS
  extract stay local (`.gitignore`). Notes: `atus_remote_work_time_use_notes.md`.
- `atus_demographics_outputs/05_timeline_slots.csv` (scene 3b): one row per person (266), in page column order, with
  `slots` = 288 letters (5-minute activity codes from 4 am), plus `sex`, `wfh_type`, `age_grp`, `education`, `household`, `pay` for the "who" beats.
  Written by `atus_timeline_slots.R` (Final Project), which also writes `06_who_by_trait.csv` (weighted share of group,
  share doing and mean minutes of sports, housework, care, commute, leisure, housework + care, by group × each trait).

- `wfh_report/*.csv` (scene 4, the viewer's report): ACS 2024 1-year (IPUMS USA) NYC estimates for every combination
  of the questionnaire's answers, written by `wfh_profile_report_data.R` (Final Project, `wfh_report_data/`); the web
  copies keep only the `shown_*` columns (`scripts/prepare_report_web.py`). Notes: `wfh_report_viz_handoff.md`,
  `wfh_profile_report_concept.md`; statement logic in `src/lib/report.ts`.

## Data story
Use a Freytag storytelling framework (exposition → rising action → climax → falling action → resolution). The scenes
built so far, in order (Freytag step per scene: Emily to annotate in STORYBOARD.md "Scene sequence"):
- 0 Title: has remote work made life in New York better?
- 1 What happened to working from home? [remote job postings, NYC]
- 2 Who gets to work remotely? [remote share by occupation, US]
- 3 How does remote work change our day? Then who benefits [ATUS time use]
- 4 Who are you? The viewer's own report [ACS 2024 microdata estimates] (resolution)
Placeholders removed Nov 29 (exposition card, subway ridership, office market, falling action, resolution); the
population map + rents scene is archived (Archive D, Nov 29). Add new
scenes here when they have a claim and data.

## Git workflow
- After checking a working feature, remind me to `git add -A && git commit`.
- If a change breaks a scene, inspect the diff before deciding whether to restore it.
- Shared repository: Emily and a teammate both push to `main` on GitHub (private repo). Start work with
  `git pull --rebase`; pull again before pushing. Never commit licensed or oversized data (CoStar exports,
  `static/costar_rent_*`, IPUMS ATUS extracts); `.gitignore` lists them.

## Definition of done
- `npm run dev`, no console errors, including while scrolling.
- Sticky graphic and 5-7 core steps, one per storyboard scene. Compare count and rate.
  Each transition changes one thing. Optional scenes may extend this.
- Factual claims supported by the CSV; no unsupported or overstated wording.
- Optional stretch: review every sentence against the CSV and document a correction or verified example.
