# Data: New Yorker story (Emily)

The data behind the five active scenes of the New Yorker story, as pushed to `main` (commit `f2993bd`, Nov 29,
2026). Every file below is in `static/` and is loaded in the browser with `d3.csv`. Each one was made by an R script
in Emily's Final Project folder; the raw downloads (IPUMS extracts, the WFH Map workbook) are not in the
repository. All comparisons in the story are descriptive, between groups; none of these data establish causes.

| Scene | What it shows | Files | Source |
|---|---|---|---|
| 0 Title | Intro numbers (1 in 20 job ads before COVID, 1 in 5 now; 1 in 8 workers work mainly from home) | `top10_remote_cities_2019_2026.csv`; `wfh_report/report_wfh_odds.csv` | WFH Map; ACS 2024 |
| 1 Isotype | Share of New York City job ads offering remote or hybrid work, monthly, 2019–2026 | `top10_remote_cities_2019_2026.csv` | WFH Map |
| 2 Occupations | The 10 occupations with the highest share of US job ads offering remote or hybrid work | `top25_remote_occupations_2019_2026_summary.csv` | WFH Map |
| 3 Day grid | One workday per New Yorker, 5 minutes at a time; WFH days vs days away from home | `atus_demographics_outputs/02_group_summary.csv`, `05_timeline_slots.csv`, `06_who_by_trait.csv` | American Time Use Survey 2020–2025 (IPUMS ATUS) |
| 4 Report | "Who are you?" form and a report on New York workers with the same answers | `wfh_report/*.csv` (7 files loaded) | American Community Survey 2024 1-year (IPUMS USA) |

## Sources

1. **WFH Map (job ads).** Hansen, Stephen, Peter John Lambert, Nicholas Bloom, Steven J. Davis, Raffaella Sadun and
   Bledi Taska (2023), "Remote Work across Jobs, Companies, and Space," NBER Working Paper 31007. Data:
   `remote_work_in_job_ads_signup_data.xlsx` from the WFH Map (wfhmap.com), compiled Sep 28, 2026. Unit: new job
   postings (Lightcast); measure: the share that explicitly offer hybrid or fully remote work.
2. **American Time Use Survey (ATUS), via IPUMS Time Use.** Activity-level extract `atus_00009.csv`, 2020–2025.
   Sample: employed New York City residents (STATEFIP 36, counties 36005, 36047, 36061, 36081, 36085) who did paid
   work on their diary day: 266 people, one diary day each. Weights: WT06 (WT20 for 2020).
3. **American Community Survey (ACS) 2024 1-year, via IPUMS USA.** Extract `usa_00006.csv`, New York State; the
   tables use New York City residents (COUNTYFIP 5, 47, 61, 81, 85). Weights: PERWT; margins of error from the 80
   replicate weights (REPWTP1–80), 90% level.

