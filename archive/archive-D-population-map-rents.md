# Archive D: population map + asking rents (was scene 4, earlier scene 5)

> **Step 4d (asking rents) cannot be restored** (Nov 29): it read `static/rent_change_web.csv`, made from licensed CoStar data, which was removed from the repository with `scripts/prepare_rent_web.py`. The rent code below is kept only as a record; steps 4a–4c (population, Census Bureau data) still work without it.

Removed from `src/lib/stories/NewYorkerStory.svelte` on Nov 29, 2026 (Emily: "archive the current scene 4"). The
story now ends with scene 3. Narration, evidence and design notes are in STORYBOARD.md, "Archive" → D.

Still in the repo, unused by the page: components `src/lib/components/CsaMap.svelte`, `YearRange.svelte`,
`RegionShapes.svelte`, `src/lib/dollars.ts`; data `static/csa-est2025-alldata.csv`, `static/csa_counties.topo.json`,
`static/rent_change_web.csv` (made by `scripts/prepare_rent_web.py`); color notes in COLOR.md.

## How to restore

1. Put the script blocks below back into `NewYorkerStory.svelte` (imports at the top; the data declarations after
   `let loadError`; the step constants after `GRID_STEPS`, numbered after the last step; `MAP_Q` back into `Q_STEPS`
   and `SCENE_Q.map`; the map scroll state after `SCENE_Q`; the derived values before `onMount`; the loading blocks
   at the start of the `onMount` async function; the Scrollama lines into the three handlers).
2. Put the markup back after the scene 3 `</section>` and the two source paragraphs into the footer.
3. Put the CSS back into the `<style>` block.
4. Scroll module (STORYBOARD.md): question 2 modules, map 6 (one per year), each later beat 1.

All code is exactly as it was removed (step numbers as of removal: MAP_Q = 25 … RENT_STEP = 29).

## Imports (was)

```ts
	import { csv, json, scaleDiverging, interpolatePiYG } from 'd3';
	import { feature, merge } from 'topojson-client';
	import type { Topology, GeometryCollection } from 'topojson-specification';
	import type { Feature, Geometry } from 'geojson';
```

## Component imports

```ts
	import CsaMap from '#lib/components/CsaMap.svelte';
	import RegionShapes from '#lib/components/RegionShapes.svelte';
	import YearRange from '#lib/components/YearRange.svelte';
```

## Data declarations

```ts
	// Scene 4 data: Census Population Estimates, Vintage 2025 (csa-est2025-alldata.csv) + county shapes.
	type County = Feature<Geometry, { csa: string; name: string }>;
	const NY_CSA = '408';
	// Benchmarks for step 4b: the regions (CSAs) of the 10 cities in top10_remote_cities_2019_2026.csv.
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
	// Step 4d: CoStar multifamily asking rent per county, as % change since Q2 2020 (county rows of rent_change_web.csv).
	// Stored as an index (2020 = 100) so any year range can be compared.
	let rentIndex = $state(new Map<string, Record<number, number>>());
	let rentError = $state('');
	// Step 4d list: rent change for the benchmark cities (CoStar markets; New York = five boroughs), as an index
	// (2020 = 100) by CSA code (region rows of rent_change_web.csv).
	let regionRentIndex = $state(new Map<string, Record<number, number>>());
	// Step 4d (map and city list): true = the width of the $ signs also shows the size of the change (variable
	// font, see $lib/dollars.ts); false = plain $ / $$ / $$$ (the version committed before). Flip to compare.
	const DOLLAR_WIDTH = true;
```

## Step plan

```ts
	//   step 25 = scene 4 question beat ("Did New Yorkers leave the city?")
	//   step 26 = 4a: NY region county map; scrolling moves the year 2020 → 2025
	//   step 27 = 4b: adds the benchmark regions on the left (the regions of 10 major US cities); year range resets to 2020–2025
	//   step 28 = 4c: same graphic; text invites the reader to drag the year range
	//   step 29 = 4d: adds $ signs for the change in asking rent (CoStar) on the map and in the city list, which
	//                is re-ranked by rent change; year range resets to 2020–2025
```

## Step constants (steps 25–29)

```ts
	const MAP_Q = 25;
	const MAP_STEP = 26;
	const BENCH_STEP = 27;
	const EXPLORE_MAP_STEP = 28;
	const RENT_STEP = 29;
```

## Q_STEPS (was)

```ts
	const Q_STEPS = $derived([ISO_Q, OCC_Q, GRID_STEPS[0], MAP_Q]);
```

## SCENE_Q.map

```ts
		grid: 'How does remote work change our day?',
		map: 'Did New Yorkers leave the city?'
	};
```

## Map scroll state

```ts
	// Separate progress value for the map's year animation.
	let mapProgress = $state(0);
	// Step 4b selection (UI state): the reader picks the years compared with the range slider.
	let rangeStart = $state(2020);
	let rangeEnd = $state(2025);
```

