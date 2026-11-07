<!--
  BarRank: ordered horizontal bar chart. Renders exactly the props it is given (see CLAUDE.md).
  When `rows` change (e.g. a different month is selected), bars re-sort and resize with a short tween.
  Bars grow in when `visible` becomes true; the page derives `visible` from `step`.
-->
<script module lang="ts">
	export interface RankRow {
		key: string; // e.g. "New York, NY"
		label: string; // e.g. "New York"
		value: number;
	}
</script>

<script lang="ts">
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { scaleLinear } from 'd3';

	let {
		rows,
		highlight = null,
		visible = true,
		format = (v: number) => String(v),
		domainMax,
		title = '',
		note = ''
	}: {
		rows: RankRow[]; // sorted, largest first
		highlight?: string | null; // key of the bar to highlight (green)
		visible?: boolean;
		format?: (v: number) => string;
		domainMax?: number; // fixed x max so bars stay comparable when rows change
		title?: string; // short label naming the measure
		note?: string; // small muted line under the title
	} = $props();

	let width = $state(280);

	const ROW_H = 26; // row pitch (tight spacing)
	const BAR_H = 16; // bar thickness
	const m = { top: 2, right: 48, bottom: 2, left: 44 };
	const height = $derived(m.top + m.bottom + rows.length * ROW_H);

	const reduceMotion =
		typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

	// Target layout per city: its rank position and value. Tweened so bars slide and resize.
	const target = $derived(
		Object.fromEntries(rows.map((r, i) => [r.key, { i, v: r.value }])) as Record<string, { i: number; v: number }>
	);
	const tw = Tween.of(() => target, { duration: reduceMotion ? 0 : 350, easing: cubicOut });

	const x = $derived(
		scaleLinear()
			.domain([0, domainMax ?? Math.max(...rows.map((r) => r.value), 1)])
			.range([0, Math.max(10, width - m.left - m.right)])
	);

	// Bar shape: square at the baseline, 4px rounded corners at the data end.
	function barPath(x0: number, yTop: number, w: number, h: number) {
		const r = Math.min(4, w / 2, h / 2);
		const x1 = x0 + w;
		const y1 = yTop + h;
		return `M${x0},${yTop}H${x1 - r}Q${x1},${yTop} ${x1},${yTop + r}V${y1 - r}Q${x1},${y1} ${x1 - r},${y1}H${x0}Z`;
	}
	// Rows in a stable (alphabetical) DOM order; position comes from the tweened rank.
	const keyed = $derived([...rows].sort((a, b) => a.key.localeCompare(b.key)));
</script>

<div class="rank" class:visible>
	{#if title}<p class="title">{title}</p>{/if}
	{#if note}<p class="note">{note}</p>{/if}
	<div class="plot" bind:clientWidth={width}>
		<svg
			{width}
			{height}
			role="img"
			aria-label={`${title}. ${rows.map((r, i) => `${i + 1}. ${r.label}: ${format(r.value)}`).join('; ')}`}
		>
			{#each keyed as r (r.key)}
				{@const t = tw.current[r.key] ?? target[r.key]}
				{@const cy = m.top + t.i * ROW_H + ROW_H / 2}
				<g class="row" class:hl={r.key === highlight}>
					<text class="label" x={m.left - 8} y={cy} dy="0.35em" text-anchor="end">{r.label}</text>
					<g class="bar-wrap" style:transition-delay={`${target[r.key].i * 50}ms`}>
						<path class="bar" d={barPath(m.left, cy - BAR_H / 2, Math.max(2, x(t.v)), BAR_H)} />
					</g>
					<text class="value" x={m.left + x(t.v) + 6} y={cy} dy="0.35em">{format(r.value)}</text>
				</g>
			{/each}
		</svg>
	</div>
</div>

<style>
	.rank {
		width: 100%;
		opacity: 0;
		transition: opacity 300ms ease;
	}
	.rank.visible {
		opacity: 1;
	}
	.title {
		margin: 0;
		color: var(--ink);
		font-size: 14px;
		font-weight: 600;
		line-height: 1.3;
	}
	.note {
		margin: 2px 0 0;
		color: var(--ink-muted);
		font-size: 12px;
	}
	.plot {
		margin-top: 10px;
	}
	svg {
		display: block;
		overflow: visible;
	}
	.bar-wrap {
		/* grow from the baseline when the step starts */
		transform-box: fill-box;
		transform-origin: left center;
		transform: scaleX(0);
		transition: transform 600ms cubic-bezier(0.2, 0.7, 0.2, 1);
	}
	.rank.visible .bar-wrap {
		transform: scaleX(1);
	}
	.bar {
		fill: var(--pink);
	}
	.row.hl .bar {
		fill: var(--green);
	}
	.label {
		fill: var(--ink-2);
		font-size: 13px;
	}
	.row.hl .label {
		fill: var(--ink);
		font-weight: 700;
	}
	.value {
		fill: var(--ink-2);
		font-size: 12px;
		font-variant-numeric: tabular-nums;
	}
	.row.hl .value {
		fill: var(--ink);
		font-weight: 700;
	}
	@media (prefers-reduced-motion: reduce) {
		.bar-wrap,
		.rank {
			transition: none;
		}
	}
</style>
