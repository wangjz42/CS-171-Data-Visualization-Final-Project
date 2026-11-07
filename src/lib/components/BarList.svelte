<script module lang="ts">
	export interface BarRow {
		key: string;
		label: string;
		value: number;
		note?: string; // secondary text under the label
		highlight?: boolean;
	}
</script>

<script lang="ts">
	let { rows, format }: { rows: BarRow[]; format: (v: number) => string } = $props();
	const maxV = $derived(Math.max(...rows.map((r) => r.value)));
</script>

<div class="bars" role="table" aria-label="Bar chart">
	{#each rows as r (r.key)}
		<div class="row" class:hl={r.highlight} role="row">
			<span class="label" role="rowheader">
				<span class="name">{r.label}</span>
				{#if r.note}<span class="note">{r.note}</span>{/if}
			</span>
			<span class="track" role="cell">
				<span class="bar" style:width={`calc((100% - 56px) * ${r.value / maxV})`}></span>
				<span class="value">{format(r.value)}</span>
			</span>
		</div>
	{/each}
</div>

<style>
	.bars {
		font-size: 0.8125rem;
	}
	.row {
		display: grid;
		grid-template-columns: minmax(96px, 26%) 1fr;
		align-items: center;
		gap: 10px;
		padding: 3px 6px;
		border-radius: 6px;
	}
	.row:hover {
		background: var(--grid);
	}
	.row.hl,
	.row.hl:hover {
		background: var(--nyc-wash);
	}
	.label {
		display: flex;
		flex-direction: column;
		line-height: 1.2;
		color: var(--ink-2);
	}
	.row.hl .label {
		color: var(--ink);
		font-weight: 600;
	}
	.note {
		color: var(--ink-muted);
		font-size: 11px;
		font-weight: 400;
	}
	.track {
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
	}
	.bar {
		height: 16px;
		background: var(--other);
		border-radius: 0 4px 4px 0;
		flex: none;
		min-width: 2px;
	}
	.row.hl .bar {
		background: var(--nyc);
	}
	.value {
		font-variant-numeric: tabular-nums;
		color: var(--ink);
		font-weight: 600;
		white-space: nowrap;
	}
</style>
