<script lang="ts">
	import '../../app.css';
	import LineChart from '#lib/components/legacy/CityCompareChart.svelte';
	import Dumbbell from '#lib/components/Dumbbell.svelte';
	import BarList from '#lib/components/BarList.svelte';
	import {
		cities,
		occupations,
		NYC,
		shareFor,
		remotePostingsFor,
		postingsFor,
		fmtPct,
		fmtMonth,
		fmtCompact,
		lastMonth
	} from '#lib';

	// ---- Controls -------------------------------------------------------------
	let compare: string | null = $state('San Francisco, CA');
	let metric: 'p' | 'p3' = $state('p3');
	const others = cities.filter((c) => c.city !== NYC);

	// ---- Headline numbers -----------------------------------------------------
	const nyc = cities.find((c) => c.city === NYC)!;
	const LAST_YEAR = String(lastMonth.getUTCFullYear()); // "2026" (partial year)
	const lastYearLabel = `${LAST_YEAR} (Jan–${lastMonth.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })})`;

	const byShare = (prefix: string) =>
		cities.map((c) => ({ c, v: shareFor(c, prefix) })).sort((a, b) => b.v - a.v);
	const rank2019 = byShare('2019').findIndex((r) => r.c.city === NYC) + 1;
	const rankNow = byShare(LAST_YEAR).findIndex((r) => r.c.city === NYC) + 1;
	const nyc2019 = shareFor(nyc, '2019');
	const nycNow = shareFor(nyc, LAST_YEAR);

	// Full-year 2025 volume of remote/hybrid postings
	const volume = cities
		.map((c) => ({
			c,
			remote: remotePostingsFor(c, '2025'),
			total: postingsFor(c, '2025'),
			share: shareFor(c, '2025')
		}))
		.sort((a, b) => b.remote - a.remote);
	const nycVol = volume.find((v) => v.c.city === NYC)!;
	const runnerUp = volume.find((v) => v.c.city !== NYC)!;
	const volRatio = nycVol.remote / runnerUp.remote;
	const biggestOther = [...volume].filter((v) => v.c.city !== NYC).sort((a, b) => b.total - a.total)[0];
	const totalRatio = nycVol.total / biggestOther.total;

	// ---- Chart rows -----------------------------------------------------------
	const cityRows = byShare(LAST_YEAR).map((r, i) => ({
		key: r.c.city,
		label: r.c.label,
		prefix: `#${i + 1}`,
		a: shareFor(r.c, '2019'),
		b: r.v,
		highlight: r.c.city === NYC
	}));

	// Occupation groups where New York is a national hub (editorial tag).
	const nycHubs = new Set(['23-1000', '23-2000', '27-3000', '11-2000', '13-2000']);
	const occRows = [...occupations]
		.sort((a, b) => b.s2026 - a.s2026)
		.map((o) => ({
			key: o.soc,
			label: o.name,
			a: o.s2019,
			b: o.s2026,
			tag: nycHubs.has(o.soc) ? 'NYC hub' : undefined
		}));

	const barRows = volume.map((v) => ({
		key: v.c.city,
		label: v.c.label,
		note: `${fmtPct(v.share)} of ${fmtCompact(v.total)} ads`,
		value: v.remote,
		highlight: v.c.city === NYC
	}));
</script>

<svelte:head>
	<title>Remote work and New York</title>
	<meta
		name="description"
		content="How remote and hybrid work changed job opportunities for New Yorkers, 2019–2026, compared with nine other large US cities."
	/>
</svelte:head>

