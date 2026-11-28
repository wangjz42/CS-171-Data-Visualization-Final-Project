<!--
  Line chart on the story's month-based x-axis (#lib/storyRange.js), drawn left to right.
  Used for NYC rent (monthly) and median household income (yearly) at the end of the story.

  `points` are { t, v } where t = year * 12 + (month - 1) and v may be null (no data).
  Gaps in the data are bridged with a faint dotted line so the break stays visible.
  `progress` is the overall story progress; the line draws during the `lineStep` step of
  #lib/storyTimeline.js. With progress = 1 the full chart is shown.
-->
<script>
	import { stepProgress } from '#lib/storyTimeline.js';
	import { RANGE_START_INDEX, RANGE_END_INDEX } from '#lib/storyRange.js';

	/**
	 * @type {{
	 *   points: { t: number, v: number | null, label: string }[],
	 *   title: string,
	 *   axisLabel: string,
	 *   yStep: number,
	 *   tick: (v: number) => string,
	 *   value: (v: number) => string,
	 *   endSub?: string,
	 *   changeLabel?: string,
	 *   hideChange?: boolean,
	 *   gapLabel?: string,
	 *   dots?: boolean,
	 *   note?: string,
	 *   source?: string,
	 *   lineStep: string,
	 *   progress?: number,
	 *   maxHeight?: number
	 * }}
	 */
	let {
		points,
		title,
		axisLabel,
		yStep,
		tick,
		value,
		endSub,
		changeLabel,
		hideChange = false,
		gapLabel,
		dots = false,
		note,
		source,
		lineStep,
		progress = 1,
		maxHeight = 460
	} = $props();

	const uid = $props.id();

	// ---- data ---------------------------------------------------------------
	const valid = $derived(points.filter((p) => p.v !== null));
	const first = $derived(valid[0]);
	const last = $derived(valid[valid.length - 1]);

	// Solid runs of consecutive data, and the gaps between them
	const runs = $derived.by(() => {
		const out = [];
		let cur = [];
		for (const p of points) {
			if (p.v === null) {
				if (cur.length) out.push(cur);
				cur = [];
			} else cur.push(p);
		}
		if (cur.length) out.push(cur);
		return out;
	});
	const gaps = $derived(runs.slice(1).map((r, i) => [runs[i][runs[i].length - 1], r[0]]));

	// ---- story step ---------------------------------------------------------
	const pLine = $derived(stepProgress(progress, lineStep));
	const revealT = $derived(first.t + pLine * (last.t - first.t));
	const started = $derived(pLine > 0);
	const done = $derived(pLine >= 1);
	const noteK = $derived(Math.max(0, Math.min(1, (pLine - 0.9) / 0.1)));

	function valueAt(t) {
		// linear interpolation between the nearest valid points (for the leading dot)
		let a = valid[0];
		for (const p of valid) {
			if (p.t <= t) a = p;
			else return a.v + ((p.v - a.v) * (t - a.t)) / (p.t - a.t);
		}
		return a.v;
	}

	// ---- layout -------------------------------------------------------------
	let width = $state(800);
	const narrow = $derived(width < 560);
	const height = $derived(Math.max(150, Math.min(maxHeight, narrow ? 360 : 460)));
	// slightly wider left margin than the other charts, for dollar labels like "$100k"
	const margin = $derived({ top: 22, right: narrow ? 64 : 100, bottom: 32, left: narrow ? 50 : 58 });
	const innerW = $derived(Math.max(0, width - margin.left - margin.right));
	const innerH = $derived(height - margin.top - margin.bottom);

	const yMax = $derived(Math.ceil(Math.max(...valid.map((p) => p.v)) / yStep) * yStep);
	const x = (t) => ((t - RANGE_START_INDEX) / (RANGE_END_INDEX - RANGE_START_INDEX)) * innerW;
	const y = (v) => innerH - (v / yMax) * innerH;
	const yTicks = $derived(Array.from({ length: Math.round(yMax / yStep) + 1 }, (_, i) => i * yStep));
	const years = $derived.by(() => {
		const ys = [];
		for (let yr = Math.ceil(RANGE_START_INDEX / 12); yr * 12 <= RANGE_END_INDEX; yr++) ys.push(yr);
		return ys;
	});

	const path = (run) => run.map((p, i) => `${i ? 'L' : 'M'}${x(p.t)},${y(p.v)}`).join('');

	// ---- hover / keyboard (only over the part already drawn) ----------------
	let active = $state(/** @type {number | null} */ (null));
	const drawn = $derived(started ? valid.filter((p) => p.t <= revealT + 1e-6) : []);
	const activePoint = $derived(active === null ? null : (drawn[active] ?? null));

	function onPointerMove(e) {
		if (!drawn.length) return;
		const rect = e.currentTarget.getBoundingClientRect();
		const t = RANGE_START_INDEX + ((e.clientX - rect.left) / innerW) * (RANGE_END_INDEX - RANGE_START_INDEX);
		let best = 0;
		drawn.forEach((p, i) => {
			if (Math.abs(p.t - t) < Math.abs(drawn[best].t - t)) best = i;
		});
		active = best;
	}

	function onKeyDown(e) {
		if (!drawn.length) return;
		if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
			e.preventDefault();
			const step = e.key === 'ArrowRight' ? 1 : -1;
			active = Math.max(0, Math.min(drawn.length - 1, (active ?? (step > 0 ? -1 : drawn.length)) + step));
		} else if (e.key === 'Escape') {
			active = null;
		}
	}

	const tipLeft = $derived(activePoint ? margin.left + x(activePoint.t) : 0);
	const tipFlip = $derived(activePoint ? x(activePoint.t) > innerW / 2 : false);
