<!--
  Closing section: a vertical lollipop chart (left) comparing how much NYC rent and
  median household income rose from 2019 to 2025, and the closing text (right).

  The percentage labels themselves fly in from the line charts (handled by ScrollStory);
  this component marks where they should land with `data-target` and draws the rest:
    form  (0 -> 1)  axis, category labels and stems grow up to the landed labels
    textK (0 -> 1)  closing text slides in on the right
-->
<script>
	/** @type {{ items: { key: string, label: string, sub: string, pct: number }[], form?: number, textK?: number, showValues?: boolean }} */
	let { items, form = 1, textK = 1, showValues = true } = $props();

	const uid = $props.id();

	// ---- layout -------------------------------------------------------------
	let boxW = $state(420);
	let boxH = $state(420);
	const W = $derived(Math.max(240, Math.min(440, boxW)));
	const H = $derived(Math.max(220, Math.min(440, boxH)));
	const m = { top: 40, right: 16, bottom: 56, left: 44 };
	const iw = $derived(W - m.left - m.right);
	const ih = $derived(H - m.top - m.bottom);
	const STEP = 10;
	const yMax = $derived(Math.ceil(Math.max(...items.map((d) => d.pct)) / STEP) * STEP + STEP);
	const y = (v) => ih - (v / yMax) * ih;
	const xs = $derived(items.map((_, i) => ((i + 0.5) / items.length) * iw));
	const ticks = $derived(Array.from({ length: yMax / STEP + 1 }, (_, i) => i * STEP));
	const fmt = (v) => `+${Math.round(v)}%`;
</script>

