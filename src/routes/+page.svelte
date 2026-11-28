<!--
  Scrollytelling page. Rules: see CLAUDE.md. Scene plan + narration: see STORYBOARD.md.
  Narration below is DRAFT text from STORYBOARD.md and is awaiting review.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { csv, json, group, max, scaleDiverging, interpolatePiYG } from 'd3';
	import { feature, merge } from 'topojson-client';
	import type { Topology, GeometryCollection } from 'topojson-specification';
	import type { Feature, Geometry } from 'geojson';
	import LineChart, { type Row } from '#lib/components/LineChart.svelte';
	import BarRank, { type RankRow } from '#lib/components/BarRank.svelte';
	import CsaMap from '#lib/components/CsaMap.svelte';
	import RegionShapes from '#lib/components/RegionShapes.svelte';
	import YearRange from '#lib/components/YearRange.svelte';

	const QUESTION = 'How can the flexible work economy improve our lives and cities?';
	const CITY = 'New York, NY';

	// ---- Data (loaded in the browser with d3.csv) ------------------------------
	interface CityMonth {
		city: string;
		label: string;
		date: Date;
		Percent: number;
	}
	let data: Row[] = $state([]); // NYC monthly rows (line chart)
	let cityRows: CityMonth[] = $state([]); // every city, every month (ranking)
	let loadError = $state('');

	// Scene 5 data: Census Population Estimates, Vintage 2025 (csa-est2025-alldata.csv) + county shapes.
	type County = Feature<Geometry, { csa: string; name: string }>;
	const NY_CSA = '408';
	// Benchmarks for step 5b: the regions (CSAs) of the same 10 cities ranked in step 2b.
	// Austin, TX belongs to no CSA, so the CSA file has no row for it (csa: null).
	const BENCH: { csa: string | null; label: string }[] = [
		{ csa: '148', label: 'Boston' },
		{ csa: '548', label: 'Washington' },
		{ csa: '488', label: 'San Francisco' },
		{ csa: '408', label: 'New York' },
		{ csa: '122', label: 'Atlanta' },
		{ csa: '176', label: 'Chicago' },
		{ csa: '216', label: 'Denver' },
		{ csa: '429', label: 'Phoenix' },
		{ csa: null, label: 'Austin' },
		{ csa: '500', label: 'Seattle' }
	];
	const YEARS = [2020, 2021, 2022, 2023, 2024, 2025];
	const NYC_BOROUGHS = ['36005', '36047', '36061', '36081', '36085'];
	let nyCounties: County[] = $state([]);
	let nycOutline: Geometry | null = $state(null); // the five boroughs merged into one outline
	let countyPop = $state(new Map<string, Record<number, number>>()); // FIPS -> July population by year
	// Benchmark region shapes (geometry only); their values come from the selected year range.
	let regionShapes: { key: string; label: string; feature: Feature<Geometry> }[] = $state([]);
	let csaPop = $state(new Map<string, Record<number, number>>()); // CSA code -> July population by year
	let changeMax = $state(8); // symmetric color domain, % change
	let mapError = $state('');
	// Step 5d: CoStar multifamily asking rent per county, as % change since Q2 2020 (rent_change_ny_counties_2020_2025.csv,
	// written by Final Project/costar_rent_counties.R). Stored as an index (2020 = 100) so any year range can be compared.
	let rentIndex = $state(new Map<string, Record<number, number>>());
	let rentError = $state('');
	// Step 5d list: rent change for the benchmark cities (CoStar markets; New York = five boroughs), as an index
	// (2020 = 100) by CSA code. From rent_change_regions_2020_2025.csv, written by Final Project/costar_rent_regions.R.
	let regionRentIndex = $state(new Map<string, Record<number, number>>());
	const RENT_MAX = 30; // fixed symbol domain, |%| (largest county change for any range: +29.2%)
	// Rent colors: the same ColorBrewer PiYG as the population fill, on rent's own symmetric range (±30%),
	// so the houses shade from pale (small rise) to dark (big rise).
	const rentColor = scaleDiverging([-RENT_MAX, 0, RENT_MAX], interpolatePiYG).clamp(true);
	const rentRampCss = `linear-gradient(to right, ${Array.from({ length: 11 }, (_, i) => rentColor(-RENT_MAX + (2 * RENT_MAX * i) / 10)).join(', ')})`;

	// ---- Selection (UI state, separate from scene state) -----------------------
	// Hovering the line chart selects a month; the ranking shows that month.
	// With no hover, the ranking shows the latest month in the CSV.
	let hoverDate: Date | null = $state(null);

	// ---- Scene state -----------------------------------------------------------
	// One owner: only Scrollama's onStepEnter sets `step`.
	let step = $state(0);
	// Separate progress value (0..1) through the drawing step, from onStepProgress.
	let progress = $state(0);

	// Step plan (mirrors STORYBOARD.md scene 2). Each later step changes ONE thing.
	//   step 0 = 2a: scrolling draws the NYC line 2019 → 2026 (establishes the graphic)
	//   step 1 = 2b: adds the ranked bar chart of cities
	//   step 2 = 2c: same graphic; text invites the reader to move along the line and watch the ranking
	//   step 3 = 5a: NY region county map; scrolling moves the year 2020 → 2025
	//   step 4 = 5b: adds the benchmark regions on the left (same 10 cities as step 2b); year range resets to 2020–2025
	//   step 5 = 5c: same graphic; text invites the reader to drag the year range
	//   step 6 = 5d: adds house arrows for the change in asking rent (CoStar) on the map and in the city list, which
	//                is re-ranked by rent change; year range resets to 2020–2025
	const DRAW_STEP = 0;
	const RANK_STEP = 1;
	const EXPLORE_STEP = 2;
	const MAP_STEP = 3;
	const BENCH_STEP = 4;
	const EXPLORE_MAP_STEP = 5;
	const RENT_STEP = 6;
	// Separate progress value for the map's year animation.
	let mapProgress = $state(0);
	// Step 5b selection (UI state): the reader picks the years compared with the range slider.
	let rangeStart = $state(2020);
	let rangeEnd = $state(2025);

	// Everything the charts show is derived from `step` (and `progress` for the drawing step).
	// Per-step settings (index = step).
	const MEASURE_BY_STEP = ['Percent', 'Percent', 'Percent'];
	const HIGHLIGHT_BY_STEP: (number | null)[] = [null, null, null];
	const MARCH_2020 = { date: new Date(Date.UTC(2020, 2, 1)), label: 'March 2020' };
	// Annotations: each appears once the drawing reaches its date.
	const MARKERS_BY_STEP: { date: Date; label: string }[][] = [[MARCH_2020], [MARCH_2020], [MARCH_2020]];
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

	// ---- Scene 5 derived values --------------------------------------------------
	const mapYear = $derived(
		step < MAP_STEP ? 2020 : step > MAP_STEP ? 2025 : 2020 + Math.round(Math.min(1, mapProgress / 0.8) * 5)
	);
	const showBench = $derived(step >= BENCH_STEP);
	const showRent = $derived(step >= RENT_STEP && rentIndex.size > 0);
	const pctChange = (pop: Record<number, number>, to: number, from = 2020) => (pop[to] / pop[from] - 1) * 100;
	// Years compared: 5a = 2020 → scroll-driven year; 5b = the reader's range.
	const fromYear = $derived(showBench ? rangeStart : 2020);
	const toYear = $derived(showBench ? rangeEnd : mapYear);
	const mapValues = $derived(
		new Map([...countyPop].map(([id, pop]) => [id, pctChange(pop, toYear, fromYear)] as [string, number]))
	);
	// Rent rise for the same years as the map (Q2 of each year, the quarter ending just before July 1).
	const rentValues = $derived(
		new Map([...rentIndex].map(([id, idx]) => [id, (idx[toYear] / idx[fromYear] - 1) * 100] as [string, number]))
	);
	const rentSymbols = $derived(
		showRent
			? { values: rentValues, max: RENT_MAX, color: rentColor, name: 'Asking rent', legend: [10, 20, 30], labelTop: 3 }
			: null
	);
	// Benchmark regions for the selected range, ranked by change (largest first): population change in 5b–5c,
	// rent change in 5d (when the rent file is loaded).
	const rankByRent = $derived(showRent && regionRentIndex.size > 0);
	const regions = $derived(
		regionShapes
			.map((r) => {
				const idx = regionRentIndex.get(r.key);
				return {
					...r,
					value: csaPop.has(r.key) ? pctChange(csaPop.get(r.key)!, toYear, fromYear) : 0,
					rent: idx ? (idx[toYear] / idx[fromYear] - 1) * 100 : null
				};
			})
			.sort((a, b) => (rankByRent ? (b.rent ?? -Infinity) - (a.rent ?? -Infinity) : b.value - a.value))
	);
	const divColor = $derived(
		// ColorBrewer PiYG (COLOR.md): pink = decrease, near-white = 0, green = increase; symmetric domain.
		scaleDiverging([-changeMax, 0, changeMax], interpolatePiYG).clamp(true)
	);
	const color = (v: number) => divColor(v);
	// Legend gradient sampled from the same d3 scale, so it matches the map exactly.
	const rampCss = $derived(
		`linear-gradient(to right, ${Array.from({ length: 11 }, (_, i) => divColor(-changeMax + (2 * changeMax * i) / 10)).join(', ')})`
	);

	const markers = $derived(MARKERS_BY_STEP[step] ?? []);
	const measure = $derived(MEASURE_BY_STEP[step] ?? 'Percent');
	const xDomain = $derived<[Date, Date]>(
		data.length ? [data[0].date, data[data.length - 1].date] : [new Date(Date.UTC(2019, 0, 1)), new Date(Date.UTC(2026, 7, 1))]
	);
	const highlightedYear = $derived(HIGHLIGHT_BY_STEP[step] ?? null);
	// Finish drawing at 80% of the step so the full line is visible before the text leaves.
	const drawProgress = $derived(
		step < DRAW_STEP ? 0 : step > DRAW_STEP ? 1 : Math.min(1, progress / 0.8)
	);

	onMount(() => {
		let scroller: { setup: Function; resize: () => void; destroy: () => void } | undefined;
		let cancelled = false;

		const onResize = () => scroller?.resize();

		(async () => {
			try {
				// Census CSA file: one row per CSA, CBSA, metro division and county (STCOU = county FIPS).
				const [csaRows, topo] = await Promise.all([
					csv('/csa-est2025-alldata.csv'),
					json<Topology<{ counties: GeometryCollection<{ csa: string; name: string }> }>>('/csa_counties.topo.json')
				]);
				if (cancelled || !topo) return;
				const pops = new Map<string, Record<number, number>>();
				const csaPops = new Map<string, Record<number, number>>();
				for (const r of csaRows) {
					const pop = Object.fromEntries(YEARS.map((y) => [y, +r[`POPESTIMATE${y}`]!]));
					if (r.LSAD === 'County or equivalent' && r.CSA === NY_CSA) pops.set(r.STCOU!, pop);
					if (r.LSAD === 'Combined Statistical Area') csaPops.set(r.CSA!, pop);
				}
				csaPop = csaPops;
				const all = feature(topo, topo.objects.counties).features as County[];
				nyCounties = all.filter((f) => f.properties.csa === NY_CSA && pops.has(f.id as string));
				countyPop = pops;
				nycOutline = merge(
					topo,
					topo.objects.counties.geometries.filter((g) => NYC_BOROUGHS.includes(String(g.id))) as never
				);
				// Color domain: the largest county change for any pair of years the reader can choose.
				const maxAbs = Math.max(
					...[...pops.values()].flatMap((p) =>
						YEARS.flatMap((a) => YEARS.filter((b) => b > a).map((b) => Math.abs(pctChange(p, b, a))))
					)
				);
				changeMax = Math.ceil(maxAbs / 2) * 2;
				regionShapes = BENCH.filter((b) => b.csa !== null).map((b) => ({
					key: b.csa!,
					label: b.label,
					feature: {
						type: 'Feature' as const,
						properties: {},
						geometry: merge(
							topo,
							topo.objects.counties.geometries.filter(
								(g) => (g.properties as { csa?: string } | undefined)?.csa === b.csa
							) as never
						)
					}
				}));
			} catch (e) {
				mapError = 'Could not load the population files (csa-est2025-alldata.csv, csa_counties.topo.json).';
				console.error(e);
			}

			try {
				// Rent (step 5d). Missing file = the map still works, without circles.
				const rows = await csv('/rent_change_ny_counties_2020_2025.csv');
				if (cancelled) return;
				const idx = new Map<string, Record<number, number>>();
				for (const r of rows) {
					const rec = idx.get(r.fips!) ?? {};
					rec[+r.year!] = 100 + +r.rent_change_pct!;
					idx.set(r.fips!, rec);
				}
				rentIndex = idx;
			} catch (e) {
				rentError = 'Could not load rent_change_ny_counties_2020_2025.csv from static/ (run costar_rent_counties.R).';
				console.error(e);
			}
			try {
				// Rent for the city list (step 5d). Missing file = the list keeps its population ranking.
				const rows = await csv('/rent_change_regions_2020_2025.csv');
				if (cancelled) return;
				const idx = new Map<string, Record<number, number>>();
				for (const r of rows) {
					const rec = idx.get(r.csa!) ?? {};
					rec[+r.year!] = 100 + +r.rent_change_pct!;
					idx.set(r.csa!, rec);
				}
				regionRentIndex = idx;
			} catch (e) {
				console.warn('rent_change_regions_2020_2025.csv not loaded (run costar_rent_regions.R).', e);
			}

			try {
				const all = await csv('/top10_remote_cities_2019_2026.csv', (d) => ({
					city: d.City!,
					label: d.City_Label!,
					date: new Date(`${d.Date}T00:00:00Z`),
					Percent: +d.Percent!,
					Percent_3MA: +d.Percent_3MA!,
					N: +d.N!
				}));
				if (cancelled) return;
				cityRows = all.map(({ city, label, date, Percent }) => ({ city, label, date, Percent }));
				data = all
					.filter((d) => d.city === CITY)
					.map(({ date, Percent, Percent_3MA, N }) => ({ date, Percent, Percent_3MA, N }))
					.sort((a, b) => a.date.getTime() - b.date.getTime());
			} catch (e) {
				loadError = 'Could not load top10_remote_cities_2019_2026.csv from static/.';
				console.error(e);
				return;
			}

			// Scrollama is browser-only: import and call it inside onMount.
			const { default: scrollama } = await import('scrollama');
			if (cancelled) return;
			scroller = scrollama();
			scroller
				.setup({ step: '.scrolly .step', offset: 0.5, progress: true })
				.onStepEnter(({ index }: { index: number }) => {
					step = index;
					// 5b's text describes 2020–2025, so the range starts there each time 5b is entered.
					// 5d's text also describes 2020–2025.
					if (index === BENCH_STEP || index === RENT_STEP) [rangeStart, rangeEnd] = [2020, 2025];
				})
				.onStepProgress(({ index, progress: p }: { index: number; progress: number }) => {
					if (index === DRAW_STEP) progress = p;
					if (index === MAP_STEP) mapProgress = p;
				})
				.onStepExit(({ index, direction }: { index: number; direction: 'up' | 'down' }) => {
					// Snap progress animations to their end state if the reader scrolls quickly past.
					if (index === DRAW_STEP) progress = direction === 'down' ? 1 : 0;
					if (index === MAP_STEP) mapProgress = direction === 'down' ? 1 : 0;
				});
			window.addEventListener('resize', onResize);
		})();

		return () => {
			cancelled = true;
			window.removeEventListener('resize', onResize);
			scroller?.destroy();
		};
	});
