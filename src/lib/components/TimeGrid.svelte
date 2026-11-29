<!--
  TimeGrid: one column per person, one row per 5 minutes of their diary day, colored by what they were doing
  (scene 3). 4 am is at the bottom and the day rises to 4 am the next day at the top. No gutter between columns;
  Group 1 columns come first, then Group 2, with a hairline at the boundary. Drawn on a canvas (266 × 288).
  The grid fills its container exactly; group labels (above) and hour labels (left) sit OUTSIDE the box, so the
  parent can make the grid full bleed (labels off) or inset (labels on) and animate between the two.
  `interactive`: hovering a cell highlights every cell of the same activity in the same group (WFH or non-WFH);
  everything else dims. A label names the activity, says what it covers, gives the group's daily average and a
  plain comparison with the other group (`info`). Groups can be shown as icons (the scene 1 figure; the WFH
  one gets a pink laptop that swipes in from the left). `legend` adds the legend below the box. When `show` turns true the columns
  sweep in from left to right.
  People mode (`blocks`): the same columns fly into small multiples about people. One block per trait level (e.g.
  No degree | Bachelor's | Graduate), each with a figure icon and a label on top and two stacked mini grids
  (a quarter of the full height): the WFH-day people of that level on the upper row, the non-WFH-day people on the
  lower row. Every person keeps the same column width everywhere, so bar widths compare head counts; a value is
  printed to the right of each bar. Renders exactly the props it is given (CLAUDE.md).
-->
<script lang="ts" module>
	export type GridPerson = { group: string; day_type: string; wfh_type: string; slots: string; [trait: string]: string };
	export type GridCategory = { code: string; label: string; color: string; legend?: boolean };
	// icon: a figure image shown above the group (instead of a text label); laptop: a pink laptop swipes in from the
	// left edge of the screen to that figure once the labels are on (as in scene 1); compare: the group's name in
	// the hover comparison ("… than non-WFH days")
	export type GridGroup = { key: string; label: string; compare: string; icon?: string; laptop?: boolean };
	// per activity (keyed by its color: codes that share a color share one entry, e.g. other travel + everything else)
	// desc: one text, or one per group (keyed like people[].group) when the activity reads differently per group
	// a run of columns (in display order) with a label under the grid, e.g. { start: 0, n: 76, label: 'Women', value: '54 min' }
	export type GridSegment = { start: number; n: number; label: string; value: string };
	// people mode: one block per trait level; rows: one per group (upper row = groups[0], lower = groups[1])
	export type GridBlock = {
		key: string;
		label: string;
		icon: string;
		note?: string; // the block's secondary insight, under its label (HTML)
		rows: { group: string; members: number[]; value: string }[];
	};
	// people-mode bars: 'grid' = mini grids only; 'outline' = mini grids framed, so their length reads first;
	// 'hollow' = a frame around an empty bar: only the focus activity is drawn, on doerFill for the people who did it
	export type GridBars = 'grid' | 'outline' | 'hollow';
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
		order = null,
		segments = null,
		blocks = null,
		lift = 0,
		bars = 'grid',
		doerFill = null,
		frame = 'var(--ink)',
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
		order?: number[] | null; // display order of the people (indices into people); null = as given. Columns slide to it.
		segments?: GridSegment[] | null; // labelled runs of columns (display positions), shown under the grid
		blocks?: GridBlock[] | null; // people mode (see above); null = the full grid
		bars?: GridBars; // people mode only (see GridBars)
		doerFill?: string | null; // 'hollow': fill behind the people who did the focus activity (null = none)
		frame?: string; // outline color of 'outline' / 'hollow' bars
		lift?: number; // px the people-mode layout may use above the box (the canvas extends that far up)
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

	// column positions in the full grid (from `order`)
	const posTarget = $derived.by(() => {
		const t = new Float64Array(people.length);
		if (order && order.length === people.length) order.forEach((pi, k) => (t[pi] = k));
		else for (let i = 0; i < people.length; i++) t[i] = i;
		return t;
	});
	// who is in a display column of the full grid (for hover)
	const personAt = $derived.by(() => {
		const a = new Array<number>(people.length);
		posTarget.forEach((p, i) => (a[Math.round(p)] = i));
		return a;
	});

	// people mode geometry (Emily's layout, Nov 29): row icons on the left, one column per block; the two rows of mini
	// grids at the top, the block's large icon below them (left-aligned with its bars), its label under the icon
	// phones: values go under each bar instead of to its right
	const PM = $derived(gw < 600 ? { left: 40, valueW: 0, gap: 26, labelH: 32, under: true } : { left: 64, valueW: 84, gap: 12, labelH: 24, under: false });
	const pm = $derived.by(() => {
		if (!blocks?.length) return null;
		const hMini = Math.max(36, gh * 0.105);
		const top = -lift + gh * 0.04;
		const rowY = [top, top + hMini + PM.gap];
		const colW = (gw - PM.left) / blocks.length;
		const most = Math.max(1, ...blocks.flatMap((b) => b.rows.map((r) => r.members.length)));
		const pw = Math.max(0.5, Math.min((colW - PM.valueW - 16) / most, gw / 200));
		// the icon: about two thirds of a column wide, as tall as the space under the bars allows
		const barsBottom = rowY[1] + hMini + (PM.under ? 20 : 0);
		// the icon starts a gap below the bars; as tall as two thirds of a column allows, never past the box
		const iconTop = barsBottom + Math.max(24, (gh + lift) * 0.09);
		// the caption under each icon: the label (bold), then the block's note, if any (about 4 lines)
		const capH = blocks.some((b) => b.note) ? PM.labelH + (PM.under ? 84 : 76) : blocks.some((b) => b.label) ? PM.labelH : 0;
		const iconH = Math.max(40, Math.min(gh * 0.97 - capH - 6 - iconTop, ((colW * 0.65) * 303) / 242));
		const iconW = (iconH * 242) / 303;
		const iconBottom = iconTop + iconH;
		const rowOf = (g: string) => Math.max(0, groups.findIndex((x) => x.key === g));
		return { hMini, rowY, colW, pw, iconTop, iconH, iconW, iconBottom, rowOf };
	});

	// each person's target rectangle [x, y, w, h]: a full-height column in the grid, or a slot in a people block
	const rectTarget = $derived.by(() => {
		const n = people.length;
		const r = new Float64Array(4 * n);
		if (pm && blocks) {
			for (let i = 0; i < n; i++) r.set([-50, gh, 0, 0], 4 * i); // not in any block: fold away
			blocks.forEach((b, bi) => {
				const x0 = PM.left + bi * pm.colW + 8;
				for (const row of b.rows) {
					const y = pm.rowY[pm.rowOf(row.group)];
					row.members.forEach((pi, k) => r.set([x0 + k * pm.pw, y, pm.pw, pm.hMini], 4 * pi));
				}
			});
		} else {
			for (let i = 0; i < n; i++) r.set([posTarget[i] * cw, 0, cw, gh], 4 * i);
		}
		return r;
	});
	// the people-mode overlay (icons, captions, values, frames) shows a settled beat only: it fades out the moment
	// the people start to move and comes back, rebuilt for the new beat, once they have landed (no flash of the next
	// beat's labels over the old layout)
	type Settled = { blocks: GridBlock[]; pm: NonNullable<typeof pm>; bars: GridBars; frame: string };
	let ov = $state<Settled | null>(null);
	let ovOn = $state(false);
	const settle = () => {
		ov = blocks && pm ? { blocks, pm, bars, frame } : null;
		ovOn = !!ov;
	};
	let rectFrom = new Float64Array(0);
	let rectTo = $state(new Float64Array(0));
	let posMix = $state(1);
	let posRaf = 0;
	const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
	const rectNow = (i: number) => {
		const e = ease(posMix);
		const o = 4 * i;
		const f = rectFrom.length === rectTo.length ? rectFrom : rectTo;
		return [0, 1, 2, 3].map((k) => f[o + k] + (rectTo[o + k] - f[o + k]) * e);
	};
	$effect(() => {
		const t = rectTarget;
		untrack(() => {
			cancelAnimationFrame(posRaf);
			const first = rectTo.length !== t.length;
			rectFrom = first ? t : Float64Array.from({ length: t.length }, (_, k) => rectNow(Math.floor(k / 4))[k % 4]);
			rectTo = t;
			// a resize (same layout, new size) snaps instead of animating
			if (first || resized || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
				resized = false;
				posMix = 1;
				settle();
				return;
			}
			posMix = 0;
			ovOn = false;
			const start = performance.now();
			const tick = (now: number) => {
				posMix = Math.min(1, (now - start) / 1000);
				if (posMix < 1) posRaf = requestAnimationFrame(tick);
				else settle();
			};
			posRaf = requestAnimationFrame(tick);
		});
	});
	let resized = false;
	let lastSize = '';
	$effect(() => {
		const k = `${gw}x${gh}`;
		if (lastSize && k !== lastSize) resized = true;
		lastSize = k;
	});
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
		const H = Math.max(1, Math.round((gh + lift) * dpr));
		const OY = Math.round(lift * dpr); // the box's top inside the canvas
		const HG = Math.round(gh * dpr);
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
			ctx.fillRect(0, OY, Math.round(Math.round(reveal * people.length) * (gw / people.length) * dpr), HG);
		}
		const n = people.length;
		const upto = reveal * gw; // the sweep reveals by x
		if (focus && !h0 && !pm) {
			// story beats: paint the revealed area in the mute color first, so columns sliding past each other
			// never open gaps onto the page
			ctx.globalAlpha = 1;
			ctx.fillStyle = mute;
			ctx.fillRect(0, OY, Math.round(upto * dpr), HG);
		}
		const h = hl; // highlighted activity + group (hover), or null
		const hollow = !!pm && bars === 'hollow' && !!focus;
		for (let i = 0; i < n; i++) {
			const [rx, ry, rw, rh] = rectNow(i); // reads posMix, so the canvas redraws while columns move
			if (rw <= 0 || rx >= upto) continue;
			const s = people[i].slots;
			const inGroup = !h || people[i].group === h.group;
			// floor/ceil: neighbours overlap by at most a device pixel instead of leaving hairline gaps
			const x0 = Math.floor(rx * dpr + 1e-6);
			const x1 = Math.max(x0 + 1, Math.ceil((rx + rw) * dpr - 1e-6));
			if (hollow && doerFill && [...s].some((c) => focus!.includes(c))) {
				ctx.globalAlpha = 1;
				ctx.fillStyle = doerFill;
				ctx.fillRect(x0, OY + Math.round(ry * dpr), x1 - x0, Math.round(rh * dpr));
			}
			let k = 0;
			while (k < SLOTS) {
				let j = k + 1;
				while (j < SLOTS && paint.get(s[j]) === paint.get(s[k])) j++; // run of the same color
				if (hollow && !focus!.includes(s[k])) {
					k = j; // hollow bars: only the focus activity is drawn
					continue;
				}
				ctx.fillStyle = paint.get(s[k]) ?? '#ccc';
				ctx.globalAlpha = !h || (inGroup && keyOf.get(s[k]) === h.key) ? 1 : 0.16;
				// slot 0 (4 am) at the bottom of the person's rectangle
				const yTop = OY + Math.round((ry + rh - (j * rh) / SLOTS) * dpr);
				const yBot = OY + Math.round((ry + rh - (k * rh) / SLOTS) * dpr);
				ctx.fillRect(x0, yTop, x1 - x0, yBot - yTop);
				k = j;
			}
		}
	});

	function onMove(e: PointerEvent) {
		if (!interactive || reveal < 1 || pm) return (hover = null);
		const col = Math.floor(e.offsetX / cw);
		const y = e.offsetY - lift;
		const slot = Math.floor(((gh - y) / gh) * SLOTS);
		hover = col >= 0 && col < people.length && slot >= 0 && slot < SLOTS ? { col, slot, x: e.offsetX, y } : null;
	}
	const hp = $derived(hover ? people[personAt[hover.col] ?? hover.col] : null);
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
		return r >= 60 ? `${Math.floor(r / 60)} h${r % 60 ? ` ${r % 60} min` : ''}` : `${r} min`;
	};
	const legendCats = $derived(categories.filter((c) => c.legend !== false));