<div class="closing">
	<figure class="lolli" bind:clientWidth={boxW} bind:clientHeight={boxH}>
		<svg width={W} height={H} role="img" aria-labelledby="{uid}-t">
			<title id="{uid}-t">
				Increase from 2019 to 2025, not adjusted for inflation: {items
					.map((d) => `${d.label} ${fmt(d.pct)}`)
					.join(', ')}.
			</title>
			<g transform="translate({m.left},{m.top})">
				<g style="opacity:{form}">
					<text class="axis-title" x={-m.left} y="-22">Increase, 2019–2025 (not inflation-adjusted)</text>
					{#each ticks as v}
						<line class="grid" class:baseline={v === 0} x1="0" x2={iw} y1={y(v)} y2={y(v)} />
						<text class="tick" x="-8" y={y(v)} dy="0.32em" text-anchor="end">{v}%</text>
					{/each}
					{#each items as d, i}
						<text class="cat" x={xs[i]} y={ih + 22} text-anchor="middle">{d.label}</text>
						<text class="cat-sub" x={xs[i]} y={ih + 38} text-anchor="middle">{d.sub}</text>
					{/each}
				</g>
				{#each items as d, i}
					<!-- stem grows from the baseline up to the head -->
					{#if form > 0}
						<line class="stem" x1={xs[i]} x2={xs[i]} y1={ih} y2={ih - (ih - y(d.pct)) * form} />
						<circle class="head" cx={xs[i]} cy={y(d.pct)} r={7 * Math.min(1, form * 3)} />
					{/if}
					<!-- landing spot for the flying percentage; shown here once it has landed -->
					<text
						class="value"
						x={xs[i]}
						y={y(d.pct) - 16}
						text-anchor="middle"
						data-target={d.key}
						style="opacity:{showValues ? 1 : 0}"
					>
						{fmt(d.pct)}
					</text>
				{/each}
			</g>
		</svg>
	</figure>

	<div class="text" style="opacity:{textK}; transform:translateY({(1 - textK) * 24}px)">
		<h2>Wages haven't kept pace with rent</h2>
		<p>
			Between 2019 and 2025, the typical asking rent in New York City rose 35%, while the median
			household's income grew 21%, neither adjusted for inflation. Even as offices are turned into
			apartments, rent is climbing faster than paychecks, so a typical household's income buys less
			housing than it did before the pandemic.
		</p>
		<p>
			The city has set big targets: a 2022 "moonshot" goal of 500,000 new homes by 2032, and Mayor
			Zohran Mamdani's 2026 plan to build 200,000 affordable homes and preserve 200,000 more over the next
			decade. But a December 2025 review by the Real Estate Board of New York counted about 66,000 homes
			completed since the start of 2024, roughly 13% of the 500,000 goal, and estimated that construction
			would need to speed up by about 40% just to reach it by 2034. Office conversions help, but New York still has a long
			way to go to make housing affordable.
		</p>
		<p class="source">
			Sources: Zillow Observed Rent Index; U.S. Census Bureau, American Community Survey 1-year
			estimates; NYC Mayor's Office (500,000-homes goal; "Block by Block" housing plan, May 2026); Real
			Estate Board of New York housing production report (December 2025), as reported by the New York
			Post.
		</p>
	</div>
</div>

<style>
	.closing {
		--surface-1: #fcfcfb;
		--text-primary: #0b0b0b;
		--text-secondary: #52514e;
		--text-muted: #6f6e69;
		--grid: #e1e0d9;
		--axis: #c3c2b7;
		--series-1: #1f7f45;

		box-sizing: border-box;
		width: 100%;
		max-width: 1120px;
		height: 100%;
		display: grid;
		grid-template-columns: minmax(260px, 440px) minmax(0, 1fr);
		align-items: center;
		gap: 48px;
		font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
		color: var(--text-primary);
	}
	@media (prefers-color-scheme: dark) {
		.closing {
			--surface-1: #1a1a19;
			--text-primary: #f0efec;
			--text-secondary: #c3c2b7;
			--text-muted: #898781;
			--grid: #2c2c2a;
			--axis: #383835;
			--series-1: #3fae6a;
		}
	}
	@media (max-width: 760px) {
		.closing {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: minmax(200px, 40%) auto;
			gap: 12px;
			align-content: center;
		}
	}

	.lolli {
		margin: 0;
		width: 100%;
		min-width: 0;
		overflow: hidden;
		height: min(440px, 70vh);
		display: flex;
		align-items: center;
		justify-content: center;
	}
	@media (max-width: 760px) {
		.lolli {
			height: 100%;
		}
	}
	svg {
		display: block;
		overflow: visible;
	}
	.grid {
		stroke: var(--grid);
		stroke-width: 1;
	}
	.grid.baseline {
		stroke: var(--axis);
	}
	.tick,
	.axis-title {
		fill: var(--text-muted);
		font-size: 12px;
		font-variant-numeric: tabular-nums;
	}
	.cat {
		fill: var(--text-primary);
		font-size: 13px;
		font-weight: 600;
	}
	.cat-sub {
		fill: var(--text-muted);
		font-size: 12px;
	}
	.stem {
		stroke: var(--series-1);
		stroke-width: 3;
		stroke-linecap: round;
	}
	.head {
		fill: var(--series-1);
		stroke: var(--surface-1);
		stroke-width: 2;
	}
	.value {
		fill: var(--text-primary);
		font-size: 22px;
		font-weight: 700;
	}

	.text {
		max-width: 620px;
	}
	h2 {
		margin: 0 0 12px;
		font-size: 1.35rem;
		line-height: 1.3;
		font-weight: 650;
	}
	p {
		margin: 0 0 12px;
		font-size: 1rem;
		line-height: 1.6;
		color: var(--text-secondary);
	}
	.source {
		margin-top: 16px;
		font-size: 0.75rem;
		line-height: 1.45;
		color: var(--text-muted);
	}
	@media (max-width: 760px) {
		h2 {
			font-size: 1.1rem;
			margin-bottom: 6px;
		}
		p {
			font-size: 0.85rem;
			line-height: 1.45;
			margin-bottom: 6px;
		}
		.source {
			margin-top: 6px;
			font-size: 0.7rem;
		}
	}

	@media (forced-colors: active) {
		.stem,
		.grid {
			stroke: CanvasText;
		}
		.head {
			fill: CanvasText;
		}
		text {
			fill: CanvasText;
		}
	}
</style>