<main class="ny-story">
	<header class="intro">
		<p class="kicker">Remote work &amp; New York · Job ads Jan 2019 – {fmtMonth(lastMonth)}</p>
		<h1>New York was slow to go remote. It hasn't gone back.</h1>
		<p class="dek">
			In 2019, New York had the lowest share of job ads offering hybrid or remote work of any city in
			this comparison. Today about one in five NYC job ads does — and because New York posts so many
			jobs, it now has more remote-friendly openings than any other city here.
		</p>
	</header>

	<section class="tiles" aria-label="Key numbers for New York">
		<div class="tile">
			<p class="tile-label">NYC job ads offering hybrid or remote work</p>
			<p class="tile-value">{fmtPct(nycNow)}</p>
			<p class="tile-delta">up from {fmtPct(nyc2019)} in 2019 · {lastYearLabel}</p>
		</div>
		<div class="tile">
			<p class="tile-label">NYC's rank among these 10 cities</p>
			<p class="tile-value">#{rankNow}</p>
			<p class="tile-delta">was #{rank2019} (last) in 2019</p>
		</div>
		<div class="tile">
			<p class="tile-label">Remote-friendly job ads in NYC, 2025</p>
			<p class="tile-value">{fmtCompact(nycVol.remote)}</p>
			<p class="tile-delta">{volRatio.toFixed(1)}× {runnerUp.c.label}, the next-highest city</p>
		</div>
	</section>

	<!-- 1. Trend ------------------------------------------------------------>
	<section class="block">
		<h2>A late start, then a steady climb</h2>
		<p class="lede">
			Most cities spiked in 2022 and slipped back as offices reopened. San Francisco, Seattle, Austin,
			Denver and Phoenix all peaked that year. New York climbed more slowly, reached its high in early
			2025, and has held near it since.
		</p>

		<div class="card">
			<p class="chart-title">Share of new job ads offering hybrid or remote work</p>
			<p class="chart-sub">
				{metric === 'p3' ? '3-month moving average' : 'Monthly'}, %. Hover to read every city; click a gray
				line to compare it with New York.
			</p>

			<div class="controls">
				<div class="control">
					<span class="control-label" id="cmp-label">Compare New York with</span>
					<div class="chips" role="radiogroup" aria-labelledby="cmp-label">
						{#each others as c (c.city)}
							<button
								class="chip"
								role="radio"
								aria-checked={compare === c.city}
								onclick={() => (compare = c.city)}>{c.label}</button
							>
						{/each}
						<button class="chip" role="radio" aria-checked={compare === null} onclick={() => (compare = null)}
							>None</button
						>
					</div>
				</div>
				<div class="control">
					<span class="control-label" id="metric-label">Show</span>
					<div class="seg" role="radiogroup" aria-labelledby="metric-label">
						<button role="radio" aria-checked={metric === 'p3'} onclick={() => (metric = 'p3')}
							>3-month avg</button
						>
						<button role="radio" aria-checked={metric === 'p'} onclick={() => (metric = 'p')}>Monthly</button>
					</div>
				</div>
			</div>

			<div class="legend" aria-hidden="true">
				<span style:color="var(--nyc)"><i class="key-line"></i><b style:color="var(--ink)">New York</b></span>
				{#if compare}
					<span style:color="var(--compare)"
						><i class="key-line"></i><span style:color="var(--ink-2)"
							>{others.find((c) => c.city === compare)?.label}</span
						></span
					>
				{/if}
				<span style:color="var(--other)"><i class="key-line"></i><span style:color="var(--ink-2)">Other cities</span></span>
			</div>

			<LineChart bind:compare {metric} />

			<details class="table-view">
				<summary>Show data table</summary>
				<div class="scroll">
					<table>
						<thead>
							<tr>
								<th>Month</th>
								{#each cities as c (c.city)}<th>{c.label}</th>{/each}
							</tr>
						</thead>
						<tbody>
							{#each nyc.series as s, i (s.d)}
								<tr>
									<td>{fmtMonth(s.date)}</td>
									{#each cities as c (c.city)}<td>{(metric === 'p3' ? c.series[i].p3 : c.series[i].p).toFixed(1)}</td>{/each}
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</details>
		</div>
	</section>

	<!-- 2. Rank -------------------------------------------------------------->
	<section class="block">
		<h2>From last place to #{rankNow}</h2>
		<p class="lede">
			Every city grew, but New York added {(nycNow - nyc2019).toFixed(1)} percentage points — enough to pass
			{rank2019 - rankNow} cities that were ahead of it in 2019.
		</p>
		<div class="card">
			<p class="chart-title">Hybrid/remote share of job ads, 2019 vs {lastYearLabel}</p>
			<p class="chart-sub">Posting-weighted yearly average, %. Ranked by {LAST_YEAR}.</p>
			<div class="legend" aria-hidden="true">
				<span><i class="key-dot" style:background="var(--dot-2019)"></i>2019</span>
				<span><i class="key-dot" style:background="var(--dot-2026)"></i>{LAST_YEAR}</span>
				<span><i class="key-dot" style:background="var(--nyc)"></i>New York, {LAST_YEAR}</span>
			</div>
			<Dumbbell rows={cityRows} aLabel="2019" bLabel={LAST_YEAR} domainMax={30} />
		</div>
	</section>

	<!-- 3. Volume ------------------------------------------------------------>
	<section class="block">
		<h2>The biggest pool of flexible jobs</h2>
		<p class="lede">
			A share is only half the story. New York posted {totalRatio.toFixed(1)}× as many job ads in 2025 as
			{biggestOther.c.label}, the next-largest market here, so even a mid-pack share adds up to the most
			remote-friendly openings — about {volRatio.toFixed(1)}× as many as {runnerUp.c.label}.
		</p>
		<div class="card">
			<p class="chart-title">Job ads offering hybrid or remote work, 2025</p>
			<p class="chart-sub">Estimated as monthly share × number of new job ads, summed over 2025.</p>
			<BarList rows={barRows} format={fmtCompact} />
			<details class="table-view">
				<summary>Show data table</summary>
				<div class="scroll">
					<table>
						<thead><tr><th>City</th><th>All job ads</th><th>Hybrid/remote share</th><th>Hybrid/remote ads</th></tr></thead>
						<tbody>
							{#each volume as v (v.c.city)}
								<tr>
									<td>{v.c.label}</td>
									<td>{Math.round(v.total).toLocaleString('en-US')}</td>
									<td>{fmtPct(v.share)}</td>
									<td>{Math.round(v.remote).toLocaleString('en-US')}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</details>
		</div>
	</section>

	<!-- 4. Occupations ------------------------------------------------------>
	<section class="block">
		<h2>Which careers opened up</h2>
		<p class="lede">
			The jobs that went most remote are ones New York is built on: law, finance, media and marketing.
			Lawyers went from about 1 in 11 ads offering flexibility in 2019 to about 1 in 3 in 2026.
		</p>
		<div class="card">
			<p class="chart-title">Hybrid/remote share of job ads by occupation, US-wide</p>
			<p class="chart-sub">
				25 occupation groups with the highest share, 2019 vs {lastYearLabel}, %. City-level occupation data is
				not available, so these are national figures. “NYC hub” marks fields where New York is a national center.
			</p>
			<div class="legend" aria-hidden="true">
				<span><i class="key-dot" style:background="var(--dot-2019)"></i>2019</span>
				<span><i class="key-dot" style:background="var(--dot-2026)"></i>{LAST_YEAR}</span>
			</div>
			<Dumbbell rows={occRows} aLabel="2019" bLabel={LAST_YEAR} domainMax={40} />
		</div>
	</section>

	<!-- 5. Takeaways ---------------------------------------------------------->
	<section class="block takeaways">
		<h2>What it means for New Yorkers</h2>
		<ul>
			<li>
				<b>More flexibility close to home.</b> About 1 in {Math.round(100 / nycNow)} NYC job ads now offers
				some remote days, up from 1 in {Math.round(100 / nyc2019)} in 2019.
			</li>
			<li>
				<b>A bigger job market.</b> Remote-friendly roles in other cities widen the set of jobs a New Yorker can
				hold — and the reverse is also true: people elsewhere can compete for New York's flexible roles.
			</li>
			<li>
				<b>Uneven across careers.</b> Office jobs in law, finance, tech and media gained the most. Hands-on work
				stays on-site: nationally, fewer than 4% of 2026 ads for health care practitioners, retail sales, cooks
				or construction trades offer remote days.
			</li>
		</ul>
	</section>

	<footer class="sources">
		<h2>Data &amp; method</h2>
		<p>
			Source: Hansen, Lambert, Bloom, Davis, Sadun &amp; Taska, “Remote Work across Jobs, Companies, and Space”
			(2023), data compiled 28 Sep 2026. Measures the share of new job ads that explicitly offer one or more
			remote days per week; hybrid and fully remote offers are pooled.
		</p>
		<p>
			Cities: the 10 with the highest posting-weighted average share (Jan 2019 – Aug 2026) among the 25 US cities
			with the most job ads. Yearly figures are posting-weighted averages of monthly shares; {LAST_YEAR} covers
			Jan–{lastMonth.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })} only. Occupations are SOC
			2018 minor groups with at least 10,000 ads.
		</p>
	</footer>
</main>

<style>
	main {
		max-width: 880px;
		margin: 0 auto;
		padding: 48px 20px 64px;
	}
	@media (max-width: 600px) {
		main {
			padding: 28px 16px 48px;
		}
	}
	.intro {
		margin-bottom: 28px;
	}
	.kicker {
		color: var(--nyc);
		font-size: 0.8125rem;
		font-weight: 600;
		letter-spacing: 0.02em;
		margin-bottom: 10px;
	}
	h1 {
		font-size: clamp(1.75rem, 4.5vw, 2.6rem);
		font-weight: 700;
		letter-spacing: -0.01em;
		margin-bottom: 14px;
	}
	.dek {
		font-size: 1.1rem;
		color: var(--ink-2);
		max-width: 66ch;
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 12px;
		margin-bottom: 48px;
	}
	@media (max-width: 680px) {
		.tiles {
			grid-template-columns: 1fr;
		}
	}
	.tile {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 12px;
		padding: 16px;
	}
	.tile-label {
		font-size: 0.8125rem;
		color: var(--ink-2);
	}
	.tile-value {
		font-size: 2.25rem;
		font-weight: 600;
		line-height: 1.15;
		margin: 6px 0 2px;
		color: var(--ink);
	}
	.tile-delta {
		font-size: 0.8125rem;
		color: var(--ink-muted);
	}
	.block {
		margin-bottom: 48px;
	}
	h2 {
		font-size: 1.4rem;
		font-weight: 700;
		margin-bottom: 8px;
	}
	.lede {
		color: var(--ink-2);
		max-width: 66ch;
		margin-bottom: 16px;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 24px;
		margin-top: 14px;
	}
	.control {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.control-label {
		font-size: 0.75rem;
		color: var(--ink-muted);
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.chip {
		border: 1px solid var(--border);
		background: var(--surface);
		color: var(--ink-2);
		border-radius: 999px;
		padding: 3px 10px;
		font-size: 0.8125rem;
		cursor: pointer;
	}
	.chip:hover {
		background: var(--grid);
	}
	.chip[aria-checked='true'] {
		border-color: var(--compare);
		box-shadow: inset 0 0 0 1px var(--compare);
		color: var(--ink);
		font-weight: 600;
	}
	.seg {
		display: inline-flex;
		border: 1px solid var(--border);
		border-radius: 8px;
		padding: 2px;
		background: var(--page);
	}
	.seg button {
		border: 0;
		background: transparent;
		color: var(--ink-2);
		padding: 3px 10px;
		border-radius: 6px;
		font-size: 0.8125rem;
		cursor: pointer;
	}
	.seg button[aria-checked='true'] {
		background: var(--surface);
		color: var(--ink);
		font-weight: 600;
		box-shadow: 0 0 0 1px var(--border);
	}
	.legend i {
		font-style: normal;
	}
	.takeaways ul {
		margin: 0;
		padding-left: 1.1em;
		color: var(--ink-2);
		max-width: 66ch;
		display: grid;
		gap: 10px;
	}
	.takeaways b {
		color: var(--ink);
	}
	.sources {
		border-top: 1px solid var(--grid);
		padding-top: 20px;
		color: var(--ink-muted);
		font-size: 0.8125rem;
		display: grid;
		gap: 8px;
	}
	.sources h2 {
		font-size: 0.9rem;
		color: var(--ink-2);
		margin: 0;
	}
</style>
