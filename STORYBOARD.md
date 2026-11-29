# Storyboard: How can the flexible work economy improve our lives and cities?

Follows `CLAUDE.md` (audience, pacing, claims and evidence). Story structure: Freytag
(exposition → rising action → climax → falling action → resolution).

**How to read this file**

- Each numbered scene has a table: **Graphic state | Intended claim | What changes**. One row per
  scroll step. The first step of a scene establishes its graphic; each later step changes ONE thing.
- **Draft narration** is Claude's proposed on-screen text. It uses only the claims supplied in
  `CLAUDE.md` and the numbers listed under *Evidence*. Status stays **DRAFT — awaiting Emily's review**
  until you approve or rewrite it.
- **Evidence** lists every number in the narration and where it comes from. Scenes without loaded
  data have no numbers; their narration is a placeholder.
- No scenes, trends, or causes beyond the ones you supplied. Items you haven't specified are marked **TBD**.

**Design** (applies to every scene)

- Pink + green color scheme. Pink = backgrounds and accents (title page on a pink background).
  Green = any highlight: the data line, the active text card, links/kickers.
- Layout: chart on the left; text cards on the right, sticky beside the chart while their step scrolls.
  On phones, the chart sits on top and the card pins to the bottom of the screen.
- No running-year watermark on charts. No title/subtitle above charts; a short in-chart label names the measure.
- Minimal text (CLAUDE.md, Writing): one short sentence per step where possible. Step text is plain text
  (no box), regular weight, with the key phrase underlined in green. Chart value labels show on hover.

**Scene sequence** (renumbered Nov 29, Emily: placeholders removed, archived scenes moved out of the numbering;
the Freytag column is for Emily to annotate)

| Scene | Question / content | Beats | Was | Freytag (Emily) |
|---|---|---|---|---|
| 0 | Title page: "Has remote work made life in New York better?" | 0 | 0 | |
| 1 | What happened to working from home? NYC job ads as 100 cutout figures, 2019 → 2026 (isotype) | question, 1a–1g | 2a (2a-i … 2a-vii) | |
| 2 | Who gets to work remotely? The top 10 occupations as a line-up of figures (US job ads) | question, 2a–2b | 2b (2b-i, 2b-ii) | |
| 3 | How does remote work change our day? 266 workdays as a day grid (3a–3h); then who benefits: the same people by education, pay and sex (3i–3n) | 3a (question) … 3n | 3 | |
| 4 | Who are you? The viewer's own report: a questionnaire (4a), then a one-page report in the manner of a résumé / fashion one-sheet (4b) | 4a–4b | new (Nov 29) | resolution (Emily) |

Removed placeholders: the old scene 1 (exposition, no graphic), scene 4 (subway ridership, no data), scenes 6–7
(falling action, resolution: TBD), and the parked office-market plan. Archived (outside the numbering, see "Archive"
at the end): **A** NYC line chart + city ranking (was 2c–2d), **B** time-use stacked bars (was 3i, before the day
grid's people view), **C** drawn figure props (Nov 29), **D** population map + asking rents (was scene 4, archived
Nov 29; the story now ends with scene 3).

---

## Narration guideline (Emily, Nov 29)

- Write for the average New Yorker: plain, concrete, a little surprising; say what it means for a day, not what the
  dataset is.
- Lead with the key statistical difference and underline it in green (`<span class="hl">`): the number or the gap,
  not the topic word. Name the activity in bold.
- One idea per beat, one or two sentences. Hedge in plain words where the data is thin ("a hint rather than a
  finding"), never with jargon.
- Descriptions and comparisons only, no causal claims (CLAUDE.md).

## Scroll module (Emily, Nov 29)

From beat 2b on, scrolling has one rhythm: **one beat = one module = 50vh**, the pace at which the occupations
join in 2b (Emily: "the speed at which I am scrolling past the 6th occupation to the 5th is good"). Use it for all
later scenes unless a scene says otherwise.

| Moment | Scroll | Why |
|---|---|---|
| a beat (one change) | 1 module (50vh) | the base unit |
| a sub-beat inside a long step (an occupation joining, a map year) | 1 module each | 2b: ranks 5 → 1, one per module, the last held one more (Archive D used it for its map years: 2020 → 2025, one per module) |
| a question beat | 2 modules | the question alone, then the visualization underneath |
| a change of scene | 3 modules | the last beat held for one, then the 100vh slide until the next scene's graphic is pinned (the next scene's question arrives exactly then) |

Measured from step activation to step activation (desktop and phone): 2b → 3a question 350vh (4 figure
modules + slide), 3a → 3b 100, 3b → 3n 50 each; a scene change after 3n would be 150 (the story currently ends there; Archive D,
the old scene 4, followed the same rules).

## Question beats (Emily, Nov 29; revised the same day)

**Rule: text appears one beat ahead of the visualization, always.** Every scene opens with a **question beat** in
three moments: (1) the question alone, large in the middle of the empty scene background; (2) halfway through the
beat, the visualization fades in underneath it; (3) the next step removes the question (same motion as its entrance,
reversed) and the explanation begins. Style (as Emily liked in scene 1): black title, no shadow or glow, on a text box in the
scene's solid background color (page color; pale pink in scene 2), so it reads the same over the empty page and over the
visualization (`SceneQuestion.svelte`). **Narrow box (all scenes):** sized to the words, at most 13 characters per line
at the title size (and never wider than 80% of the screen), with tight padding, and placed in an empty part of the
visualization wherever there is one (see the table). The scene's own labels and explanation text stay hidden until the question
has gone.

| Scene | Question | Shown over |
|---|---|---|
| 1 | What happened to working from home? | the isotype (2019), box inside the empty middle of the figure grid; the % / month label waits for 1a |
| 2 | Who gets to work remotely? | revised Nov 29 (Emily): the question alone in the middle of the pale pink page; in the second half the line-up (rule lines + figures, on an opaque pink panel) **slides in from the left** and covers it; the top narration starts with "These occupations rank highest…" |
| 3 | How does remote work change our day? (shortened from "…the way we spend our time?" so the narrow box is 3 lines, not 5) | the full-bleed day grid, which sweeps in during the second half (beat 3a); revised Nov 29 (Emily): the question sits **beneath** the grid, so the sweep covers it; the old title over 3b is gone |

Each question beat is one empty scroll step: 150vh in scenes 1 and 2; from scene 3 on, two scroll modules (100vh,
see "Scroll module"): half the question alone, half with the visualization.

## Scene 0: Title page

**Scene 0 (exposition), revised Nov 28 — awaiting review.** No kicker. Title block placed like the City Planner story's
opening card (centred block, left-aligned text, max 960px; title 26ch, paragraph 34em, same type sizes).

**Revised Nov 29 (Claude, per Emily: an intro paragraph that gives background and draws the reader in). Background:
grey `#aeb7c0` (the Okabe–Ito work grey) instead of pink.** Status: **DRAFT — awaiting review.**

> **Has remote work made life in New York better?**
> Before COVID, fewer than **1 in 20** New York job ads offered remote or hybrid work. Today, about **1 in 5** do. For many New Yorkers, the workday has quietly moved to the kitchen table and the couch. But who actually gets that option, and what do they do with the hour the commute used to take? From job ads to a single day, minute by minute, here is who works from home, and who comes out ahead.

