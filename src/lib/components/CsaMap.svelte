<!--
  CsaMap: county choropleth of one region. Renders exactly the props it is given (see CLAUDE.md):
  the page decides which year is shown and passes the values + color scale.
-->
<script lang="ts">
	import { geoConicConformal, geoPath, geoCentroid } from 'd3';
	import type { Feature, Geometry } from 'geojson';

	type County = Feature<Geometry, { csa: string; name: string }>;

	let {
		features,
		values,
		color,
		year,
		from = 2020,
		callout = null,
		label = ''
	}: {
		features: County[];
		values: Map<string, number>; // county FIPS -> % change since the base year
		color: (v: number) => string;
		year: number; // change is measured to July of this year…
		from?: number; // …from July of this year
		callout?: { ids: string[]; text: string } | null; // e.g. the five NYC boroughs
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

	// Callout: leader line from the group's centroid to a label placed lower-right.
	const calloutPos = $derived.by(() => {
		if (!callout) return null;
		const group = features.filter((f) => callout.ids.includes(f.id as string));
		if (!group.length) return null;
		const c = projection(geoCentroid({ type: 'FeatureCollection', features: group }));
		if (!c) return null;
		return { x: c[0], y: c[1], lx: c[0] + Math.min(140, width * 0.22), ly: c[1] + Math.min(90, height * 0.16) };
	});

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
				aria-label={`${f.properties.name}: ${fmt(v)}, July ${from} to July ${year}`}
				onpointermove={(e) => onMove(e, f.id as string)}
				onpointerleave={() => (hover = null)}
			/>
		{/each}

		<!-- Hover outline: drawn once, on top of every county, so neighbours never cover part of it. -->
		{#if hovered}
			<path class="hover-outline" d={path(hovered) ?? ''} />
		{/if}

		{#if calloutPos && callout}
			<polyline
				class="leader"
				points={`${calloutPos.x},${calloutPos.y} ${calloutPos.lx - 6},${calloutPos.ly} ${calloutPos.lx},${calloutPos.ly}`}
			/>
			<circle class="anchor" cx={calloutPos.x} cy={calloutPos.y} r="3" />
			<text class="callout" x={calloutPos.lx + 6} y={calloutPos.ly} dy="0.35em">{callout.text}</text>
		{/if}
	</svg>

	{#if hover && hovered}
		<div
			class="tip"
			style:left={`${Math.min(hover.x + 14, width - 190)}px`}
			style:top={`${Math.max(0, hover.y - 46)}px`}
		>
			<strong>{fmt(values.get(hover.id) ?? 0)}</strong>
			<span>{hovered.properties.name}, July {from}–{year}</span>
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
		stroke: var(--ink);
		stroke-width: 1;
	}
	.anchor {
		fill: var(--ink);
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
	@media (prefers-reduced-motion: reduce) {
		.county {
			transition: none;
		}
	}
</style>