</script>

<div class="tg" class:labels style:--icon={gw < 600 ? '40px' : '58px'} bind:clientWidth={gw} bind:clientHeight={gh}>
	<div class="plot" role="img" aria-label={label}>
		<canvas bind:this={canvas} style:width={`${gw}px`} style:height={`${gh + lift}px`} style:margin-top={`${-lift}px`} aria-hidden="true" class:interactive onpointermove={onMove} onpointerleave={() => (hover = null)}></canvas>
		<!-- boundary between the groups (a hairline, not a gutter) -->
		{#each spans.slice(1) as g (g.key)}
			{#if g.first > 0 && reveal * people.length > g.first && !blocks && posMix >= 1}
				<i class="divider" style:left={`${g.first * cw - 0.5}px`}></i>
			{/if}
		{/each}
		<!-- people mode: block icons + labels, row icons, a value right of each bar -->
		{#if ov}
			<div class="pmode" class:on={ovOn}>
				<!-- row marks: the pink laptop on the WFH row only (Emily, Nov 29) -->
				{#each groups as g, gi (g.key)}
					<span class="rowicon" style:top={`${ov.pm.rowY[gi] + ov.pm.hMini / 2}px`}>
						{#if g.laptop}
							<svg class="rowlap" viewBox="-27 10 54 32" aria-hidden="true">
								<rect x="-19" y="12" width="38" height="24" rx="3" />
								<circle cx="0" cy="24" r="2.6" />
								<rect x="-25" y="36" width="50" height="4" rx="2" />
							</svg>
						{/if}
						<span class="sr-only">{g.label}</span>
					</span>
				{/each}
				{#each ov.blocks as b, bi (b.key)}
					{@const x0 = PM.left + bi * ov.pm.colW + 8}
					<span class="bicon" style:left={`${x0}px`} style:height={`${ov.pm.iconH}px`} style:top={`${ov.pm.iconTop}px`}>
						<img src={b.icon} alt="" />
					</span>
					<!-- caption: left-aligned with the icon; label bold, the note justified (last line left) -->
					{#if b.label || b.note}
						<div class="bcap" style:left={`${x0}px`} style:width={`${PM.under ? ov.pm.colW - 12 : Math.min(ov.pm.colW - 24, Math.max(ov.pm.iconW, 230))}px`} style:top={`${ov.pm.iconBottom + 6}px`}>
							{#if b.label}<b>{b.label}</b>{/if}
							{#if b.note}<p>{@html b.note}</p>{/if}
						</div>
					{/if}
					{#each b.rows as row (row.group)}
						{#if ov.bars !== 'grid' && row.members.length}
							<i
								class="bframe"
								style:left={`${x0 - 1}px`}
								style:top={`${ov.pm.rowY[ov.pm.rowOf(row.group)] - 1}px`}
								style:width={`${row.members.length * ov.pm.pw + 2}px`}
								style:height={`${ov.pm.hMini + 2}px`}
								style:--frame={ov.frame}
							></i>
						{/if}
						{#if row.value}
							<b
								class="bval"
								class:under={PM.under}
								style:left={`${x0 + (PM.under ? 0 : row.members.length * ov.pm.pw + (ov.bars === 'grid' ? 8 : 12))}px`}
								style:top={`${ov.pm.rowY[ov.pm.rowOf(row.group)] + (PM.under ? ov.pm.hMini + 3 : ov.pm.hMini / 2)}px`}>{row.value}</b
							>
						{/if}
					{/each}
				{/each}
			</div>
		{/if}
		<!-- labelled runs of columns (story beats that re-sort the grid) -->
		<div class="segs" class:on={!!segments && posMix >= 1}>
			{#each segments ?? [] as sg (sg.start + sg.label)}
				{#if sg.start > 0 && !spans.some((g) => g.first === sg.start)}
					<i class="segline" style:left={`${sg.start * cw - 0.5}px`}></i>
				{/if}
				<span class="seglabel" style:left={`${sg.start * cw}px`} style:width={`${sg.n * cw}px`}>
					<span>{sg.label}</span><b>{sg.value}</b>
				</span>
			{/each}
		</div>

	</div>

	<!-- labels outside the box: groups above, hours on the left -->
	<div class="outside" class:pmhide={!!blocks} aria-hidden={!labels || !!blocks}>
		{#each spans as g (g.key)}
			{#if g.first >= 0}
				<div class="glabel" style:left={`${g.first * cw}px`} style:width={`${g.n * cw}px`}>
					{#if g.icon}
						<span class="figbox">
							<img src={g.icon} alt="" />
							{#if g.laptop}
								<!-- the scene 1 laptop, drawn in the figure's own coordinates (figure = 88 units tall) -->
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
			<!-- hierarchy as the scene 2 labels: a large bold title, then two styles only: numbers bold ink, words medium grey -->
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
	.labels .outside.pmhide {
		opacity: 0;
		transition: opacity 300ms ease;
	}
	/* people mode */
	.pmode {
		position: absolute;
		inset: 0;
		pointer-events: none;
		opacity: 0;
		transition: opacity 250ms ease;
	}
	.pmode.on {
		opacity: 1;
		transition: opacity 450ms ease 100ms;
	}
	.rowicon {
		position: absolute;
		left: 8px;
		translate: 0 -50%;
	}
	.rowlap {
		display: block;
		width: 40px;
	}
	.rowlap rect {
		fill: var(--pink);
	}
	.rowlap circle {
		fill: #fff;
	}
	.bframe {
		position: absolute;
		box-sizing: border-box;
		border: 1px solid var(--frame);
	}
	.bval.under {
		translate: 0 0;
		font-size: 12px;
	}
	@media (max-width: 760px) {
		.rowicon {
			left: 0;
		}
		.rowlap {
			width: 30px;
		}
		.bcap {
			font-size: 12px;
		}
	}
	/* the demographic icon (placeholder figure for now; to be replaced by images per level) */
	.bicon {
		position: absolute;
		aspect-ratio: 242 / 303;
	}
	.bicon img {
		display: block;
		width: 100%;
		height: 100%;
		filter: drop-shadow(0 1px 1.5px rgba(31, 26, 29, 0.16));
	}
	.bcap {
		position: absolute;
		font-size: 14px;
		line-height: 1.3;
		color: var(--ink);
	}
	.bcap b {
		display: block;
		font-size: 1.1em;
		font-weight: 700;
	}
	.bcap p {
		margin: 2px 0 0;
		color: var(--ink-2);
	}
	.bval {
		position: absolute;
		translate: 0 -50%;
		font-size: 14px;
		font-weight: 700;
		color: var(--ink);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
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
	/* group icon: the scene 1 cutout figure */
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
	.segs {
		position: absolute;
		inset: 0;
		pointer-events: none;
		opacity: 0;
		transition: opacity 250ms ease;
	}
	.segs.on {
		opacity: 1;
		transition: opacity 400ms ease 150ms;
	}
	.segline {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 1px;
		background: var(--page);
		opacity: 0.7;
	}
	/* under the grid, as the scene 2 labels: words medium grey, number bold ink */
	.seglabel {
		position: absolute;
		top: calc(100% + 5px);
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		font-size: 12.5px;
		font-weight: 500;
		line-height: 1.15;
		color: var(--ink-2);
		overflow-wrap: anywhere;
	}
	.seglabel b {
		white-space: nowrap;
		font-weight: 700;
		color: var(--ink);
		font-variant-numeric: tabular-nums;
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
