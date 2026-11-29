<!--
  CsaMap: county choropleth of one region. Renders exactly the props it is given (see CLAUDE.md):
  the page decides which year is shown and passes the values + color scale.
-->
<script lang="ts">
	import { geoConicConformal, geoPath, geoCentroid } from 'd3';
	import { BANDS, glyph, wdthOf, variation } from '../dollars';
	import type { Feature, Geometry, Position } from 'geojson';

	type County = Feature<Geometry, { csa: string; name: string }>;

	let {
		features,
		values,
		color,
		year,
		from = 2020,
		callout = null,
		symbols = null,
		label = ''
	}: {
		features: County[];
		values: Map<string, number>; // county FIPS -> % change since the base year
		color: (v: number) => string;
		year: number; // change is measured to July of this year…
		from?: number; // …from July of this year
		callout?: { outline: Geometry; text: string } | null; // e.g. the five NYC boroughs, merged into one outline
		// Dollar signs on top of the fill (Archive D step 4d: rent change), one per 10-point band of the change:
		// $ = under 10%, $$ = 10–20%, $$$ = 20% or more. Green = rise, pink with a minus = fall.
		// The exact % shows only in the hover tooltip. With `widthByValue`, the width of the signs (a variable
		// font's wdth axis) also shows where the value sits inside its band, on a linear scale: narrow = start of
		// the band (0, 10, 20%), wide = its end (9.9, 19.9, 29.9%+).
		symbols?: {
			values: Map<string, number>; // county FIPS -> % change
			name: string; // e.g. "Asking rent" (tooltip + legend)
			widthByValue?: boolean;
		} | null;
		label?: string; // accessible name
	} = $props();

	let width = $state(600);
	let height = $state(500);
	let hover: { id: string; x: number; y: number } | null = $state(null);

	const fc = $derived({ type: 'FeatureCollection' as const, features });
	const projection = $derived(
		geoConicConformal()
			.parallels([40, 42])
			.rotate([74.5, 0])
			.fitExtent(
				[
					[12, 12],
					[Math.max(40, width - 12), Math.max(40, height - 12)]
				],
				fc
			)
	);
	const path = $derived(geoPath(projection));

	// Callout: the group's outline, plus a label placed lower-right of its centroid. The leader line
	// starts on the outline (the outline point closest to the label), so the label points at the contour.
	const calloutPos = $derived.by(() => {
		if (!callout) return null;
		const c = projection(geoCentroid(callout.outline));
		if (!c) return null;
		const lx = c[0] + Math.min(140, width * 0.22);
		const ly = c[1] + Math.min(90, height * 0.16);
		const g = callout.outline;
		const polys: Position[][][] = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
		let best: [number, number] = c as [number, number];
		let bestD = Infinity;
		for (const poly of polys)
			for (const pt of poly[0] ?? []) {
				const p = projection(pt as [number, number]);
				if (!p) continue;
				const d = (p[0] - lx) ** 2 + (p[1] - ly) ** 2;
				if (d < bestD) [bestD, best] = [d, p as [number, number]];
			}
		return { x: best[0], y: best[1], lx, ly, d: path(callout.outline) ?? '' };
	});

	// Dollar signs: count = 10-point band, width (optional) = size of the change; see $lib/dollars.ts.
	const fs = $derived(Math.max(13, Math.min(18, Math.min(width, height) * 0.027)));

	const dollars = $derived(
		symbols
			? features
					.filter((f) => symbols.values.has(f.id as string))
					.map((f) => {
						const v = symbols.values.get(f.id as string)!;
						const c = projection(geoCentroid(f)) ?? [0, 0];
						const w = symbols.widthByValue ? wdthOf(v) : null;
						return { id: f.id as string, v, x: c[0], y: c[1], text: glyph(v), vs: variation(w) };
					})
			: []
	);
	const legendBase = $derived(height - 22);

	const hovered = $derived(hover ? features.find((f) => f.id === hover!.id) : null);
	const fmt = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}%`;

	function onMove(e: PointerEvent, id: string) {
		const r = (e.currentTarget as SVGElement).ownerSVGElement!.getBoundingClientRect();
		hover = { id, x: e.clientX - r.left, y: e.clientY - r.top };
	}
</script>

<div class="map" bind:clientWidth={width} bind:clientHeight={height}>
	<svg {width} {height} role="img" aria-label={label}>
		{#each features as f (f.id)}
			{@const v = values.get(f.id as string) ?? 0}
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<path
				class="county"
				d={path(f) ?? ''}
				style:fill={color(v)}
				aria-label={`${f.properties.name}: population ${fmt(v)}${symbols?.values.has(f.id as string) ? `, ${symbols.name.toLowerCase()} ${fmt(symbols.values.get(f.id as string)!)}` : ''}, ${from} to ${year}`}
				onpointermove={(e) => onMove(e, f.id as string)}
				onpointerleave={() => (hover = null)}
			/>
		{/each}

		<!-- Callout outline (NYC): drawn above the counties, below the hover outline. -->
		{#if calloutPos}
			<path class="group-outline" d={calloutPos.d} />
		{/if}

		<!-- Dollar signs (rent change), above the fill; they ignore the pointer so county hover (with the %) works. -->
		{#if symbols}
			<g class="symbols">
				{#each dollars as d (d.id)}
					<text
						class="dollar"
						class:flex={!!d.vs}
						class:down={d.v < 0}
						data-value={d.v.toFixed(1)}
						x={d.x}
						y={d.y}
						dy="0.35em"
						style:font-size={`${fs}px`}
						style:font-variation-settings={d.vs}>{d.text}</text
					>
				{/each}
			</g>
			<!-- Legend, bottom left -->
			<g class="sym-legend" aria-hidden="true">
				{#if symbols.widthByValue}
					{@const rowH = fs + 8}
					{@const top = legendBase - 4 * rowH}
					<text class="sym-legend-title" x={12} y={top - 40}>{symbols.name} change</text>
					<text class="sym-legend-note" x={12} y={top - 25}>Count of $ = 10-pt band</text>
					<text class="sym-legend-note" x={12} y={top - 11}>Wider = bigger rise</text>
					{#each BANDS as b, i (b.n)}
						{@const y = top + i * rowH + rowH / 2}
						<text class="dollar flex" x={12} y={y} dy="0.35em" text-anchor="start" style:font-size={`${fs}px`} style:font-variation-settings={variation(wdthOf((b.n - 1) * 10))}>{'$'.repeat(b.n)}</text>
						<text class="dollar flex" x={48} y={y} dy="0.35em" text-anchor="start" style:font-size={`${fs}px`} style:font-variation-settings={variation(wdthOf(b.n * 10 - 0.001))}>{'$'.repeat(b.n)}</text>
						<text class="sym-legend-label" x={112} y={y} dy="0.35em">{b.label}</text>
					{/each}
					{@const y = top + 3 * rowH + rowH / 2}
					<text class="dollar flex down" x={12} y={y} dy="0.35em" text-anchor="start" style:font-size={`${fs}px`} style:font-variation-settings={variation(wdthOf(-5))}>−$</text>
					<text class="sym-legend-label" x={112} y={y} dy="0.35em">decrease</text>
				{:else}
					<text class="sym-legend-title" x={12} y={legendBase - fs - 26}>{symbols.name} change</text>
					<text class="sym-legend-note" x={12} y={legendBase - fs - 11}>Hover for the exact %</text>
					{#each BANDS as b, i (b.n)}
						<text class="dollar" x={12 + i * 62} y={legendBase - fs / 2} dy="0.35em" text-anchor="start" style:font-size={`${fs}px`}>{'$'.repeat(b.n)}</text>
						<text class="sym-legend-label" x={12 + i * 62} y={legendBase + 13}>{b.label}</text>
					{/each}
					<text class="dollar down" x={12 + 3 * 62} y={legendBase - fs / 2} dy="0.35em" text-anchor="start" style:font-size={`${fs}px`}>−$</text>
					<text class="sym-legend-label" x={12 + 3 * 62} y={legendBase + 13}>decrease</text>
				{/if}
			</g>
		{/if}

		<!-- Hover outline: drawn once, on top of every county, so neighbours never cover part of it. -->
		{#if hovered}
			<path class="hover-outline" d={path(hovered) ?? ''} />
		{/if}

		{#if calloutPos && callout}
			<polyline
				class="leader"
				points={`${calloutPos.x},${calloutPos.y} ${calloutPos.lx - 6},${calloutPos.ly} ${calloutPos.lx},${calloutPos.ly}`}
			/>
			<text class="callout" x={calloutPos.lx + 6} y={calloutPos.ly} dy="0.35em">{callout.text}</text>
		{/if}
	</svg>

	{#if hover && hovered}
		<div
			class="tip"
			style:left={`${Math.min(hover.x + 14, width - 190)}px`}
			style:top={`${Math.max(0, hover.y - 46)}px`}
		>
			{#if symbols}
				<!-- two measures: name first, then one labeled line per measure -->
				<strong>{hovered.properties.name}</strong>
				<span class="tip-row">Population <b>{fmt(values.get(hover.id) ?? 0)}</b></span>
				{#if symbols.values.has(hover.id)}
					<span class="tip-row">
						{symbols.name} <b>{fmt(symbols.values.get(hover.id)!)}</b>
					</span>
				{/if}
				<span>{from}–{year}</span>
			{:else}
				<strong>{fmt(values.get(hover.id) ?? 0)}</strong>
				<span>{hovered.properties.name}, July {from}–{year}</span>
			{/if}
		</div>
	{/if}
</div>

<style>
	.map {
		position: relative;
		width: 100%;
		height: 100%;
	}
	svg {
		display: block;
		overflow: visible;
	}
	.county {
		stroke: var(--page);
		stroke-width: 1;
		transition: fill 450ms ease;
	}
	.hover-outline {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5;
		stroke-linejoin: round;
		pointer-events: none;
	}
	.leader {
		fill: none;
		stroke: var(--ink-muted);
		stroke-width: 1;
	}
	/* NYC contour: grey, so it reads against both pink and green fills without competing with the
	   black hover outline; the leader line uses the same grey to connect label and contour */
	.group-outline {
		fill: none;
		stroke: var(--ink-muted);
		stroke-width: 2;
		stroke-linejoin: round;
		pointer-events: none;
	}
	.callout {
		fill: var(--ink);
		font-size: 13px;
		font-weight: 600;
		paint-order: stroke;
		stroke: var(--page);
		stroke-width: 4px;
		stroke-linejoin: round;
	}
	.tip {
		position: absolute;
		pointer-events: none;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 8px;
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
		padding: 6px 10px;
		font-size: 12px;
		display: flex;
		flex-direction: column;
		max-width: 190px;
		color: var(--ink-2);
	}
	.tip strong {
		color: var(--ink);
		font-size: 15px;
		font-variant-numeric: tabular-nums;
	}
	/* dollar signs: dark green (rise) or dark pink (fall) from the PiYG ends, page font, with a page-colored
	   halo so they read on every county fill */
	.dollar {
		fill: var(--div-pos);
		font-weight: 800;
		text-anchor: middle;
		letter-spacing: -0.02em;
		paint-order: stroke;
		stroke: var(--page);
		stroke-width: 3.5px;
		stroke-linejoin: round;
		pointer-events: none;
	}
	.dollar.down {
		fill: var(--div-neg);
	}
	/* width-encoded version: variable font, width set per sign through font-variation-settings */
	.dollar.flex {
		font-family: 'Roboto Flex Variable', var(--font);
		letter-spacing: 0;
		transition: font-variation-settings 450ms ease;
	}
	.sym-legend-note {
		fill: var(--ink-muted);
		font-size: 11px;
	}
	.sym-legend-title {
		fill: var(--ink);
		font-size: 12px;
		font-weight: 600;
	}
	.sym-legend-label {
		fill: var(--ink-2);
		font-size: 11px;
		font-variant-numeric: tabular-nums;
	}
	.tip-row b {
		color: var(--ink);
		font-variant-numeric: tabular-nums;
	}
	@media (prefers-reduced-motion: reduce) {
		.county {
			transition: none;
		}
	}
</style>
