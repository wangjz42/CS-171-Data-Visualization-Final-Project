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
| 5 Climax: population map + housing rent | Yes: 5a map, 5b benchmark maps (10 cities from 2b), 5c explore the year range, 5d rent rise as proportional circles |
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
| 2a | NYC line chart (green line), years on x, % on y. No title above the chart; in-chart label: "Percentage of job ads offering hybrid or remote work in NYC". Starts with only the Jan 2019 point. A thin pink marker (same width as the grey cursor line) labeled "March 2020" (label in the x-axis label color and size) appears when the line reaches March 2020. Value + month label only on hover. | On average, the share of NYC job ads offering remote work stayed high long after COVID. | Scrolling moves time from 2019 to 2026 and draws the line (progress-driven). First step, so it also establishes the graphic. |
| 2b | Same line chart (fully drawn), plus a narrow ordered bar chart left of it, top-aligned with the line chart. Title: "Rank by share of hybrid/remote job ads, major US cities". City codes (BOS, DC, SF, NYC, …), no rank numbers, values at bar tips, tight spacing. NYC bar green, others pink. Default = latest month (Aug 2026). **Selection:** hovering the line chart selects that month (d3 bisector on the date domain) and the bars re-rank for it. Step starts when its text reaches the top of the screen (`data-offset="0.1"`). | Among major US cities, NYC ranks 4th for the share of job ads offering remote work, behind Boston, Washington and San Francisco. | Adds the ranked bar chart (bars grow in). |
| 2c | Same graphic as 2b. The 2b text stays; the 2c text appears just below it (2b and 2c share one sticky text column). Step is long (110vh) so readers can hover. | Invitation to explore: move along the line and watch NYC's rank change; NYC was last in most months of 2019 and 2022 and has mostly ranked 4th or 5th since 2025. | Adds only the text (no graphic change). Added Nov 8 to fill the long scroll after 2b. |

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

**Narration, step 2c.** Status: **NEW (Nov 8) — awaiting review**

> Move along the line to pick a month and watch the ranking. NYC was <u>last</u> in most months of 2019 and
> 2022; since 2025 it has mostly ranked 4th or 5th.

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
| 5a | Choropleth of the 30 counties in the New York-Newark CSA, centered, with legend and a **vertical** 2020–2025 year range at the top right of the map (2020 at the top; selected years in bold; placed there so it is easy to reach and touch); "New York City (5 boroughs)" callout: the five boroughs merged into one **grey** contour (`--ink-muted`), and the grey leader line starts on that contour; county name + value on hover. Starts all neutral (2020). | Between July 2020 and July 2025, four of NYC's five boroughs lost residents, while every other county in the region grew. | Scrolling moves the year 2020 → 2025 (progress-driven); counties recolor each year. |
| 5b | Same map at 2025, plus small CSA maps on the left for the **same 10 cities as step 2b** (Boston, Washington, San Francisco, New York, Atlanta, Chicago, Denver, Phoenix, Austin, Seattle), each region filled with its July 2020–2025 % change on the same continuous pink–green scale, sorted by change, values labeled, New York highlighted, "not to scale". Austin is listed as "no data" (its metro is not part of any CSA, so the CSA file has no row). Starts when its text reaches the top. Entering 5b resets the year range to 2020–2025 (the text describes that range). | From 2020 to 2025 the NY region ranks 7th of 9; only Chicago and San Francisco did worse, and both lost residents. | Adds the benchmark maps. (The top-10-by-growth ranking tried on Nov 7 was reverted.) |
| 5c | Same graphic as 5b. The 5b text stays; the 5c text appears below it (shared sticky text column, like 2b/2c). Year range is draggable (mouse, touch, arrow keys). Long step (110vh). | Invitation to explore: drag the years; 2022–2025 puts the NY region 5th, ahead of Washington, Boston, Chicago and San Francisco. | Adds only the text. Split from 5b on Nov 8. |
| 5d | Same map (population fill, year range, benchmark list) plus **house arrows** at each county's centroid (tall roof = arrowhead; up = rent rose, down = fell; thin grey edge). **Double encoded by WIDTH and COLOR:** body width ∝ |% change| in CoStar multifamily asking rent per unit between the selected years (Q2 of each year; fixed domain 0–30%; every house the same height), and fill = the same ColorBrewer PiYG colors as the population map on rent's own range **−30 … +30%** (second legend "Asking rent" next to the population legend; chosen by Emily Nov 9 over the exact population range). **Labels inside the house** (number in the body, small % in the roof) on the **3 biggest changes only** (2020–2025: Middlesex 29, Ocean 29, Somerset 28), recomputed when the years change. All counties drawn the same (no limited-data fading, per Emily). Legend bottom left: houses for +10/+20/+30% and a pink falling house for "decrease". Tooltip: county, population %, asking rent %. Year-range selected years: bold text (no black pill). **City list (left) is re-ranked by asking-rent change** for the selected years: rank | shape (its color = population change; no population number, per Emily Nov 9) | city | house arrows in one column, left edges aligned so widths compare like bars (same width + color encoding) | rent %. Rent = CoStar markets (core metro), New York = five boroughs combined (unit-weighted), from `costar_rent_regions.R` → `static/rent_change_regions_2020_2025.csv`; note under the list says the rent and population areas differ. Entering 5d resets the years to 2020–2025. | Apartment asking rents rose in all 30 counties; 2020–2025 about 10% in the five boroughs and 19% in the rest of the region. | Adds the houses. |

