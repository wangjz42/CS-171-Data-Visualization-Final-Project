<!--
  Map of conversions of non-residential buildings (mostly offices) to housing in
  Manhattan below 59th Street. Each bar stands on the building; its height is the
  number of homes the conversion adds.

  `progress` (0 -> 1) is the overall story progress; the bars grow during the
  'barsGrow' step of #lib/storyTimeline.js (with progress = 1 they are fully grown).

  Data, pre-built by a Python script into #lib/data/conversion_map.json:
    - Projects: DOB job filings from NYC Open Data.
        Legacy BIS (ic3t-wcy2): A1 alterations, non-residential existing occupancy ->
        residential proposed occupancy, adding >= 6 dwelling units.
        DOB NOW (w9ak-ipjd): "Alteration CO" jobs going from 0 dwelling units to >= 6.
        Kept if the job's first permit (or, without one, its first approval) is on or
        after 2021-01-01 and it was not withdrawn; one job per building (the largest).
    - Land: NYC borough boundaries (DCP, clipped to shoreline).
    - Roads: NYC Street Centerline (CSCL), NYC Open Data.
-->
<script>
	import map from '#lib/data/conversion_map.json';
	import { stepProgress } from '#lib/storyTimeline.js';

	/** @type {{ progress?: number, maxHeight?: number }} */
	let { progress = 1, maxHeight = 700 } = $props();

	const uid = $props.id();
	const { width: W, height: H, land, north, line59, roads, labels, projects } = map;

	// ---- story step: bars grow ----------------------------------------------
	const easeOut = (v) => 1 - Math.pow(1 - v, 3);
	const grow = $derived(easeOut(stepProgress(progress, 'barsGrow')));
	const finishK = $derived(Math.max(0, Math.min(1, (grow - 0.8) / 0.2))); // labels fade in at the end

	// ---- bars ---------------------------------------------------------------
	const maxUnits = Math.max(...projects.map((p) => p.units));
	const MAX_BAR = 170; // map units for the largest project
	const fullH = (u) => Math.max(3, (u / maxUnits) * MAX_BAR);
	const BW = 4.5; // bar face width
	const DX = 2.5; // 3D depth offset
	const DY = 1.8;
	const total = projects.reduce((s, p) => s + p.units, 0);

	// Label the biggest projects, skipping any label that would crowd one already placed
	const labelled = (() => {
		const out = [];
		for (const p of [...projects].sort((a, b) => b.units - a.units)) {
			if (p.units < 300) break;
			const lx = p.x;
			const ly = p.y - fullH(p.units) - 7;
			if (out.some((q) => Math.abs(q.lx - lx) < 44 && Math.abs(q.ly - ly) < 15)) continue;
			out.push({ ...p, lx, ly });
			if (out.length >= 7) break;
		}
		return out;
	})();

	const fmt = (n) => n.toLocaleString('en-US');
	const note =
		"The count includes projects that are still under construction or have not yet broken ground. Hover over a bar, or tab to the map and use the arrow keys, for each project's address and status.";
	const source =
		'Source: NYC Department of Buildings job filings (DOB BIS and DOB NOW), NYC Open Data. Alteration jobs that change a non-residential building to residential use and add at least six homes, with a first permit or approval on or after Jan. 1, 2021; withdrawn jobs excluded; one job per building. Basemap: NYC Street Centerline (CSCL) and NYC Department of City Planning borough boundaries.';
	const fmtDate = (d) =>
		new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

	// ---- size: fit the pinned screen ------------------------------------------
	let wrapW = $state(640);
	// Wide screens: map and the title block sit side by side (title at the bottom right).
	// Narrow screens: the title block goes under the map, so the map gets less height.
	let rootW = $state(1000);
	let infoH = $state(220);
	const sideBySide = $derived(rootW >= 900);
	const mapMaxH = $derived(sideBySide ? maxHeight : maxHeight - infoH - 16);
	const capW = $derived(Math.max(220, (mapMaxH * W) / H)); // widest the map can be and still fit the screen
	const availW = $derived(sideBySide ? rootW - 320 - 32 : wrapW); // room left beside the title block
	const dispW = $derived(Math.max(200, Math.min(availW, capW)));
	const scale = $derived(dispW / W);

	// ---- hover / keyboard ---------------------------------------------------
	let active = $state(/** @type {number | null} */ (null));
	const shown = $derived(grow > 0);
	const tip = $derived(active === null || !shown ? null : projects[active]);
	const order = projects.map((_, i) => i).sort((a, b) => projects[b].units - projects[a].units);

	function onKeyDown(e) {
		if (!shown) return;
		if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
			e.preventDefault();
			const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
			const pos = active === null ? -1 : order.indexOf(active);
			active = order[Math.max(0, Math.min(order.length - 1, pos + step))];
		} else if (e.key === 'Escape') {
			active = null;
		}
	}
