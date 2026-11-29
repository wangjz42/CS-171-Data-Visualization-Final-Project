<!--
  TimeGrid: one column per person, one row per 5 minutes of their diary day, colored by what they were doing
  (scene 3). 4 am is at the bottom and the day rises to 4 am the next day at the top. No gutter between columns;
  Group 1 columns come first, then Group 2, with a hairline at the boundary. Drawn on a canvas (266 × 288).
  The grid fills its container exactly; group labels (above) and hour labels (left) sit OUTSIDE the box, so the
  parent can make the grid full bleed (labels off) or inset (labels on) and animate between the two.
  `interactive`: hovering a cell highlights every cell of the same activity in the same group (WFH or non-WFH);
  everything else dims. A label names the activity, says what it covers, gives the group's daily average and a
  plain comparison with the other group (`info`). Groups can be shown as icons (the scene 2a figure; the WFH
  one gets a pink laptop that swipes in from the left). `legend` adds the legend below the box. When `show` turns true the columns
  sweep in from left to right. Renders exactly the props it is given (CLAUDE.md).
-->
<script lang="ts" module>
	export type GridPerson = { group: string; day_type: string; wfh_type: string; slots: string };
	export type GridCategory = { code: string; label: string; color: string; legend?: boolean };
	// icon: a figure image shown above the group (instead of a text label); laptop: a pink laptop swipes in from the
	// left edge of the screen to that figure once the labels are on (as in scene 2a); compare: the group's name in
	// the hover comparison ("… than non-WFH days")
	export type GridGroup = { key: string; label: string; compare: string; icon?: string; laptop?: boolean };
	// per activity (keyed by its color: codes that share a color share one entry, e.g. other travel + everything else)
	// desc: one text, or one per group (keyed like people[].group) when the activity reads differently per group
	export type GridInfo = { label: string; desc: string | Record<string, string>; avg: Record<string, number> };
</script>

