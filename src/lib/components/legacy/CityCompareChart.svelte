<script lang="ts">
	import { scaleUtc, scaleLinear, line, curveMonotoneX, bisector, max } from 'd3';
	import { cities, NYC, fmtMonth, fmtPct, type City, type MonthPoint } from '#lib';

	let {
		compare = $bindable('San Francisco, CA'),
		metric = 'p3'
	}: { compare?: string | null; metric?: 'p' | 'p3' } = $props();

	let width = $state(800);
	let hoverIndex: number | null = $state(null);
	let hoverCity: string | null = $state(null);

	const dates = cities[0].series.map((s) => s.date);
	const val = (s: MonthPoint) => (metric === 'p3' ? s.p3 : s.p);

	const narrow = $derived(width < 560);
	const m = $derived({ top: 28, right: narrow ? 92 : 118, bottom: 30, left: 36 });
	const height = $derived(narrow ? 320 : 420);

	const x = $derived(
		scaleUtc()
			.domain([dates[0], dates[dates.length - 1]])
			.range([m.left, width - m.right])
	);
	const y = $derived(
		scaleLinear()
			.domain([0, max(cities, (c) => max(c.series, val)) ?? 30])
			.nice()
			.range([height - m.bottom, m.top])
	);
	const path = $derived(
		line<MonthPoint>()
			.x((d) => x(d.date))
			.y((d) => y(val(d)))
			.curve(curveMonotoneX)
	);

	const nyc = cities.find((c) => c.city === NYC)!;
	const others = cities.filter((c) => c.city !== NYC);
	const compareCity = $derived(others.find((c) => c.city === compare) ?? null);

	const years = Array.from({ length: 8 }, (_, i) => new Date(Date.UTC(2019 + i, 0, 1)));
	const xTicks = $derived(narrow ? years.filter((_, i) => i % 2 === 0) : years);
	const yTicks = $derived(y.ticks(narrow ? 4 : 6));
	const covid = new Date(Date.UTC(2020, 2, 1));

	// End labels for NYC + comparison city; separate them with leader lines if they collide.
	const endLabels = $derived.by(() => {
		const last = dates.length - 1;
		const items = [nyc, compareCity, hoverCity && hoverCity !== NYC && hoverCity !== compare
			? others.find((c) => c.city === hoverCity) ?? null
			: null]
			.filter((c): c is City => !!c)
			.map((c) => ({ c, y0: y(val(c.series[last])), y: y(val(c.series[last])) }));
		items.sort((a, b) => a.y0 - b.y0);
		const gap = 30;
		for (let i = 1; i < items.length; i++) {
			if (items[i].y - items[i - 1].y < gap) items[i].y = items[i - 1].y + gap;
		}
		// keep inside the plot
		const overflow = items.length ? items[items.length - 1].y - (height - m.bottom) : 0;
		if (overflow > 0) items.forEach((it) => (it.y -= overflow));
		return items;
	});

	const bisect = bisector<Date, Date>((d) => d).center;

	function onMove(e: PointerEvent) {
		const svg = e.currentTarget as SVGElement;
		const r = svg.getBoundingClientRect();
		const px = e.clientX - r.left;
		const py = e.clientY - r.top;
		if (px < m.left - 8 || px > width - m.right + 8) {
			hoverIndex = null;
			hoverCity = null;
			return;
		}
		const i = bisect(dates, x.invert(px));
		hoverIndex = i;
		let best: string | null = null;
		let bestD = 14; // px: pointer must be this close to a line to "grab" it
		for (const c of cities) {
			const dy = Math.abs(y(val(c.series[i])) - py);
			if (dy < bestD) {
				bestD = dy;
				best = c.city;
			}
		}
		hoverCity = best;
	}
	function onLeave() {
		hoverIndex = null;
		hoverCity = null;
	}
	function onClick() {
		if (hoverCity && hoverCity !== NYC) compare = hoverCity;
	}
	function onKey(e: KeyboardEvent) {
		if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
			e.preventDefault();
			const step = e.shiftKey ? 12 : 1;
			const cur = hoverIndex ?? dates.length - 1;
			hoverIndex = Math.max(0, Math.min(dates.length - 1, cur + (e.key === 'ArrowRight' ? step : -step)));
		} else if (e.key === 'Escape') {
			hoverIndex = null;
		}
	}

	const tooltipRows = $derived(
		hoverIndex === null
			? []
			: cities
					.map((c) => ({ c, v: val(c.series[hoverIndex!]) }))
					.sort((a, b) => b.v - a.v)
	);
	const colorOf = (c: City) =>
		c.city === NYC ? 'var(--nyc)' : c.city === compare ? 'var(--compare)' : 'var(--other-hover)';
	const tipLeft = $derived(hoverIndex === null ? 0 : x(dates[hoverIndex]));
	const tipFlip = $derived(tipLeft > width * 0.55);
