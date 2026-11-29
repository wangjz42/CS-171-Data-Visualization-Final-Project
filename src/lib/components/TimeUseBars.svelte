<!--
  TimeUseBars: how a workday's 24 hours are spent, as vertical stacked bars, one per group (scene 3).
  Each bar is 1,440 minutes tall; segments stack from the bottom in the order given. Same-activity segments are
  joined across the gap by a faint band, so a reader can follow each activity from one bar to the other.
  Values print inside a segment when it is tall enough; activity names sit to the right of the last bar.
  Hover a segment (or its band or name) for exact values; the same activity is highlighted in every bar.
  Fills its container; renders exactly the props it is given (CLAUDE.md).
-->
<script lang="ts" module>
	export type TimeSegment = { key: string; label: string; minutes: number; note?: string };
	export type TimeGroup = { key: string; label: string; short: string; sub: string; segments: TimeSegment[] };
	export type Activity = { key: string; label: string; color: string; ink: 'dark' | 'light' };
</script>

<script lang="ts">
	let {
		groups,
		activities,
		show = true,
		label = ''
	}: {
		groups: TimeGroup[];
		activities: Activity[]; // stacking order, bottom to top
		show?: boolean; // false: bars collapsed to the baseline (they grow in when it turns true)
		label?: string;
	} = $props();

	let width = $state(900);
	let height = $state(600);
	let hovered = $state<string | null>(null);
	let tip = $state<{ x: number; y: number; act: string } | null>(null);

	const DAY = 1440;
	const narrow = $derived(width < 640);
	const m = $derived({ top: 64, bottom: 12, left: narrow ? 34 : 52, right: narrow ? 128 : 220 });
	const plotH = $derived(Math.max(100, height - m.top - m.bottom));
	const y = (min: number) => m.top + plotH * (1 - min / DAY);
	// two bars with a band-sized gap between them, centred in the plot
	const bw = $derived(Math.min(150, Math.max(56, (width - m.left - m.right) * 0.24)));
	const gap = $derived(Math.min(220, Math.max(48, (width - m.left - m.right) * 0.3)));
	const x0 = $derived(m.left + Math.max(0, (width - m.left - m.right - (bw * 2 + gap)) / 2));
	const barX = (i: number) => x0 + i * (bw + gap);

	const act = $derived(new Map(activities.map((a) => [a.key, a])));
	const fmtHM = (min: number) => {
		const h = Math.floor(Math.round(min) / 60);
		const mm = Math.round(min) % 60;
		return h ? `${h} h ${mm} min` : `${mm} min`;
	};
	// segment geometry per group: bottom and top in minutes
	const stacks = $derived(
		groups.map((g) => {
			let acc = 0;
			const byKey = new Map(g.segments.map((s) => [s.key, s]));
			return activities.map((a) => {
				const s = byKey.get(a.key)!;
				const lo = acc;
				acc += s.minutes;
				return { ...s, lo, hi: acc };
			});
		})
	);
	// activity names at the middle of each segment in the last bar, nudged apart so they never overlap
	const nameRows = $derived.by(() => {
		const last = stacks[stacks.length - 1] ?? [];
		const want = last.map((s) => (y(s.lo) + y(s.hi)) / 2);
		const pos = [...want];
		const minGap = 30;
		for (let i = 1; i < pos.length; i++) if (pos[i - 1] - pos[i] < minGap) pos[i] = pos[i - 1] - minGap; // bottom → top
		const over = m.top - 6 - pos[pos.length - 1];
		if (over > 0) for (let i = 0; i < pos.length; i++) pos[i] += over;
		return last.map((s, i) => ({ key: s.key, want: want[i], at: pos[i] }));
	});
	const ticks = [0, 4, 8, 12, 16, 20, 24];
	const valueFits = (s: { lo: number; hi: number }) => y(s.lo) - y(s.hi) >= 20;
	const tipAct = $derived(tip ? act.get(tip.act) : undefined);
</script>

