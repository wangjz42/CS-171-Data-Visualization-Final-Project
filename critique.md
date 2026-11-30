# Critique: does every claim match the data?

A sentence-by-sentence review of the New Yorker story's reader-facing text, written Nov 29, 2026. The narration
lives in `src/lib/stories/NewYorkerStory.svelte` (scenes 0–3), `src/lib/report.ts` (scene 4 report sentences) and
`src/routes/+page.svelte` (landing page). Every number below was recomputed from the CSVs in `static/` unless the
row says otherwise.

## The principle

The data in this story describe and compare. They never establish a cause.

- **Scenes 1–2** count job ads. A share of ads is not a share of jobs or workers, and a change in the share is not
  explained by anything in the file.
- **Scene 3** compares two different sets of people: 130 New Yorkers whose diary day included work at home and
  136 who worked away only (ATUS 2020–2025, one diary each). Nobody is seen on both kinds of day. The groups also
  differ in who they are: 59% vs 45% women, 90% vs 43% with a bachelor's degree or more, 17% vs 13% weekend
  diaries, 38% vs 17% Manhattan residents (`02_group_summary.csv`). So "WFH days" vs "non-WFH days" is a comparison
  of people and days, not the effect of working from home.
- **Scene 4** profiles are not social profiling and not predictions. They are a provocation: what the 2024 census
  records for New Yorkers who gave the same answers, offered so the reader can imagine how remote work might touch
  a life like theirs. Every sentence must describe people like you, never tell you what you are, will be, or would
  get.

## Rules

Run every new or edited sentence through these checks before it goes on the page.

### 1. Overstated trend

- **R1.1** The word must match the size. "Doubled" means about ×2 or more, "barely" means within the margin or a few
  minutes, "far more" needs a large gap and a large enough sample. Check the ratio.
- **R1.2** Superlatives need the whole record. "All-time", "record", "highest ever" are only allowed if the series
  covers all time. Ours start in 2019 (job ads) or 2020 (ATUS): say "since 2019".
- **R1.3** Units must match the data. Job ads are not jobs, positions or "the job market". Diary days are not
  workers. Means are not "every day" or "everyone".
- **R1.4** Small groups get soft words. Under about 50 people (ATUS splits, ACS cells), give the number of people and
  avoid "far", "most", "clearly".
- **R1.5** Words that need a full count: "every", "always", "all", "never", "kept", "remained", "stayed". Each one
  must hold for every month or every person in the range, or be replaced.

### 2. A selected window without context

- **R2.1** Say when. "Today" is August 2026 for job ads; "the past year" in the report is the year before the 2024
  survey; ATUS diaries span 2020–2025.
- **R2.2** Don't end a trend on a single extreme month. When a sentence names a month's value, check the 3-month
  average (`Percent_3MA`) and the months around it. If the month is the trough or peak, say so.
- **R2.3** A share has a numerator and a denominator. When a share moves, check the counts (`Percent × N`): did
  remote ads rise, or did all ads fall?
- **R2.4** Compare like with like. A 2019 rank compared with a 2019–2026 pooled rank is not a change "since 2019".
- **R2.5** Name the place. Scene 2 is US-wide, the rest is New York City. The page must say which.
- **R2.6** Every scene's data source appears on the page (the footer currently lists only scene 1's file).

### 3. An unsupported cause

- **R3.1** No causal verbs or connectors unless the data are causal (they never are here): *because, so, due to,
  as [X happened], led to, allow, let, enable, give back, cost, take advantage, benefit, come out ahead*.