</script>

<svelte:head>
	<title>{QUESTION}</title>
	<meta name="description" content="A scrolling data story about remote work and New York City." />
</svelte:head>

<!-- Scene 0: Title page ------------------------------------------------------->
<header class="title-page">
	<div class="title-inner">
		<p class="kicker">A data story about New York City</p>
		<h1>{QUESTION}</h1>
		<p class="subtitle">
			Remote work is part of everyday life in New York. How does it change our lives and our city?
		</p>
	</div>
	<!-- Title animation: scroll to activate and scroll past. TBD (design later). -->
	<div class="title-animation" aria-hidden="true"></div>
	<p class="scroll-cue" aria-hidden="true"><span>Scroll</span><span class="arrow">↓</span></p>
</header>

<!-- Scene 2: Rising action: remote work stayed after COVID --------------------->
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
			<!-- Step 2b graphic: ranked bars, narrow column left of the line chart -->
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
		<!-- Step 2a: scrolling draws 2019 → 2026 (establishes the graphic) -->
		<div class="step" class:active={step === 0}>
			<div class="step-text">
				<p class="card-text">
					On average, the share of job ads offering remote work <span class="hl">stayed high</span> long after
					COVID.
				</p>
			</div>
		</div>

		<!-- Steps 2b + 2c share one text column, so the 2b text stays up while 2c appears below it.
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
				<!-- Step 2b: adds the ranked bar chart -->
				<div class="step trigger" data-offset="0.1"></div>
				<!-- Step 2c: same graphic; long, so readers have time to explore -->
				<div class="step trigger explore" data-offset="0.1"></div>
			</div>
		</div>
	</div>