## Derived values

```ts
	// ---- Scene 4 derived values --------------------------------------------------
	const mapYear = $derived(
		// one year per scroll module (50vh of the 300vh step): 2020, 2021, … 2025
		step < MAP_STEP ? 2020 : step > MAP_STEP ? 2025 : 2020 + Math.min(5, Math.floor(mapProgress * 6))
	);
	const showBench = $derived(step >= BENCH_STEP);
	const showRent = $derived(step >= RENT_STEP && rentIndex.size > 0);
	const pctChange = (pop: Record<number, number>, to: number, from = 2020) => (pop[to] / pop[from] - 1) * 100;
	// Years compared: 4a = 2020 → scroll-driven year; 4b = the reader's range.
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
			? { values: rentValues, name: 'Asking rent', widthByValue: DOLLAR_WIDTH }
			: null
	);
	// Benchmark regions for the selected range, ranked by change (largest first): population change in 4b–4c,
	// rent change in 4d (when the rent file is loaded).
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
```

## OnMount: population + rent loading

```ts
			try {
				// Census CSA file: one row per CSA, CBSA, metro division and county (STCOU = county FIPS).
				const [csaRows, topo] = await Promise.all([
					csv(asset('csa-est2025-alldata.csv')),
					json<Topology<{ counties: GeometryCollection<{ csa: string; name: string }> }>>(asset('csa_counties.topo.json'))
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
				// Rent (step 4d): one web-safe file with only % changes (no dollars), made by
				// scripts/prepare_rent_web.py from the CoStar outputs of the R scripts.
				// county rows -> houses on the map; region rows -> houses in the city list.
				const rows = await csv(asset('rent_change_web.csv'));
				if (cancelled) return;
				const county = new Map<string, Record<number, number>>();
				const region = new Map<string, Record<number, number>>();
				for (const r of rows) {
					const target = r.level === 'county' ? county : region;
					const rec = target.get(r.id!) ?? {};
					rec[+r.year!] = 100 + +r.rent_change_pct!;
					target.set(r.id!, rec);
				}
				rentIndex = county;
				regionRentIndex = region;
			} catch (e) {
				rentError = 'Could not load rent_change_web.csv from static/ (run scripts/prepare_rent_web.py).';
				console.error(e);
			}
```

## OnStepEnter (range reset)

```ts
					step = index;
					// 4b's text describes 2020–2025, so the range starts there each time 4b is entered.
					// 4d's text also describes 2020–2025.
					if (index === BENCH_STEP || index === RENT_STEP) [rangeStart, rangeEnd] = [2020, 2025];
```

## OnStepProgress

```ts
					if (index === MAP_STEP) mapProgress = p;
```

## OnStepExit

```ts
					if (index === MAP_STEP) mapProgress = direction === 'down' ? 1 : 0;
```

## Markup

```svelte
<!-- Scene 4 (4a): population change in the New York region ------------>
<section class="scrolly scene5" aria-label="Population change by county in the New York region, 2020 to 2025">
	<div class="graphic">
		<!-- in the empty space left of the map (centred on phones) -->
		<SceneQuestion text={SCENE_Q.map} show={step === MAP_Q} x="19%" />
		<div class="graphic-inner vis" class:vis-hidden={!visShown(MAP_Q)}>
			<div class="map-head">
				<p class="map-label">
					{#if showRent}
						Population change (color) and asking-rent change ($ signs), {fromYear}–{toYear}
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
			     4a: shows the scroll-driven year. 4b–4c: the reader drags a start/end range. -->
			<div class="year-slot" class:bench={showBench}>
				{#if showBench}
					<YearRange years={YEARS} bind:start={rangeStart} bind:end={rangeEnd} interactive />
				{:else}
					<YearRange years={YEARS} start={2020} end={mapYear} />
				{/if}
			</div>
			<!-- Step 4b graphic: benchmark regions, narrow column left of the map -->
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
									widthByValue: DOLLAR_WIDTH,
									note: 'Shape color: population change (whole region). $ signs: asking rent, same key as the map (CoStar markets, roughly the core metro; New York = the five boroughs).'
								}
							: null}
					/>
				{/if}
			</div>
		</div>
	</div>

	<div class="steps">
		<div class="step q-step"></div>
		<!-- Step 4a: map; scrolling moves the year 2020 → 2025 (establishes the graphic) -->
		<div class="step map-step" class:active={step === MAP_STEP} class:pre={step < MAP_STEP}>
			<div class="step-text">
				<p class="card-text">
					New York City lost <span class="hl">4.4%</span> of its residents by 2022, then regained more than half of
					that loss by 2025. The rest of the region grew every year.
				</p>
			</div>
		</div>

		<!-- Steps 4b + 4c share one text column; the .step divs are empty scroll triggers. -->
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
				<!-- Step 4b: adds the benchmark regions (the 10 cities of the archived city ranking, Archive A) -->
				<div class="step trigger"></div>
				<!-- Step 4c: same graphic; long, so readers have time to drag the years -->
				<div class="step trigger explore"></div>
			</div>
		</div>

		<!-- Step 4d: adds proportional house arrows for the change in apartment asking rents -->
		<div class="step rent-step" class:active={step === RENT_STEP}>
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
```