<script lang="ts">
	import { untrack } from 'svelte';

	let {
		people,
		categories,
		groups,
		show = true,
		labels = true,
		interactive = false,
		legend = false,
		info = {},
		focus = null,
		focusColor = '#ffffff',
		mute = '#2f2a4a',
		label = ''
	}: {
		people: GridPerson[]; // in column order
		categories: GridCategory[]; // one per slot code; legend lists those with legend !== false
		groups: GridGroup[]; // keys match people[].group, in column order
		show?: boolean;
		labels?: boolean; // group labels + hour labels (outside the box)
		interactive?: boolean; // hover a cell for its details
		legend?: boolean;
		info?: Record<string, GridInfo>; // keyed by category code (the first code of each color)
		focus?: string[] | null; // story beats: these codes in focusColor, every other code in mute (null = normal colors)
		focusColor?: string;
		mute?: string;
		label?: string;
	} = $props();

	const SLOTS = 288;
	let gw = $state(1000);
	let gh = $state(600);
	let canvas: HTMLCanvasElement | undefined = $state();
	let reveal = $state(0); // 0..1 share of columns drawn
	let hover = $state<{ col: number; slot: number; x: number; y: number } | null>(null);

	const cw = $derived(gw / Math.max(1, people.length));
	const color = $derived(new Map(categories.map((c) => [c.code, c.color])));

	// colors actually painted: the category colors, or the focus/mute colors of a story beat; a change of beat
	// cross-fades from the old colors to the new ones (600 ms)
	const target = $derived(
		new Map(categories.map((c) => [c.code, focus ? (focus.includes(c.code) ? focusColor : mute) : c.color]))
	);
	let fromMap = new Map<string, string>();
	let toMap = $state(new Map<string, string>());
	let mix = $state(1);
	let fadeRaf = 0;
	const hexRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
	const blend = (a: string, b: string, t: number) => {
		if (t >= 1 || a === b) return b;
		const x = hexRgb(a);
		const y = hexRgb(b);
		return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`;
	};
	const toHex = (c: string) =>
		c.startsWith('#') ? c : '#' + (c.match(/\d+/g) ?? []).map((v) => (+v).toString(16).padStart(2, '0')).join('');
	$effect(() => {
		const t = target;
		untrack(() => {
			cancelAnimationFrame(fadeRaf);
			const first = toMap.size === 0;
			// start from whatever is on screen now
			fromMap = new Map([...t.keys()].map((k) => [k, toHex(blend(fromMap.get(k) ?? toMap.get(k) ?? t.get(k)!, toMap.get(k) ?? t.get(k)!, mix))]));
			toMap = t;
			if (first || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
				mix = 1;
				return;
			}
			mix = 0;
			const start = performance.now();
			const tick = (now: number) => {
				mix = Math.min(1, (now - start) / 600);
				if (mix < 1) fadeRaf = requestAnimationFrame(tick);
			};
			fadeRaf = requestAnimationFrame(tick);
		});
	});
	const paint = $derived(new Map([...toMap.keys()].map((k) => [k, blend(fromMap.get(k) ?? toMap.get(k)!, toMap.get(k)!, mix)])));
	// codes that share a color count as one activity: map every code to the first code with its color
	const keyOf = $derived.by(() => {
		const first = new Map<string, string>();
		const out = new Map<string, string>();
		for (const c of categories) {
			if (!first.has(c.color)) first.set(c.color, c.code);
			out.set(c.code, first.get(c.color)!);
		}
		return out;
	});
	const spans = $derived(
		groups.map((g) => ({
			...g,
			first: people.findIndex((p) => p.group === g.key),
			n: people.filter((p) => p.group === g.key).length
		}))
	);
	const hours = [0, 4, 8, 12, 16, 20, 24]; // hours after 4 am
	const yOf = (slot: number) => gh - (slot * gh) / SLOTS; // slot 0 (4 am) at the bottom
	const clock = (minAfter4: number) => {
		const t = (240 + minAfter4) % 1440;
		const h = Math.floor(t / 60);
		const mm = t % 60;
		const h12 = h % 12 === 0 ? 12 : h % 12;
		return `${h12}${mm ? `:${String(mm).padStart(2, '0')}` : ''} ${h < 12 ? 'am' : 'pm'}`;
	};

	// the sweep: animate `reveal` towards 1 (show) or straight back to 0
	let raf = 0;
	$effect(() => {
		cancelAnimationFrame(raf);
		if (!show) {
			reveal = 0;
			return;
		}
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			reveal = 1;
			return;
		}
		const start = performance.now() - reveal * 1400;
		const tick = (t: number) => {
			reveal = Math.min(1, (t - start) / 1400);
			if (reveal < 1) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	});

	// draw (runs whenever size, colors, data or reveal change)
	$effect(() => {
		if (!canvas) return;
		const dpr = window.devicePixelRatio || 1;
		const W = Math.max(1, Math.round(gw * dpr));
		const H = Math.max(1, Math.round(gh * dpr));
		if (canvas.width !== W) canvas.width = W;
		if (canvas.height !== H) canvas.height = H;
		const ctx = canvas.getContext('2d')!;
		ctx.clearRect(0, 0, W, H);
		const h0 = hl;
		if (h0) {
			// backdrop for the dimmed cells: dark behind a light activity, light behind a dark one, so the
			// highlighted cells always stand out
			ctx.globalAlpha = 1;
			ctx.fillStyle = luminance(color.get(h0.key) ?? '#888') > 0.3 ? DARK : LIGHT;
			ctx.fillRect(0, 0, Math.round(Math.round(reveal * people.length) * (gw / people.length) * dpr), H);
		}
		const n = people.length;
		const upto = Math.round(reveal * n);
		const h = hl; // highlighted activity + group (hover), or null
		for (let i = 0; i < upto; i++) {
			const s = people[i].slots;
			const inGroup = !h || people[i].group === h.group;
			const x0 = Math.round(((i * gw) / n) * dpr);
			const x1 = Math.round((((i + 1) * gw) / n) * dpr);
			let k = 0;
			while (k < SLOTS) {
				let j = k + 1;
				while (j < SLOTS && paint.get(s[j]) === paint.get(s[k])) j++; // run of the same color
				ctx.fillStyle = paint.get(s[k]) ?? '#ccc';
				ctx.globalAlpha = !h || (inGroup && keyOf.get(s[k]) === h.key) ? 1 : 0.16;
				const yTop = Math.round(yOf(j) * dpr);
				const yBot = Math.round(yOf(k) * dpr);
				ctx.fillRect(x0, yTop, x1 - x0, yBot - yTop);
				k = j;
			}
		}
	});

	function onMove(e: PointerEvent) {
		if (!interactive || reveal < 1) return (hover = null);
		const col = Math.floor(e.offsetX / cw);
		const slot = Math.floor(((gh - e.offsetY) / gh) * SLOTS);
		hover = col >= 0 && col < people.length && slot >= 0 && slot < SLOTS ? { col, slot, x: e.offsetX, y: e.offsetY } : null;
	}
	const hp = $derived(hover ? people[hover.col] : null);
	// only changes when the activity or the group under the pointer changes (so the canvas is not redrawn on every move)
	const hlKey = $derived(hover && hp ? `${hp.group}|${keyOf.get(hp.slots[hover.slot])}` : '');
	const hl = $derived(hlKey ? { group: hlKey.split('|')[0], key: hlKey.split('|')[1] } : null);
	const DARK = '#1f1a2e';
	const LIGHT = '#fdf6f9';
	function luminance(hex: string) {
		const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
		return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
	}
	// "About [20 minutes] more than non-WFH days" (rounded to 5 minutes; 15 minutes past an hour); the amount is
	// returned separately so it can be bold
	function compare(diff: number, other: string) {
		const a = Math.abs(diff);
		if (a < 5) return { pre: `About the same as ${other}`, num: '', post: '' };
		const post = ` ${diff > 0 ? 'more' : 'less'} than ${other}`;
		if (a < 55) return { pre: 'About ', num: `${Math.round(a / 5) * 5} minutes`, post };
		const r = Math.round(a / 15) * 15;
		return { pre: 'About ', num: `${Math.floor(r / 60)} h${r % 60 ? ` ${r % 60} min` : ''}`, post };
	}
	const fmtHM = (min: number) => {
		const r = Math.round(min);
		return r >= 60 ? `${Math.floor(r / 60)} h ${r % 60} min` : `${r} min`;
	};
	const legendCats = $derived(categories.filter((c) => c.legend !== false));
</script>

<div class="tg" class:labels style:--icon={gw < 600 ? '40px' : '58px'} bind:clientWidth={gw} bind:clientHeight={gh}>
	<div class="plot" role="img" aria-label={label}>
		<canvas bind:this={canvas} style:width={`${gw}px`} style:height={`${gh}px`} aria-hidden="true" class:interactive onpointermove={onMove} onpointerleave={() => (hover = null)}></canvas>
		<!-- boundary between the groups (a hairline, not a gutter) -->
		{#each spans.slice(1) as g (g.key)}
			{#if g.first > 0 && reveal * people.length > g.first}
				<i class="divider" style:left={`${g.first * cw - 0.5}px`}></i>
			{/if}
		{/each}

	</div>

	<!-- labels outside the box: groups above, hours on the left -->
	<div class="outside" aria-hidden={!labels}>
		{#each spans as g (g.key)}
			{#if g.first >= 0}
				<div class="glabel" style:left={`${g.first * cw}px`} style:width={`${g.n * cw}px`}>
					{#if g.icon}
						<span class="figbox">
							<img src={g.icon} alt="" />
							{#if g.laptop}
								<!-- the scene 2a laptop, drawn in the figure's own coordinates (figure = 88 units tall) -->
								<svg class="lap" class:in={labels} viewBox="-35.15 -44 70.3 88" aria-hidden="true">
									<rect x="-19" y="12" width="38" height="24" rx="3" />
									<circle cx="0" cy="24" r="2.6" />
									<rect x="-25" y="36" width="50" height="4" rx="2" />
								</svg>
							{/if}
						</span>
						<span class="sr-only">{g.label} ({g.n})</span>
					{:else}
						{g.label} ({g.n})
					{/if}
					<i class="bracket"></i>
				</div>
			{/if}
		{/each}
		{#each hours as h (h)}
			<span class="hour" style:top={`${yOf(h * 12)}px`}>{clock(h * 60)}</span>
		{/each}
	</div>

	{#if hl && info[hl.key]}
		{@const it = info[hl.key]}
		{@const other = groups.find((g) => g.key !== hl.group)}
		<div
			class="tip"
			style:left={`${hover!.x > gw - 420 ? hover!.x - 416 : hover!.x + 16}px`}
			style:top={`${Math.min(hover!.y + 16, gh - 150)}px`}
			role="status"
		>
			<!-- hierarchy as the scene 2b labels: a large bold title, then two styles only: numbers bold ink, words medium grey -->
			<span class="tact"><i style:background={color.get(hl.key)}></i>{it.label}</span>
			<span class="tline">{typeof it.desc === 'string' ? it.desc : (it.desc[hl.group] ?? '')}</span>
			<span class="tline"><b>{fmtHM(it.avg[hl.group])}</b> average</span>
			{#if other && it.avg[other.key] != null}
				{@const c = compare(it.avg[hl.group] - it.avg[other.key], other.compare)}
				<span class="tline">{c.pre}{#if c.num}<b>{c.num}</b>{/if}{c.post}</span>
			{/if}
		</div>
	{/if}

	{#if legend}
		<ul class="legend">
			{#each legendCats as c (c.code)}
				<li><i style:background={c.color}></i>{c.label}</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.tg {
		position: relative;
		width: 100%;
		height: 100%;
	}
	.plot {
		position: absolute;
		inset: 0;
	}
	canvas {
		display: block;
	}
	canvas.interactive {
		cursor: crosshair;
	}
	.outside {
		position: absolute;
		inset: 0;
		pointer-events: none;
		opacity: 0;
		transition: opacity 300ms ease;
	}
	.labels .outside {
		opacity: 1;
		transition: opacity 500ms ease 1500ms; /* after the grid has settled (shrink = 1.8 s) */
	}
	.glabel {
		position: absolute;
		bottom: calc(100% + 10px);
		display: flex;
		justify-content: center;
		text-align: center;
		font-size: 15px;
		color: var(--ink);
		white-space: nowrap;
	}
	/* group icon: the scene 2a cutout figure */
	.figbox {
		position: relative;
		display: block;
		height: var(--icon, 58px);
		aspect-ratio: 242 / 303;
		margin-bottom: 4px;
	}
	.figbox img {
		display: block;
		width: 100%;
		height: 100%;
		filter: drop-shadow(0 1px 1.5px rgba(31, 26, 29, 0.16));
	}
	/* the laptop waits off the left edge of the screen and swipes in after the labels appear */
	.lap {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		transform: translateX(-100vw);
		transition: transform 300ms ease;
	}
	.lap.in {
		transform: none;
		transition: transform 1200ms cubic-bezier(0.25, 0.8, 0.3, 1) 2100ms;
	}
	.lap rect {
		fill: var(--pink);
	}
	.lap circle {
		fill: #fff;
		opacity: 0.7;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}
	.bracket {
		position: absolute;
		left: 0;
		right: 0;
		bottom: -8px;
		height: 6px;
		border: 1.5px solid var(--ink-muted);
		border-bottom: 0;
	}
	.hour {
		position: absolute;
		right: calc(100% + 8px);
		translate: 0 -50%;
		font-size: 12px;
		color: var(--ink-muted);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.divider {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 1px;
		background: var(--page); /* light hairline: reads on the dark sleep / mute fields and on the colors */
		pointer-events: none;
	}
	.tip {
		position: absolute;
		z-index: 2;
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 8px 10px;
		border-radius: 6px;
		background: var(--surface);
		border: 1px solid var(--border);
		box-shadow: 0 4px 14px rgba(31, 26, 29, 0.12);
		font-size: 13px;
		color: var(--ink);
		pointer-events: none;
		white-space: nowrap;
	}
	.tip {
		width: max-content;
		max-width: 400px;
		white-space: normal;
		gap: 4px;
		padding: 12px 16px 14px;
		border-radius: 10px;
	}
	.tact {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-bottom: 4px;
		font-size: 20px;
		font-weight: 700;
		line-height: 1.2;
		color: var(--ink);
	}
	.tact i {
		width: 16px !important;
		height: 16px !important;
		border-radius: 3px !important;
	}
	/* the rest: one size, two styles (numbers bold ink, words medium grey) */
	.tline {
		padding-left: 26px;
		font-size: 15px;
		font-weight: 500;
		line-height: 1.35;
		color: var(--ink-2);
	}
	.tline b {
		font-weight: 700;
		color: var(--ink);
		font-variant-numeric: tabular-nums;
	}
	.tact i,
	.legend i {
		display: inline-block;
		width: 11px;
		height: 11px;
		border-radius: 2px;
		flex: none;
	}
	.legend {
		position: absolute;
		top: calc(100% + 10px);
		left: 0;
		right: 0;
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 4px 14px;
		font-size: 12px;
		color: var(--ink-2);
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: 5px;
	}
</style>
