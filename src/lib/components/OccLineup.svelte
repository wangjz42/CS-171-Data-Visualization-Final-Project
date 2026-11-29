<!--
  OccLineup: occupations as a line-up of white cutout figures (scene 2). Each figure's HEIGHT is its share of
  job ads offering remote or hybrid work: the figure stands on the 0% line and the top of the cutout lands on
  its own percentage on the horizontal rule lines behind it (like a line-up height chart).
  `added` 0 (2a): ranks 6–10, the wall runs 0–25 % and fills the screen.
  `added` 1–5 (2b): the wall scales down to 0–30 % and ranks 5, 4, … 1 swipe in from the left one at a time,
  each pushing the figures already standing to the right; the row grows wider than the screen, so the last
  figures are cut off at the edge (like a photo).
  The % reading sits above each head; under the feet (fixed-width slot): rank + occupation title, then the 2019
  share, and on a new line the change in rank since 2019 (↑ up / ↓ down, among all ranked occupations). Each figure holds a pink laptop: a flat lid drawn in a
  57 × 37 box and mapped onto the figure by an affine transform (centre + two edge vectors), so it can be
  rotated and skewed into perspective per figure.
  `stage` builds 2a up in steps: 0 = figures only; 1 = rank + title flash up like flashcards, one after the
  other; 2 = laptops swipe in from the left edge, the remote share (green) and the 2019 line flash up.
  Fills its container; renders exactly the props it is given (CLAUDE.md).
-->
<script lang="ts" module>
	export type OccFigure = {
		rank: number;
		title: string; // occupation title under the figure (full name, as in the data)
		pct: number; // remote or hybrid share, %
		src: string; // white cutout on a transparent background, trimmed to the figure
		aspect: number; // image width / height
		share2019: number; // remote or hybrid share in 2019, %
		rank2019: number; // rank by 2019 share among all ranked occupations
		of2019: number; // how many occupations were ranked
		// laptop: centre as a share of the figure's width/height; u = lid width edge, v = lid height edge, both in
		// units of the figure's height
		laptop?: { cx: number; cy: number; u: [number, number]; v: [number, number] };
	};
</script>