</section>

<!-- Scene 5: Climax (5a): population change in the New York region ------------>
<section class="scrolly scene5" aria-label="Population change by county in the New York region, 2020 to 2025">
	<div class="graphic">
		<div class="graphic-inner">
			<div class="map-head">
				<p class="map-label">
					{#if showRent}
						Population change (color) and asking-rent change (houses), {fromYear}–{toYear}
					{:else if showBench}
						Population change by county, July {fromYear}–July {toYear}: the New York region
					{:else}
						Population change by county since July 2020: the New York region
					{/if}
				</p>
				<!-- Legend (COLOR.md): words at both ends, zero marked, symmetric ticks -->
				<div class="map-legend" aria-label={`Color scale: % decrease (pink) to % increase (green), −${changeMax} to +${changeMax}, neutral at 0`}>
					<div class="legend-word">% decrease</div>
					<div class="ramp-wrap" aria-hidden="true">
						<div class="ramp" style:background={rampCss}><span class="zero"></span></div>
						<div class="legend-ticks"><span>−{changeMax}</span><span>0</span><span>+{changeMax}</span></div>
					</div>
					<div class="legend-word">% increase</div>
				</div>
				<!-- 5d: second legend for the houses (same colors, rent's own range) -->
				{#if showRent}
					<div class="map-legend" aria-label={`House color: asking rent % change, −${RENT_MAX} to +${RENT_MAX}, neutral at 0`}>
						<div class="legend-word">Asking rent</div>
						<div class="ramp-wrap" aria-hidden="true">
							<div class="ramp" style:background={rentRampCss}><span class="zero"></span></div>
							<div class="legend-ticks"><span>−{RENT_MAX}</span><span>0</span><span>+{RENT_MAX}</span></div>
						</div>
					</div>
				{/if}
			</div>
			<div class="graphic-chart">
				{#if nyCounties.length}
					<CsaMap
						features={nyCounties}
						values={mapValues}
						{color}
						year={toYear}
						from={fromYear}
						callout={nycOutline ? { outline: nycOutline, text: 'New York City (5 boroughs)' } : null}
						symbols={rentSymbols}
						label={`Map of the New York-Newark combined statistical area, counties colored by population change from July ${fromYear} to July ${toYear}`}
					/>
				{:else if mapError}
					<p class="status">{mapError}</p>
				{:else}
					<p class="status">Loading map…</p>
				{/if}
			</div>
			<!-- Vertical year range at the top right of the map, easy to reach and touch.
			     5a: shows the scroll-driven year. 5b–5c: the reader drags a start/end range. -->
			<div class="year-slot" class:bench={showBench}>
				{#if showBench}
					<YearRange years={YEARS} bind:start={rangeStart} bind:end={rangeEnd} interactive />
				{:else}
					<YearRange years={YEARS} start={2020} end={mapYear} />
				{/if}
			</div>
			<!-- Step 5b graphic: benchmark regions, narrow column left of the map -->
			<div class="graphic-rank" aria-hidden={!showBench}>
				{#if regions.length}
					<RegionShapes
						{regions}
						{color}
						highlight={NY_CSA}
						missing={BENCH.filter((b) => b.csa === null).map((b) => b.label)}
						visible={showBench}
						title={rankByRent
							? `Cities ranked by asking-rent change, ${fromYear}–${toYear}`
							: `Population change by region, July ${fromYear}–July ${toYear}`}
						rent={rankByRent
							? {
									color: rentColor,
									max: RENT_MAX,
									note: 'Shape color: population change (whole region). Houses: asking rent (CoStar markets, roughly the core metro; New York = the five boroughs).'
								}
							: null}
					/>
				{/if}
			</div>
		</div>
	</div>

	<div class="steps">
		<!-- Step 5a: map; scrolling moves the year 2020 → 2025 (establishes the graphic) -->
		<div class="step" class:active={step === MAP_STEP}>
			<div class="step-text">
				<p class="card-text">
					New York City lost <span class="hl">4.4%</span> of its residents by 2022, then regained more than half of
					that loss by 2025. The rest of the region grew every year.
				</p>
			</div>
		</div>

		<!-- Steps 5b + 5c share one text column (like 2b + 2c); the .step divs are empty scroll triggers. -->
		<div class="step-group">
			<div class="group-text">
				<p class="card-text" class:active={step === BENCH_STEP || step === EXPLORE_MAP_STEP}>
					From 2020 to 2025 the New York region ranks <span class="hl">7th</span> of 9. Only Chicago and San
					Francisco did worse; both lost residents.
				</p>
				<p class="card-text hint" class:active={step === EXPLORE_MAP_STEP}>
					Drag the year handles to compare other years. From 2022 to 2025 the region rises to
					<span class="hl">5th</span>, ahead of Washington, Boston, Chicago and San Francisco.
				</p>
			</div>
			<div class="group-steps">
				<!-- Step 5b: adds the benchmark regions (same 10 cities as step 2b) -->
				<div class="step trigger" data-offset="0.1"></div>
				<!-- Step 5c: same graphic; long, so readers have time to drag the years -->
				<div class="step trigger explore" data-offset="0.1"></div>
			</div>
		</div>

		<!-- Step 5d: adds proportional house arrows for the change in apartment asking rents -->
		<div class="step" class:active={step === RENT_STEP} data-offset="0.1">
			<div class="step-text">
				<p class="card-text">
					Apartment asking rents rose in all 30 counties. From 2020 to 2025 they rose about 10% in the five boroughs
					and <span class="hl">19%</span> in the rest of the region.
				</p>
				{#if rentError}<p class="status">{rentError}</p>{/if}
			</div>
		</div>
	</div>
</section>

<footer class="sources">
	<p>
		Data: share of new job ads explicitly offering hybrid or fully remote work, from Hansen, Lambert, Bloom,
		Davis, Sadun &amp; Taska, “Remote Work across Jobs, Companies, and Space” (2023), data compiled 28 Sep
		2026. File: <code>top10_remote_cities_2019_2026.csv</code>.
	</p>
	<p>
		Population: U.S. Census Bureau, Population Estimates Program, Vintage 2025, combined statistical areas and
		their counties (<code>csa-est2025-alldata.csv</code>); change is from July 1, 2020 to July 1 of each year.
		County shapes: Census Bureau 2025 cartographic boundary file (1:500,000).
	</p>
	<p>
		Rent: Source: CoStar Group, Inc. Multifamily asking rent per unit (all bedrooms and building classes), second
		quarter of each year; house arrows show the % change between the years selected: up = rise, down = fall; arrow width is
		proportional to the change, and arrow color uses the population map's colors on a −30% to +30% range; the three
		biggest changes are labeled. Connecticut values are for Fairfield County, which covers both Census planning
		regions shown. A few counties have few tracked apartments (Pike, Putnam, Hunterdon, Sussex).
	</p>
</footer>

<style>
	/* ---- Title page (precedent: Dropbox "State of Work") ---------------------- */
	.title-page {
		position: relative;
		min-height: 100vh;
		min-height: 100svh;
		display: grid;
		align-content: center;
		padding: 72px 24px 96px;
		background: var(--pink-bg); /* step 0: pink */
	}
	.title-inner {
		max-width: 1080px;
		margin: 0 auto;
		width: 100%;
	}
	.kicker {
		color: var(--green);
		font-weight: 600;
		font-size: 0.9rem;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		margin-bottom: 20px;
	}
	h1 {
		font-size: clamp(2rem, 4.8vw, 3.75rem);
		font-weight: 700;
		line-height: 1.1;
		letter-spacing: -0.015em;
		max-width: 20ch;
		color: var(--ink);
	}
	.subtitle {
		margin-top: 28px;
		max-width: 52ch;
		font-size: clamp(1.05rem, 1.6vw, 1.3rem);
		color: var(--ink-2);
	}
	.title-animation {
		/* placeholder for the scroll-activated title animation (TBD) */
		display: none;
	}
	.scroll-cue {
		position: absolute;
		left: 50%;
		bottom: 28px;
		transform: translateX(-50%);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		color: var(--ink-2);
		font-size: 0.8rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.arrow {
		font-size: 1.2rem;
		animation: nudge 1.8s ease-in-out infinite;
	}
	@keyframes nudge {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(6px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.arrow {
			animation: none;
		}
	}

	/* ---- Scrollytelling ------------------------------------------------------ */
	.scrolly {
		position: relative;
	}
	.scrolly {
		/* three columns: step 2b bars (left) | line chart (centered) | step text (right).
		   Both side columns share one width so the line chart sits in the middle of the screen. */
		--side: min(22vw, 300px);
		--gap: 48px;
		--max: 1440px;
	}
	.graphic {
		position: sticky;
		top: 0;
		height: 100vh;
		height: 100svh;
		width: 100%;
	}
	.graphic-inner {
		position: relative;
		height: 100%;
		max-width: var(--max);
		margin: 0 auto;
		padding: 48px calc(var(--side) + var(--gap) + 32px);
		display: flex;
		flex-direction: column;
	}
	.graphic-chart {
		flex: 1;
		min-height: 0;
	}
	.graphic-rank {
		position: absolute;
		left: 32px;
		width: var(--side);
		top: 48px; /* aligned with the top of the line chart */
		pointer-events: none;
	}
	.status {
		color: var(--ink-muted);
	}
	.steps {
		position: relative;
		margin-top: -100vh;
		margin-top: -100svh;
		padding: 60vh 0 70vh; /* top: the chart pins before drawing starts; bottom: stays pinned until the last step */
		pointer-events: none;
		max-width: var(--max);
		margin-left: auto;
		margin-right: auto;
	}
	.step {
		min-height: 90vh;
		display: flex;
		justify-content: flex-end; /* text column on the right */
		align-items: flex-start;
		padding: 0 32px 30vh; /* bottom padding: text un-sticks before the next step's text arrives */
	}
	.step-text {
		/* no visible box: plain text on the page color (the background only hides what scrolls beneath) */
		pointer-events: auto;
		width: var(--side);
		position: sticky;
		top: 8vh; /* sits above the step 2b bars */
		background: var(--page);
		padding: 4px 0;
	}
	/* Steps 2b + 2c: one sticky text column over two empty scroll triggers (same grid cell). */
	.step-group {
		display: grid;
		padding: 0 32px;
	}
	.group-text,
	.group-steps {
		grid-area: 1 / 1;
	}
	.group-text {
		justify-self: end;
		align-self: start;
		position: sticky;
		top: 8vh;
		width: var(--side);
		pointer-events: auto;
		z-index: 1;
	}
	.group-text .card-text {
		background: var(--page);
		padding: 4px 0;
		opacity: 0.3;
		transition: opacity 250ms ease;
	}
	.group-text .card-text.active {
		opacity: 1;
	}
	/* 2c lands just below 2b and stays hidden until its step */
	.group-text .hint {
		margin-top: 40px;
		opacity: 0;
	}
	.step.trigger {
		min-height: 0;
		height: 60vh;
		padding: 0;
	}
	/* step 2c stays on screen longer so readers can hover the line and explore the ranking */
	.step.trigger.explore {
		height: 110vh;
	}
	/* inactive steps: fade the text */
	.step-text > :global(*) {
		opacity: 0.3;
		transition: opacity 250ms ease;
	}
	.step.active .step-text > :global(*) {
		opacity: 1;
	}
	.card-text {
		font-size: 1.15rem;
		font-weight: 400;
		line-height: 1.45;
		color: var(--ink);
	}
	/* key phrase: green underline (green = highlight) */
	.hl {
		text-decoration: underline;
		text-decoration-color: var(--green);
		text-decoration-thickness: 3px;
		text-underline-offset: 5px;
	}

	@media (max-width: 760px) {
		.scrolly {
			--side: auto;
		}
		.graphic-inner {
			padding: 20px 16px 16px;
		}
		.graphic-chart {
			flex: none;
			height: 50svh; /* chart stays in the top part of the screen; text uses the bottom */
		}
		.graphic-rank {
			/* on phones the bars replace the line chart in the same spot */
			left: 16px;
			right: 16px;
			width: auto;
			top: 20px;
			bottom: auto;
			height: 50svh;
			transform: none;
			background: var(--page);
		}
		.graphic-rank[aria-hidden='true'] {
			background: transparent;
		}
		.step {
			padding: 0 16px;
			align-items: flex-end;
		}
		.step-text {
			width: 100%;
			/* text pins to the bottom of the screen while its step scrolls through */
			position: sticky;
			top: auto;
			bottom: 3svh;
			padding: 12px 0;
		}
		.card-text {
			font-size: 1.1rem;
		}
		.step-group {
			padding: 0 16px;
		}
		.group-text {
			width: 100%;
			align-self: end;
			top: auto;
			bottom: 3svh;
		}
		.group-text .hint {
			margin-top: 8px;
		}
	}

	/* ---- Scene 5 map ---------------------------------------------------------- */
	/* the map leaves a strip on its right for the vertical year range */
	.scene5 .graphic-chart {
		padding-right: 72px;
	}
	.year-slot {
		position: absolute;
		top: 120px; /* just below the title and legend */
		right: calc(var(--side) + var(--gap) + 32px); /* right edge of the map column */
		z-index: 2;
	}
	@media (max-width: 760px) {
		.scene5 .graphic-chart {
			padding-right: 60px;
		}
		.year-slot {
			top: 96px;
			right: 16px;
		}
		/* 5b–5c on phones: the list covers the map, so the slider column gets its own background */
		.year-slot.bench {
			top: 20px;
			right: 0;
			padding-right: 16px;
			padding-top: 76px;
			height: 50svh;
			background: var(--page);
		}
		/* the benchmark list (5b–5c) also leaves room for the year range */
		.scene5 .graphic-rank {
			right: 76px;
		}
	}
	.map-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 24px;
	}
	.map-label {
		flex-basis: 100%;
		color: var(--ink);
		font-size: 14px;
		font-weight: 600;
	}
	.map-legend {
		display: flex;
		align-items: flex-start;
		gap: 8px;
		color: var(--ink-2);
		font-size: 12px;
	}
	.legend-word {
		line-height: 10px;
	}
	.ramp-wrap {
		display: flex;
		flex-direction: column;
		gap: 3px;
		width: 160px;
	}
	.ramp {
		position: relative;
		height: 10px;
		border-radius: 2px;
	}
	/* zero mark: a short dark tick through the middle of the bar */
	.ramp .zero {
		position: absolute;
		left: 50%;
		top: -3px;
		width: 2px;
		height: 16px;
		margin-left: -1px;
		background: var(--ink);
		border-radius: 1px;
	}
	.legend-ticks {
		display: flex;
		justify-content: space-between;
		color: var(--ink-muted);
		font-size: 11px;
		font-variant-numeric: tabular-nums;
	}

	.sources {
		max-width: 1080px;
		margin: 0 auto;
		padding: 32px 24px 64px;
		color: var(--ink-muted);
		font-size: 0.8125rem;
		border-top: 1px solid var(--grid);
	}
</style>
