<script module lang="ts">
	export interface DumbbellRow {
		key: string;
		label: string;
		a: number; // start value (e.g. 2019)
		b: number; // end value (e.g. 2026)
		highlight?: boolean;
		tag?: string;
		prefix?: string; // e.g. rank "#4"
	}
</script>

<script lang="ts">
	import { scaleLinear } from 'd3';


	let {
		rows,
		aLabel = '2019',
		bLabel = '2026',
		domainMax
	}: { rows: DumbbellRow[]; aLabel?: string; bLabel?: string; domainMax?: number } = $props();

	let trackWidth = $state(400);
	const pad = 8;

	const x = $derived(
		scaleLinear()
			.domain([0, domainMax ?? Math.max(...rows.flatMap((r) => [r.a, r.b]))])
			.nice()
			.range([pad, Math.max(pad + 10, trackWidth - pad)])
	);
	const ticks = $derived(x.ticks(Math.max(2, Math.min(5, Math.floor(trackWidth / 55)))));
	const fmt = (v: number) => v.toFixed(1);
</script>

<div class="dumbbell" role="table" aria-label={`Change from ${aLabel} to ${bLabel}`}>
	<div class="row head" role="row">
		<span role="columnheader"></span>
		<div class="track" bind:clientWidth={trackWidth} role="columnheader">
			<svg width={trackWidth} height="18" aria-hidden="true">
				{#each ticks as t}
					<text x={x(t)} y="12" text-anchor="middle">{t}%</text>
				{/each}
			</svg>
		</div>
		<span class="val-head" role="columnheader">{aLabel} → {bLabel}</span>
	</div>

	{#each rows as r (r.key)}
		<div class="row" class:hl={r.highlight} role="row">
			<span class="label" role="rowheader">
				{#if r.prefix}<span class="prefix">{r.prefix}</span>{/if}
				<span class="name">{r.label}</span>
				{#if r.tag}<span class="tag">{r.tag}</span>{/if}
			</span>
			<div class="track" role="cell" aria-label={`${r.label}: ${fmt(r.a)}% in ${aLabel}, ${fmt(r.b)}% in ${bLabel}`}>
				<svg width={trackWidth} height="26" aria-hidden="true">
					{#each ticks as t}
						<line class="grid" x1={x(t)} x2={x(t)} y1="0" y2="26" />
					{/each}
					<line class="bar" x1={x(Math.min(r.a, r.b))} x2={x(Math.max(r.a, r.b))} y1="13" y2="13" />
					<circle class="dot a" cx={x(r.a)} cy="13" r="4.5" />
					<circle class="dot b" class:hl={r.highlight} cx={x(r.b)} cy="13" r="5" />
				</svg>
			</div>
			<span class="val" role="cell">
				<span class="nums">{fmt(r.a)} → <strong>{fmt(r.b)}%</strong></span>
				<span class="delta">{r.b - r.a >= 0 ? '+' : '−'}{Math.abs(r.b - r.a).toFixed(1)} pts</span>
			</span>
		</div>
	{/each}
</div>

<style>
	.dumbbell {
		width: 100%;
		font-size: 0.8125rem;
	}
	.row {
		display: grid;
		grid-template-columns: minmax(110px, 34%) 1fr 104px;
		align-items: center;
		gap: 10px;
		padding: 2px 6px;
		border-radius: 6px;
	}
	.row:not(.head):hover {
		background: var(--grid);
	}
	.row.hl {
		background: var(--nyc-wash);
	}
	.row.hl:hover {
		background: var(--nyc-wash);
	}
	.head {
		color: var(--ink-muted);
		font-size: 11px;
	}
	.head text {
		fill: var(--ink-muted);
		font-size: 11px;
		font-variant-numeric: tabular-nums;
	}
	.val-head {
		text-align: right;
	}
	.track {
		min-width: 0;
	}
	svg {
		display: block;
		overflow: visible;
	}
	.label {
		color: var(--ink-2);
		line-height: 1.25;
		padding: 4px 0;
	}
	.row.hl .label {
		color: var(--ink);
		font-weight: 600;
	}
	.prefix {
		color: var(--ink-muted);
		font-variant-numeric: tabular-nums;
		display: inline-block;
		min-width: 2.1em;
	}
	.tag {
		display: inline-block;
		margin-left: 6px;
		padding: 0 6px;
		border-radius: 999px;
		border: 1px solid var(--nyc);
		color: var(--ink-2);
		font-size: 10.5px;
		font-weight: 500;
		white-space: nowrap;
		vertical-align: 1px;
	}
	.grid {
		stroke: var(--grid);
		stroke-width: 1;
	}
	.bar {
		stroke: var(--axis);
		stroke-width: 2;
		stroke-linecap: round;
	}
	.dot {
		stroke: var(--surface);
		stroke-width: 2;
	}
	.dot.a {
		fill: var(--dot-2019);
	}
	.dot.b {
		fill: var(--dot-2026);
	}
	.dot.b.hl {
		fill: var(--nyc);
	}
	.val {
		text-align: right;
		display: flex;
		flex-direction: column;
		line-height: 1.2;
		font-variant-numeric: tabular-nums;
	}
	.nums {
		color: var(--ink-2);
		white-space: nowrap;
	}
	.nums strong {
		color: var(--ink);
	}
	.delta {
		color: var(--ink-muted);
		font-size: 11px;
	}
	@media (max-width: 600px) {
		.row {
			grid-template-columns: minmax(92px, 36%) 1fr 84px;
			gap: 6px;
			padding: 2px 2px;
		}
		.tag {
			display: none;
		}
	}
</style>