Evidence: "fewer than 1 in 20" = every 2019 month ≤ 4.96%; "about 1 in 5" = Aug 2026 20.64% (scene 1); "the hour the
commute used to take" = commute 1 h 11 min on days away vs 11 min on WFH days (scene 3d). "Who gets that option" and
"who comes out ahead" point to scene 2 and scene 3i–3n; the kitchen table and couch are imagery, not a measured claim.
Colors on the grey: text `#3a3236` (6.1:1), numbers bold in a deeper green `#0b5e33` (3.9:1).

("1 in 20" and "1 in 5" in the highlight green; revised Nov 28 per Emily: one sentence only. Emily's wording said
"New York jobs"; kept as "job ads" because the data counts job ads.)

Evidence (`top10_remote_cities_2019_2026.csv`, New York, NY): every 2019 month ≤ 4.96% (less than 1 in 20); Aug 2026
20.64% (about 1 in 5).

| Step | Graphic state | Intended claim | What changes |
|---|---|---|---|
| 0 | Full-screen title page on a pink background. Title = our question, framed by the exposition: "How can the flexible work economy improve our lives and cities?" Smaller, more legible title type. Scroll cue. Reference/precedent: Dropbox *State of Work* (stateofwork.dropbox.com). | None. Poses the question. | Animation that the reader scrolls to activate and scrolls past: **TBD (design later)**. |

**Draft narration** (subtitle under the title). Status: **DRAFT — awaiting Emily's review**

> Remote work is part of everyday life in New York. How does it change our lives and our city?

**Evidence:** none needed (no factual claim).

---

## Scene 1: What happened to working from home? (isotype)

Data: `static/top10_remote_cities_2019_2026.csv` (New York, NY), loaded with `d3.csv` in `onMount`. Measure:
`Percent` (monthly share of new job ads that explicitly offer hybrid or fully remote work).

Layout (see CLAUDE.md "Visual storytelling style"): isotype fills the screen with an empty space in the middle;
narrative (dark text, no box; key phrase underlined in green) rests above the centre; data label (% and month) centred
under it, with a gap.

| Step | Graphic state | Intended claim | What changes |
|---|---|---|---|
| 1a … 1g | **Isotype** (`IsoPeople.svelte`): 100 copies of one cutout-figure image (`static/iso_figure.png`) = 100 NYC job ads, in even, complete rows around a centred empty space (desktop e.g. 15 × 9 minus a 7 × 5 hole; phones: rows above and below a full-width band). Figures with a pink laptop in front = remote or hybrid = monthly `Percent`, rounded **down** to whole figures, in a fixed shuffled order. Data label (centre, under the narrative): "16.6%" / "Jan 2024". Key (bottom): "1 figure = 1 in 100 NYC job ads; laptop = remote or hybrid". | One beat per step (narration below). | Each step scrolls through its own months (progress-driven); longer stretches get taller steps. 2a-i establishes the graphic. |

Text style: plain text on the page (no box), regular weight; the key phrase is underlined in green.

