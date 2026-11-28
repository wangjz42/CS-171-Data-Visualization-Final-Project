<!--
  LineChart: renders exactly the settings it is given (see CLAUDE.md).
  It never changes its own state; the page derives every prop from `step` (+ `progress`).
-->
<script module lang="ts">
	export interface Row {
		date: Date;
		[measure: string]: number | Date | string;
	}
</script>

<script lang="ts">
	import { scaleUtc, scaleLinear, line, axisBottom, axisLeft, select, max, bisector, timeYear } from 'd3';

	let {
		data,
		measure,
		xDomain,
		highlightedYear = null,
		markers = [],
		progress = 1,
		label = '',
		yLabel = '',
		onhover
	}: {
		data: Row[];
		measure: string; // column to plot, e.g. "Percent"
		xDomain: [Date, Date];
		highlightedYear?: number | null;
		progress?: number; // 0..1: how much of xDomain has been "played" (drawn)
		markers?: { date: Date; label: string }[]; // annotation lines; each shows once the drawing reaches it
		label?: string; // series name, e.g. "New York City"
		yLabel?: string; // what the y-axis measures, drawn above the plot
		onhover?: (date: Date | null) => void; // reports the hovered month to the page (selection)
	} = $props();

	let width = $state(800);
	let height = $state(500);
	let xAxisG: SVGGElement | undefined = $state();
	// Local hover state (UI only; scene state still comes from props).
	let hoverI: number | null = $state(null);
	let yAxisG: SVGGElement | undefined = $state();

	const m = $derived({
		top: 16,
		right: width < 560 ? 64 : 84,
		bottom: 36,
		left: width < 560 ? 40 : 52
	});

	const val = (d: Row) => d[measure] as number;

	const x = $derived(scaleUtc().domain(xDomain).range([m.left, width - m.right]));
	// Fixed y-domain (whole series) so the axis never jumps while the line draws.
	const y = $derived(
		scaleLinear()
			// round the top up to the next 5 so the highest value has headroom
			.domain([0, Math.ceil((max(data, val) ?? 1) / 5) * 5])
			.range([height - m.bottom, m.top])
	);

	// Time "cursor": the date the drawing has reached.
	const p = $derived(Math.max(0, Math.min(1, progress)));
	const cursor = $derived(
		new Date(xDomain[0].getTime() + p * (xDomain[1].getTime() - xDomain[0].getTime()))
	);

	const byDate = bisector<Row, Date>((d) => d.date).right;

	// Points up to the cursor, plus one interpolated point exactly at the cursor (smooth drawing).
	const drawn = $derived.by(() => {
		if (!data.length) return [] as { date: Date; v: number }[];
		const i = byDate(data, cursor);
		const pts = data.slice(0, Math.max(1, i)).map((d) => ({ date: d.date, v: val(d) }));
		const next = data[i];
		const prev = data[i - 1];
		if (prev && next) {
			const t = (cursor.getTime() - prev.date.getTime()) / (next.date.getTime() - prev.date.getTime());
			pts.push({ date: cursor, v: val(prev) + t * (val(next) - val(prev)) });
		}
		return pts;
	});
	const head = $derived(drawn[drawn.length - 1]);
	// Value shown in the label = last real data point reached (not the interpolated one).
	const headRow = $derived(data[Math.max(0, byDate(data, cursor) - 1)]);

	const path = $derived(
		line<{ date: Date; v: number }>()
			.x((d) => x(d.date))
			.y((d) => y(d.v))(drawn) ?? ''
	);

	// Hover: nearest month among the points drawn so far.
	const byDateCenter = bisector<Row, Date>((d) => d.date).center;
	const lastDrawnI = $derived(Math.max(0, byDate(data, cursor) - 1));
	function onMove(e: PointerEvent) {
		const r = (e.currentTarget as SVGElement).getBoundingClientRect();
		const px = e.clientX - r.left;
		if (px < m.left - 6 || px > width - m.right + 6) {
			setHover(null);
			return;
		}
		setHover(Math.min(lastDrawnI, byDateCenter(data, x.invert(px))));
	}
	function setHover(i: number | null) {
		if (i === hoverI) return;
		hoverI = i;
		onhover?.(i === null ? null : data[i].date);
	}
	const hoverRow = $derived(hoverI === null ? null : data[hoverI]);
	const hoverLeft = $derived(hoverRow ? x(hoverRow.date) > width - m.right - 90 : false);

	const hl = $derived(
		highlightedYear === null
			? null
			: [new Date(Date.UTC(highlightedYear, 0, 1)), new Date(Date.UTC(highlightedYear + 1, 0, 1))]
	);

	const fmtMonth = (d: Date) =>
		d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

	// D3 draws the axes inside their own <g> elements (allowed by CLAUDE.md).
	$effect(() => {
		if (!xAxisG) return;
		const ticks = timeYear.every(width < 420 ? 2 : 1)!.range(xDomain[0], new Date(xDomain[1].getTime() + 1));
		select(xAxisG)
			.call(
				axisBottom(x)
					.tickValues(ticks)
					.tickFormat((d) => String((d as Date).getUTCFullYear()))
					.tickSizeOuter(0)
			)
			.call((g) => g.select('.domain').attr('class', 'domain axis-line'));
	});
	$effect(() => {
		if (!yAxisG) return;
		select(yAxisG)
			.call(
				axisLeft(y)
					.ticks(5)
					.tickFormat((d) => `${d}%`)
					.tickSize(-(width - m.left - m.right))
			)
			.call((g) => g.select('.domain').remove());
	});