- **R3.2** No outside events as explanations of a line in the data ("as offices reopened", "employers ordered staff
  back") unless the event is cited and the sentence does not link it to the number.
- **R3.3** No within-person change from cross-sectional data. Scene 3 and scene 4 compare different people. Avoid
  "doubled their time", "more than triple their time", "barely changes", "an hour back", "you get those days back".
  Write "X on WFH days vs Y on commute days" instead.
- **R3.4** No feelings or motives: "love to work", "took advantage", "chose to".
- **R3.5 (scene 4)** Speak about the group, not the reader. "People like you…", "remote workers like you…" are fine.
  "You get…", "you will…", "remote work gives you…" are not. The report must carry a line that says it is not a
  prediction.
- **R3.6 (scene 4)** Pay, room and commute gaps between remote workers and commuters are differences between groups.
  Not "come out ahead", not "pays off".

### Trigger words found in the text

| Word | Where | Holds? |
|---|---|---|
| every | 3b "Every column is one New Yorker's workday" | Yes: one column per diary. |
| every | 3d "about an hour back, every day" | **No**: a difference of two group means (R1.3, R3.3). |
| every | 1g "out of every 100" | Yes (it's a rate). |
| all-time | 1g "Not far from its all-time high" | **No**: series starts Jan 2019 (R1.2). |
| remained | 1c "For two years, it remained at about 15" | Yes: 13.97–16.76% every month, Jul 2020–Mar 2022. |
| as | 1d "as offices reopened on hybrid schedules" | **No**: outside event as a cause (R3.2). |
| allow | 3e "WFH days also allow half an hour more housework" | **No** (R3.1). |
| benefits | 3i "who benefits the most from WFH?" | **No** (R3.1). |
| took advantage | 3l "Who took advantage?" | **No** (R3.4). |
| doubles / doubled / triple | 3g, 3n, 3m notes | Ratios hold; the verbs imply change in the same people (R3.3). |
| back | 3d "an hour back"; 1f "back in 20%"; report "You get those days back" | **No** in all three (R3.3, R2.3, R3.5). |
| come out ahead | report pay sentence | **No** (R3.6). |
| always, kept, because | not found | — |

## Sources

| Scene | File (static/) | Columns | Window |
|---|---|---|---|
| 0, 1 | `top10_remote_cities_2019_2026.csv`, `City == "New York, NY"` | `Percent`, `Percent_3MA`, `N` (job ads that month) | Jan 2019–Aug 2026, monthly |
| 2 | `top25_remote_occupations_2019_2026_summary.csv` | `Rank`, `Remote_Share_Pct` (pooled), `Share_2019_Pct`, `Rank_2019`, `Occupations_Ranked` (95), `Share_2026_Jan_Aug_Pct` | US job ads, Jan 2019–Aug 2026 |
| 3 | `atus_demographics_outputs/02_group_summary.csv` | weighted means and shares, G1 (worked at home, n = 130) vs G2 (worked away only, n = 136) | ATUS diaries 2020–2025, NYC residents |
| 3 | `atus_demographics_outputs/06_who_by_trait.csv` | `n`, `share_of_group`, `pct_doing`, `mean_min` by sex, education, pay | same |
| 3 | `atus_demographics_outputs/05_timeline_slots.csv` | 5-minute slots, `day_type` | same, unweighted |
| 3 | `atus_00009.csv` (raw IPUMS extract, not in the repo) | work minutes by education; care by type | same; checked in STORYBOARD.md |
| 4 | `wfh_report/*.csv` (from `wfh_profile_report_data.R`) | exact-match `est`, `moe`, `n`, `n_yes` | ACS 2024 1-year, NYC residents |

## Sentence by sentence

Verdicts: **SUPPORTED** (the number and the wording hold), **OVERSTATED** (the number holds, the wording claims
more), **UNSUPPORTED** (the data cannot say this).

### Landing page (`+page.svelte`)

| # | Sentence | Check | Verdict | Correction |
|---|---|---|---|---|
| L1 | NYC Resident: "Your story will focus on jobs, neighbors and rent across the New York region." | Neighbors, rent and the region were archived (Archive A–D). The story now covers job ads, occupations, the workday and the report, all for New York City. | **UNSUPPORTED** | "Your story will focus on jobs, time and lifestyle." |

### Scene 0: title page

| # | Sentence | Data | Check | Verdict | Correction |
|---|---|---|---|---|---|
| 0.1 | "Before COVID, fewer than 1 in 20 New York job ads offered remote or hybrid work." | `Percent`, 2019-01 to 2020-02 | 3.78–4.96%, all under 5% | SUPPORTED | — |
| 0.2 | "Today, about 1 in 5 do." | `Percent`, 2026-08 | 20.64% | SUPPORTED, but "today" = Aug 2026 (R2.1) | "By August 2026, about 1 in 5 did." |
| 0.3 | "For many New Yorkers, the workday has quietly moved to the kitchen table and the couch." | none: job ads don't say where anyone works; nothing records the room | ACS 2024: 12.5% of NYC workers work mainly from home (`report_wfh_odds`, all Any) | **OVERSTATED** (R1.3) | "In 2024, about 1 in 8 New York workers worked mainly from home." (ACS 2024) |
| 0.4 | "…what do they do with the hour the commute used to take?" | ATUS G1 vs G2 commute 10.9 vs 70.8 min | Different people; "used to take" implies their own earlier commute | **OVERSTATED** (R3.3) | "…and how do their days differ from days spent commuting?" |
| 0.5 | "…here is who works from home, and who comes out ahead." | none | "Comes out ahead" names winners of remote work | **UNSUPPORTED** (R3.1) | "…here is who works from home, and how their days look." |

### Scene 1: job ads, New York City

| # | Sentence | Data | Check | Verdict | Correction |
|---|---|---|---|---|---|
| 1Q | "What happened to working from home?" | job ads | The scene shows ads offering remote work, not working from home | OVERSTATED, minor (R1.3) | "What happened to remote job offers?" |
| 1a | "Prior to COVID, fewer than 5 in 100 jobs offered remote or hybrid work." | 2019-01 to 2019-12 | 3.78–4.96% | SUPPORTED; "jobs" → "job ads" (R1.3) | "…fewer than 5 in 100 job ads…" |
| 1b | "In spring 2020, that number more than doubled in two months." | 2020-02 → 2020-04 | 4.38% → 11.05% (×2.5). Context: all ads fell 44% (81,415 → 45,729); remote ads rose ×1.4 (3,566 → 5,053) | SUPPORTED (context optional, R2.3) | Optional: "…as job ads overall nearly halved." |
| 1c | "For two years, it remained at about 15." | 2020-07 to 2022-03 | 13.97–16.76% every month | SUPPORTED | — |
| 1d | "Nearing April 2022, as offices reopened on hybrid schedules, it jumped to nearly 20." | 2022-03 → 2022-04 | 16.76% → 19.46% holds. Office reopenings are not in the file and "as" links them to the jump | **UNSUPPORTED** clause (R3.2) | "In April 2022 it jumped to nearly 20." |
| 1e | "Eventually, big employers began ordering staff back to the office. By April 2024 this percentage slipped down to 15." | 2023-04 → 2024-04 | Return-to-office orders are not in the file and read as the cause. April 2024 (15.28%) is the single lowest month since March 2022; its 3-month average is 16.1% | **UNSUPPORTED** (sentence 1, R3.2); **OVERSTATED** (sentence 2, R2.2) | "From spring 2023 the share eased, from about 20 to about 16 by spring 2024 (its low: 15.3% in April)." |
| 1f | "But within three months, remote work options were back in 20% of the job pool." | 2024-04 → 2024-07 | Share 15.28% → 20.19% holds, but remote ads barely moved (8,307 → 8,392, +1%) while all ads fell 24% (54,364 → 41,567). The share rose because fewer ads were posted, not because remote offers came back | **OVERSTATED** (R2.3) | "By July the share was back at 20%, mostly because fewer ads were posted overall; the number of remote or hybrid ads barely changed." |
| 1g | "Not far from its all-time high — today, the job market offers 20 hybrid or remote jobs out of every 100." | 2025-01 high; 2026-08 | High 21.26% (Jan 2025) in a series that starts in 2019; Aug 2026 20.64%. "Job market" and "jobs" are ads in this data | **OVERSTATED** (R1.2, R1.3, R2.1) | "Close to its highest since 2019 (21.3% in January 2025): in August 2026, about 20 in every 100 New York job ads offered hybrid or remote work." |
| key | "1 figure = 1 in 100 NYC job ads; laptop = remote or hybrid" | `Percent` | Figures = floor of the share | SUPPORTED | — |

Context worth knowing for scene 1 (R2.3): New York posted fewer ads after 2022 (monthly average 77,698 in 2022,
46,617 in 2025). Remote or hybrid ads averaged 14,145 a month in 2022 and 9,403 in 2025, so the share is higher now
but the count of remote offers is lower than at its 2022 peak.

### Scene 2: occupations (US)

| # | Sentence | Data | Check | Verdict | Correction |
|---|---|---|---|---|---|
| 2Q | "Who gets to work remotely?" | job ads by occupation | Ads are offers to new hires, US-wide; they don't say who works remotely | OVERSTATED, minor (R1.3) | "Which jobs are advertised as remote?" |
| 2a | "These occupations rank highest for the share of remote and hybrid positions out of all their positions." | `Rank`, `Remote_Share_Pct`, 95 occupations, Jan 2019–Aug 2026 pooled | Ranking holds. "Positions" are ads; the scope is the US, which only the small key says | **OVERSTATED** (R1.3, R2.5) | "Across the US, these occupations have the highest share of job ads offering remote or hybrid work (2019–2026)." |
| 2b | Figure height and % reading (e.g. Lawyers 28.1%) | `Remote_Share_Pct` | A pooled average of 2019–Aug 2026, mixing pre-COVID (9.3% for lawyers in 2019) and now (34.9% in Jan–Aug 2026). The reading is neither then nor now | **OVERSTATED** (R2.2) | Use `Share_2026_Jan_Aug_Pct` for the heights, or label the reading "average, 2019–2026". |
| 2c | Rank change "↑ / ↓ since 2019" under each figure (e.g. Legal Support Workers ↑22, 32 → 10) | `Rank_2019` vs `Rank` | Compares a 2019-only rank with a 2019–2026 pooled rank that includes 2019 | **OVERSTATED** (R2.4) | Rank 2026 Jan–Aug across all 95 occupations in the R script and compare 2019 with 2026, or show "2019 rank: 32" without an arrow. |

### Scene 3: the workday (ATUS)

| # | Sentence | Data | Check | Verdict | Correction |
|---|---|---|---|---|---|
| 3b | "The American Time Use Survey records how participants spent one day, minute by minute. Every column is one New Yorker's workday, recorded between 2020 and 2025." | 266 diaries | One column per diary; all 2020–2025 (STORYBOARD) | SUPPORTED | — |
| 3c | "New Yorkers love to work:" | none | No attitudes in the data, and the beat shows *less* work on WFH days | **UNSUPPORTED** (R3.4) | Remove. |
| 3c | "WFH days end later (about 6 pm vs 5 pm on weekdays) and are more broken up, with other things mixed in." | `05_timeline_slots`, weekday, unweighted | Median last work slot 6:00 vs 5:00 pm (n = 86 / 96). Work stretches per diary: mean 2.4 vs 2.05, median 2 in both | SUPPORTED ("more broken up" is modest) | — |
| 3c | "Overall, 30 minutes less work on WFH days (7 h 15 min vs 7 h 45 min)." | `work_min` | 434.7 vs 465.2 | SUPPORTED. WFH diaries include more weekends (17% vs 13%) | Optional: add "(more of them on weekends)". |
| 3d | "Days away from home cost 1 h 11 min of travel; on WFH days, just 11 minutes." | `commute_min` | 70.8 vs 10.9 | SUPPORTED; "cost" is mild | "Days away from home had 1 h 11 min of travel…" |
| 3d | "That's about an hour back, every day." | — | A gap between two group means (59.8 min), not time any person got back, and not every day: 20% of WFH days still had a commute | **OVERSTATED** (R1.5, R3.3) | "About an hour less travel on an average WFH day." |
| 3e | "WFH days also allow half an hour more housework and cooking: 1 h 17 min vs 47 min." | `housework_min` | 77.2 vs 46.7 | Numbers SUPPORTED; "allow" **UNSUPPORTED** (R3.1) | "On WFH days, people spent half an hour more on housework and cooking…" |
| 3f | "Sleep barely differs (8 h 7 min vs 8 h 33 min)" | `sleep_min` | 487.5 vs 513.2: 26 min *less* sleep on WFH days | **OVERSTATED** (R1.1: minimizes) | "WFH days have 26 minutes less sleep (8 h 7 min vs 8 h 33 min)…" |
| 3f | "…WFH workers don't sleep in: on weekdays both wake around 7 am. They go to bed later, though: about 11:10 pm vs 10:30 pm." | timeline slots, weekday, unweighted | Wake median 7:00 both. Night sleep starts 11:12 pm vs 10:30 pm (STORYBOARD method); a cruder definition gives 11:00 vs 10:10, same direction | SUPPORTED | — |
| 3g | "Time caring for others, mostly children at home, more than doubles: 36 minutes vs 15." | `care_min`, `care_hh_children_min` | 36.0 vs 14.7 (×2.5); household children 28.7 of 36.0 (80%) | Numbers SUPPORTED; "doubles" implies change (R3.3) | "…is more than twice as high on WFH days: 36 minutes vs 15." |
| 3i | "Now, who benefits the most from WFH?" | — | "Benefits" asks for an effect the data can't show | **UNSUPPORTED** (R3.1) | "Now, who has WFH days, and how do they spend them?" |
| 3j | "9 in 10 WFH workers have a college degree, vs about 4 in 10 of those who don't work from home." | `share bachelor's or higher` | 89.6% vs 42.8% weighted | SUPPORTED; "don't work from home" → "worked away that day" (G2 may work from home on other days) | "…vs about 4 in 10 of those who worked away that day." |
| 3j notes | Graduate 7 h 17 vs 8 h 19, "the longest workday of any group"; Bachelor's 7 h 7 vs 7 h 39; No degree 7 h 43 vs 7 h 38, "Only 14 had a WFH day." | `atus_00009.csv` (not in repo) | 437 vs 499, 427 vs 459, 463 vs 458; 499 is the largest of the six; n = 14 | SUPPORTED (source outside the repo; checked in STORYBOARD) | — |
| 3k | "And they're paid more: 6 in 10 earn $1,500 or more a week, vs 2 in 10 of those who worked away." | `06_who_by_trait`, pay | 59.4% vs 20.5% (12% not reported in each) | SUPPORTED | — |
| 3k notes | "Typical pay of a WFH worker: $1,923 a week." / "…worked away: $808 a week." | median weekly earnings | 1,923.07 vs 807.69 (reported only, capped at $2,884.61) | SUPPORTED | — |
| 3l | "Who took advantage? On WFH days, far more men exercised, twice the share of women." | `06_who_by_trait`, sports × sex | 45.6% of 54 men vs 22.7% of 76 women (×2.0) holds. "Took advantage" assigns a motive and a cause; "far more" rests on about 25 men vs 17 women | **UNSUPPORTED** (question, R3.4); **OVERSTATED** (R1.4) | "On WFH days, men were twice as likely as women to exercise (46% vs 23%; 54 men, 76 women)." |
| 3l notes | Women "23% … on commute days, fewer than 1 in 10 (9%)"; Men "46% … (7%)" | same | 22.7 / 8.6; 45.6 / 7.3 | SUPPORTED | — |
| 3m | "Women spent more time caring, most of it for children." | care × sex; `atus_00009` | Women 53.7 vs men 10.2 min on WFH days; 43.4 of 53.6 min = household children | SUPPORTED | — |
| 3m notes | Women: "On WFH days, more than triple their time on commute days: 54 min vs 16." Men: "Barely changes: 10 min … 14 …" | same | 53.7 vs 15.9 (×3.4); 10.2 vs 13.7. "Their time" and "changes" describe the same people changing; these are different women and men | **OVERSTATED** (R3.3) | Women: "54 min on WFH days; 16 for women on commute days." Men: "About the same: 10 min on WFH days, 14 on commute days." | B |
| 3n | "However, men doubled their time on housework and cooking on WFH days." | housework × sex | 60.3 vs 28.5 min (×2.1). "Doubled their time" = the same men changing | **OVERSTATED** (R3.3) | "Men on WFH days spent twice as long on housework and cooking as men on commute days (1 h vs 29 min)." |
| 3n notes | Women "Still do more: 1 h 29 min … 1 h 9 min"; Men "1 h … 29 min" | same | 88.8 / 68.8; 60.3 / 28.5 | SUPPORTED | — |

### Scene 4: the report (templates in `report.ts`)

Every number is an exact match for the reader's answers (ACS 2024, NYC). Comparisons only show when the gap is
beyond the combined 90% margin and the group has at least 50 people. Checked on ten test profiles.

| # | Template | Check | Verdict | Correction |
|---|---|---|---|---|
| 4a | Form note: "Skip any question. Scroll on for your report." | No line says the report is not a prediction (R3.5) | **Missing framing** | Add under the form or atop the sheet: "Not a prediction about you: what the 2024 census records for New Yorkers who gave the same answers." | A |
| 4b | Title "Your remote work report" | "Your" invites a personal reading | Borderline (R3.5) | Keep with the framing line above, or "People like you: a remote work report". |
| R1 | "{x}% of New York workers like you work mainly from home, {more than double / about the same as} the city's 13%." | exact cell vs city, MOE-tested | SUPPORTED | — |
| R2 | "{Group} are among the most likely in the city to work from home ({x}%). {Other} are the least likely ({y}%)." | single-trait city rows, beyond MOE, ≥ 10% apart | SUPPORTED | — |
| R3 | "You are among the majority / minority in your group." | the reader's own answer vs the cell's share | SUPPORTED (describes the group, not the reader's fate) | — |
| R4 | "{m} minutes each way is the average trip for people like you who go in, leaving home around {t}. The city's average trip is about 41 minutes." | means, exact cell | SUPPORTED | — |
| R4 | "Over a year, that adds up to about {d} full days in transit." | assumes 230 commuting days a year, which the data don't record | **OVERSTATED** (assumption shown as fact) | "If made five days a week, that adds up to about {d} full days a year in transit." | A |
| R4 | "You get those days back at home." (remote = yes) | counterfactual about the reader; their own commute is unknown | **UNSUPPORTED** (R3.3, R3.5) | Remove, or "That's time remote workers like you don't spend in transit." |
| R5 | "{x}% of {borough} workers in your field and with your schooling work from home. It barely moves across the five boroughs. People like you work from home at much the same rate wherever they live." | borough cells, MOE-tested | SUPPORTED | — |
| R6 | "{1 in n} New York workers like you moved here in the past year…" | ACS 2024: the year before the survey | SUPPORTED number; window unstated (R2.1) | "…moved here in the year before the 2024 survey…" |
| R6 | "People like you are often new in town." (shown at ≥ 1.5 × the city rate, e.g. 1 in 13) | 1 in 13 = 8% is not "often" | **OVERSTATED** (R1.1) | "People like you are more likely than most New Yorkers to be new in town." | B |
| R6 | "The vast majority of people like you have called New York home for longer." | ≤ 2.4% newcomers when shown | SUPPORTED | — |
| R7 | "{p}% of newcomers your age and with your schooling came from {origin}, most of the rest from {origin 2}." | worker newcomers by age × education | SUPPORTED | — |
| R7 | "Among the states, New Jersey, California and Florida sent the most people last year." | `report_newcomer_states.csv` counts *all* newcomers (any age, working or not); "last year" = 2023–24 | **OVERSTATED** (R2.1, mixes populations) | "Among all newcomers in the 2024 survey, the most came from New Jersey, California and Florida." |
| R8 | "${w} is the typical pay of remote workers your age… Commuters like you make ${c}. That's close enough to call it even." | medians, MOE-tested | SUPPORTED | — |
| R8 | "Remote workers come out about {g}% ahead / behind." | "Come out ahead" frames pay as an outcome of remote work | **UNSUPPORTED** (R3.6) | "Remote workers like you earn about {g}% more / less." | A |
| R9 | Rooms per person: "At home, remote workers have more room: {a} vs {b}." | medians, MOE-tested | SUPPORTED | — |
| R10 | Footer: "comparisons between groups, not causes"; small-group warning | — | SUPPORTED | — |

### Page footer

| # | Sentence | Check | Verdict | Correction |
|---|---|---|---|---|
| F1 | "Data: share of new job ads … File: top10_remote_cities_2019_2026.csv." | Only scene 1's source. Scenes 2–4 use the US occupation file, ATUS 2020–2025 and ACS 2024 | Incomplete (R2.6) | Add: WFH Map occupations (US, 2019–2026); IPUMS ATUS 2020–2025, NYC residents; IPUMS USA, ACS 2024 1-year, NYC. |

## The most problematic claims: your call

Ranked by how much they could mislead. For each, pick **A** the proposed correction, **B** remove, or **C** keep.

| Rank | Claim | Problem | Proposed correction | Your call |
|---|---|---|---|---|
| 1 | 3i "Now, who **benefits** the most from WFH?" and 3l "Who **took advantage**?" | The whole people section is framed as effects and motives | 3i: "Now, who has WFH days, and how do they spend them?" 3l: "On WFH days, men were twice as likely as women to exercise." | A |
| 2 | Scene 3 change verbs: "about an hour **back, every day**" (3d), "**allow**" (3e), "more than **doubles**" (3g), "men **doubled their time**" (3n), "more than **triple their time**", "**barely changes**" (3m notes) | Different people on different days, written as the same people changing | See 3d, 3e, 3g, 3m, 3n above: "X on WFH days vs Y on commute days" | A |
| 3 | 1d "as offices **reopened** on hybrid schedules" and 1e "big employers began **ordering staff back** to the office" | Outside events, not in the CSV, offered as the reasons for the line | 1d: "In April 2022 it jumped to nearly 20." 1e: "From spring 2023 the share eased, from about 20 to about 16 by spring 2024 (its low: 15.3% in April)." | A |
| 4 | 1f "within three months, remote work options were **back** in 20%" | Remote ads were flat (+1%); total ads fell 24% | "By July the share was back at 20%, mostly because fewer ads were posted overall; the number of remote or hybrid ads barely changed." | A |
| 5 | Report: "**You get those days back** at home." and "Remote workers **come out** about {g}% **ahead**." Plus no "not a prediction" line | Speaks to the reader's fate and frames pay as an effect; breaks the provocation principle | R4 remove (or "That's time remote workers use elsewhere."); R8 "Remote workers like you earn about {g}% more."; add the framing line (4a) | A |
| 6 | 1g "Not far from its **all-time high** — today, the job market offers 20 … jobs" | Series starts in 2019; ads ≠ jobs; "today" = Aug 2026 | "Close to its highest since 2019: in August 2026, about 20 in every 100 New York job ads offered hybrid or remote work." | A |
| 7 | Scene 2 rank arrows "since 2019" and pooled heights | 2019 rank vs pooled 2019–2026 rank; heights mix before and after COVID | Recompute 2026 ranks in R (needs your run) or drop the arrows | A, rerun R to get 2026 rank |
| 8 | 3c "New Yorkers **love to work**" | No attitude data; the beat shows less work | Remove the phrase | B |
| 9 | Scene 0: "the workday has quietly moved to the **kitchen table and the couch**" and "who **comes out ahead**" | Metaphor stated as fact; evaluative winners | "In 2024, about 1 in 8 New York workers worked mainly from home." / "…and how their days look." | A |
| 10 | 3f "Sleep **barely differs**" | A 26-minute gap, called barely | "WFH days have 26 minutes less sleep (8 h 7 min vs 8 h 33 min)…" |  C |
| 11 | Report time words: "in the **past year**", "sent the most people **last year**", "often new in town" | The year is 2023–24, the states table is all newcomers, "often" for 8% | See R6, R7 | C |
| 12 | Landing "jobs, neighbors and rent across the New York region" and the one-source footer | Promises content that was archived; scenes 2–4 unsourced on the page | See L1, F1 | A |

Lesser fixes that need no decision (wording only, same meaning): 1a "jobs" → "job ads"; 0.2 "Today" → "By August
2026"; 3j "those who don't work from home" → "those who worked away that day"; 3d "cost" → "had"; 1Q and 2Q
questions.

## Applied (Nov 29)

Emily's choices above were applied to the story; items marked C were kept as they are.

- **1 (A)** 3i: "Now, who has WFH days, and how do they spend them?" 3l: "On WFH days, men were twice as likely as women
  to exercise."
- **2 (A)** 3d: "About an hour less travel on an average WFH day." 3e: "On WFH days, people spent half an hour more on
  housework and cooking…" 3g: "…is more than twice as high on WFH days: 36 minutes vs 15." 3n: "However, men on WFH
  days spent twice as long on housework and cooking as men on commute days." 3m notes removed (B).
- **3 (A)** 1d: "In April 2022 it jumped to nearly 20." 1e: "From spring 2023 the share eased, from about 20 to about
  16 by spring 2024 (its low: 15.3% in April)."
- **4 (A)** 1f: "By July the share was back at 20%, mostly because fewer ads were posted overall; the number of remote
  or hybrid ads barely changed."
- **5 (A)** Report: the framing line sits under the sheet's title ("Not a prediction about you: what the 2024 census
  records for New Yorkers who gave the same answers."); commute: "If made five days a week, that adds up to about
  {d} full days a year in transit." and, for remote workers, "That's time remote workers use elsewhere."; pay:
  "Remote workers like you earn about {g}% more / less."; R6 "often new in town" removed (B).
- **6 (A)** 1g: "Close to its highest since 2019: in August 2026, about 20 in every 100 New York job ads offered hybrid
  or remote work."
- **7 (A)** Scene 2 arrows now compare the 2019 rank with the Jan–Aug 2026 rank among the same 95 occupations
  (`Rank_2026_Jan_Aug`, added to `top25_remote_occupations.R` and to the summary CSV / xlsx in `static/`). Computed
  with the R script's method in Python (R is not installed in the session's shell); the Python run reproduced every
  existing column of the R output exactly. Rerunning the R script gives the same column.
  2019 → 2026 ranks of the top 10: Lawyers 4 → 1, Mathematical Science 8 → 2, Media and Communication 2 → 5, Computer
  11 → 4, Advertising/Marketing Managers 5 → 3, Business Operations 6 → 7, Social Scientists 7 → 10, Financial
  Specialists 18 → 9, Sales Representatives (Wholesale) 3 → 8, Legal Support 32 → 6.
- **8 (B)** 3c: "New Yorkers love to work" removed ("On WFH days, work ends later…").
- **9 (A)** Scene 0: "In 2024, about 1 in 8 New York workers worked mainly from home." / "…and how their days look."
- **10, 11 (C)** kept.
- **12 (A)** Landing: "Your story will focus on jobs, time and lifestyle." Footer: sources for every scene.

Not applied (not chosen): 1a "jobs" → "job ads"; 0.2 "Today"; 0.4 "the hour the commute used to take"; 3d "cost";
3j "those who don't work from home"; 1Q and 2Q questions; 2b pooled heights.