**Narration, beats 1a to 1g (isotype).** Status: **REVISED (Nov 28, Emily's outline) — awaiting review**

| Step | Months | Narration | Evidence (NYC monthly `Percent`) |
|---|---|---|---|
| 1a | 2019 |Prior to COVID, fewer than **5 in 100** jobs offered remote or hybrid work. | 2019 max 4.96% (Feb) |
| 1b | Jan–Jun 2020 | In spring 2020, that number more than doubled in two months. | Feb 4.38% → Apr 11.05% (2.5×) |
| 1c | Jul 2020–Mar 2022 | For two years, it remained at about **15**. | 13.97–16.76% throughout |
| 1d | Apr 2022–Apr 2023 | Nearing April 2022, as offices reopened on hybrid schedules, it jumped to nearly **20**. | Mar 16.76% → Apr 19.46%; stays 17.6–20.3% to Apr 2023 |
| 1e | May 2023–Apr 2024 | Eventually, big employers began ordering staff **back to the office**. By April 2024 this percentage slipped down to **15**. | Apr 2023 20.33% (peak of that run) → Apr 2024 15.28% |
| 1f | May–Jul 2024 | But within three months, remote work options were back in **20%** of the job pool. (Emily's line, Nov 29, grammar only: "remote work option added to 20% of job pool" could read as "added 20 points".) | Apr 15.28% → Jul 2024 20.19% |
| 1g | Aug 2024–Aug 2026 | Not far from its all-time high — today, the job market offers **20** hybrid or remote jobs out of every **100**. | 18.95–21.26% since Aug 2024; all-time high 21.26% (Jan 2025); Aug 2026 20.64% |

Context in 1d and 1e is **timing, not a measured cause** (the job-ad data cannot show why): spring 2022 offices
reopened with hybrid schedules (e.g., Google April 4, Apple April 11, 2022) while U.S. job openings and quits hit
records in March 2022; in 2023 large employers tightened return-to-office rules (e.g., Amazon three days a week from
May 2023, Google and Meta later in 2023). Sources: CNBC (Mar 2, 2022), Fortune (Mar 4, 2022), CNBC (May 3, 2022),
Bloomberg (Feb 17, 2023), Washington Times (Sep 6, 2023).
Emily's outline said "reached 20%" in April 2022 and "rose back to 20%"; the data says 19.5% (nearly 20) and 20.2%
(above 20). "All-time high" is softened to "near its all-time high" (latest month 20.6% vs peak 21.3%).

---

## Scene 2: Who gets to work remotely? (occupation line-up)

Data: `static/top25_remote_occupations_2019_2026_summary.csv` (**US-wide**, not NYC).

Figures: `static/images/*_pink.png` (Nov 29). Background: options replacing the pink wall, see COLOR.md "scene 2 background" (`?occ=a|b|c|d`). Layout: full-screen wall of horizontal rule lines (one per percentage point, labelled every 5% on the right; the
top line is 25% in 2a, 30% in 2b), cutout figures standing on the 0% line, narration (two short lines, no list, the
same for the whole scene) at the top, right above the top line.

| Step | Graphic state | Intended claim | What changes |
|---|---|---|---|
| 2a | **Occupation line-up** (`OccLineup.svelte`): ranks 6–10 of the top 10 US occupations by `Remote_Share_Pct`, one white cutout per occupation (`static/images/`), large. Each figure stands on the 0% line and its height = its remote share, so the top of the cutout lands on its % on the rule lines behind. Reading above each head in green (`--green`, as the % in 2a), same size as the titles. Under the feet, in a fixed-width slot (same for every occupation): the rank (medium, grey, like "in"/"since") and the occupation title in bold, the full SOC minor-group name from the data (`Occupation` column), not abbreviated; below it, on two lines, "**9.3%** in **2019**" and "**↑ 3** since **2019**" (2019 share; change in rank = 2019 rank − rank, ↑ up / ↓ down / "– same rank as 2019"; numbers bold, words medium, like the outfit credits in the reference photo). Note: the current rank is for the whole period (Jan 2019–Aug 2026 average), which includes 2019; the 2019 rank (of 95) shows on hover. Each figure holds a pink laptop (lid only, white dot), rotated/skewed into perspective per figure (all ten measured from Emily's two mockups). The wall runs 0–25% and fills the screen. Key: "Figure height = share of US job ads offering remote or hybrid work, Jan 2019–Aug 2026. Source: WFH Map (Hansen et al.)". | Across the US, the occupations ranked 6th to 10th offered remote or hybrid work in 17–21% of job ads. | Establishes the line-up (narration line 2, "These occupations rank highest…", appears as the laptops land), built up as it scrolls (150vh step, starting ~75vh after the wall pins): on the way in, figures only; on reaching the step, rank + title flip up like flashcards, left to right; ~45vh later, the laptops swipe in from the left edge to their places, and the remote share (green, as the % in 2a) and the 2019 line flash up. Scrolling back reverses it. |
| 2b | One long step (progress-driven, 250vh: one scroll module per figure). On entering, the scale shrinks to 0–30% (the 30% line takes the place of the 25% line); then ranks 5, 4, 3, 2, 1 swipe in from the left **one at a time** (about every 50vh), each pushing the figures already standing to the right. The row is wider than the screen, so the last figures are cut off at the right edge (like the reference photo); neighbours overlap slightly. | Lawyers and judges lead (28.1%); the top five range from 24.1% to 28.1%. | Adds ranks 1–5 (animated). |

**Narration, beats 2a and 2b (occupation line-up).** Status: **NEW (Nov 28) — awaiting review**

> Who gets to work remotely?
> These occupations <u>rank highest</u> for the share of remote and hybrid positions out of all their positions.

(Nov 29: "all their positions", so it reads as each occupation's own ads, not all US jobs. One narration for 2a and 2b, Emily's Nov 28 edit. Emily wrote "for the number of remote and hybrid jobs"; the
data is a **share** (% of each occupation's job ads), not a count, so the text says "share". "US" is in the key.)

The occupations and their shares are no longer listed in the narration (Emily's Nov 28 mockup): they are on the
graphic: the share above each head, the rank and title under the feet (1 Lawyers, Judges, and Related Workers 28.1% ·
2 Mathematical Science Occupations 27.6% · 3 Media and Communication Workers 25.0% · 4 Computer Occupations 24.3% ·
5 Advertising, Marketing, Promotions, Public Relations, and Sales Managers 24.1% · 6 Business Operations Specialists
21.2% · 7 Social Scientists and Related Workers 20.6% · 8 Financial Specialists 20.4% · 9 Sales Representatives,
Wholesale and Manufacturing 18.5% · 10 Legal Support Workers 17.4%).

Evidence: `top25_remote_occupations_2019_2026_summary.csv`, `Remote_Share_Pct` = posting-weighted share of **US** job
ads offering remote or hybrid work, Jan 2019–Aug 2026, SOC 3-digit minor groups with ≥ 10,000 postings
(`top25_remote_occupations.R`). Values on the graphic are read from the CSV, rounded to 1 decimal.
Caveat: the data is national, not NYC-specific; the key says "US".
2019 line: `Share_2019_Pct` (posting-weighted 2019 share) and `Rank_2019` of `Occupations_Ranked` (= 95: every SOC minor group
with ≥ 10,000 postings 2019–2026, ranked by 2019 share, 1 = highest). Columns added to `top25_remote_occupations.R` on
Nov 28 and written into the summary CSV (computed from the same source sheet; re-run the R script to refresh the xlsx).
Top 10 in 2019: Lawyers 4th, Math science 8th, Media 2nd, Computer 11th, Advertising 5th, Business operations 6th,
Social scientists 7th, Financial specialists 18th, Wholesale sales reps 3rd, Legal support 32nd.

---

## Scene 3: How does remote work change our day? (day grid, then who benefits)

Data: `static/atus_demographics_outputs/02_group_summary.csv` (American Time Use Survey via IPUMS; five boroughs,
2020–2025; weighted means; script `atus_demographics_g1_g2.R`; notes `atus_remote_work_time_use_notes.md`).
Groups: **G1 worked from home** = did some paid work at home on the diary day (130 people; 110 fully, 20 partly);
**G2 worked away** = worked that day, none of it at home (136 people). Not "remote work capability": the survey
records where people worked on one day.

| Step | Graphic state | Intended claim | What changes |
|---|---|---|---|
| 3a | **Day grid, full bleed** (`TimeGrid.svelte`, canvas): 266 columns, one per person, no gutter, filling the whole screen; WFH days (130) on the left, non-WFH days (136) on the right, a hairline between them; each group sorted by work start time. 288 rows = 5-minute slots, **4 am at the bottom**, rising to 4 am the next day at the top; each cell = the activity that filled most of those 5 minutes. **No text, no legend.** | (visual hook) | Columns sweep in from left to right. |
| 3b | Same grid shrinks to the centre (about 80% of the screen: 17vh top, 7vh bottom, 10vw each side) over 1.8 s (half the earlier speed). The question and a two-sentence explanation of the survey appear above; the groups are shown as the scene 1 cutout figure (no text label; screen readers get "WFH days (130)" / "Non-WFH days (136)"), and a pink laptop swipes in from the left edge of the screen to the WFH figure; hour labels (4 am … 4 am, bottom to top) fade in after the shrink. Colours: **Night** scheme (COLOR.md "Day grid"). **Hover (from 3h on):** every cell of the hovered activity in the hovered group (WFH or non-WFH only) stays in colour; everything else dims. A short label gives the activity, what it covers, the group's weighted daily average ("2 h 43 min average") and a plain comparison ("About 20 minutes more than non-WFH days": raw difference, rounded to 5 min, or to 15 min above an hour; "About the same" under 5 min). No legend yet (later beat). | How does remote work change your time spending? | The grid shrinks; labels fade in. |
| 3c | Same grid; **work in white**, every other activity in one muted color (`mute`, default deep indigo `#2f2a4a`; options in COLOR.md). Colors cross-fade between beats (0.6 s). No hover. | Both groups start around 8:30 am on weekdays, but WFH days run later (to about 6 pm vs 5 pm), with a little less work overall (7 h 15 min vs 7 h 45 min). | Work turns white, the rest turns indigo. |
| 3d | **Commute** in white (biggest change). | Commute: 1 h 11 min on non-WFH days vs 11 min on WFH days, about an hour back every day. | Highlight moves to commute. |
| 3e | **Housework and cooking** in white. | About half an hour more on WFH days: 1 h 17 min vs 47 min. | Highlight moves. |
| 3f | **Sleep** in white. | About 25 minutes less sleep on WFH days (8 h 7 min vs 8 h 33 min), but the gap disappears after controls. | Highlight moves. |
| 3g | **Caring for others** in white. | 36 min vs 15 min, mostly children at home; too few people to be sure. | Highlight moves. |
| 3h | Full colors again; **hover is live**. | Hover over the grid to compare any activity. | Colors return; hover on. |
| 3i | **People view** (Emily, Nov 29): the same columns fly (1 s) out of the full grid into small multiples about people. Layout per Emily's screenshot: two stacked rows of mini grids at the top, just under the narration (about 7% of the screen tall each; the canvas reaches 70px above the grid's box for this), WFH days on the upper row (row icon: figure + pink laptop), non-WFH days on the lower row (figure); the block's large cutout figure below the bars, left-aligned with them, its label under it. One block, "All workers". Every person keeps the same column width, so bar width = head count. Full colors, **no numbers**. No hover. | From here on, the scene is about people, not time. | The grid breaks into two rows of people. |
| 3j–3n | **Who gets a WFH day, and who took advantage?** People view, one **block (column) per trait level**, ordered **most to least** (Emily, Nov 29): Graduate, Bachelor's, No degree; $1,500+, Under $1,500, Not reported; Women, then Men. WFH bar over non-WFH bar, so a level's two groups compare straight down; the value (bold) right of each bar (under it on phones); the level's icon + name under the bars (icons: see the graphic standard row). Same column width for every person in a beat; doers of the highlighted activity first. Colors and bar styles: see the graphic standard row below. No hover. Cut Nov 29 (Emily): care by age, couples (housework + care), commute split, leisure by sex, leisure by age. | See narration below. | Highlight moves and the people regroup. |
| 3j–3n graphic standard | Emily, Nov 29 (revised the same day). **Row marks:** the pink laptop on the WFH row only; nothing on the non-WFH row. **3j–3k (education, pay):** solid mini grids, no outline: work in its own category color (Night `#c6bcc2`), everything else in the mute color. **3l–3n (exercise, care, housework):** hollow bars (1px outline in the dark Night color `#2f2a4a`, empty inside); the people who did the activity filled in the dark Night color `#2f2a4a`, the activity in its own category color (exercise green 3.9:1, care purple 3.3:1, housework orange 6.6:1 on that dark). **Block icons** (Emily, Nov 29): 3i keeps the original color figure (`static/iso_figure.png`); later beats use her isotypes in `static/images/`, black-and-white versions (men: `men isotype bw.png`) (`… isotype bw.png`; the default figure is `static/iso_figure bw.png`, also used for the group icons over the grid; scenes 1–2 keep the color cutout): women (hair), bachelor's (books), graduate (more books), under $1,500 ("mid income"), $1,500+ ("high income"); the default cutout figure for men, no degree and pay not reported (`LEVEL_ICON` in `NewYorkerStory.svelte`). The drawn pink props tried earlier are archived (Archive C, `archive/archive-C-FigureProps.svelte`). **Captions** (Emily, Nov 29): under each icon, left-aligned with it: the level in bold, then the beat's secondary insight in regular type, left-aligned (Emily, Nov 29: no justification). The captions, values and frames appear only once the people have landed (they fade out as soon as a beat change starts), so the next beat's labels never flash over the old layout. 3i: no label under its one icon. | | |

**Narration, 3a–3b.** Status: **DRAFT (Nov 29)** — 3a: no text. 3b: the question "How does remote work change your time
spending?" shows while the grid shrinks; when the pink laptop lands on the WFH figure (about 3 s in), the survey note
replaces it in the same spot, and the title stays off for the rest of the scene. + "The American Time Use Survey asks people to recount one day, minute by minute. Each column is one New York
worker's day, recorded between 2020 and 2025." (Emily, Nov 29; checked: all 266 diaries are from 2020–2025, one per
person — 2020: 42, 2021: 55, 2022: 59, 2023: 44, 2024: 28, 2025: 38; none from mid-March to early May 2020, when the
survey paused. ATUS: Census Bureau phone interview for BLS, one person per household, about the previous day from 4 am.)
Hover label typography follows the scene 2 labels: large bold activity name; the rest one size, two styles (numbers bold
ink, words medium grey). Next: beats that highlight categorical differences (e.g. the commute band just below Group 2's work block),
then a beat that adds the legend. Group labels: Emily's mockup had "WFH days" twice; the right group is
"Non-WFH days" (worked that day, none of it at home).

**Narration, 3c–3h.** Status: **DRAFT (Nov 29) — awaiting review.** Order: work first, then the other activities from the
biggest to the smallest raw change (minutes, WFH − non-WFH): commute −60, housework +31, sleep −26, care +21. Next in
line if a beat is added: leisure +21 and sports +16 (sports is one of only two gaps that hold after controls, with
commute). Work timing: medians of weekday diaries in `05_timeline_slots.csv` (unweighted): first work slot 8:30 vs
8:24 am, last work slot 6:00 vs 5:00 pm (notes, weighted: start ~8:45 for both, end 6:41 vs 5:16 pm).
Revised Nov 29 (Emily's script; bold = activity, <u>underline</u> = the key difference, in green on the page):
> 3b: The American Time Use Survey records how participants spent one day, minute by minute. Every column is one New Yorker's workday, recorded between 2020 and 2025.
> 3c: New Yorkers love to **work**: WFH days end later (about 6 pm vs 5 pm on weekdays) and are more broken up, with other things mixed in. Overall, <u>30 minutes less work</u> on WFH days (7 h 15 min vs 7 h 45 min).
> 3d: The biggest change: the **commute**. Days away from home cost <u>1 h 11 min</u> of travel; on WFH days, just 11 minutes. That's about an hour back, every day.
> 3e: WFH days also allow <u>half an hour more</u> **housework and cooking**: 1 h 17 min vs 47 min.
> 3f: **Sleep** barely differs (8 h 7 min vs 8 h 33 min), and WFH workers don't sleep in: on weekdays both wake around 7 am. They <u>go to bed later</u>, though: about 11:10 pm vs 10:30 pm.
> 3g: Time **caring for others**, mostly children at home, more than doubles: <u>36 minutes vs 15</u>.

Edits to Emily's script, for accuracy: 3c "TLDR: remote work grants you 30 minutes less work" → "TL;DR: 30 minutes less work on
WFH days" (a description, not a cause; and the gap comes from weekend WFH days, see evidence). 3f Emily asked whether
WFH workers wake later: checked, they don't on weekdays (median first awake slot 7:00 am in both groups; means 7:07 vs
6:53), but they go to bed later (median start of the night's sleep 11:12 pm vs 10:30 pm; weekday diaries, unweighted,
`05_timeline_slots.csv`); so the sentence says that. The sleep gap also disappears after controls ("barely differs").
3g: the "too few people to be sure" hedge was removed in Emily's script; care is not significant after controls (notes).

Evidence for 3c (from `05_timeline_slots.csv`, unweighted medians/means): weekday last work slot 6:00 vs 5:00 pm;
weekday non-work time inside the work span 60 vs 30 min (median), interruptions 1.40 vs 1.05 per day (mean),
activity changes 15.0 vs 13.6 per day (mean); weekend workdays: 75% of WFH ones have under 4 h of work (median
1 h 56 min) vs 10% of non-WFH ones (median 8 h 2 min). "30 minutes less" = weighted means over all 266 days
(434.7 vs 465.2 min); on weekdays alone WFH days have about as much work or more.
> 3h: Hover over the grid to compare any activity.

**Narration, 3i (people view).** Status: **DRAFT (Nov 29) — awaiting review.** No numbers; says the next beats are about people, not time:
> 3i: Now, who **benefits** the most from WFH? (Emily, Nov 29; was "So far, this was about time…")

**Narration, 3j–3n ("who gets a WFH day / who took advantage").** Status: **DRAFT (Nov 29) — awaiting review.** Weighted, from
`06_who_by_trait.csv` (WFH vs non-WFH days, women / men; n = 76 / 54 WFH, 68 / 68 non-WFH):
> 3j: <u>9 in 10</u> WFH workers have a college **degree**, vs about 4 in 10 of those who don't work from home. (Bachelor's or more: 89.6% vs 42.8% of each group, weighted.) Under the icons — Graduate: Work about an hour less on WFH days: 7 h 17 min vs 8 h 19 min on commute days, the longest workday of any group. Bachelor's: Work half an hour less on WFH days: 7 h 7 min vs 7 h 39 min. No degree: Work about the same either way (7 h 43 min vs 7 h 38 min). Only 14 had a WFH day. (Checked Nov 29, `atus_00009.csv`, weighted mean minutes of work, 0501xx: graduate 437 vs 499 (n = 60 / 30), bachelor's 427 vs 459 (56 / 37), no degree 463 vs 458 (14 / 69). Descriptive only; WFH days include more weekend days, which are shorter.)
> 3k: And they're **paid** more: <u>6 in 10</u> earn $1,500 or more a week, vs 2 in 10 of those who worked away. Under the icons — $1,500+: Typical pay of a WFH worker: $1,923 a week. Under $1,500: Typical pay of those who worked away: $808 a week. (59.4% vs 20.5%; medians of reported weekly earnings, 02_group_summary.csv: $1,923.07 vs $807.69; each median falls inside the band it is printed under. Moved from the top narration, Emily, Nov 29.)
> 3l: Who took advantage? On WFH days, <u>far more men</u> **exercised**, twice the share of women. (45.6% vs 22.7%.) Under the icons — Women: 23% exercised on WFH days; on commute days, fewer than 1 in 10 (9%). Men: 46% exercised on WFH days; on commute days, fewer than 1 in 10 (7%). ("Commute days" = worked away from home; 95% of those days include travel to work.)
> 3m: Women spent <u>more time</u> **caring**, most of it for children. Under the icons — Women: On WFH days, more than triple their time on commute days: 54 min vs 16. Men: Barely changes: 10 min on WFH days, 14 on commute days. (Women 53.7 vs 15.9 min; men 10.2 vs 13.7. Checked Nov 29, `atus_00009.csv`, weighted: of women's 53.6 care minutes on WFH days, 43.4 are caring for household children (codes 0301–0303), 3.7 household adults, 6.5 people outside the household.)
> 3n: However, men <u>doubled</u> their time on **housework and cooking** on WFH days. Under the icons — Women: Still do more: 1 h 29 min on WFH days, 1 h 9 min on commute days. Men: 1 h on WFH days, 29 min on commute days. (Men 60.3 vs 28.5 min; women 88.8 vs 68.8.)

**Cut beats (Emily, Nov 29), narration kept for reference**:
> (cut) Care by age: It peaks in midlife, the sandwich years: on WFH days, <u>half of 45-to-64-year-olds</u> **cared** for someone, vs 8% on days away. (50.3% vs 8.2%; n = 33 vs 62. Care participation × age 45+ interaction p = 0.002.)
> (cut) Couples, housework + care: In couples where both work, WFH days hold <u>2 h 45 min</u> of **housework and care**, more than double the 1 h 11 min on days away. (164.7 vs 71.1 min; n = 41 vs 38. Housework × partnered interaction +33 min, p = 0.052, borderline.)
> (cut) Commute, fully vs partly at home: The **commute** left on WFH days belongs to split days: <u>82%</u> of those who worked partly at home still traveled to work, vs 5% of those fully at home. (82.2 vs 4.9%; n = 20 partly, 110 fully: small.)
> (cut) Leisure by sex: And the extra **free time** went mostly to men: <u>3 h 41 min</u> of leisure on WFH days, an hour more than men on days away. Women's stays at about 2 hours either way. (220.9 vs 157.1 min; women 122.6 vs 122.9. No significance test yet.)
> (cut) Leisure by age: The most **free time** of all: workers 65 and over relax <u>4 h 47 min</u> on WFH days, vs 2 h 35 min on days away. Only 16 of them were surveyed, so take it as a hint. (287.4 vs 155.3 min; n = 16 vs 19.)

Traits (atus_timeline_slots.R, same definitions as atus_demographics_g1_g2.R): education from EDUC (40 bachelor's,
41–43 graduate, else no degree); household from SPOUSEPRES / SPEMPNOT (no partner / partner employed = both work /
partner not employed = one earner); pay from EARNWEEK (under $1,500 / $1,500+ / not reported); age from AGE.

Hover comparisons are raw differences only (Emily: concise). Work's description depends on the group: WFH days
"Paid work, main or second job, mostly at home." (85% of WFH-day work minutes were at home, weighted; the other 15% is
the 20 partly-at-home days) and non-WFH days "Paid work, main or second job, away from home." Which gaps hold after controls, for the narration (from `atus_remote_work_time_use_notes.md`; averages = weighted means in `02_group_summary.csv`,
WFH vs non-WFH): commute 11 vs 71 min ("about an hour less … the clearest difference", holds after controls);
sports 20 vs 4 min ("32% vs 8% exercised", holds after controls); housework and cooking 77 vs 47 min ("about half an
hour more; borderline after controls"); care 36 vs 15 min ("mostly time with children at home, too few people to be
sure"; 29 of the 36 min are household children); leisure 163 vs 142 min ("about 20 minutes more; borderline"); work
435 vs 465 min and sleep 487 vs 513 min ("less on WFH days, but no real gap after controls"); eating 61 vs 62 min
("about the same"); everything else: no insight. Controls = age, sex, self-employment, full time, weekday, industry,
year.

Data, 3a–3b: `static/atus_demographics_outputs/05_timeline_slots.csv` from `atus_timeline_slots.R` (Final Project). The
file on the page was produced with the same rules in Python on Nov 28 (sample and groups match
`01_persons_g1_g2.csv`: 266 people, same G1/G2 and work minutes); re-run the R script to replace it.
Includes all 266 workdays (84 weekends), per Emily's choice.


---


---

## Scene 4: Who are you? Your New York remote work report (resolution)

Notes: `wfh_report_viz_handoff.md` (statement library, data contract, wording rules) and `wfh_profile_report_concept.md`
(data build) in the repo root. Data: ACS 2024 1-year (IPUMS USA), New York City residents (67,511 people, 32,242
workers), built by `wfh_profile_report_data.R` (Final Project) → `wfh_report_data/`; web copies in
`static/wfh_report/` made by `scripts/prepare_report_web.py` (only the `shown_*` columns, 4 decimals; about 11 MB,
loaded in the background). Statement logic: `src/lib/report.ts`, a port of `make_report()`; checked against
`report_example_personas.csv` for five personas (Queens new grad, Bronx nurse, Brooklyn media worker, Staten Island
public servant, Queens restaurant worker): every odds, commute, borough, newcomer and money statement matches.

| Step | Graphic state | Intended claim | What changes |
|---|---|---|---|
| 4a | **"Who are you?"** (revised Nov 29): a small isotype figure (a quarter of its earlier size; it follows the answer to Sex: women / men isotype, else the default figure) beside the heading, then one column of questions, each **on its own line above its drop-down**: Age and Sex side by side ("the census records only female and male"), then brief questions: "What is your household like?", "How far did you go in school?", "What industry do you work in?", "Which borough do you live in?", "Do you primarily work from home?" (yes, mostly / no, I mostly go in; only changes the framing sentence). Modern drop-downs: no box, an underline and a down arrow; the underline turns green on focus. Values are those of the report tables; every question may be skipped (—). Type: the site's font. One scroll module. | You can find yourself in the census. | The form fades in after scene 3. |
| 4b | **The report** (revised Nov 29, twice): an A4 sheet on the page color of scene 1 (`--page`, hairline, soft shadow; margin a quarter of the first version) slides up over the form, then scrolls past (one module plus the sheet's overflow). Photo top-left; title "Your remote work report" in bold black, no highlight; the answers as small labels over pale blocks. Each finding **leads with its number**, highlighted in a saturated box with a small dark label beside it; the insight below is plain text (no highlight) in the finding's dark hue, 2 pt smaller than before. One Okabe–Ito-based pair per finding (work from home blue, commute vermillion, borough green number with Okabe–Ito reddish-purple text `#cc79a7`, newcomers black, arrivals sky / navy, pay amber / green). Type: the site's font (Inter Tight tried and dropped). **Wording** (`src/lib/report.ts`): communicative and interpretive, not didactic or deterministic; no number said twice. Formula: set the viewer's group against the other groups: the city as a whole, and for the one answer that stands out most (top or bottom of its trait, beyond the 90% MOE, extremes ≥ 10% apart; a different answer per finding where possible; never education levels against each other) the other categories of that answer, city-wide, in two short sentences (no run-ons). The odds finding ends "You are among the majority / minority in your group"; the commute gives the city's average trip (means) as its own sentence; the borough finding says where yours sits without the other boroughs' numbers. Borough: set against the other four boroughs; arrivals: the three origins set against each other and against all newcomers; pay and room: remote vs commuting workers like you ("close enough to call it even" when within the MOE). **Exact matches only** (Emily, Nov 29): every number describes people with exactly the viewer's answers; the R script's fallback rows (`shown_*`, which dropped answers when fewer than 50 people matched) are not used (`scripts/prepare_report_web.py` now keeps `estimate`, `moe90`, `n`, `n_yes`). Under 50 people (200 for newcomers), the city comparisons and verdicts are left out and the footer warns in dark vermillion: "There are seriously not enough people like you in the survey: only N out of 32,242 New York workers surveyed are like you. Read these numbers with care…" with the margin of error when it can be measured; no match at all leaves those findings out. The ACS sees only people who live in NYC now, so the report cannot say how many people like you moved out. **Remote figure** (Emily, Nov 29): when "Do you primarily work from home?" is yes, the pink-laptop layer `static/images/remote png.png` (same 242 × 303 frame) is laid over the women / men / default figure, in 4a and 4b. **After the sheet, two choices:** "See a random profile" (random answers: the five survey answers drawn among the 121 combinations at least 50 people match exactly, borough and remote drawn freely; scrolls back to the top of the sheet) and "Go to the urban planner's story" (back to the landing page's first step with Urban Planner chosen, its story loading below). | How people like you fit into the census: your odds of working from home, the commute, your borough, newcomers and where they came from, pay and space. | The sheet slides up; the findings follow the answers. |

Findings (from the handoff's library, cards 1, 2, 4, 5, 6, 7, 9), each led by its number:
- **29%** [Work from home] "of New York workers like you work mainly from home (about 1 in 3), 2.4 times the city average (13%). You're with the other 71%, who mostly go in." (or "You are one of them.")
- **36 minutes** [Commute] "is what commuters like you spend getting to work, each way. They leave home around 8:34 am; working from home gives back about 12 days a year." (days = 2 × minutes × 230 ÷ 1,440)
- **30%** [borough] "of workers like you (matched on industry, education) work from home in Queens. Across the five boroughs it runs from 25% in the Bronx to 31% in Manhattan."
- **1 in 13** [Newcomers] "New York workers like you moved here in the past year, most often from another state (68% of newcomers like you)."
- **34%** [Arrivals] "of last year's newcomers to New York City came from abroad. Among the states, New Jersey, California and Florida sent the most."
- **$107,000** [Pay & space] "is the median pay of remote workers like you, vs $95,000 for commuters like you: about the same, within the margin of error. Rooms per person: 1.7 vs 1.9, about the same. Matched on age, education, industry."
(Examples: the Queens new grad persona. "Your day" was removed on Nov 29.)

Not in this version (handoff, open decisions): the partner comparison (card 3, needs partner's sex and industry
questions), newcomers vs long-timers (card 8), rent (card 10), employment (card 11), presets / personas.
Wording rules: "people like you", groups not causes; the foot always gives "Based on N New Yorkers like you" and,
when answers were dropped for lack of data, which ones.

---

## Archive

Outside the scene numbering; kept for reference.

### A. NYC line chart + city ranking (was 2c–2d; archived Nov 28)

Code: `archive/archive-A-city-rank.md`. Layout: three columns: ranking bars (narrow, left) | NYC line chart (centered
on screen) | step text (right). Data: `static/top10_remote_cities_2019_2026.csv`, all 10 cities, ranked for one month.
History: the original step 2a ("What this line measures") was removed on Nov 7; the line step is now
2a and the new rank step is 2b, per Emily's markup.

| Step | Graphic state | Intended claim | What changes |
|---|---|---|---|
| A-i | NYC line chart (fully drawn from the start; March 2020 marker), plus a narrow ordered bar chart left of it, top-aligned with the line chart. Title: "Rank by share of hybrid/remote job ads, major US cities". City codes (BOS, DC, SF, NYC, …), no rank numbers, values at bar tips, tight spacing. NYC bar green, others pink. Default = latest month (Aug 2026). **Selection:** hovering the line chart selects that month (d3 bisector on the date domain) and the bars re-rank for it. Step starts when its text reaches the top of the screen (`data-offset="0.1"`). | Among major US cities, NYC ranks 4th for the share of job ads offering remote work, behind Boston, Washington and San Francisco. | Adds the ranked bar chart (bars grow in). |
| A-ii | Same graphic as A-i. The A-i text stays; the A-ii text appears just below it (A-i and A-ii share one sticky text column). Step is long (110vh) so readers can hover. | Invitation to explore: move along the line and watch NYC's rank change; NYC was last in most months of 2019 and 2022 and has mostly ranked 4th or 5th since 2025. | Adds only the text (no graphic change). Added Nov 8 to fill the long scroll after 2c. |

**Narration, A-i (was 2c).** Status: **ARCHIVED (Nov 28)**

> Among major US cities, NYC ranks <u>4th</u> for the share of job ads offering remote work, behind Boston,
> Washington and San Francisco.

**Narration, A-ii (was 2d).** Status: **ARCHIVED (Nov 28)**

> Move along the line to pick a month and watch the ranking. NYC was <u>last</u> in most months of 2019 and
> 2022; since 2025 it has mostly ranked 4th or 5th.

Emily's markup: "Among other major cities, NYC offers the most remote jobs just below Boston, Washington,
San Francisco." Edited for accuracy: "the most … just below" mixes a count claim with a rank by share
(the bars show share), and Boston is 5.3 points ahead, not "just" above. An alternative that uses both
count and share:
"NYC posts the most remote-friendly job ads of any major US city, but by share it ranks 4th."

**Evidence** (checked against the CSV; row labels use the numbering of the time: "2a" = the old NYC line chart, "2b"/"2c" = the city ranking, "2d" = its explore step):

| Claim / label | CSV value |
|---|---|
| 2a "On average … stayed high" (NYC yearly means of monthly `Percent`) | 2019: 4.3%. 2021: 15.1%, 2022: 18.2%, 2023: 18.5%, 2024: 18.6%, 2025: 20.1%, 2026 (Jan–Aug): 20.3% |
| 2a "long after COVID" | Every month Jan 2021 – Aug 2026 ≥ 13.97% (Jun 2021), at least 2.8× the 2019 max (4.96%) |
| 2a March 2020 marker | Marks the start of COVID (March 2020). Data: 2020-03-01: 5.53%; the jump shows in April (2020-04-01: 11.05%; Feb 2020: 4.38%) |
| 2b "Among major US cities … 4th" | Holds among the 25 US cities with the most job ads (full `city_by_month` sheet), not only the 10 in the CSV: 4th in Aug 2026 and 4th for 2025 overall (posting-weighted). |
| 2b robustness | NYC is 4th in 7 of 8 months of 2026 (5th in Apr 2026); 4th on the 2025 and 2026 (Jan–Aug) averages. Top three are Boston, Washington, San Francisco in all of these. |
| Count vs share (for the alternative sentence) | 2025 estimated hybrid/remote job ads: NYC 112,841 = 1st of the 25 largest cities (Chicago 2nd, 67,869) |
| 2b Aug 2026 ranking (`Percent`, 2026-08-01) | 1 Boston 25.91 · 2 Washington 24.17 · 3 San Francisco 21.82 · **4 New York 20.64** · 5 Atlanta 19.66 · 6 Chicago 18.79 · 7 Denver 18.76 · 8 Phoenix 18.51 · 9 Austin 17.82 · 10 Seattle 15.52 |
| 2b "In 2019, it was 9th or 10th" | NYC monthly rank in 2019: best 9th, worst 10th (10th in 10 of 12 months) |
| 2c "last in most months of 2019 and 2022" | NYC rank among the 10 cities, by month: 2019: 10th in 10 of 12 months (9th in 2). 2022: 10th in 7 of 12 (9th in 3, 8th in 2) |
| 2c "since 2025 mostly 4th or 5th" | Jan 2025 – Aug 2026 (20 months): 4th in 13, 5th in 6, 7th in 1 |
| 2b bar scale | Fixed 0–35% (highest monthly share of any city: San Francisco, Oct 2022, 32.57%) so months are comparable |

Wording checks: "after COVID" is timing only (after 2020), not a cause. Step 2b compares rates (shares), not counts.

### B. Time-use stacked bars (was 3i; archived Nov 29)

Code: `archive/archive-B-time-use-bars.md`. Replaced by the day grid's people view (3i–3n).

**Narration, for reference.**

> On days they worked from home, New York workers commuted <u>about an hour less</u> and exercised <u>about 16 minutes more</u>.

Evidence (minutes per day, G1 vs G2): commute 10.9 vs 70.8 (−59.8 raw; about −50 after controls, holds); sports and
exercise 20.0 vs 4.0 (+16.0 raw; about +18 after controls, holds; 32% vs 8% exercised). Other segments are shown
but not claimed: housework 77 vs 47 and leisure 163 vs 142 are borderline after controls, care 36 vs 15 not
significant, work 435 vs 465 and sleep 487 vs 513 no difference after controls (notes, "Earlier preliminary
findings"). Note: the leisure figure in the CSV (163 vs 142) is newer than the 142 vs 125 in the reference table.

### C. Drawn figure props (Nov 29)

Code: `archive/archive-C-FigureProps.svelte`. Pink wig, books, calculator and question mark drawn over the cutout
figure in scene 3's people view; replaced the same day by Emily's isotypes in `static/images/`.

### D. Population map + asking rents (was scene 4, earlier scene 5; archived Nov 29)

Code: `archive/archive-D-population-map-rents.md`. Question beat: "Did New Yorkers leave the city?" Beat labels below
(4a–4d) are the ones it had as scene 4.

Reference: Emily's sketches (Nov 7): choropleth of the NY CSA in the center, other-city benchmarks on the
left (last step), insight text on the right; time axis 2020–2025.

Data: `static/csa-est2025-alldata.csv` (Census Population Estimates, Vintage 2025, combined statistical
areas with their counties), loaded with `d3.csv` in `onMount`; no R prep needed. Measure: % change in
July 1 population from 2020 to the year shown (`POPESTIMATE{year} / POPESTIMATE2020 − 1`).
Shapes: `static/csa_counties.topo.json`, built by `scripts/prepare_geo.mjs` from the Census 2025
cartographic boundary file `data_raw/cb_2025_us_county_500k` (1:500,000, shoreline-clipped; CT planning regions).
New York counties keep full detail; benchmark silhouettes are simplified to 4%. Fallback: `@severo_bo/us-atlas-2023`.
Color: d3 `scaleDiverging`, −8% … 0 … +8% (largest county change in any year is 7.2%), pink = decrease,
neutral at 0, green = increase.

| Step | Graphic state | Intended claim | What changes |
|---|---|---|---|
| 4a | Choropleth of the 30 counties in the New York-Newark CSA, centered, with legend and a **vertical** 2020–2025 year range at the top right of the map (2020 at the top; selected years in bold; placed there so it is easy to reach and touch); "New York City (5 boroughs)" callout: the five boroughs merged into one **grey** contour (`--ink-muted`), and the grey leader line starts on that contour; county name + value on hover. Starts all neutral (2020). | Between July 2020 and July 2025, four of NYC's five boroughs lost residents, while every other county in the region grew. | Scrolling moves the year 2020 → 2025 (progress-driven); counties recolor each year. |
| 4b | Same map at 2025, plus small CSA maps on the left for the **same 10 cities as the archived city ranking (Archive A)** (Boston, Washington, San Francisco, New York, Atlanta, Chicago, Denver, Phoenix, Austin, Seattle), each region filled with its July 2020–2025 % change on the same continuous pink–green scale, sorted by change, values labeled, New York highlighted, "not to scale". Austin is listed as "no data" (its metro is not part of any CSA, so the CSA file has no row). Starts when its text reaches the top. Entering 4b resets the year range to 2020–2025 (the text describes that range). | From 2020 to 2025 the NY region ranks 7th of 9; only Chicago and San Francisco did worse, and both lost residents. | Adds the benchmark maps. (The top-10-by-growth ranking tried on Nov 7 was reverted.) |
| 4c | Same graphic as 4b. The 4b text stays; the 4c text appears below it (shared sticky text column). Year range is draggable (mouse, touch, arrow keys). Long step (110vh). | Invitation to explore: drag the years; 2022–2025 puts the NY region 5th, ahead of Washington, Boston, Chicago and San Francisco. | Adds only the text. Split from 4b on Nov 8. |
| 4d | Same map (population fill, year range, city list) plus **dollar signs** for the change in CoStar multifamily asking rent between the selected years (Q2 of each year), on the map (county centroids) and in the city list (own left-aligned column, re-ranked by rent change). **Count = 10-point band** ($ under 10%, $$ 10–20%, $$$ 20%+; pink "−$" = fall). **Width = size of the change** (Roboto Flex variable font, wdth axis): the total width grows with the value across all bands (band totals 0.34–0.70 / 0.70–1.20 / 1.20–2.21 em), so $$ at 19% is narrower than $$$ at 21%. Shared code: `src/lib/dollars.ts`; `DOLLAR_WIDTH` in `+page.svelte` switches width off. Exact % only on hover (map) / printed (list). Entering 4d resets the years to 2020–2025. | Apartment asking rents rose in all 30 counties; 2020–2025 about 10% in the five boroughs and 19% in the rest of the region. | Adds the dollar signs. |

**Narration, step 4a.** Status: **REVISED (Nov 7, "better insights") — awaiting review**

> New York City lost <u>4.4%</u> of its residents by 2022, then regained more than half of that loss by
> 2025. The rest of the region grew every year.

**Narration, step 4b.** Status: **REVISED (Nov 8, split into 4b + 4c) — awaiting review**

> From 2020 to 2025 the New York region ranks <u>7th</u> of 9. Only Chicago and San Francisco did worse;
> both lost residents.

**Narration, step 4c.** Status: **NEW (Nov 8) — awaiting review**

> Drag the year handles to compare other years. From 2022 to 2025 the region rises to <u>5th</u>, ahead of
> Washington, Boston, Chicago and San Francisco.

(Emily's draft line "Move both ends to see changes in different time period." is covered by the first
sentence of 4c.)

The 4c text invites the reader to use the year-range slider; both texts are static (it no longer changes with the
slider). Map title: "since July 2020" during 4a, "July {start}–July {end}" during 4b–4c; the
"(30 counties in NY, NJ, CT and PA)" note was removed.

**Narration, step 4d.** Status: **NEW (Nov 9) — awaiting review**

> Apartment asking rents rose in all 30 counties. From 2020 to 2025 they rose about 10% in the five boroughs
> and <u>19%</u> in the rest of the region.

**Evidence, step 4d city list** (CoStar multifamily asking rent per unit, Q2 → Q2; checked from the xlsx files, final values come from `costar_rent_regions.R`):

| Range | Ranking by asking-rent change |
|---|---|
| 2020–2025 | Chicago +21.0 · Boston +19.5 · Atlanta +18.6 · Washington +17.5 · Phoenix +17.4 · Seattle +16.4 · Denver +15.1 · **New York (5 boroughs) +10.4 (8th)** · San Francisco +9.2 |
| 2022–2025 | Chicago +10.3 · Boston +7.9 · Washington +6.8 · **New York +5.7 (4th)** · San Francisco +5.5 · Seattle +4.4 · Denver +0.4 · Atlanta −1.8 · Phoenix −3.1 (the two fastest-growing regions saw rents fall) |

**Evidence, step 4d** (CoStar multifamily, `rent_change_ny_counties_2020_2025.csv` and
`costar_rent_ny_counties_2019_2026.csv`, both written by `Final Project/costar_rent_counties.R`; Q2 2020 → Q2 2025):

| Claim | Value |
|---|---|
| "rose in all 30 counties" | County rises 2020–2025 range from +4.5% (Bronx) to +29.2% (Middlesex, NJ); no county falls for any pair of years 2020–2025 (largest rise for any pair: 29.2%) |
| "about 10% in the five boroughs" | Average asking rent weighted by tracked apartments: +10.4% (Q2 2020 → Q2 2025) |
| "19% in the rest of the region" | Same weighting, other 25 counties (Fairfield counted once): +19.4% |
| Small tracked samples | Pike, Putnam, Hunterdon, Sussex (few tracked apartments; no longer marked on the map) |
| Connecticut | CoStar reports Fairfield County; its values are shown for both Census planning regions (09120, 09190) |

Caveat: CoStar tracks apartment buildings (multifamily), not single-family rentals; asking rent is the listed
rent, before concessions. Wording says "apartment asking rents" for that reason. No causal claim (people moving
out did not necessarily raise rents).

**Evidence** (`csa-est2025-alldata.csv`, July 2020 → July 2025):

| Claim | CSV value |
|---|---|
| 4a "NYC lost 4.4% by 2022" | Five boroughs, July population: 2020 8,751,188 → 2022 8,362,665 (−388,523, −4.44%; the low point) |
| 4a "regained more than half by 2025" | 2025 8,584,629: +221,964 since 2022 = 57% of the loss; still −1.9% vs 2020 |
| 4a "rest of the region grew every year" | Other 25 counties combined, yearly change 2021–2025: +21,881 · +20,695 · +104,830 · +153,922 · +55,081 (+2.6% total) |
| 4a background (not in text) | NYC 2021–2025: net domestic moves −870,847 every year negative; international +544,094 (peak 2024: +219,578); births − deaths +172,163 |
| 4b "both lost residents" | July 2020 → July 2025: Chicago-Naperville −0.08%, San Jose-San Francisco-Oakland −0.87% |
| 4b ranks | 2020–2025: NY +0.85%, 7th of 9. 2022–2025: Phoenix 4.0 · Atlanta 3.9 · Denver 3.4 · Seattle 2.9 · **New York 2.4** · Washington 2.3 · Boston 1.9 · Chicago 1.3 · San Francisco 1.2. 2020–2022: NY −1.55%, 8th of 9 |
| Boroughs that lost residents | Bronx −3.8% · Brooklyn (Kings) −2.5% · Manhattan (New York Co.) −1.3% · Queens −1.1% |
| The fifth borough grew | Staten Island (Richmond) +1.2% |
| Every other county grew | the other 25 counties: +0.6% (Nassau) to +7.2% (Pike, PA) |
| 4b regions (July 2020 → July 2025) | Phoenix-Mesa +7.2% · Atlanta +6.2% · Denver-Aurora-Greeley +4.6% · Seattle-Tacoma +3.3% · Washington-Baltimore-Arlington +2.6% · Boston-Worcester-Providence +2.4% · **New York-Newark +0.85%** (22,345,167 → 22,535,017) · Chicago-Naperville −0.08% · San Jose-San Francisco-Oakland −0.9%. Austin: no CSA row. |
| Path over time (not in the text) | Manhattan was −7.0% by July 2021 and recovered to −1.3% by 2025; several NJ counties dipped below 0 in 2021–22 before growing |

Wording checks: the map describes and compares; it does not say remote work caused these changes
(CLAUDE.md). The CSV also has domestic vs international migration counts, which could support a later,
more specific claim (e.g. the region lost about 1.24 million people to domestic moves in 2021–2025 while
gaining about 1.07 million from abroad) — not used yet.

---
