# Archive A: NYC line chart + city ranking (was scenes 2c–2d)

Renamed Nov 29 when the scenes were renumbered; references below to "2a"–"2d" use the numbering of the time.

Removed from `src/lib/stories/NewYorkerStory.svelte` on Nov 28, 2026 (Emily: "we don't need it any more").
The components it used stay in the repo, unused: `src/lib/components/LineChart.svelte`, `BarRank.svelte`.
The shared layout CSS (`.graphic-inner`, `.graphic-chart`, `.graphic-rank`, `.step-group`, `.group-text`,
`.card-text`, `.step.trigger`) also stays, because scene 5 uses it.

To restore: put the markup back between scene 2b and scene 5, add the script pieces back, re-add two step
constants (`RANK_STEP`, `EXPLORE_STEP`) in step order and shift the later step numbers by 2, and restore
`cityRows = all.map(...)` in the `top10_remote_cities_2019_2026.csv` loader.
Narration and evidence: see the 2c/2d rows in STORYBOARD.md (archived section).

## Markup

```svelte
<!-- Scene 2c–2d: line chart + city ranking ------------------------------------>
<section class="scrolly" aria-label="Remote and hybrid job ads in New York City, 2019 to 2026">
	<div class="graphic">
		<div class="graphic-inner">
			<div class="graphic-chart">
				{#if loadError}
					<p class="status">{loadError}</p>
				{:else if data.length}
					<LineChart
						{data}
						{measure}
						{xDomain}
						{highlightedYear}
						{markers}
						progress={drawProgress}
						label="New York City"
						yLabel="Percentage of job ads offering hybrid or remote work in NYC"
						onhover={(d) => (hoverDate = d)}
					/>
				{:else}
					<p class="status">Loading data…</p>
				{/if}
			</div>
			<!-- Step 2c graphic: ranked bars, narrow column left of the line chart -->
			<div class="graphic-rank" aria-hidden={!showRank}>
				{#if rank.length && selDate}
					<BarRank
						rows={rank}
						highlight={CITY}
						visible={showRank}
						format={fmtPctBar}
						domainMax={rankMax}
						title="Rank by share of hybrid/remote job ads, major US cities"
					/>
				{/if}
			</div>
		</div>
	</div>

	<div class="steps">
		<!-- Steps 2c + 2d share one text column, so the 2c text stays up while 2d appears below it.
		     The two .step divs are empty scroll triggers; data-offset 0.1: each starts near the top. -->
		<div class="step-group">
			<div class="group-text">
				<p class="card-text" class:active={step === RANK_STEP || step === EXPLORE_STEP}>
					Among major US cities, NYC ranks <span class="hl">4th</span> for the share of job ads offering remote work,
					behind Boston, Washington and San Francisco.
				</p>
				<p class="card-text hint" class:active={step === EXPLORE_STEP}>
					Move along the line to pick a month and watch the ranking. NYC was <span class="hl">last</span> in most
					months of 2019 and 2022; since 2025 it has mostly ranked 4th or 5th.
				</p>
			</div>
			<div class="group-steps">
				<!-- Step 2c: adds the ranked bar chart -->
				<div class="step trigger" data-offset="0.1"></div>
				<!-- Step 2d: same graphic; long, so readers have time to explore -->
				<div class="step trigger explore" data-offset="0.1"></div>
			</div>
		</div>
	</div>
</section>
```

## Script pieces

```ts
	import LineChart, { type Row } from '#lib/components/LineChart.svelte';
	import BarRank, { type RankRow } from '#lib/components/BarRank.svelte';

	// ---- Selection (UI state, separate from scene state) -----------------------
	// Hovering the line chart selects a month; the ranking shows that month.
	// With no hover, the ranking shows the latest month in the CSV.
	let hoverDate: Date | null = $state(null);

	// Line chart (2c–2d): shown fully drawn, with the March 2020 marker.
	const MARCH_2020 = { date: new Date(Date.UTC(2020, 2, 1)), label: 'March 2020' };
	const markers = [MARCH_2020];
	const measure = 'Percent';
	const highlightedYear: number | null = null;
	const drawProgress = 1;
	const showRank = $derived(step >= RANK_STEP);

	// Ranking of cities by share of job ads offering hybrid/remote work, for the selected month.
	const byMonth = $derived(group(cityRows, (d) => d.date.getTime()));
	const lastDate = $derived(data.length ? data[data.length - 1].date : null);
	const selDate = $derived(hoverDate ?? lastDate);
	const rank: RankRow[] = $derived(
		selDate
			? (byMonth.get(selDate.getTime()) ?? [])
					.map((d) => ({ key: d.city, label: CODES[d.city] ?? d.label, value: d.Percent }))
					.sort((a, b) => b.value - a.value)
			: []
	);
	// Fixed x max (highest monthly share of any city, rounded up) so bars stay comparable across months.
	const rankMax = $derived(Math.ceil((max(cityRows, (d) => d.Percent) ?? 1) / 5) * 5);
	const fmtPctBar = (v: number) => `${v.toFixed(1)}%`;
	// Short city codes for the narrow ranking.
	const CODES: Record<string, string> = {
		'Boston, MA': 'BOS',
		'Washington, DC': 'DC',
		'San Francisco, CA': 'SF',
		'New York, NY': 'NYC',
		'Atlanta, GA': 'ATL',
		'Chicago, IL': 'CHI',
		'Denver, CO': 'DEN',
		'Phoenix, AZ': 'PHX',
		'Austin, TX': 'AUS',
		'Seattle, WA': 'SEA'
	};

	const xDomain = $derived<[Date, Date]>(
		data.length ? [data[0].date, data[data.length - 1].date] : [new Date(Date.UTC(2019, 0, 1)), new Date(Date.UTC(2026, 7, 1))]
	);

// in the step plan
const RANK_STEP = 9;
const EXPLORE_STEP = 10;
let cityRows: CityMonth[] = $state([]); // every city, every month (ranking)
// in onMount, after loading top10_remote_cities_2019_2026.csv:
cityRows = all.map(({ city, label, date, Percent }) => ({ city, label, date, Percent }));
```