Cite IPUMS in its required format (https://ipums.org/about/citation), with the version number shown on each extract
page:

- Flood, Sarah M., Liana C. Sayer, Daniel Backman and Annie Chen. *American Time Use Survey Data Extract Builder:
  Version [x.x]* [dataset]. College Park, MD: University of Maryland and Minneapolis, MN: IPUMS. https://doi.org/10.18128/D060.V[x.x]
- Ruggles, Steven, Sarah Flood, Matthew Sobek, et al. *IPUMS USA: Version [xx.x]* [dataset]. Minneapolis, MN: IPUMS.
  https://doi.org/10.18128/D010.V[xx.x]

## Files and fields

### `top10_remote_cities_2019_2026.csv` (scenes 0 and 1)

Made by `top10_remote_cities.R` from the WFH Map sheet `city_by_month`. One row per city per month, Jan 2019–Aug
2026: the 10 US cities with the highest posting-weighted remote share among the 25 cities with the most postings,
plus New York. The story uses only the rows where `City` is "New York, NY" (92 months).

| Field | Description |
|---|---|
| `Rank` | City's rank by `Avg_Percent_2019_2026` (1 = highest) |
| `City` | City name, e.g. "New York, NY" |
| `City_Label` | Short label |
| `State` | State name |
| `Date` | First day of the month (YYYY-MM-DD) |
| `Year`, `Month` | Year; month abbreviation |
| `Percent` | Share of that month's new job postings explicitly offering hybrid or fully remote work, % (**used**: the figures marked with a laptop and the big number) |
| `Percent_3MA` | 3-month moving average of `Percent` |
| `N` | Number of new job postings that month |
| `Avg_Percent_2019_2026` | Posting-weighted average of `Percent` over Jan 2019–Aug 2026 |

### `top25_remote_occupations_2019_2026_summary.csv` (scene 2)

Made by `top25_remote_occupations.R` from the WFH Map sheet `us_occ_by_month`: US job postings by SOC 2018 minor
occupation group, Jan 2019–Aug 2026. Occupation groups with fewer than 10,000 postings are not ranked (95 ranked).
One row per occupation; the top 25 are kept and the story shows ranks 1–10.

| Field | Description |
|---|---|
| `Rank` | Rank by `Remote_Share_Pct` (1 = highest) |
| `SOC_Code` | SOC 2018 minor group code, e.g. 23-1000 |
| `Occupation` | SOC 2018 minor group name (the title under each figure) |
| `Remote_Share_Pct` | Posting-weighted share of postings offering remote or hybrid work, Jan 2019–Aug 2026, % (the figure's height and % reading) |
| `Share_2019_Pct` | Same share in 2019 only, % ("x% in 2019") |
| `Rank_2019` | Rank by 2019 share among all ranked occupations |
| `Occupations_Ranked` | Number of occupations ranked (95) |
| `Share_2026_Jan_Aug_Pct` | Same share in Jan–Aug 2026, % |
| `Rank_2026_Jan_Aug` | Rank by Jan–Aug 2026 share among all ranked occupations (the ↑/↓ arrow compares it with `Rank_2019`) |
| `Total_Postings` | Postings over the whole window |
| `Months_of_Data` | Months with data (92) |

### ATUS files (scene 3), `static/atus_demographics_outputs/`

Made by `atus_demographics_g1_g2.R` (`02_group_summary.csv`) and `atus_timeline_slots.R` (`05`, `06`). Two groups,
by what people did on their diary day:

- **G1, WFH days** (130 people): did some paid work that day, and some of it at home (WHERE = 101).
- **G2, days away** (136 people): worked that day, none of it at home.

Each person reports one day, so the groups are different people. Work = ACTIVITY 0501xx.

**`02_group_summary.csv`**: G1 vs G2 summaries (weighted). The page uses the `minutes per day (weighted mean)` rows
(the averages on the grid and in the narration) and the background rows quoted in the text (share with a
bachelor's degree or more, median weekly earnings).

| Field | Description |
|---|---|
| `section` | Block of the table: sample size; background summary; composition (weighted share of group); minutes per day (weighted mean) |
| `item` | Variable, e.g. `work_min`, `sleep_min`, `commute_min`, `share bachelor's or higher` |
| `level` | Category for composition rows (e.g. Female); NA otherwise |
| `n_G1 worked at home`, `n_G2 worked away only` | Unweighted people behind the row |
| `G1 worked at home`, `G2 worked away only` | Value for background rows (mean age, share female, median weekly earnings, …) |
| `share_G1 worked at home`, `share_G2 worked away only` | Weighted share of the group in `level` (composition rows) |
| `G1 worked at home_mean`, `G2 worked away only_mean` | Weighted mean minutes per day (activity rows) |
| `G1 worked at home_pct_any`, `G2 worked away only_pct_any` | Weighted share who did the activity at all that day (0–1) |

Activity minutes: work 0501; sleep 0101; commute 1805 (travel related to work); housework and cooking 02; caring for
others 03 + 04; sports and exercise 1301; relaxing and leisure 12; eating and drinking 11.

**`05_timeline_slots.csv`**: one row per person (266), the columns of the day grid. No case IDs or weights.

| Field | Description |
|---|---|
| `col` | Column on the page (1 = left): G1 first, then G2, each sorted by work start time |
| `group` | G1 / G2 |
| `day_type` | Weekday / Weekend (the diary day) |
| `wfh_type` | fully at home / partly at home / away only |
| `sex` | Female / Male |
| `age_grp` | 15-29 / 30-44 / 45-64 / 65+ |
| `education` | No degree / Bachelor's / Graduate (EDUC 40 = bachelor's, 41–43 = graduate) |
| `household` | No partner / Both work / One earner (SPOUSEPRES, SPEMPNOT) |
| `pay` | Under $1,500 / $1,500+ / Not reported (EARNWEEK, main job, per week; self-employed are never asked) |
| `work_start_min` | Minutes after 4:00 am when the first work episode starts |
| `work_min` | Minutes of work that day |
| `slots` | 288 letters, one per 5 minutes from 4:00 am to 4:00 am: S sleep, W work, C commute, T other travel, H housework and cooking, K caring for others, X sports and exercise, L relaxing and leisure, E eating and drinking, O everything else. A slot takes the activity that fills most of its 5 minutes. |

The "who" beats re-sort the columns by `education`, `pay` and `sex`.

**`06_who_by_trait.csv`**: the numbers under the "who" beats (weighted).

| Field | Description |
|---|---|
| `activity` | sports, housework, care, commute, leisure, housework_care |
| `group` | G1 / G2 |
| `trait` | sex, wfh_type, age_grp, education, household, pay (the story uses sex, education, pay) |
| `level` | Category of the trait |
| `n` | Unweighted people |
| `share_of_group` | Weighted % of the group in this level |
| `pct_doing` | Weighted % who did the activity that day |
| `mean_min` | Weighted mean minutes of the activity (everyone in the level, including those who did none) |

### ACS report tables (scene 4), `static/wfh_report/`

Made by `wfh_profile_report_data.R` (with `scripts/prepare_report_web.py`, which keeps the exact-match columns and
drops empty cells). Each row is one combination of answers to the "Who are you?" form; "Any" means the question was
skipped. The report always uses the row that matches the reader's answers exactly; groups under 50 people (200 for
newcomers) get a warning and lose their comparisons.

Definitions: **worker** = 16+, worked last week (TRANWORK ≠ 0). **Works mainly from home** = TRANWORK 80: home was
the main way of working last week (hybrid workers who commuted most days count as commuters). **Newcomer** = lived
outside New York City one year before the survey (another state, abroad, or elsewhere in New York State).

Common fields of the six estimate tables:

| Field | Description |
|---|---|
| `measure` | What is estimated (see each table) |
| `key` | The answers, joined with `\|`, in the order given for each table |
| `est` | Estimate: % for shares; minutes, dollars or rooms for means and medians (weighted, PERWT) |
| `moe` | 90% margin of error (replicate weights) |
| `n` | Unweighted people who match the answers |
| `n_yes` | Of them, people with the outcome (shares only; 0 for means and medians) |

| File | `measure` | `key` order | Used for |
|---|---|---|---|
| `report_wfh_odds.csv` | `wfh_share` (% of workers who work mainly from home) | age \| sex \| household \| education \| industry | "Work from home" finding; city average (all Any); scene 0's "1 in 8" |
| `report_commute.csv` | `one_way_commute_minutes` (mean TRANTIME); `departure_minutes_after_midnight` (mean DEPARTS) | age \| sex \| household \| education \| industry | "Commute" finding (commuters only) |
| `report_borough.csv` | `wfh_share` | borough \| industry \| education | Borough finding, set against the other four boroughs |
| `report_newcomer_share.csv` | `newcomer_share` (% of workers who moved to NYC in the year before the survey) | age \| sex \| household \| education \| industry | "Newcomers" finding |
| `report_newcomer_origin.csv` | `origin: Another state`, `origin: Abroad`, `origin: Elsewhere in New York State` (% of worker newcomers) | age \| education | "Arrivals" finding |
| `report_home_money.csv` | `median_wage_dollars` (INCWAGE, past 12 months); `rooms_per_person` (mean of ROOMS ÷ people in the household); also `median_gross_rent_dollars_renters`, `owner_share` (not shown) | remote \| age \| education \| industry (remote = "Works mainly from home" / "Commutes") | "Pay & space" finding |

Answer categories: age 16-24, 25-34, 35-44, 45-54, 55-64, 65+; sex Female, Male; household Never married no kids,
Married no kids, Married with kids, Single parent, Divorced/separated/widowed no kids; education Less than high
school, High school or GED, Some college or associate, Bachelor's degree, Graduate degree; 13 industry groups (from
IND); borough Bronx, Brooklyn, Manhattan, Queens, Staten Island.

**`report_newcomer_states.csv`**: where last year's newcomers to New York City came from (all newcomers, any age).

| Field | Description |
|---|---|
| `origin_place` | Abroad, Elsewhere in New York State, or a US state |
| `n` | Unweighted newcomers |
| `weighted` | Weighted newcomers |
| `share_of_newcomers_pct` | % of all newcomers |

Also in `static/wfh_report/` but not loaded by the page: `report_employment.csv`, `report_wfh_by_tenure.csv`,
`report_example_personas.csv`, `report_statements.csv` (R script outputs kept for reference).

## In `static/` but not used by the New Yorker story

`top10_remote_cities_2019_2026.xlsx`, `top25_remote_occupations_2019_2026.xlsx` (xlsx versions of the CSVs above),
`top25_remote_occupations_2019_2026_monthly.csv` (monthly rows per occupation), and the population-map files
`csa-est2025-*.csv/.xlsx` and `csa_counties.topo.json` (US Census Bureau population estimates; the archived map
scene). Images in `static/images/` and `static/iso_figure*.png` are Emily's own artwork. No CoStar data is used.
