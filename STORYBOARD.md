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

**Build status**

| Scene | Built in `src/routes/+page.svelte`? |
|---|---|
| 0 Title | Yes (static title; animation TBD) |
| 1 Exposition | No |
| 2 Rising action: remote job postings | Yes (2a line, 2b city ranking by share with hover selection) |
| 3 Rising action: office market | No (data not loaded) |
| 4 Rising action: subway ridership | No (data not chosen) |
| 5 Climax: population map + housing rent | Yes: 5a map, 5b benchmark maps (10 cities from 2b); 5c (rent) on hold |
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

Data: `static/top10_remote_cities_2019_2026.csv`, loaded with `d3.csv` in `onMount`.
Measure for both steps: `Percent` (monthly share of new job ads that explicitly offer hybrid or fully
remote work). 2a: New York, NY only. 2b: all 10 cities in the CSV, ranked for one month.

Layout: three columns. Step 2b bars (narrow, left) | NYC line chart (centered on screen) | step text (right).

| Step | Graphic state | Intended claim | What changes |
|---|---|---|---|
| 2a | NYC line chart (green line), years on x, % on y. No title above the chart; in-chart label: "Percentage of job ads offering hybrid or remote work in NYC". Starts with only the Jan 2019 point. A thin pink marker (same width as the grey cursor line) labeled "April 2020" appears when the line reaches April 2020. Value + month label only on hover. | On average, the share of NYC job ads offering remote work stayed high long after COVID. | Scrolling moves time from 2019 to 2026 and draws the line (progress-driven). First step, so it also establishes the graphic. |
| 2b | Same line chart (fully drawn), plus a narrow ordered bar chart left of it, top-aligned with the line chart. Title: "Rank by share of hybrid/remote job ads, major US cities". City codes (BOS, DC, SF, NYC, …), no rank numbers, values at bar tips, tight spacing. NYC bar green, others pink. Default = latest month (Aug 2026). **Selection:** hovering the line chart selects that month (d3 bisector on the date domain) and the bars re-rank for it. Step starts when its text reaches the top of the screen (`data-offset="0.1"`); step is 160vh so readers can hover. | Among major US cities, NYC ranks 4th for the share of job ads offering remote work, behind Boston, Washington and San Francisco. | Adds the ranked bar chart (bars grow in). |

Text style: plain text on the page (no box), regular weight; the key phrase is underlined in green.
History: the original step 2a ("What this line measures") was removed on Nov 7; the line step is now
2a and the new rank step is 2b, per Emily's markup.

**Narration, step 2a.** Status: **REVISED per Emily's markup — awaiting review**

> On average, the share of job ads offering remote work <u>stayed high</u> long after COVID.

Emily's markup said "the share of remote work stayed high way past COVID." Edited for precision: the
data measures **job ads offering** remote work, not remote work itself; "long after" replaces "way past."

**Narration, step 2b.** Status: **REVISED per Emily's markup — awaiting review**

> Among major US cities, NYC ranks <u>4th</u> for the share of job ads offering remote work, behind Boston,
> Washington and San Francisco.

Emily's markup: "Among other major cities, NYC offers the most remote jobs just below Boston, Washington,
San Francisco." Edited for accuracy: "the most … just below" mixes a count claim with a rank by share
(the bars show share), and Boston is 5.3 points ahead, not "just" above. An alternative that uses both
count and share:
"NYC posts the most remote-friendly job ads of any major US city, but by share it ranks 4th."

**Evidence** (checked against the CSV):

