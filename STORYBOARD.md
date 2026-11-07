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
- No running-year watermark on charts.

**Build status**

| Scene | Built in `src/routes/+page.svelte`? |
|---|---|
| 0 Title | Yes (static title; animation TBD) |
| 1 Exposition | No |
| 2 Rising action: remote job postings | Yes (steps 2a, 2b) |
| 3 Rising action: office market | No (data not loaded) |
| 4 Rising action: subway ridership | No (data not chosen) |
| 5 Climax: population map + housing rent | No (data not loaded) |
| 6 Falling action | TBD |
| 7 Resolution | TBD |

---

## Scene 0: Title page

| Step | Graphic state | Intended claim | What changes |
|---|---|---|---|
| 0 | Full-screen title page on a pink background. Title = our question, framed by the exposition: "How can the flexible work economy improve our lives and cities?" Smaller, more legible title type. Scroll cue. Reference/precedent: Dropbox *State of Work* (stateofwork.dropbox.com). | None. Poses the question. | Animation that the reader scrolls to activate and scrolls past: **TBD (design later)**. |

**Draft narration** (subtitle under the title). Status: **DRAFT — awaiting Emily's review**

> Remote work is part of everyday life in New York. How does it change our lives and our city?

**Evidence:** none needed (no factual claim).

---

## Scene 1: Exposition

| Step | Graphic state | Intended claim | What changes |
|---|---|---|---|
| 1 | **TBD** (not yet specified) | Frames the question: how has remote work changed our quality of life and the urban landscape? | **TBD** |

**Draft narration.** Status: **DRAFT — awaiting Emily's review**

> You may notice remote work in your own week: in where you work, how often you commute, and what your
> block looks like on a weekday. Those are personal experiences. The question here is bigger: how has
> remote work changed New Yorkers' quality of life and the shape of the city itself?

**Evidence:** none (framing only, no factual claim). Phrased as possibilities ("may notice"), not facts.

---

## Scene 2: Rising action: remote work stayed after COVID

Data: `static/top10_remote_cities_2019_2026.csv`, New York, NY rows only. Measure: `Percent`
(monthly share of new job ads that explicitly offer hybrid or fully remote work).
x = month (Jan 2019 – Aug 2026), y = percent.

| Step | Graphic state | Intended claim | What changes |
|---|---|---|---|
| 2a | NYC line chart (green line), axes drawn (years on x, % on y). Only the first point (Jan 2019) is shown. Chart subtitle: "Offers in job ads, not a count of remote workers." Text card on the right. | What the chart measures, and the 2019 baseline. | Establishes the graphic. |
| 2b | Same chart. | Remote/hybrid job ads in NYC stayed well above their 2019 level after 2020. | Scrolling moves time from 2019 to 2026 and draws the line (progress-driven). |

**Narration, step 2a.** Heading: "What this line measures". Status: **REVISED (shorter, per Emily's feedback) — awaiting review**

> The share of new NYC job ads that offer hybrid or fully remote work. In 2019, it stayed between 3.8%
> and 5.0%.

**Narration, step 2b.** Heading: "The rise of remote work" (Emily's heading). Status: **REVISED (shorter, per Emily's feedback) — awaiting review**

> By April 2020, the share had jumped to 11.1%. Since 2022 it has stayed above 15%, and in August 2026
> it was 20.6%: about one in five job ads.

The caveat "offers in job ads, not a count of people working from home" moved from the card text to the
chart subtitle so the card stays short.

**Evidence** (checked against the CSV, `City == "New York, NY"`, column `Percent`):

| Number in text | CSV value |
|---|---|
| Jan 2019: 4.2% (chart label in step 2a, not in the card text) | 2019-01-01, 4.20 |
| 2019 range 3.8%–5.0% | 2019 min 3.78, max 4.96 |
| April 2020: 11.1% | 2020-04-01, 11.05 (Feb 2020 was 4.38; Mar 2020 5.53) |
| "Since 2022 it has stayed above 15%" | min of Jan 2022 – Aug 2026 = 15.28 (Apr 2024) |
| Aug 2026: 20.6% | 2026-08-01, 20.64 |
| "About one in five" | 20.64% ≈ 1/5 |

Wording checks: "after COVID" is used only as timing (after 2020), not as a cause. The heading
"The rise of remote work" refers to job-ad offers; the chart subtitle says so. "Stayed" is
supported: every month from 2021 on (min 13.97, Jun 2021) is at least 2.8× the 2019 maximum (4.96).

---

## Scene 3: Rising action: office building market decline

| Step | Graphic state | Intended claim | What changes |
|---|---|---|---|
| 3 | **TBD**: chart of office vacancy and rent | Office building market decline | **TBD** |

Data: office vacancy and rent data (**not yet in `static/`**).

**Draft narration.** Status: **DRAFT — placeholder until the data is loaded**

> [Placeholder] This scene looks at New York's office buildings through vacancy and rent. Numbers and
> wording will be written after the office vacancy and rent data is loaded and checked.

**Evidence:** none yet. The claim "decline" must be checked against the relevant years before any
numbers are written.

---

## Scene 4: Rising action: subway ridership

| Step | Graphic state | Intended claim | What changes |
|---|---|---|---|
| 4 | **TBD** | **TBD** (topic: subway ridership; direction of the claim not yet specified) | **TBD** |

Data: **TBD** (source not chosen).

**Draft narration.** Status: **DRAFT — placeholder until a claim and data are chosen**

> [Placeholder] This scene looks at subway ridership. Wording will be written once the claim and the
> ridership data are chosen and checked.

**Evidence:** none yet.

---

## Scene 5: Climax: population map and housing rent chart

| Step | Graphic state | Intended claim | What changes |
|---|---|---|---|
| 5 | Map of population + housing rent chart | **TBD** (not yet specified) | **TBD** |

Data: ACS census data (S0701 files in `static/`, not yet processed) and CoStar unit prices
(not yet in `static/`).

**Draft narration.** Status: **DRAFT — placeholder until a claim and data are chosen**

> [Placeholder] This scene maps where New Yorkers live and what housing costs. Wording will be written
> once the claim is defined and the ACS and CoStar data are loaded and checked.

**Evidence:** none yet.

---

## Scene 6: Falling action

**TBD.** No graphic, claim, or narration until you supply them.

## Scene 7: Resolution

**TBD.** No graphic, claim, or narration until you supply them.