</script>

<div class="wrap" bind:clientWidth={width}>
	<!-- Keyboard-operable chart: arrow keys move the crosshair. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<svg
		{width}
		{height}
		role="application"
		aria-roledescription="interactive line chart"
		aria-label="Line chart: share of new job postings offering hybrid or remote work, January 2019 to August 2026, New York compared with nine other large US cities. Use left and right arrow keys to read values by month."
		tabindex="0"
		onpointermove={onMove}
		onpointerleave={onLeave}
		onclick={onClick}
		onkeydown={onKey}
		onblur={onLeave}
		style:cursor={hoverCity && hoverCity !== NYC ? 'pointer' : 'default'}
	>
		<!-- grid + y axis -->
		{#each yTicks as t}
			<line class="grid" x1={m.left} x2={width - m.right} y1={y(t)} y2={y(t)} />
			<text class="tick" x={m.left - 8} y={y(t)} dy="0.32em" text-anchor="end">{t}%</text>
		{/each}
		<line class="axis" x1={m.left} x2={width - m.right} y1={y(0)} y2={y(0)} />

		<!-- x axis -->
		{#each xTicks as t}
			<text class="tick" x={x(t)} y={height - m.bottom + 20} text-anchor="middle">{t.getUTCFullYear()}</text>
		{/each}

		<!-- COVID annotation -->
		<line class="annot" x1={x(covid)} x2={x(covid)} y1={m.top - 6} y2={height - m.bottom} />
		<text class="annot-text" x={x(covid) + 6} y={m.top - 10}>COVID-19 lockdowns</text>

		<!-- other cities (de-emphasized) -->
		{#each others as c (c.city)}
			{#if c.city !== compare}
				<path
					d={path(c.series)}
					class="line other"
					class:hovered={hoverCity === c.city}
				/>
			{/if}
		{/each}

		<!-- comparison city -->
		{#if compareCity}
			<path d={path(compareCity.series)} class="line" style:stroke="var(--compare)" />
		{/if}

		<!-- New York, always on top -->
		<path d={path(nyc.series)} class="line nyc" />

		<!-- end dots + labels -->
		{#each endLabels as it (it.c.city)}
			{@const lx = width - m.right}
			<circle class="dot" cx={lx} cy={it.y0} r="4" fill={colorOf(it.c)} />
			{#if Math.abs(it.y - it.y0) > 1}
				<polyline
					class="leader"
					points={`${lx + 6},${it.y0} ${lx + 12},${it.y} ${lx + 16},${it.y}`}
				/>
			{/if}
			<text class="end-label" x={lx + 18} y={it.y} dy="-0.15em" class:strong={it.c.city === NYC}>
				{it.c.label}
			</text>
			<text class="end-value" x={lx + 18} y={it.y} dy="1.05em">
				{fmtPct(val(it.c.series[dates.length - 1]))}
			</text>
		{/each}

		<!-- crosshair -->
		{#if hoverIndex !== null}
			{@const hx = x(dates[hoverIndex])}
			<line class="crosshair" x1={hx} x2={hx} y1={m.top} y2={height - m.bottom} />
			{#each [compareCity, nyc].filter(Boolean) as c}
				<circle class="dot" cx={hx} cy={y(val(c!.series[hoverIndex]))} r="4" fill={colorOf(c!)} />
			{/each}
			{#if hoverCity && hoverCity !== NYC && hoverCity !== compare}
				{@const hc = others.find((c) => c.city === hoverCity)!}
				<circle class="dot" cx={hx} cy={y(val(hc.series[hoverIndex]))} r="4" fill="var(--other-hover)" />
			{/if}
		{/if}
	</svg>

	{#if hoverIndex !== null}
		<div
			class="tooltip"
			style:left={tipFlip ? 'auto' : `${tipLeft + 14}px`}
			style:right={tipFlip ? `${width - tipLeft + 14}px` : 'auto'}
			style:top={`${m.top}px`}
		>
			<div class="tip-head">{fmtMonth(dates[hoverIndex])}</div>
			{#each tooltipRows as r (r.c.city)}
				<div
					class="tip-row"
					class:em={r.c.city === NYC || r.c.city === compare || r.c.city === hoverCity}
				>
					<span class="key-line" style:color={colorOf(r.c)}></span>
					<strong>{fmtPct(r.v)}</strong>
					<span class="tip-name">{r.c.label}</span>
				</div>
			{/each}
			{#if hoverCity && hoverCity !== NYC && hoverCity !== compare}
				<div class="tip-hint">Click to compare with New York</div>
			{/if}
		</div>
	{/if}
</div>

<style>
	.wrap {
		position: relative;
		width: 100%;
	}
	svg {
		display: block;
		overflow: visible;
		touch-action: pan-y;
	}
	svg:focus-visible {
		outline-offset: 4px;
		border-radius: 4px;
	}
	.grid {
		stroke: var(--grid);
		stroke-width: 1;
	}
	.axis {
		stroke: var(--axis);
		stroke-width: 1;
	}
	.tick {
		fill: var(--ink-muted);
		font-size: 11px;
		font-variant-numeric: tabular-nums;
	}
	.annot {
		stroke: var(--axis);
		stroke-width: 1;
	}
	.annot-text {
		fill: var(--ink-muted);
		font-size: 11px;
	}
	.line {
		fill: none;
		stroke-width: 2;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.line.other {
		stroke: var(--other);
		stroke-width: 1.5;
		transition: stroke 120ms;
	}
	.line.other.hovered {
		stroke: var(--other-hover);
		stroke-width: 2;
	}
	.line.nyc {
		stroke: var(--nyc);
		stroke-width: 2.5;
	}
	.dot {
		stroke: var(--surface);
		stroke-width: 2;
	}
	.leader {
		fill: none;
		stroke: var(--ink-muted);
		stroke-width: 1;
	}
	.end-label {
		fill: var(--ink-2);
		font-size: 12px;
	}
	.end-label.strong {
		fill: var(--ink);
		font-weight: 600;
	}
	.end-value {
		fill: var(--ink);
		font-size: 12px;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	.crosshair {
		stroke: var(--ink-muted);
		stroke-width: 1;
	}
	.tooltip {
		position: absolute;
		pointer-events: none;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 8px;
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
		padding: 8px 10px;
		font-size: 12px;
		min-width: 150px;
		z-index: 2;
	}
	.tip-head {
		font-weight: 600;
		margin-bottom: 4px;
	}
	.tip-row {
		display: grid;
		grid-template-columns: 16px 44px 1fr;
		align-items: center;
		gap: 6px;
		color: var(--ink-muted);
		line-height: 1.55;
	}
	.tip-row strong {
		font-weight: 500;
		font-variant-numeric: tabular-nums;
		text-align: right;
	}
	.tip-row.em {
		color: var(--ink-2);
	}
	.tip-row.em strong {
		color: var(--ink);
		font-weight: 700;
	}
	.tip-hint {
		margin-top: 6px;
		color: var(--ink-muted);
		font-style: italic;
	}
</style>