| Claim / label | CSV value |
|---|---|
| 2a "On average … stayed high" (NYC yearly means of monthly `Percent`) | 2019: 4.3%. 2021: 15.1%, 2022: 18.2%, 2023: 18.5%, 2024: 18.6%, 2025: 20.1%, 2026 (Jan–Aug): 20.3% |
| 2a "long after COVID" | Every month Jan 2021 – Aug 2026 ≥ 13.97% (Jun 2021), at least 2.8× the 2019 max (4.96%) |
| 2a April 2020 marker | 2020-04-01: 11.05% (Feb 2020: 4.38%, Mar 2020: 5.53%) |
| 2b "Among major US cities … 4th" | Holds among the 25 US cities with the most job ads (full `city_by_month` sheet), not only the 10 in the CSV: 4th in Aug 2026 and 4th for 2025 overall (posting-weighted). |
| 2b robustness | NYC is 4th in 7 of 8 months of 2026 (5th in Apr 2026); 4th on the 2025 and 2026 (Jan–Aug) averages. Top three are Boston, Washington, San Francisco in all of these. |
| Count vs share (for the alternative sentence) | 2025 estimated hybrid/remote job ads: NYC 112,841 = 1st of the 25 largest cities (Chicago 2nd, 67,869) |
| 2b Aug 2026 ranking (`Percent`, 2026-08-01) | 1 Boston 25.91 · 2 Washington 24.17 · 3 San Francisco 21.82 · **4 New York 20.64** · 5 Atlanta 19.66 · 6 Chicago 18.79 · 7 Denver 18.76 · 8 Phoenix 18.51 · 9 Austin 17.82 · 10 Seattle 15.52 |
| 2b "In 2019, it was 9th or 10th" | NYC monthly rank in 2019: best 9th, worst 10th (10th in 10 of 12 months) |
| 2b bar scale | Fixed 0–35% (highest monthly share of any city: San Francisco, Oct 2022, 32.57%) so months are comparable |

Wording checks: "after COVID" is timing only (after 2020), not a cause. Step 2b compares rates (shares), not counts.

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

Order for now: scene 5 follows step 2b (scenes 3 and 4 are skipped until later).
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
| 5a | Choropleth of the 30 counties in the New York-Newark CSA, centered, with legend and a 2020–2025 year axis; "New York City" callout; county name + value on hover. Starts all neutral (2020). | Between July 2020 and July 2025, four of NYC's five boroughs lost residents, while every other county in the region grew. | Scrolling moves the year 2020 → 2025 (progress-driven); counties recolor each year. |
| 5b | Same map at 2025, plus small CSA maps on the left for the **same 10 cities as step 2b** (Boston, Washington, San Francisco, New York, Atlanta, Chicago, Denver, Phoenix, Austin, Seattle), each region filled with its July 2020–2025 % change on the same continuous pink–green scale, sorted by change, values labeled, New York highlighted, "not to scale". Austin is listed as "no data" (its metro is not part of any CSA, so the CSA file has no row). Starts when its text reaches the top. | The NY region grew 0.8%, 7th of the 9 regions shown; only Chicago and San Francisco grew less. | Adds the benchmark maps. (The top-10-by-growth ranking tried on Nov 7 was reverted.) |
| 5c | Rent price layered on top of population change (texture/hatch for rent change, per sketch). | **TBD** | **On hold.** |

**Narration, step 5a.** Status: **DRAFT — awaiting review**

> Between July 2020 and July 2025, four of New York City's five boroughs <u>lost</u> residents, while every
> other county in the region grew.

**Narration, step 5b.** Status: **DRAFT — awaiting review**

> The New York region grew <u>0.8%</u>, 7th of the 9 regions shown. Only Chicago and San Francisco grew less.

**Evidence** (`csa-est2025-alldata.csv`, July 2020 → July 2025):

| Claim | CSV value |
|---|---|
| Boroughs that lost residents | Bronx −3.8% · Brooklyn (Kings) −2.5% · Manhattan (New York Co.) −1.3% · Queens −1.1% |
| The fifth borough grew | Staten Island (Richmond) +1.2% |
| Every other county grew | the other 25 counties: +0.6% (Nassau) to +7.2% (Pike, PA) |
| 5b regions (July 2020 → July 2025) | Phoenix-Mesa +7.2% · Atlanta +6.2% · Denver-Aurora-Greeley +4.6% · Seattle-Tacoma +3.3% · Washington-Baltimore-Arlington +2.6% · Boston-Worcester-Providence +2.4% · **New York-Newark +0.85%** (22,345,167 → 22,535,017) · Chicago-Naperville −0.08% · San Jose-San Francisco-Oakland −0.9%. Austin: no CSA row. |
| Path over time (not in the text) | Manhattan was −7.0% by July 2021 and recovered to −1.3% by 2025; several NJ counties dipped below 0 in 2021–22 before growing |

Wording checks: the map describes and compares; it does not say remote work caused these changes
(CLAUDE.md). The CSV also has domestic vs international migration counts, which could support a later,
more specific claim (e.g. the region lost about 1.24 million people to domestic moves in 2021–2025 while
gaining about 1.07 million from abroad) — not used yet.

---

## Scene 6: Falling action

**TBD.** No graphic, claim, or narration until you supply them.

## Scene 7: Resolution

**TBD.** No graphic, claim, or narration until you supply them.