<div class="tu" style:--nm={narrow ? '11px' : '14px'} bind:clientWidth={width} bind:clientHeight={height}>
	<svg {width} {height} role="img" aria-label={label}>
		<!-- hour grid: a day is 24 hours -->
		{#each ticks as h (h)}
			<line class="grid" class:base={h === 0} x1={m.left} x2={barX(groups.length - 1) + bw + 8} y1={y(h * 60)} y2={y(h * 60)} />
			<text class="tick" x={m.left - 8} y={y(h * 60)} dy="0.32em" text-anchor="end">{h} h</text>
		{/each}

		<!-- bands joining the same activity across bars -->
		{#each stacks.slice(1) as right, gi (gi)}
			{@const left = stacks[gi]}
			{#each right as s, k (s.key)}
				{@const a = act.get(s.key)!}
				<polygon
					class="band"
					class:dim={hovered && hovered !== s.key}
					class:hot={hovered === s.key}
					class:hide={!show}
					points={`${barX(gi) + bw + 2},${y(left[k].hi)} ${barX(gi + 1) - 2},${y(s.hi)} ${barX(gi + 1) - 2},${y(s.lo)} ${barX(gi) + bw + 2},${y(left[k].lo)}`}
					fill={a.color}
					role="presentation"
					onpointerenter={() => (hovered = s.key)}
					onpointerleave={() => (hovered = null)}
				/>
			{/each}
		{/each}

		<!-- the bars -->
		{#each stacks as segs, gi (gi)}
			<g class="bar" class:grown={show} style:transform-origin={`0 ${y(0)}px`}>
				{#each segs as s, k (s.key)}
					{@const a = act.get(s.key)!}
					{@const h = y(s.lo) - y(s.hi)}
					<rect
						class="seg"
						class:dim={hovered && hovered !== s.key}
						x={barX(gi)}
						y={y(s.hi) + 1}
						width={bw}
						height={Math.max(0, h - 2)}
						rx="4"
						fill={a.color}
						role="presentation"
						onpointerenter={(e) => {
							hovered = s.key;
							tip = { x: e.offsetX, y: e.offsetY, act: s.key };
						}}
						onpointermove={(e) => (tip = { x: e.offsetX, y: e.offsetY, act: s.key })}
						onpointerleave={() => {
							hovered = null;
							tip = null;
						}}
					/>
					{#if valueFits(s)}
						<text class="val" class:light={a.ink === 'light'} class:hide={!show} x={barX(gi) + bw / 2} y={(y(s.lo) + y(s.hi)) / 2} dy="0.35em" text-anchor="middle">
							{Math.round(s.minutes)}
						</text>
					{/if}
				{/each}
			</g>
			<!-- group name above its bar -->
			<text class="gname" x={barX(gi) + bw / 2} y={m.top - 30} text-anchor="middle">{narrow ? groups[gi].short : groups[gi].label}</text>
			{#if !narrow}<text class="gsub" x={barX(gi) + bw / 2} y={m.top - 12} text-anchor="middle">{groups[gi].sub}</text>{/if}
		{/each}

		<!-- activity names (and both values when a segment is too thin to print its own) -->
		{#each nameRows as r (r.key)}
			{@const a = act.get(r.key)!}
			{@const lx = barX(groups.length - 1) + bw + 14}
			{@const vals = stacks.map((st) => st.find((s) => s.key === r.key)!)}
			<g
				class="name"
				class:dim={hovered && hovered !== r.key}
				class:hide={!show}
				role="presentation"
				onpointerenter={() => (hovered = r.key)}
				onpointerleave={() => (hovered = null)}
			>
				<path class="leader" d={`M${lx - 10},${r.want} L${lx - 4},${r.at}`} />
				<rect x={lx} y={r.at - 6} width="12" height="12" rx="3" fill={a.color} />
				<text x={lx + 18} y={r.at} dy="0.35em">
					<tspan class="nm">{a.label}</tspan>
					{#if !narrow && vals.some((v) => !valueFits(v))}
						<tspan class="nv" dx="6">{vals.map((v) => Math.round(v.minutes)).join(' vs ')} min</tspan>
					{/if}
				</text>
			</g>
		{/each}
	</svg>

	{#if tip && tipAct}
		{@const vals = stacks.map((st) => st.find((s) => s.key === tip!.act)!)}
		<div class="tip" style:left={`${tip.x + 14}px`} style:top={`${tip.y + 14}px`} role="status">
			<b>{tipAct.label}</b>
			{#each groups as g, gi (g.key)}
				<span>{g.label}: <b>{fmtHM(vals[gi].minutes)}</b></span>
			{/each}
			{#if vals[0].note}<span class="tnote">{vals[0].note}</span>{/if}
		</div>
	{/if}

	<!-- the same numbers as a table, for screen readers -->
	<table class="sr-only">
		<caption>{label}</caption>
		<thead><tr><th>Activity</th>{#each groups as g (g.key)}<th>{g.label} (min/day)</th>{/each}</tr></thead>
		<tbody>
			{#each activities as a, k (a.key)}
				<tr><th>{a.label}</th>{#each stacks as st, gi (gi)}<td>{Math.round(st[k].minutes)}</td>{/each}</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.tu {
		position: relative;
		width: 100%;
		height: 100%;
	}
	svg {
		display: block;
		overflow: visible;
	}
	.grid {
		stroke: var(--grid);
		stroke-width: 1;
	}
	.grid.base {
		stroke: var(--ink-2);
		stroke-width: 1.5;
	}
	.tick {
		font-size: 12px;
		fill: var(--ink-muted);
		font-variant-numeric: tabular-nums;
	}
	.bar {
		transform: scaleY(0);
		transition: transform 900ms cubic-bezier(0.3, 0, 0.2, 1);
	}
	.bar.grown {
		transform: none;
	}
	.seg,
	.band,
	.name {
		transition: opacity 200ms ease;
		cursor: default;
	}
	.band {
		opacity: 0.22;
		transition:
			opacity 400ms ease 500ms;
	}
	.band.hot {
		opacity: 0.45;
		transition-delay: 0ms;
	}
	.band.dim {
		opacity: 0.08;
		transition-delay: 0ms;
	}
	.seg.dim,
	.name.dim {
		opacity: 0.35;
	}
	.hide {
		opacity: 0 !important;
		transition-delay: 0ms !important;
	}
	.val,
	.name {
		transition: opacity 400ms ease 700ms;
	}
	.val {
		font-size: 13px;
		font-weight: 700;
		fill: var(--ink);
		font-variant-numeric: tabular-nums;
		pointer-events: none;
	}
	.val.light {
		fill: #fff;
	}
	.gname {
		font-size: 15px;
		font-weight: 700;
		fill: var(--ink);
	}
	.gsub {
		font-size: 12px;
		fill: var(--ink-2);
	}
	.leader {
		stroke: var(--ink-muted);
		stroke-width: 1;
		fill: none;
	}
	.nm {
		font-size: 14px;
		font-weight: 600;
		fill: var(--ink);
	}
	.nv {
		font-size: 13px;
		fill: var(--ink-2);
		font-variant-numeric: tabular-nums;
	}
	.tu:has(svg) .nm {
		font-size: var(--nm, 14px);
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
	.tnote {
		color: var(--ink-2);
		font-size: 12px;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}
	@media (prefers-reduced-motion: reduce) {
		.bar,
		.band,
		.val,
		.name {
			transition: none;
		}
	}
</style>