## Footer sources

```svelte
	<p>
		Population: U.S. Census Bureau, Population Estimates Program, Vintage 2025, combined statistical areas and
		their counties (<code>csa-est2025-alldata.csv</code>); change is from July 1, 2020 to July 1 of each year.
		County shapes: Census Bureau 2025 cartographic boundary file (1:500,000).
	</p>
	<p>
		Rent: Source: CoStar Group, Inc. Multifamily asking rent per unit (all bedrooms and building classes), second
		quarter of each year; on the map, dollar signs show the % change between the years selected ($ under 10%, $$ 10–20%, $$$ 20% or more;
		hover a county for the exact %); the city list uses the same signs. With width on, wider signs mean a bigger change. Connecticut values are for Fairfield County, which covers both Census planning
		regions shown. A few counties have few tracked apartments (Pike, Putnam, Hunterdon, Sussex).
	</p>
```

## CSS (removed from `<style>`)

```css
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


	.step-text {
		/* no visible box: plain text on the page color (the background only hides what scrolls beneath) */
		pointer-events: auto;
		width: var(--side);
		position: sticky;
		top: 8vh; /* sits above the ranking bars (Archive A) */
		background: var(--page);
		padding: 4px 0;
	}


	/* Steps 4b + 4c (built for the archived city ranking): one sticky text column over two empty scroll triggers (same grid cell). */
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


	/* the second text (4c) lands just below the first (4b) and stays hidden until its step */
	.group-text .hint {
		margin-top: 40px;
		opacity: 0;
	}


	.step.trigger {
		min-height: 0;
		height: 60vh;
		padding: 0;
	}


	/* the explore step (4c) stays on screen longer so readers can drag the years */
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


	/* the explanation waits until the question has gone */
	.step.pre .step-text > :global(*) {
		opacity: 0;
	}



	/* ---- Scene 4 map ---------------------------------------------------------- */
	/* the map leaves a strip on its right for the vertical year range */
	.scene5 .graphic-chart {
		padding-right: 72px;
	}


	/* scene 4 on the scroll module: question 2, map 6 (one per year), each later beat 1 */
	.scene5 .steps {
		padding-top: 50vh;
	}


	.scene5 .step.q-step {
		height: 100vh;
	}


	.scene5 .step.map-step {
		box-sizing: border-box;
		min-height: 300vh;
	}


	.scene5 .step.trigger,
	.scene5 .step.trigger.explore {
		height: 50vh;
	}


	.scene5 .step.rent-step {
		box-sizing: border-box;
		min-height: 50vh;
	}


		.scene5 .step:not(.active) .step-text,
		.scene5 .group-text .card-text:not(.active) {
			opacity: 0;
		}


		.scene5 .step .step-text {
			transition: opacity 250ms ease;
		}


	/* phones: one-module steps bring the next card on screen while the last one is still leaving; show only the
	   active beat's text, so cards never stack over the map or the city list */
	@media (max-width: 760px) {
		.scene5 .step:not(.active) .step-text,
		.scene5 .group-text .card-text:not(.active) {
			opacity: 0;
		}
		.scene5 .step .step-text {
			transition: opacity 250ms ease;
		}
	}


	.year-slot {
		position: absolute;
		top: 120px; /* just below the title and legend */
		right: calc(var(--side) + var(--gap) + 32px); /* right edge of the map column */
		z-index: 2;
	}


		.scene5 .graphic-chart {
			padding-right: 60px;
		}


		.year-slot {
			top: 96px;
			right: 16px;
		}


		/* 4b–4c on phones: the list covers the map, so the slider column gets its own background */
		.year-slot.bench {
			top: 20px;
			right: 0;
			padding-right: 16px;
			padding-top: 76px;
			height: 50svh;
			background: var(--page);
		}


		/* the benchmark list (4b–4c) also leaves room for the year range */
		.scene5 .graphic-rank {
			right: 76px;
		}


	@media (max-width: 760px) {
		.scene5 .graphic-chart {
			padding-right: 60px;
		}
		.year-slot {
			top: 96px;
			right: 16px;
		}
		/* 4b–4c on phones: the list covers the map, so the slider column gets its own background */
		.year-slot.bench {
			top: 20px;
			right: 0;
			padding-right: 16px;
			padding-top: 76px;
			height: 50svh;
			background: var(--page);
		}
		/* the benchmark list (4b–4c) also leaves room for the year range */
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
```
