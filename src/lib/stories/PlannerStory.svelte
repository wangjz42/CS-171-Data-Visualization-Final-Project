<!--
  City Planner story (JZ): his scroll story, loaded by the landing page (src/routes/+page.svelte) when the
  reader picks "City Planner". Moved here unchanged from his src/routes/+page.svelte, minus the page title.
-->
<script>
	// onswitch: the landing page's hand-off to the other story (the closing screen's "NYC resident's story" button)
	/** @type {{ onswitch?: () => void }} */
	let { onswitch } = $props();
	import ScrollStory from '#lib/components/ScrollStory.svelte';
	import subway from '#lib/data/subway_monthly_ridership.json';
	import vacancy from '#lib/data/office_vacancy_rate.json';
	import rent from '#lib/data/office_rent_per_sf.json';
	import conversionMap from '#lib/data/conversion_map.json';
	import rentIncome from '#lib/data/rent_income.json';
	import { inRangeMonth, inRangeQuarter } from '#lib/storyRange.js';

	// ---- text summary for screen readers -----------------------------------
	// The charts only appear as the page is scrolled, so this hidden summary gives
	// screen-reader users every finding up front, from the same data the charts use.
	const quarterOk = (d) => {
		const [y, q] = d.quarter.split('-Q').map(Number);
		return inRangeQuarter(y, q);
	};
	const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
	const sub = subway.filter((d) => inRangeMonth(d.date));
	const subFirstYear = sub[0].date.slice(0, 4);
	const subLastYear = sub[sub.length - 1].date.slice(0, 4);
	const avgOf = (yr) => mean(sub.filter((d) => d.date.startsWith(yr)).map((d) => d.upt));
	const subA = avgOf(subFirstYear);
	const subB = avgOf(subLastYear);
	const vac = vacancy.filter(quarterOk);
	const vacPeak = vac.reduce((m, d) => (d.rate > m.rate ? d : m), vac[0]);
	const rnt = rent.filter(quarterOk);

	const M = (v) => `${(v / 1e6).toFixed(1)} million`;
	const P = (v) => `${(v * 100).toFixed(1)}%`;
	const D = (v) => `$${v.toFixed(2)}`;
	const Q = (q) => q.replace('-', ' ');
	const conv = conversionMap.projects;
	const convTotal = conv.reduce((s, p) => s + p.units, 0);
	const zori = rentIncome.zori.filter((d) => d.v !== null);
	const inc = rentIncome.income.filter((d) => d.v !== null);
	const usd = (v) => `$${Math.round(v).toLocaleString('en-US')}`;
</script>

<!-- Page title and description live on the landing page (src/routes/+page.svelte). -->

<main>
	<div class="sr-only">
		<h1>NYC subway ridership and the office market, {subFirstYear} to {subLastYear}</h1>
		<p>
			This page is a scroll-driven story with six charts and a map. Summary of what they show:
		</p>
		<ul>
			<li>
				Subway ridership: the average month in {subFirstYear} had {M(subA)} trips; the average month in
				{subLastYear} had {M(subB)}, {Math.round((1 - subB / subA) * 100)}% less than {subFirstYear}.
			</li>
			<li>
				Office vacancy rate: {P(vac[0].rate)} in {Q(vac[0].quarter)}, peaking at {P(vacPeak.rate)} in
				{Q(vacPeak.quarter)}, and {P(vac[vac.length - 1].rate)} in {Q(vac[vac.length - 1].quarter)}.
			</li>
			<li>
				Office direct rent per square foot, inflation-adjusted: {D(rnt[0].rent)} in {Q(rnt[0].quarter)},
				falling to {D(rnt[rnt.length - 1].rent)} in {Q(rnt[rnt.length - 1].quarter)}.
			</li>
			<li>
				Office-to-residential conversions in Manhattan below 59th Street with a permit or approval
				since January 2021: {conv.length} buildings adding {convTotal.toLocaleString('en-US')} homes.
			</li>
			<li>
				Rent and income, not adjusted for inflation: the typical asking rent (Zillow) went from
				{usd(zori[0].v)} a month in January 2019 to {usd(zori[zori.length - 1].v)} in December 2025, up
				{Math.round((zori[zori.length - 1].v / zori[0].v - 1) * 100)}%. Median household income went from
				{usd(inc[0].v)} in {inc[0].year} to {usd(inc[inc.length - 1].v)} in {inc[inc.length - 1].year}, up
				{Math.round((inc[inc.length - 1].v / inc[0].v - 1) * 100)}%.
			</li>
			<li>
				Wages haven't kept pace with rent: rent rose about
				{Math.round((zori[zori.length - 1].v / zori[0].v - 1) * 100)}% while household income rose about
				{Math.round((inc[inc.length - 1].v / inc[0].v - 1) * 100)}%. The city's goal is 500,000 new homes
				by 2032; a December 2025 Real Estate Board of New York review counted about 66,000 completed since
				the start of 2024, roughly 13% of the goal.
			</li>
		</ul>
	</div>

	<ScrollStory {onswitch} />
</main>

<style>
	:global(:root) {
		color-scheme: light dark; /* native controls and scrollbars follow the page's theme */
	}
	:global(body) {
		margin: 0;
		background: #f9f9f7;
		cursor: default; /* normal arrow everywhere; charts switch to a crosshair */
	}
	@media (prefers-color-scheme: dark) {
		:global(body) {
			background: #0d0d0d;
		}
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
		border: 0;
	}
</style>
