<!--
  CsaMap: county choropleth of one region. Renders exactly the props it is given (see CLAUDE.md):
  the page decides which year is shown and passes the values + color scale.
-->
<script lang="ts">
	import { geoConicConformal, geoPath, geoCentroid, lab } from 'd3';
	import { HOUSE, ROOF } from '../house';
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
		// Proportional "house arrows" on top of the fill (step 5d: rent change). Up = rise, down = fall.
		// Double encoded: WIDTH ∝ |value| (fixed height) and FILL from `symbols.color` (same pink–green colors
		// as the county fill, on the symbol's own range). The biggest changes are labeled inside the house.
		symbols?: {
			values: Map<string, number>; // county FIPS -> % change
			max: number; // fixed domain max (|%|), so widths stay comparable when the years change
			color: (v: number) => string; // fill scale for the symbols
			name: string; // e.g. "Asking rent" (tooltip + legend)
			legend: number[]; // legend values, e.g. [10, 20, 30]
			labelTop?: number; // label this many of the biggest changes (by size; default 3)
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

	// House arrow, pointing up, in unit coordinates: body 1 wide and the shape 1 tall, centered on 0,0, with a
	// tall roof (the arrowhead) overhanging the body. Drawn with scale(width, height), so width can encode the
	// value while every house keeps the same height.
	// Width (of the body) ∝ |% change|, fixed domain; height is the same for every house. Both scale with the map.
	const H = $derived(Math.max(28, Math.min(42, Math.min(width, height) * 0.062)));
	const wMax = $derived(Math.max(34, Math.min(50, Math.min(width, height) * 0.075)));
	const wOf = (v: number) => Math.max(3, wMax * Math.min(1, Math.abs(v) / (symbols?.max ?? 1)));
	const fmtShort = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}%`;
	// Number inside the house: whole numbers from 10 up (like the reference), one decimal below 10.
	const fmtIn = (v: number) => `${v < 0 ? '−' : ''}${Math.abs(v) >= 10 ? Math.round(Math.abs(v)) : Math.abs(v).toFixed(1)}`;
	// Text on the house: white on dark fills, ink on light ones.
	const ink = (fill: string) => ((lab(fill).l ?? 0) > 62 ? 'var(--ink)' : '#fff');

	// Inside label for a house of body width w (flipped for a falling arrow). Null if the number doesn't fit.
	function inside(v: number, w: number) {
		const text = fmtIn(v);
		const fs = Math.max(9, Math.min(14, H * 0.42));
		if (text.length * 0.6 * fs > w - 4) return null;
		const dir = v < 0 ? -1 : 1;
		return { text, fs, dy: 0.23 * H * dir, pct: w >= 22 ? { fs: Math.max(7, fs * 0.62), dy: -0.19 * H * dir } : null };
	}

	const arrows = $derived.by(() => {
		if (!symbols) return [];
		const rows = features
			.filter((f) => symbols.values.has(f.id as string))
			.map((f) => {
				const id = f.id as string;
				const v = symbols.values.get(id)!;
				const c = projection(geoCentroid(f)) ?? [0, 0];
				const fill = symbols.color(v);
				return { id, v, x: c[0], y: c[1], w: wOf(v), fill, ink: ink(fill), labeled: false };
			});
		// Story emphasis: label only the biggest changes.
		const n = symbols.labelTop ?? 3;
		for (const d of [...rows].sort((a, b) => Math.abs(b.v) - Math.abs(a.v)).slice(0, n)) d.labeled = true;
		return rows.sort((a, b) => b.w - a.w); // wide symbols behind narrow ones
	});

	// Labels: inside the house when the number fits; otherwise beside it, at the first of right / left /
	// below / above that does not cover another arrow, label, or the callout text.
	type Box = [number, number, number, number]; // x0, y0, x1, y1
	const hit = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
	const insideLabels = $derived(
		arrows.filter((a) => a.labeled).flatMap((a) => {
			const l = inside(a.v, a.w);
			return l ? [{ ...l, id: a.id, x: a.x, y: a.y, ink: a.ink }] : [];
		})
	);
	const outsideLabels = $derived.by(() => {
		const marked = arrows.filter((a) => a.labeled && !insideLabels.some((l) => l.id === a.id));
		const blocked: Box[] = arrows.map((a) => [a.x - ROOF * a.w, a.y - H / 2, a.x + ROOF * a.w, a.y + H / 2]);
		if (calloutPos && callout)
			blocked.push([calloutPos.lx, calloutPos.ly - 9, calloutPos.lx + 8 + callout.text.length * 7, calloutPos.ly + 9]);
		const out: { id: string; v: number; x: number; y: number; anchor: 'start' | 'end' | 'middle' }[] = [];
		for (const a of [...marked].sort((p, q) => p.y - q.y)) {
			const tw = fmtShort(a.v).length * 6.6;
			const th = 13;
			const half = ROOF * a.w;
			const vh = H / 2;
			const spots = [
				{ x: a.x + half + 3, y: a.y, anchor: 'start' as const, box: [a.x + half + 3, a.y - th / 2, a.x + half + 3 + tw, a.y + th / 2] as Box },
				{ x: a.x - half - 3, y: a.y, anchor: 'end' as const, box: [a.x - half - 3 - tw, a.y - th / 2, a.x - half - 3, a.y + th / 2] as Box },
				{ x: a.x, y: a.y + vh + 8, anchor: 'middle' as const, box: [a.x - tw / 2, a.y + vh + 2, a.x + tw / 2, a.y + vh + 2 + th] as Box },
				{ x: a.x, y: a.y - vh - 8, anchor: 'middle' as const, box: [a.x - tw / 2, a.y - vh - 2 - th, a.x + tw / 2, a.y - vh - 2] as Box }
			];
			const fits = (b: Box) => b[0] >= 0 && b[2] <= width && b[1] >= 0 && b[3] <= height;
			const spot = spots.find((sp) => fits(sp.box) && !blocked.some((b) => hit(sp.box, b))) ?? spots[0];
			blocked.push(spot.box);
			out.push({ id: a.id, v: a.v, x: spot.x, y: spot.y, anchor: spot.anchor });
		}
		return out;
	});

	// Legend: houses left to right on one baseline (same width and color scales as the map), then a falling
	// one for "decrease".
	const legendBase = $derived(height - 22);
	const legendItems = $derived.by(() => {
		let x = 12;
		const vals = [...(symbols?.legend ?? [])].sort((a, b) => a - b);
		vals.push(-(vals[1] ?? vals[0] ?? 10)); // a mid-size falling house, so its pink reads clearly
		return vals.map((v) => {
			const w = wOf(v);
			const fill = symbols ? symbols.color(v) : '#ccc';
			const it = { v, w, fill, x: x + ROOF * w + (v < 0 ? 2 : 0), ink: ink(fill), label: inside(v, w), caption: v < 0 ? 'decrease' : '' };
			x = it.x + ROOF * w + 3;
			return it;
		});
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
				aria-label={`${f.properties.name}: population ${fmt(v)}${symbols?.values.has(f.id as string) ? `, ${symbols.name.toLowerCase()} ${fmt(symbols.values.get(f.id as string)!)}` : ''}, ${from} to ${year}`}
				onpointermove={(e) => onMove(e, f.id as string)}
				onpointerleave={() => (hover = null)}
			/>
		{/each}

		<!-- Callout outline (NYC): drawn above the counties, below the hover outline. -->
		{#if calloutPos}
			<path class="group-outline" d={calloutPos.d} />
		{/if}

		<!-- House arrows (rent change), above the fill; they ignore the pointer so county hover works. -->
		{#if symbols}
			<g class="symbols">
				{#each arrows as a (a.id)}
					<path
						class="house"
						d={HOUSE}
						style:fill={a.fill}
						style:transform={`translate(${a.x}px, ${a.y}px) scale(${a.w}, ${a.v < 0 ? -H : H})`}
					/>
				{/each}
				{#each insideLabels as l (l.id)}
					<text class="in-label" x={l.x} y={l.y + l.dy} dy="0.35em" style:font-size={`${l.fs}px`} style:fill={l.ink}>{l.text}</text>
					{#if l.pct}
						<text class="in-label pct" x={l.x} y={l.y + l.pct.dy} dy="0.35em" style:font-size={`${l.pct.fs}px`} style:fill={l.ink}>%</text>
					{/if}
				{/each}
				{#each outsideLabels as l (l.id)}
					<text class="sym-label" class:down={l.v < 0} x={l.x} y={l.y} dy="0.35em" text-anchor={l.anchor}>{fmtShort(l.v)}</text>
				{/each}
			</g>
			<!-- Legend: same width and color scales as the map, bottom left -->
			<g class="sym-legend" aria-hidden="true">
				<text class="sym-legend-title" x={12} y={legendBase - H - 24}>{symbols.name} change</text>
				<text class="sym-legend-note" x={12} y={legendBase - H - 8}>Width and color</text>
				{#each legendItems as it (it.v)}
					{@const cy = legendBase - H / 2}
					<path
						class="house"
						d={HOUSE}
						style:fill={it.fill}
						style:transform={`translate(${it.x}px, ${cy}px) scale(${it.w}, ${it.v < 0 ? -H : H})`}
					/>
					{#if it.label}
						<text class="in-label" x={it.x} y={cy + it.label.dy} dy="0.35em" style:font-size={`${it.label.fs}px`} style:fill={it.ink}>{it.label.text}</text>
						{#if it.label.pct}
							<text class="in-label pct" x={it.x} y={cy + it.label.pct.dy} dy="0.35em" style:font-size={`${it.label.pct.fs}px`} style:fill={it.ink}>%</text>
						{/if}
					{/if}
					{#if it.caption || !it.label}
						<text class="sym-legend-label" x={it.x} y={legendBase + 13} text-anchor="middle">{it.caption || `+${it.v}%`}</text>
					{/if}
				{/each}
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
	/* house arrows: the dark ends of the map's PiYG scale (green = rise, pink = fall), with a thin page-colored
	   edge so they separate from the county fill */
	/* thin grey edge: keeps pale houses visible on pale counties and dark ones on dark counties */
	.house {
		stroke: var(--ink-muted);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
		stroke-linejoin: round;
		pointer-events: none;
		transition:
			transform 450ms ease,
			fill 450ms ease;
	}
	/* number inside the house (and a small "%" in the roof), page font, bold */
	.in-label {
		text-anchor: middle;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		letter-spacing: -0.02em;
		pointer-events: none;
	}
	.in-label.pct {
		font-weight: 600;
	}
	.sym-legend-note {
		fill: var(--ink-muted);
		font-size: 11px;
	}
	/* labels: same font as the page, with a halo so they read on any fill */
	.sym-label {
		fill: var(--div-pos);
		font-size: 12px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		paint-order: stroke;
		stroke: var(--page);
		stroke-width: 3px;
		stroke-linejoin: round;
		pointer-events: none;
	}
	.sym-label.down {
		fill: var(--div-neg);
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
		.county,
		.house {
			transition: none;
		}
	}
</style>