</script>

<figure class="viz-root">
	<h2>{title}</h2>

	<div class="chart" bind:clientWidth={width}>
		<svg {width} {height} role="group" aria-labelledby="{uid}-desc">
			<desc id="{uid}-desc">
				Line chart of {axisLabel.toLowerCase()} from {first.label} ({value(first.v)}) to {last.label}
				({value(last.v)}){changeLabel ? `, ${changeLabel}` : ''}. Figures are not adjusted for inflation.
			</desc>

			<defs>
				<clipPath id="{uid}-reveal">
					<rect x="-6" y="-10" width={started ? x(revealT) + 6 : 0} height={innerH + 20} />
				</clipPath>
			</defs>

			<g transform="translate({margin.left},{margin.top})">
				<!-- axes -->
				<text class="axis-title" x={-margin.left} y="-10">{axisLabel}</text>
				{#each yTicks as v}
					<line class="grid" class:baseline={v === 0} x1="0" x2={innerW} y1={y(v)} y2={y(v)} />
					<text class="tick" x="-8" y={y(v)} dy="0.32em" text-anchor="end">{tick(v)}</text>
				{/each}
				{#each years as yr}
					{@const tx = x(yr * 12)}
					<line class="xtick" x1={tx} x2={tx} y1={innerH} y2={innerH + 4} />
					<!-- centred on the tick, so year labels sit right under the income dots -->
					<text class="tick" x={tx} y={innerH + 18} text-anchor="middle">
						{narrow ? `'${String(yr).slice(2)}` : yr}
					</text>
				{/each}

				<!-- line, revealed left to right; data gaps bridged with a faint dotted line -->
				<g clip-path="url(#{uid}-reveal)">
					{#each gaps as [a, b]}
						<line class="gap" x1={x(a.t)} y1={y(a.v)} x2={x(b.t)} y2={y(b.v)} />
						{#if gapLabel}
							<text class="gap-label" x={(x(a.t) + x(b.t)) / 2} y={Math.min(y(a.v), y(b.v)) - 12} text-anchor="middle">
								{gapLabel}
							</text>
						{/if}
					{/each}
					{#each runs as run}
						<path class="line" d={path(run)} />
					{/each}
				</g>
				<!-- data dots sit outside the clip so none is cut in half; each appears once the line reaches it -->
				{#if dots}
					{#each valid as p}
						{#if started && p.t <= revealT + 1e-6}
							<circle class="dot" cx={x(p.t)} cy={y(p.v)} r="4" />
						{/if}
					{/each}
				{/if}
				{#if started && !done && !activePoint}
					<circle class="dot" cx={x(revealT)} cy={y(valueAt(revealT))} r="4.5" />
				{/if}

				<!-- latest value and change, once the line is drawn -->
				{#if done}
					<g transform="translate({x(last.t) + 10},{y(last.v)})">
						<text class="end-value" dy="0.1em">{value(last.v)}</text>
						<text class="end-sub" dy="1.4em">{endSub ?? last.label}</text>
						{#if changeLabel}
							<!-- e.g. "+35% since Jan 2019": the % on one line, the rest below, to fit the margin -->
							{@const [chg, ...rest] = changeLabel.split(' ')}
							<!-- data-change lets the story find this label and fly it into the lollipop chart -->
							<text class="end-change" dy="2.9em" data-change={lineStep} style="opacity:{hideChange ? 0 : 1}">{chg}</text>
							<text class="end-sub" dy="4.1em" style="opacity:{hideChange ? 0 : 1}">{rest.join(' ')}</text>
						{/if}
					</g>
				{/if}

				<!-- hover layer -->
				{#if activePoint}
					<line class="crosshair" x1={x(activePoint.t)} x2={x(activePoint.t)} y1="0" y2={innerH} />
					<circle class="dot" cx={x(activePoint.t)} cy={y(activePoint.v)} r="4.5" />
				{/if}
				<rect
					class="hit"
					class:active={started}
					width={innerW}
					height={innerH}
					tabindex="0"
					role="slider"
					aria-label="Use left and right arrow keys to read values"
					aria-valuemin="0"
					aria-valuemax={Math.max(0, drawn.length - 1)}
					aria-valuenow={active ?? 0}
					aria-valuetext={activePoint ? `${activePoint.label}: ${value(activePoint.v)}` : 'Nothing selected'}
					onpointermove={onPointerMove}
					onpointerleave={() => (active = null)}
					onkeydown={onKeyDown}
					onblur={() => (active = null)}
				/>
			</g>
		</svg>

		{#if activePoint}
			<div class="tooltip" class:flip={tipFlip} style="left:{tipLeft}px; top:{margin.top + 8}px" aria-hidden="true">
				<div class="tip-month">{activePoint.label}</div>
				<div class="tip-row">
					<span class="key"></span>
					<strong>{value(activePoint.v)}</strong>
				</div>
			</div>
		{/if}

		{#if note && noteK > 0 && !narrow}
			<p
				class="note"
				style="right:{margin.right + 8}px; bottom:{margin.bottom + 10}px; max-width:{Math.max(
					150,
					innerW * 0.55
				)}px; opacity:{noteK}"
			>
				{note}
			</p>
		{/if}
	</div>

	{#if note && noteK > 0 && narrow}
		<p class="note-below" style="opacity:{noteK}">{note}</p>
	{/if}
	{#if source}
		<figcaption class="source">{source}</figcaption>
	{/if}
</figure>

<style>
	.viz-root {
		--surface-1: #fcfcfb;
		--text-primary: #0b0b0b;
		--text-secondary: #52514e;
		--text-muted: #6f6e69; /* 5:1 on the light surface (WCAG AA for small text) */
		--grid: #e1e0d9;
		--axis: #c3c2b7;
		--border: rgba(11, 11, 11, 0.1);
		--series-1: #1f7f45; /* green, matching the residential chapter card */
		--gap: #98a39c;

		margin: 0;
		padding: 20px 16px 16px;
		background: var(--surface-1);
		color: var(--text-primary);
		border: 1px solid var(--border);
		border-radius: 12px;
		font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		max-width: 1040px;
	}
	@media (prefers-color-scheme: dark) {
		.viz-root {
			--surface-1: #1a1a19;
			--text-primary: #f0efec;
			--text-secondary: #c3c2b7;
			--text-muted: #898781;
			--grid: #2c2c2a;
			--axis: #383835;
			--border: rgba(255, 255, 255, 0.1);
			--series-1: #3fae6a;
			--gap: #5f6a63;
		}
	}

	h2 {
		margin: 0 0 12px;
		font-size: 1.35rem;
		line-height: 1.3;
		font-weight: 650;
	}
	.chart {
		position: relative;
		width: 100%;
		min-width: 0;
	}
	svg {
		display: block;
		overflow: visible;
	}

	.grid {
		stroke: var(--grid);
		stroke-width: 1;
	}
	.grid.baseline,
	.xtick {
		stroke: var(--axis);
	}
	.tick,
	.axis-title {
		fill: var(--text-muted);
		font-size: 12px;
		font-variant-numeric: tabular-nums;
	}

	.line {
		fill: none;
		stroke: var(--series-1);
		stroke-width: 2;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.gap {
		stroke: var(--gap);
		stroke-width: 1.5;
		stroke-dasharray: 2 4;
		stroke-linecap: round;
	}
	.gap-label {
		fill: var(--text-muted);
		font-size: 11px;
		font-style: italic;
	}
	.dot {
		fill: var(--series-1);
		stroke: var(--surface-1);
		stroke-width: 2;
	}

	.end-value {
		fill: var(--text-primary);
		font-size: 15px;
		font-weight: 650;
	}
	.end-sub {
		fill: var(--text-secondary);
		font-size: 12px;
	}
	.end-change {
		fill: var(--text-primary);
		font-size: 12px;
		font-weight: 600;
	}

	.crosshair {
		stroke: var(--text-muted);
		stroke-width: 1;
	}
	/* Normal cursor until there is data to read; crosshair over a drawn chart */
	.hit {
		fill: transparent;
		cursor: default;
		outline: none;
	}
	.hit.active {
		cursor: crosshair;
	}
	.hit:focus-visible {
		stroke: var(--text-primary);
		stroke-width: 2;
		stroke-dasharray: 4 3;
	}

	.note {
		position: absolute;
		margin: 0;
		padding: 8px 10px;
		box-sizing: border-box;
		background: color-mix(in srgb, var(--surface-1) 88%, transparent);
		border-radius: 6px;
		color: var(--text-primary);
		font-size: 0.85rem;
		line-height: 1.4;
		text-align: right;
		pointer-events: none;
	}
	.note-below {
		margin: 8px 0 0;
		color: var(--text-primary);
		font-size: 0.85rem;
		line-height: 1.4;
	}
	.source {
		margin-top: 8px;
		color: var(--text-muted);
		font-size: 0.75rem;
		line-height: 1.4;
	}

	.tooltip {
		position: absolute;
		transform: translateX(12px);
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
		transform: translateX(calc(-100% - 12px));
	}
	.tip-month {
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
		width: 12px;
		height: 2px;
		background: var(--series-1);
		border-radius: 1px;
	}

	@media (forced-colors: active) {
		.line,
		.crosshair {
			stroke: CanvasText;
		}
		.gap,
		.grid,
		.xtick {
			stroke: GrayText;
		}
		.dot {
			fill: CanvasText;
			stroke: Canvas;
		}
		text {
			fill: CanvasText;
		}
	}
</style>
