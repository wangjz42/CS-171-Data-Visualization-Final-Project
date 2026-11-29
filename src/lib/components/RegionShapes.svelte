<!--
  RegionShapes: small maps of whole regions (CSAs), each filled with one value on the page's
  continuous color scale. Each shape is drawn at its own scale (not to scale with each other).
  Archive D step 4d: with `rent`, each row shows dollar signs in their own column after the city name (same symbols as
  the map: count = 10-point band, width = size of the change), all left-aligned on one edge so widths compare
  like bars, then the rent %.
  Population is shown by the shape's color only. Renders exactly the props it is given (see CLAUDE.md).
-->
<script lang="ts">
	import { geoMercator, geoPath } from 'd3';
	import { flip } from 'svelte/animate';
	import type { Feature, Geometry } from 'geojson';
	import { glyph, wdthOf, variation, MAX_EM } from '../dollars';

	let {
		regions,
		color,
		highlight = null,
		missing = [],
		visible = true,
		title = '',
		rent = null
	}: {
		// in display (rank) order; `rent` = rent % change (Archive D step 4d)
		regions: { key: string; label: string; feature: Feature<Geometry>; value: number; rent?: number | null }[];
		color: (v: number) => string;
		highlight?: string | null; // key of the region to emphasize
		missing?: string[]; // labels with no data in the source file
		visible?: boolean;
		title?: string;
		// Archive D step 4d: dollar signs for rent (same encoding as the map), plus a note on the rent geography
		rent?: { note: string; widthByValue?: boolean } | null;
	} = $props();

	// Dollar column: fixed width (widest "−$$$"), signs left-aligned so their widths compare like bars.
	const DFS = 16; // px
	const SLOT = Math.ceil((MAX_EM + 0.4) * DFS);

	const W = 44;
	const H = 34;
	// Shape paths depend only on the geometry, so compute them once per region (not on every re-sort).
	const paths = new Map<string, string>();
	const pathFor = (key: string, f: Feature<Geometry>) => {
		if (!paths.has(key)) paths.set(key, shapePath(f));
		return paths.get(key)!;
	};
	const reduceMotion =
		typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
	const shapePath = (f: Feature<Geometry>) =>
		geoPath(
			geoMercator().fitExtent(
				[
					[2, 2],
					[W - 2, H - 2]
				],
				f
			)
		)(f) ?? '';
	const fmt = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}%`;
</script>

<div class="regions" class:visible class:with-rent={!!rent}>
	{#if title}<p class="title">{title}</p>{/if}
	<ol>
		{#each regions as r, i (r.key)}
			<li class:hl={r.key === highlight} animate:flip={{ duration: reduceMotion ? 0 : 350 }}>
				<span class="pos">{i + 1}</span>
				<svg width={W} height={H} role="img" aria-label={`${r.label} region: population ${fmt(r.value)}${rent && r.rent != null ? `, asking rent ${fmt(r.rent)}` : ''}`}>
					<path d={pathFor(r.key, r.feature)} style:fill={color(r.value)} />
				</svg>
				{#if rent}
					<span class="label">{r.label}</span>
					<!-- dollar column: every string starts at the same left edge, so widths compare like bars -->
					<span class="dollar-slot" style:width={`${SLOT}px`} aria-hidden="true">
						{#if r.rent != null}
							<span
								class="dollar"
								class:flex={rent.widthByValue}
								class:down={r.rent < 0}
								style:font-size={`${DFS}px`}
								style:font-variation-settings={rent.widthByValue ? variation(wdthOf(r.rent)) : null}
								>{glyph(r.rent)}</span
							>
						{/if}
					</span>
					<span class="value">{r.rent != null ? fmt(r.rent) : 'n/a'}</span>
				{:else}
					<span class="label">{r.label}</span>
					<span class="value">{fmt(r.value)}</span>
				{/if}
			</li>
		{/each}
	</ol>
	<p class="note">
		Shapes not to scale.{#if missing.length}
			{' '}No data: {missing.join(', ')} (not part of a combined region).{/if}
		{#if rent}{' '}{rent.note}{/if}
	</p>
</div>

<style>
	.regions {
		opacity: 0;
		transform: translateX(-12px);
		transition:
			opacity 350ms ease,
			transform 350ms ease;
	}
	.regions.visible {
		opacity: 1;
		transform: none;
	}
	.title {
		margin: 0 0 10px;
		color: var(--ink);
		font-size: 14px;
		font-weight: 600;
		line-height: 1.3;
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 4px;
	}
	li {
		display: grid;
		grid-template-columns: 16px 44px 1fr auto;
		align-items: center;
		gap: 8px;
		padding: 1px 6px;
		border-radius: 6px;
		border: 1px solid transparent;
	}
	li.hl {
		background: var(--green-wash);
		border-color: var(--green);
	}
	svg {
		display: block;
	}
	path {
		stroke: var(--ink-2);
		stroke-width: 0.75;
		stroke-linejoin: round;
	}
	.pos {
		color: var(--ink-muted);
		font-size: 12px;
		font-variant-numeric: tabular-nums;
		text-align: right;
	}
	.label {
		color: var(--ink-2);
		font-size: 13px;
	}
	.value {
		color: var(--ink);
		font-size: 13px;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	li.hl .label,
	li.hl .pos {
		color: var(--ink);
		font-weight: 700;
	}
	/* Archive D 4d: rank | shape (population color) | city | $ column | rent % */
	.with-rent li {
		grid-template-columns: 16px 44px 1fr auto 48px;
	}
	.with-rent .value {
		text-align: right;
	}
	.dollar-slot {
		display: block;
		white-space: nowrap;
	}
	/* same look as the map: dark green (rise) / dark pink (fall) from the PiYG ends */
	.dollar {
		color: var(--div-pos);
		font-weight: 800;
		line-height: 1;
	}
	.dollar.down {
		color: var(--div-neg);
	}
	.dollar.flex {
		font-family: 'Roboto Flex Variable', var(--font);
		transition: font-variation-settings 350ms ease;
	}
	.note {
		margin: 8px 0 0;
		color: var(--ink-muted);
		font-size: 11px;
	}
	@media (prefers-reduced-motion: reduce) {
		.regions,
		.dollar {
			transition: none;
		}
	}
</style>