**Narration, step 5a.** Status: **REVISED (Nov 7, "better insights") — awaiting review**

> New York City lost <u>4.4%</u> of its residents by 2022, then regained more than half of that loss by
> 2025. The rest of the region grew every year.

**Narration, step 5b.** Status: **REVISED (Nov 8, split into 5b + 5c) — awaiting review**

> From 2020 to 2025 the New York region ranks <u>7th</u> of 9. Only Chicago and San Francisco did worse;
> both lost residents.

**Narration, step 5c.** Status: **NEW (Nov 8) — awaiting review**

> Drag the year handles to compare other years. From 2022 to 2025 the region rises to <u>5th</u>, ahead of
> Washington, Boston, Chicago and San Francisco.

(Emily's draft line "Move both ends to see changes in different time period." is covered by the first
sentence of 5c.)

The 5c text invites the reader to use the year-range slider; both texts are static (it no longer changes with the
slider). Map title: "since July 2020" during 5a, "July {start}–July {end}" during 5b–5c; the
"(30 counties in NY, NJ, CT and PA)" note was removed.

**Narration, step 5d.** Status: **NEW (Nov 9) — awaiting review**

> Apartment asking rents rose in all 30 counties. From 2020 to 2025 they rose about 10% in the five boroughs
> and <u>19%</u> in the rest of the region.

**Evidence, step 5d city list** (CoStar multifamily asking rent per unit, Q2 → Q2; checked from the xlsx files, final values come from `costar_rent_regions.R`):

| Range | Ranking by asking-rent change |
|---|---|
| 2020–2025 | Chicago +21.0 · Boston +19.5 · Atlanta +18.6 · Washington +17.5 · Phoenix +17.4 · Seattle +16.4 · Denver +15.1 · **New York (5 boroughs) +10.4 (8th)** · San Francisco +9.2 |
| 2022–2025 | Chicago +10.3 · Boston +7.9 · Washington +6.8 · **New York +5.7 (4th)** · San Francisco +5.5 · Seattle +4.4 · Denver +0.4 · Atlanta −1.8 · Phoenix −3.1 (the two fastest-growing regions saw rents fall) |

**Evidence, step 5d** (CoStar multifamily, `rent_change_ny_counties_2020_2025.csv` and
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
| 5a "NYC lost 4.4% by 2022" | Five boroughs, July population: 2020 8,751,188 → 2022 8,362,665 (−388,523, −4.44%; the low point) |
| 5a "regained more than half by 2025" | 2025 8,584,629: +221,964 since 2022 = 57% of the loss; still −1.9% vs 2020 |
| 5a "rest of the region grew every year" | Other 25 counties combined, yearly change 2021–2025: +21,881 · +20,695 · +104,830 · +153,922 · +55,081 (+2.6% total) |
| 5a background (not in text) | NYC 2021–2025: net domestic moves −870,847 every year negative; international +544,094 (peak 2024: +219,578); births − deaths +172,163 |
| 5b "both lost residents" | July 2020 → July 2025: Chicago-Naperville −0.08%, San Jose-San Francisco-Oakland −0.87% |
| 5b ranks | 2020–2025: NY +0.85%, 7th of 9. 2022–2025: Phoenix 4.0 · Atlanta 3.9 · Denver 3.4 · Seattle 2.9 · **New York 2.4** · Washington 2.3 · Boston 1.9 · Chicago 1.3 · San Francisco 1.2. 2020–2022: NY −1.55%, 8th of 9 |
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
