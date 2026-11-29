<!--
  YearRange: a vertical year axis (2020 at the top) that is either a read-only progress indicator
  (Archive D step 4a, driven by scroll) or a two-handle range the reader can drag (Archive D steps 4b–4c). The page owns
  the values: in range mode it binds `start` / `end`; this component only reports the reader's choice.
  Positions come from a d3 point scale. Handles use pointer events (mouse, pen and touch) and are
  keyboard accessible (role="slider", arrow keys).
-->
<script lang="ts">
	import { scalePoint } from 'd3';

	let {
		years,
		start = $bindable(),
		end = $bindable(),
		interactive = false
	}: {
		years: number[];
		start: number; // first year of the range (change is measured from here)
		end: number; // last year of the range
		interactive?: boolean;
	} = $props();

	let height = $state(300);
	let el: HTMLDivElement | undefined = $state();
	let dragging: 'start' | 'end' | null = $state(null);

	const PAD = 12; // room for the handles at both ends
	const y = $derived(
		scalePoint<number>()
			.domain(years)
			.range([PAD, Math.max(PAD + 1, height - PAD)])
	);
	const min = $derived(years[0]);
	const max = $derived(years[years.length - 1]);
	const yOf = (v: number) => y(v) ?? 0;
	const knobs = $derived([
		{ which: 'start' as const, v: start, name: 'Start year' },
		{ which: 'end' as const, v: end, name: 'End year' }
	]);

	// Keep at least one year between the handles.
	function setStart(v: number) {
		start = Math.max(min, Math.min(v, end - 1));
	}
	function setEnd(v: number) {
		end = Math.min(max, Math.max(v, start + 1));
	}
	function set(which: 'start' | 'end', v: number) {
		if (which === 'start') setStart(v);
		else setEnd(v);
	}

	// Pointer position -> nearest year.
	function yearAt(e: PointerEvent) {
		const py = e.clientY - el!.getBoundingClientRect().top;
		let best = years[0];
		for (const yr of years) if (Math.abs(yOf(yr) - py) < Math.abs(yOf(best) - py)) best = yr;
		return { best, py };
	}

	function grab(which: 'start' | 'end', e: PointerEvent) {
		if (!interactive) return;
		e.preventDefault();
		dragging = which;
		el!.setPointerCapture(e.pointerId);
	}
	// Pressing the rail moves the closer handle there (and keeps dragging it).
	function grabRail(e: PointerEvent) {
		if (!interactive) return;
		const { best, py } = yearAt(e);
		const which = Math.abs(py - yOf(start)) <= Math.abs(py - yOf(end)) ? 'start' : 'end';
		set(which, best);
		grab(which, e);
	}
	function move(e: PointerEvent) {
		if (dragging) set(dragging, yearAt(e).best);
	}
	function release() {
		dragging = null;
	}
	function key(which: 'start' | 'end', e: KeyboardEvent) {
		const v = which === 'start' ? start : end;
		const next =
			e.key === 'ArrowUp' || e.key === 'ArrowLeft'
				? v - 1
				: e.key === 'ArrowDown' || e.key === 'ArrowRight'
					? v + 1
					: e.key === 'Home'
						? min
						: e.key === 'End'
							? max
							: null;
		if (next === null) return;
		e.preventDefault();
		set(which, next);
	}
</script>

<!-- svelte-ignore a11y_no_static_element_interactions (the handles below carry role="slider") -->
<div
	class="year-range"
	class:interactive
	class:dragging={dragging !== null}
	bind:clientHeight={height}
	bind:this={el}
	onpointermove={move}
	onpointerup={release}
	onpointercancel={release}
>
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="rail-hit" onpointerdown={grabRail}><span class="rail"></span></div>
	<span class="sel" style:top={`${yOf(start)}px`} style:height={`${yOf(end) - yOf(start)}px`}></span>

	{#if !interactive}
		<span class="dot" style:top={`${yOf(end)}px`}></span>
	{:else}
		{#each knobs as { which, v, name } (which)}
			<div
				class="knob"
				role="slider"
				tabindex="0"
				aria-label={name}
				aria-orientation="vertical"
				aria-valuemin={min}
				aria-valuemax={max}
				aria-valuenow={v}
				style:top={`${yOf(v)}px`}
				onpointerdown={(e) => grab(which, e)}
				onkeydown={(e) => key(which, e)}
			>
				<span class="knob-dot"></span>
			</div>
		{/each}
	{/if}

	<!-- Year labels left of the rail; the selected years are bold. -->
	<ol class="ticks" aria-hidden="true">
		{#each years as yr (yr)}
			<li style:top={`${yOf(yr)}px`} class:on={yr === end || yr === start} class:in={yr >= start && yr <= end}>
				{yr}
			</li>
		{/each}
	</ol>
	{#if interactive}
		<p class="hint">Drag</p>
	{/if}
</div>

<style>
	.year-range {
		position: relative;
		width: 64px;
		height: min(300px, 36vh);
		touch-action: none; /* dragging on touch screens moves the handles, not the page */
		user-select: none;
		-webkit-user-select: none;
	}
	/* rail sits 12px from the right edge; labels go to its left */
	.rail-hit {
		position: absolute;
		right: 0;
		top: 0;
		bottom: 0;
		width: 24px;
	}
	.interactive .rail-hit {
		cursor: pointer;
	}
	.rail {
		position: absolute;
		left: 11px;
		top: 0;
		bottom: 0;
		width: 1px;
		background: var(--axis);
	}
	.sel {
		position: absolute;
		right: 10px;
		width: 3px;
		border-radius: 2px;
		background: var(--green);
		pointer-events: none;
		transition:
			top 200ms ease,
			height 200ms ease;
	}
	.dot {
		position: absolute;
		right: 7px;
		width: 10px;
		height: 10px;
		margin-top: -5px;
		border-radius: 50%;
		background: var(--green);
		pointer-events: none;
		transition: top 200ms ease;
	}
	/* 32px touch target around a 16px knob */
	.knob {
		position: absolute;
		right: -4px;
		width: 32px;
		height: 32px;
		margin-top: -16px;
		display: grid;
		place-items: center;
		cursor: grab;
		border-radius: 50%;
		transition: top 200ms ease;
	}
	.dragging .knob {
		cursor: grabbing;
		transition: none;
	}
	.knob-dot {
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: var(--surface);
		border: 3px solid var(--green);
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
	}
	.knob:focus-visible {
		outline: none;
	}
	.knob:focus-visible .knob-dot {
		outline: 2px solid var(--green);
		outline-offset: 2px;
	}
	.ticks {
		list-style: none;
		margin: 0;
		padding: 0;
		position: absolute;
		right: 28px;
		top: 0;
		bottom: 0;
		color: var(--ink-muted);
		font-size: 11px;
		font-variant-numeric: tabular-nums;
		pointer-events: none;
	}
	.ticks li {
		position: absolute;
		right: 0;
		transform: translateY(-50%);
		padding: 1px 6px;
		line-height: 1.3;
		border-radius: 999px;
		transition: top 200ms ease;
	}
	.ticks li.in {
		color: var(--ink-2);
	}
	/* selected years: bold ink text */
	.ticks li.on {
		color: var(--ink);
		font-weight: 700;
	}
	.hint {
		position: absolute;
		right: 0;
		top: 100%;
		margin: 6px 0 0;
		color: var(--ink-muted);
		font-size: 11px;
	}
	@media (prefers-reduced-motion: reduce) {
		.sel,
		.dot,
		.knob,
		.ticks li {
			transition: none;
		}
	}
</style>