</script>

<figure class="viz-root" class:side={sideBySide} bind:clientWidth={rootW}>
	<div class="map" bind:clientWidth={wrapW}>
		<div class="frame" style="width:{dispW}px">
			<svg width={dispW} height={dispW * (H / W)} viewBox="0 0 {W} {H}" role="group" aria-labelledby="{uid}-desc">
				<desc id="{uid}-desc">
					Map of Manhattan below 59th Street with a bar on each of {projects.length} conversion
					projects, adding {fmt(total)} homes in total. The largest are {[...projects]
						.sort((a, b) => b.units - a.units)
						.slice(0, 3)
						.map((p) => `${p.address} (${fmt(p.units)})`)
						.join(', ')}.
				</desc>

				<!-- soft edges: the basemap fades out at the sides so it has no hard rectangular border -->
				<defs>
					<linearGradient id="{uid}-fx" x1="0" x2="1" y1="0" y2="0">
						<stop offset="0" stop-color="#fff" stop-opacity="0" />
						<stop offset="0.07" stop-color="#fff" />
						<stop offset="0.93" stop-color="#fff" />
						<stop offset="1" stop-color="#fff" stop-opacity="0" />
					</linearGradient>
					<linearGradient id="{uid}-fy" x1="0" x2="0" y1="0" y2="1">
						<stop offset="0" stop-color="#fff" stop-opacity="0" />
						<stop offset="0.12" stop-color="#fff" />
						<stop offset="0.93" stop-color="#fff" />
						<stop offset="1" stop-color="#fff" stop-opacity="0" />
					</linearGradient>
					<mask id="{uid}-mx" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
						<rect width={W} height={H} fill="url(#{uid}-fx)" />
					</mask>
					<mask id="{uid}-my" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
						<rect width={W} height={H} fill="url(#{uid}-fy)" />
					</mask>
				</defs>

				<!-- basemap -->
				<g mask="url(#{uid}-mx)"><g mask="url(#{uid}-my)">
					{#each land as b}
						<path class="land" d={b.d} />
					{/each}
					<path class="north" d={north} />
					<path class="road minor" d={roads.minor} />
					<path class="road major" d={roads.major} />
					<path class="road highway" d={roads.highway} />
				</g></g>
				{#if line59}<path class="l59" d={line59} />{/if}
				{#each labels as l}
					<text
						class="place"
						class:water={/River/.test(l.text)}
						class:street={/St\./.test(l.text)}
						x={l.x}
						y={l.y}
						text-anchor="middle"
					>
						{l.text}
					</text>
				{/each}

				<!-- keyboard access: Tab to the map, then arrow keys step through projects by size -->
				<rect
					class="kbd"
					width={W}
					height={H}
					tabindex={shown ? 0 : -1}
					role="slider"
					aria-label="Conversion projects, largest first: use the arrow keys"
					aria-valuemin="1"
					aria-valuemax={projects.length}
					aria-valuenow={active === null ? 1 : order.indexOf(active) + 1}
					aria-valuetext={tip
						? `${tip.address}: ${fmt(tip.units)} homes, started ${fmtDate(tip.start)}, status ${tip.status}`
						: 'No project selected'}
					onkeydown={onKeyDown}
					onblur={() => (active = null)}
				/>

				<!-- bars grow up from the buildings; drawn north to south so nearer bars sit in front -->
				{#if shown}
					{#each projects as p, i}
						{@const h = fullH(p.units) * grow}
						<!-- svelte-ignore a11y_no_static_element_interactions -->
						<g
							class="bar"
							class:dim={active !== null && active !== i}
							onpointerenter={() => (active = i)}
							onpointerleave={() => (active = null)}
						>
							<path class="side" d="M{p.x + BW / 2},{p.y}l{DX},{-DY}v{-h}l{-DX},{DY}Z" />
							<path class="top" d="M{p.x - BW / 2},{p.y - h}h{BW}l{DX},{-DY}h{-BW}Z" />
							<rect class="front" x={p.x - BW / 2} y={p.y - h} width={BW} height={h} />
							<rect class="hit" x={p.x - 7} y={p.y - h - 6} width="14" height={h + 9} />
						</g>
					{/each}

					<g style="opacity:{finishK}">
						{#each labelled as l}
							<text class="bar-label" x={l.lx} y={l.ly} text-anchor="middle">+{fmt(l.units)}</text>
						{/each}
					</g>

					<!-- running total, counting up as the bars grow -->
					<text class="total-sub" x="14" y="26">Since January 2021</text>
					<text class="total" x="14" y="56">+{fmt(Math.round(total * grow))} homes</text>
				{/if}
			</svg>

			{#if tip}
				<div
					class="tooltip"
					class:flip={tip.x > W / 2}
					style="left:{tip.x * scale}px; top:{(tip.y - fullH(tip.units) * grow) * scale}px"
					aria-hidden="true"
				>
					<div class="tip-title">{tip.address}</div>
					<div class="tip-row">
						<span class="key"></span>
						<strong>+{fmt(tip.units)}</strong>
						<span class="muted">homes</span>
					</div>
					<div class="tip-sub">Started {fmtDate(tip.start)} · {tip.status}</div>
				</div>
			{/if}
		</div>
	</div>

	<!-- title, description and source: bottom right of the screen (under the map on phones) -->
	<figcaption class="info" bind:clientHeight={infoH}>
		<h2>Office-to-Residential Conversions Below 59th Street</h2>
		<p class="desc">
			Each bar stands on a building that is being turned from non-residential use, mostly offices, into
			housing; its height shows how many homes the conversion adds. Since January 2021,
			{projects.length} buildings below 59th Street have received permits or approvals for conversions
			adding {fmt(total)} homes, clustered in the Financial District and Midtown, Manhattan's two
			main office districts.
		</p>
		{#if sideBySide}
			<p class="desc">{note}</p>
			<p class="source">{source}</p>
		{:else}
			<!-- phones: keep the map as large as possible; notes and source fold away -->
			<details>
				<summary>Notes and source</summary>
				<p class="desc">{note}</p>
				<p class="source">{source}</p>
			</details>
		{/if}
	</figcaption>
</figure>

<style>
	.viz-root {
		--surface-1: #fcfcfb;
		--text-primary: #0b0b0b;
		--text-secondary: #52514e;
		--text-muted: #6f6e69;
		--border: rgba(11, 11, 11, 0.1);
		--land: #e4e3de;
		--land-north: #eeede9;
		--water: #f9f9f7; /* same as the page, so the map has no box around it */
		--road: #ffffff;
		--road-major: #ffffff;
		--bar: #eb6834;
		--bar-side: #b8471c;
		--bar-top: #f4a07c;

		margin: 0;
		color: var(--text-primary);
		font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
		box-sizing: border-box;
		width: 100%;
		max-width: 1280px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
	}
	/* Wide screens: map in the middle, title block at the bottom right */
	.viz-root.side {
		flex-direction: row;
		align-items: flex-end;
		justify-content: center;
		gap: 32px;
	}
	@media (prefers-color-scheme: dark) {
		.viz-root {
			--surface-1: #1a1a19;
			--text-primary: #f0efec;
			--text-secondary: #c3c2b7;
			--text-muted: #a3a29b;
			--border: rgba(255, 255, 255, 0.1);
			--land: #2c2c2a;
			--land-north: #242422;
			--water: #0d0d0d;
			--road: #3a3a37;
			--road-major: #484844;
			--bar: #d95926;
			--bar-side: #9e3e17;
			--bar-top: #ec8a5f;
		}
	}

	.info {
		box-sizing: border-box;
		width: 100%;
		max-width: 560px;
	}
	.side .info {
		flex: 0 0 320px;
		max-width: 320px;
		padding-bottom: 8px;
	}
	h2 {
		margin: 0 0 8px;
		font-size: 1.35rem;
		line-height: 1.3;
		font-weight: 650;
	}
	.desc {
		margin: 0 0 8px;
		color: var(--text-secondary);
		font-size: 0.9rem;
		line-height: 1.5;
	}
	.source {
		margin: 10px 0 0;
		color: var(--text-muted);
		font-size: 0.75rem;
		line-height: 1.45;
	}
	details {
		margin-top: 4px;
		font-size: 0.85rem;
		color: var(--text-secondary);
	}
	summary {
		cursor: pointer;
	}
	details .desc {
		margin-top: 6px;
	}
	.viz-root:not(.side) h2 {
		font-size: 1.15rem;
		margin-bottom: 4px;
	}
	.viz-root:not(.side) .desc {
		font-size: 0.85rem;
		margin-bottom: 4px;
	}

	.map {
		width: 100%;
		display: flex;
		justify-content: center;
	}
	.side .map {
		flex: none;
		width: auto;
	}
	.frame {
		position: relative;
	}
	svg {
		display: block;
		background: var(--water);
	}

	.land {
		fill: var(--land);
	}
	.north {
		fill: var(--land-north);
	}
	.road {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.road.minor {
		stroke: var(--road);
		stroke-width: 0.6;
	}
	.road.major {
		stroke: var(--road-major);
		stroke-width: 1.1;
	}
	.road.highway {
		stroke: var(--road-major);
		stroke-width: 1.8;
	}
	.l59 {
		fill: none;
		stroke: var(--text-muted);
		stroke-width: 1;
		stroke-dasharray: 4 3;
	}
	.place {
		fill: var(--text-muted);
		font-size: 10px;
		letter-spacing: 0.08em;
		pointer-events: none;
		paint-order: stroke;
		stroke: var(--land);
		stroke-width: 2.5px;
	}
	.place.water {
		font-style: italic;
		letter-spacing: 0.02em;
		font-size: 11px;
		stroke: var(--water);
	}
	.place.street {
		letter-spacing: 0;
		font-size: 10px;
	}

	.kbd {
		fill: transparent;
		pointer-events: none;
		outline: none;
	}
	.kbd:focus-visible {
		stroke: var(--text-primary);
		stroke-width: 3;
		stroke-dasharray: 6 4;
	}

	.bar {
		cursor: crosshair;
	}
	.bar .front {
		fill: var(--bar);
	}
	.bar .side {
		fill: var(--bar-side);
	}
	.bar .top {
		fill: var(--bar-top);
	}
	.bar .hit {
		fill: transparent;
	}
	.bar.dim {
		opacity: 0.35;
	}
	.bar-label {
		fill: var(--text-primary);
		font-size: 13px;
		font-weight: 700;
		paint-order: stroke;
		stroke: var(--surface-1);
		stroke-width: 3px;
		pointer-events: none;
	}
	.total-sub {
		fill: var(--text-secondary);
		font-size: 12px;
		paint-order: stroke;
		stroke: var(--water);
		stroke-width: 3px;
	}
	.total {
		fill: var(--text-primary);
		font-size: 24px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		paint-order: stroke;
		stroke: var(--water);
		stroke-width: 4px;
	}

	.tooltip {
		position: absolute;
		transform: translate(12px, -50%);
		pointer-events: none;
		background: var(--surface-1);
		border: 1px solid var(--border);
		border-radius: 8px;
		box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12);
		padding: 8px 10px;
		font-size: 12px;
		white-space: nowrap;
		z-index: 2;
	}
	.tooltip.flip {
		transform: translate(calc(-100% - 12px), -50%);
	}
	.tip-title {
		color: var(--text-secondary);
		margin-bottom: 4px;
	}
	.tip-row {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.tip-row strong {
		font-size: 15px;
		font-weight: 650;
	}
	.key {
		width: 10px;
		height: 10px;
		background: var(--bar);
		border-radius: 2px;
	}
	.muted,
	.tip-sub {
		color: var(--text-muted);
	}
	.tip-sub {
		margin-top: 2px;
	}

	@media (forced-colors: active) {
		.land,
		.north {
			fill: Canvas;
			stroke: CanvasText;
		}
		.road {
			stroke: GrayText;
		}
		.bar .front,
		.bar .side,
		.bar .top {
			fill: Highlight;
		}
		text {
			fill: CanvasText;
		}
	}
</style>
