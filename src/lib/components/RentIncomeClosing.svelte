<!--
  Closing section: a vertical lollipop chart (left) comparing how much NYC rent and
  median household income rose from 2019 to 2025, and the closing text (right).

  The percentage labels themselves fly in from the line charts (handled by ScrollStory);
  this component marks where they should land with `data-target` and draws the rest:
    form  (0 -> 1)  axis, category labels and stems grow up to the landed labels
    textK (0 -> 1)  closing text slides in on the right
-->
<script>
	/** @type {{ items: { key: string, label: string, sub: string, pct: number }[], form?: number, textK?: number, showValues?: boolean, onswitch?: () => void }} */
	let { items, form = 1, textK = 1, showValues = true, onswitch } = $props();

	// End of the story: hand the reader over to the NYC Resident story (the landing page switches stories)
	function toResident() {
		if (onswitch) onswitch();
		else location.href = `${location.pathname}#nyc-resident`; // opened on its own: the landing page reads the hash
	}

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
			From 2019 to 2025, the typical asking rent in New York City rose 35%, while the median household's
			income grew only 21%. Even as offices turn into apartments, rent is outpacing paychecks.
		</p>
		<p>
			The city wants 500,000 new homes by 2032, and Mayor Mamdani's plan calls for 200,000 affordable
			ones. Only about 66,000 were finished in 2024–25, 13% of the goal. New York has a long way to go.
		</p>
		<p class="source">
			Sources: Zillow Observed Rent Index; U.S. Census Bureau, American Community Survey 1-year
			estimates; NYC Mayor's Office (500,000-homes goal; "Block by Block" housing plan, May 2026); Real
			Estate Board of New York housing production report (December 2025), as reported by the New York
			Post.
		</p>
		<nav class="next" aria-label="What next">
			<button type="button" onclick={toResident} tabindex={textK > 0 ? 0 : -1}>
				<span aria-hidden="true">←</span> Go to the NYC resident's story
			</button>
		</nav>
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
	/* the story's main takeaway: large */
	h2 {
		margin: 0 0 16px;
		font-size: clamp(1.8rem, 3vw, 2.5rem);
		line-height: 1.15;
		font-weight: 700;
		text-wrap: balance;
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
			font-size: 1.5rem;
			margin-bottom: 8px;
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

	/* same button as the end of the NYC Resident story */
	.next {
		margin-top: 24px;
	}
	.next button {
		font: inherit;
		font-size: 16px;
		font-weight: 600;
		color: var(--text-primary);
		background: transparent;
		border: 1.5px solid var(--text-primary);
		border-radius: 999px;
		padding: 10px 20px;
		cursor: pointer;
		transition:
			background 200ms ease,
			color 200ms ease;
	}
	.next button:hover,
	.next button:focus-visible {
		background: var(--text-primary);
		color: var(--surface-1);
		outline: none;
	}
	@media (max-width: 760px) {
		.next {
			margin-top: 10px;
		}
		.next button {
			font-size: 14px;
			padding: 8px 16px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.next button {
			transition: none;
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