</script>

<div class="chart">
	{#if yLabel}
		<!-- HTML (not SVG) so the label wraps on narrow screens -->
		<p class="y-label" style:padding-left={`${m.left}px`}>{yLabel}</p>
	{/if}
	<div class="plot" bind:clientWidth={width} bind:clientHeight={height}>
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<svg {width} {height} role="img" onpointermove={onMove} onpointerleave={() => setHover(null)} aria-label={`${label}: share of new job ads offering hybrid or remote work, ${fmtMonth(xDomain[0])} to ${fmtMonth(cursor)}. Latest shown: ${headRow ? val(headRow).toFixed(1) : ''}% in ${headRow ? fmtMonth(headRow.date) : ''}.`}>
		{#if hl}
			<rect
				class="highlight"
				x={x(hl[0])}
				y={m.top}
				width={Math.max(0, x(hl[1]) - x(hl[0]))}
				height={height - m.top - m.bottom}
			/>
		{/if}

		<g class="axis y" bind:this={yAxisG} transform={`translate(${m.left},0)`}></g>
		<g class="axis x" bind:this={xAxisG} transform={`translate(0,${height - m.bottom})`}></g>

		{#each markers as mk (mk.label)}
			{#if cursor >= mk.date}
				<line class="marker" x1={x(mk.date)} x2={x(mk.date)} y1={m.top} y2={height - m.bottom} />
				<text class="marker-label" x={x(mk.date) + 8} y={height - m.bottom - 10}>{mk.label}</text>
			{/if}
		{/each}

		<path class="line" d={path} />

		{#if head && headRow}
			<line class="cursor" x1={x(head.date)} x2={x(head.date)} y1={m.top} y2={height - m.bottom} />
			<circle class="head" cx={x(head.date)} cy={y(head.v)} r="5" />
		{/if}

		<!-- Value label: shown only on hover -->
		{#if hoverRow}
			<line class="hover-line" x1={x(hoverRow.date)} x2={x(hoverRow.date)} y1={m.top} y2={height - m.bottom} />
			<circle class="head" cx={x(hoverRow.date)} cy={y(val(hoverRow))} r="5" />
			<g transform={`translate(${x(hoverRow.date)},${y(val(hoverRow))})`}>
				<text class="head-value" x={hoverLeft ? -10 : 10} y="-4" text-anchor={hoverLeft ? 'end' : 'start'}>
					{val(hoverRow).toFixed(1)}%
				</text>
				<text class="head-date" x={hoverLeft ? -10 : 10} y="12" text-anchor={hoverLeft ? 'end' : 'start'}>
					{fmtMonth(hoverRow.date)}
				</text>
			</g>
		{/if}
	</svg>
	</div>

</div>

<style>
	.chart {
		position: relative;
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
	}
	svg {
		display: block;
		overflow: visible;
	}
	.line {
		fill: none;
		stroke: var(--green);
		stroke-width: 2.5;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.cursor {
		stroke: var(--axis);
		stroke-width: 1;
	}
	.head {
		fill: var(--green);
		stroke: var(--surface);
		stroke-width: 2;
	}
	.head-value,
	.head-date {
		/* halo so the hover label stays legible over the line */
		paint-order: stroke;
		stroke: var(--page);
		stroke-width: 4px;
		stroke-linejoin: round;
	}
	.head-value {
		fill: var(--ink);
		font-size: 16px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}
	.head-date {
		fill: var(--ink-2);
		font-size: 12px;
	}
	.y-label {
		margin: 0 0 4px;
		color: var(--ink);
		font-size: 14px;
		font-weight: 600;
		line-height: 1.3;
	}
	.plot {
		position: relative;
		flex: 1;
		min-height: 0;
	}
	.marker {
		stroke: var(--pink);
		stroke-width: 1; /* same width as the grey cursor line */
	}
	.hover-line {
		stroke: var(--ink-muted);
		stroke-width: 1;
	}
	/* same color and size as the x-axis labels */
	.marker-label {
		fill: var(--ink-muted);
		font-size: 12px;
		font-family: var(--font);
	}
	.highlight {
		fill: var(--green-wash);
	}
	.axis :global(.tick line) {
		stroke: var(--grid);
	}
	.axis.x :global(.tick line) {
		stroke: var(--axis);
	}
	.axis :global(.axis-line) {
		stroke: var(--axis);
	}
	.axis :global(text) {
		fill: var(--ink-muted);
		font-size: 12px;
		font-family: var(--font);
		font-variant-numeric: tabular-nums;
	}
</style>