<script lang="ts">
	let {
		figures,
		added,
		stage = 2,
		top = 0.17,
		label = ''
	}: {
		figures: OccFigure[];
		added: number; // 0 = ranks 6–10 only; n = ranks (6 − n) … 10
		stage?: number; // 0 figures only, 1 + titles, 2 + laptops, readings and the 2019 line
		top?: number; // top line of the wall, as a share of the container height (room above for the narration)
		label?: string;
	} = $props();

	let width = $state(1200);
	let height = $state(800);

	const RULE_MAX = 30;
	const narrow = $derived(width < 640);
	const margin = $derived(Math.max(16, width * 0.04)); // rule lines stop here; labels sit in the right margin
	// fixed title slot (same width for every occupation); on phones five slots share the width
	const labelW = $derived(narrow ? Math.floor((width - 2 * margin - 8) / 5) : Math.min(200, Math.max(150, width * 0.13)));
	const fmt = (p: number) => (Math.round(p * 10 + 1e-6) / 10).toFixed(1);

	const layout = $derived.by(() => {
		const foot = Math.max(narrow ? 130 : 178, height * 0.24); // under the 0% line: titles, 2019 line, key
		const base = height - foot;
		const plotH = base - height * top;
		const gap = narrow ? 2 : 10;
		const minW = labelW; // every title gets the same slot width
		const avail = width - 2 * margin;
		const rowWidth = (list: OccFigure[], k: number, fit: number) =>
			list.reduce((s, f) => s + Math.max(k * f.pct * f.aspect * fit, minW), 0) + gap * (list.length - 1);

		// 2a: 0–25 % fills the wall; shrink only if the five figures don't fit the width (phones)
		const low = figures.filter((f) => f.rank > 5);
		let kLow = plotH / 25;
		for (let i = 0; i < 200 && rowWidth(low, kLow, 1) > avail; i++) {
			// stop once only the fixed title slots set the width (shrinking the figures no longer helps)
			if (rowWidth(low, kLow * 0.98, 1) >= rowWidth(low, kLow, 1)) break;
			kLow *= 0.98;
		}
		// 2b: 0–30 % fills the wall (never larger than 2a); neighbours overlap a little and the row runs off
		// the right edge of the screen
		const kTop = Math.min(plotH / 30, kLow);
		const fitTop = 0.86;

		const showTop = added > 0;
		const k = showTop ? kTop : kLow;
		const fit = showTop ? fitTop : 1;
		const shown = figures.filter((f) => f.rank > 5 - added);
		const total = rowWidth(shown, k, fit);
		const pos = new Map<number, { x: number; w: number; h: number; slot: number; on: boolean }>();
		let x = total < avail ? margin + (avail - total) / 2 : margin; // centred if it fits, else starts at the left
		for (const f of shown) {
			const w = k * f.pct * f.aspect;
			const slot = Math.max(w * fit, minW);
			pos.set(f.rank, { x: x + slot / 2, w, h: k * f.pct, slot, on: true });
			x += slot + gap;
		}
		// ranks not added yet wait off-screen to the left until they swipe in
		for (const f of figures)
			if (!pos.has(f.rank)) {
				const w = k * f.pct * f.aspect;
				pos.set(f.rank, { x: -w - 40, w, h: k * f.pct, slot: Math.max(w, minW), on: false });
			}
		return { base, k, pos, topPct: showTop ? 30 : 25 };
	});

	const ordinal = (n: number) => {
		const t = n % 100;
		return n + (t >= 11 && t <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
	};
	const LW = 57; // laptop lid box (px, before the transform)
	const LH = 37;
	function laptopStyle(f: OccFigure, q: { x: number; w: number; h: number }, base: number, parked: boolean) {
		const l = f.laptop!;
		// parked: waiting just off the left edge of the screen, at its final height
		const cx = parked ? -LW * 1.5 : q.x - q.w / 2 + l.cx * q.w;
		const cy = base - q.h + l.cy * q.h;
		const m = [(l.u[0] * q.h) / LW, (l.u[1] * q.h) / LW, (l.v[0] * q.h) / LH, (l.v[1] * q.h) / LH];
		return { left: `${cx - LW / 2}px`, top: `${cy - LH / 2}px`, transform: `matrix(${m.join(',')},0,0)` };
	}

	const rules = Array.from({ length: RULE_MAX + 1 }, (_, p) => p);
	// stagger for the 2a build-up, left to right (none once figures start joining, so laptops keep up with them)
	const delay = (f: OccFigure) => (added === 0 && f.rank > 5 ? `${(f.rank - 6) * 110}ms` : '0ms');
</script>

<div class="lineup" class:narrow style:--margin={`${margin}px`} bind:clientWidth={width} bind:clientHeight={height} role="img" aria-label={label}>
	<!-- the wall: one line per percentage point up to the top of the scale (25 %, then 30 %), labelled every 5 -->
	{#each rules as p (p)}
		<div
			class="rule"
			class:major={p % 5 === 0}
			class:zero={p === 0}
			class:hidden={p > layout.topPct}
			style:transform={`translateY(${layout.base - layout.k * p}px)`}
		></div>
	{/each}

	{#each figures as f (f.rank)}
		{@const q = layout.pos.get(f.rank)!}
		{@const moved = f.rank2019 - f.rank}
		<img
			class="fig"
			class:off={!q.on}
			src={f.src}
			alt=""
			style:left={`${q.x - q.w / 2}px`}
			style:top={`${layout.base - q.h}px`}
			style:width={`${q.w}px`}
			style:height={`${q.h}px`}
		/>
		{#if f.laptop}
			{@const ls = laptopStyle(f, q, layout.base, stage < 2)}
			<svg class="laptop" class:off={!q.on} style:--d={delay(f)} viewBox="0 0 {LW} {LH}" width={LW} height={LH} style:left={ls.left} style:top={ls.top} style:transform={ls.transform} aria-hidden="true">
				<rect width={LW} height={LH} rx="6" />
				<circle cx={LW / 2} cy={LH / 2} r="3.2" />
			</svg>
		{/if}
		<!-- the reading, just above the head -->
		<div
			class="val flash"
			class:off={!q.on}
			class:show={stage >= 2}
			style:--d={delay(f)}
			style:left={`${q.x}px`}
			style:top={`${layout.base - q.h}px`}
		>
			{fmt(f.pct)}%
		</div>
		<!-- rank + occupation title under the feet, in a fixed-width slot -->
		<div
			class="cap"
			class:off={!q.on}
			style:--d={delay(f)}
			style:left={`${q.x - labelW / 2}px`}
			style:top={`${layout.base + 10}px`}
			style:width={`${labelW}px`}
		>
			<span class="flipcard" class:show={stage >= 1}><span class="rank">{f.rank}</span><span class="title">{f.title}</span></span>
			<span class="then flash" class:show={stage >= 2}>
				<span class="line"><b>{fmt(f.share2019)}%</b> in <b>2019</b></span>
				<span class="line" title={`Ranked ${ordinal(f.rank2019)} of ${f.of2019} in 2019`}>
					{#if moved > 0}<b>↑ {moved}</b> since <b>2019</b>
					{:else if moved < 0}<b>↓ {-moved}</b> since <b>2019</b>
					{:else}<b>–</b> same rank as <b>2019</b>{/if}
				</span>
			</span>
		</div>
	{/each}

	<!-- % labels on the right, above the figures so a cut-off figure never hides them -->
	{#each rules as p (p)}
		{#if p % 5 === 0 && p > 0}
			<span class="rl" class:hidden={p > layout.topPct} style:transform={`translateY(${layout.base - layout.k * p}px)`}>{p}%</span>
		{/if}
	{/each}
</div>

<style>
	.lineup {
		position: relative;
		width: 100%;
		height: 100%;
		overflow: hidden;
		--move: 900ms cubic-bezier(0.45, 0, 0.2, 1);
		--label: clamp(13px, 1.2vw, 16px); /* titles and readings */
		/* the wall's colors can be set from outside (scene 2 background options): --occ-rule, --occ-rule-major,
		   --occ-edge, --occ-shade; the defaults are the pink wall's */
		--cut: drop-shadow(0 0 0.6px var(--occ-edge, rgba(90, 30, 55, 0.55))) drop-shadow(3px 5px 5px var(--occ-shade, rgba(90, 30, 55, 0.22)));
	}
	.rule {
		position: absolute;
		left: var(--margin);
		right: var(--margin);
		top: 0;
		height: 0;
		border-top: 1px solid var(--occ-rule, rgba(160, 70, 110, 0.13));
		transition:
			transform var(--move),
			opacity 500ms ease;
	}
	.rule.major {
		border-top: 1.5px solid var(--occ-rule-major, rgba(160, 70, 110, 0.38));
	}
	.rule.zero {
		border-top: 2px solid var(--ink-2);
	}
	.rl {
		position: absolute;
		top: -9px;
		right: calc(var(--margin) - 46px);
		width: 42px;
		text-align: right;
		font-size: 12px;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--ink-2);
		text-shadow:
			0 0 3px var(--pink-bg),
			0 0 6px var(--pink-bg);
		transition:
			transform var(--move),
			opacity 500ms ease;
	}
	.hidden {
		opacity: 0;
	}
	/* white paper cutouts: a hairline edge and a soft shadow lift them off the wall */
	.fig {
		position: absolute;
		display: block;
		filter: var(--cut);
		transition:
			left var(--move),
			top var(--move),
			width var(--move),
			height var(--move),
			opacity 500ms ease;
	}
	/* the reading, same size as the titles, in the highlight green (as the % in scene 1) */
	.val {
		position: absolute;
		translate: -50% calc(-100% - 6px);
		white-space: nowrap;
		font-size: var(--label);
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		color: var(--green);
		text-shadow:
			0 0 3px var(--pink-bg),
			0 0 6px var(--pink-bg);
		transition:
			left var(--move),
			top var(--move),
			opacity 500ms ease;
	}
	/* build-up (stage): titles flip up like flashcards; readings and the 2019 line flash up */
	.flipcard {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: subgrid;
		transform-origin: 50% 0;
		transform: perspective(500px) rotateX(-90deg);
		opacity: 0;
		transition:
			transform 450ms cubic-bezier(0.3, 1.4, 0.5, 1),
			opacity 200ms ease;
	}
	.flipcard.show {
		transform: none;
		opacity: 1;
		transition-delay: var(--d);
	}
	.flash {
		scale: 0.6;
		opacity: 0;
		transition:
			scale 350ms cubic-bezier(0.3, 1.6, 0.5, 1),
			opacity 200ms ease,
			left var(--move),
			top var(--move);
	}
	.flash.show {
		scale: 1;
		opacity: 1;
		transition-delay: calc(var(--d) + 250ms), calc(var(--d) + 250ms), 0ms, 0ms;
	}
	.flash.show.off,
	.cap.off .flash.show {
		opacity: 0;
	}
	.cap {
		position: absolute;
		display: grid;
		grid-template-columns: auto 1fr;
		column-gap: 6px;
		text-align: left;
		font-size: var(--label);
		line-height: 1.15;
		color: var(--ink);
		transition:
			left var(--move),
			width var(--move),
			opacity 500ms ease;
	}
	/* numbers bold, words medium (reference: the outfit credits in the line-up photo) */
	/* the rank: same colour and weight as the words in the 2019 lines ("in", "since"), at title size */
	.rank {
		font-weight: 500;
		color: var(--ink-2);
		font-variant-numeric: tabular-nums;
	}
	.then {
		grid-column: 2;
		display: flex;
		flex-direction: column;
		margin-top: 4px;
		font-size: 0.88em;
		font-weight: 500;
		color: var(--ink-2);
	}
	.then b {
		font-weight: 700;
		color: var(--ink);
		font-variant-numeric: tabular-nums;
	}
	/* the remote/hybrid laptop: a pink lid, cut out like the figures; it appears once the figure has landed */
	.laptop {
		position: absolute;
		overflow: visible;
		transform-origin: 50% 50%;
		filter: drop-shadow(1px 2px 2px rgba(90, 30, 55, 0.3));
		transition:
			left 1100ms cubic-bezier(0.3, 0, 0.2, 1) var(--d, 0ms),
			top var(--move),
			transform var(--move),
			opacity 400ms ease 500ms;
	}
	.laptop rect {
		fill: var(--pink);
	}
	.laptop circle {
		fill: #fff;
	}
	.laptop.off {
		transition:
			left var(--move),
			top var(--move),
			transform var(--move),
			opacity 200ms ease;
	}
	.title {
		font-weight: 700;
	}
	.off {
		opacity: 0;
	}
	/* phones: small titles, long words may break */
	.lineup.narrow {
		--label: 10px;
	}
	.lineup.narrow .cap {
		hyphens: auto;
		overflow-wrap: anywhere;
	}
	@media (prefers-reduced-motion: reduce) {
		.rule,
		.rl,
		.fig,
		.laptop,
		.val,
		.cap {
			transition: none;
		}
	}
</style>
