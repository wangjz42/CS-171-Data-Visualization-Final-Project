<!--
  YearRange: a year axis that is either a read-only progress indicator (step 5a, driven by scroll)
  or a two-handle range the reader can drag (step 5b). The page owns the values: in range mode it
  binds `start` / `end`; this component only reports the reader's choice back.
  Positions come from a d3 point scale; the handles are native range inputs (keyboard accessible).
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

	let width = $state(600);
	const PAD = 18; // room for the handles at both ends
	const x = $derived(
		scalePoint<number>()
			.domain(years)
			.range([PAD, Math.max(PAD + 1, width - PAD)])
	);
	const min = $derived(years[0]);
	const max = $derived(years[years.length - 1]);

	// Keep at least one year between the handles.
	function setStart(v: number) {
		start = Math.min(v, end - 1);
	}
	function setEnd(v: number) {
		end = Math.max(v, start + 1);
	}
</script>

<div class="year-range" class:interactive bind:clientWidth={width}>
	<div class="track" aria-hidden="true">
		<span class="rail"></span>
		<span class="sel" style:left={`${x(start)}px`} style:width={`${(x(end) ?? 0) - (x(start) ?? 0)}px`}></span>
		{#if !interactive}
			<span class="dot" style:left={`${x(end)}px`}></span>
		{:else}
			<span class="knob" style:left={`${x(start)}px`}></span>
			<span class="knob" style:left={`${x(end)}px`}></span>
		{/if}
	</div>

	{#if interactive}
		<input
			type="range"
			{min}
			{max}
			step="1"
			value={start}
			oninput={(e) => setStart(+e.currentTarget.value)}
			aria-label="Start year"
			style:left="0"
			style:width={`${width}px`}
			style:padding={`0 ${PAD - 9}px`}
		/>
		<input
			type="range"
			{min}
			{max}
			step="1"
			value={end}
			oninput={(e) => setEnd(+e.currentTarget.value)}
			aria-label="End year"
			style:left="0"
			style:width={`${width}px`}
			style:padding={`0 ${PAD - 9}px`}
		/>
	{/if}

	<ol class="ticks" aria-hidden={interactive}>
		{#each years as y (y)}
			<li
				style:left={`${x(y)}px`}
				class:on={y === end || (interactive && y === start)}
				class:in={y >= start && y <= end}
			>
				{y}
			</li>
		{/each}
	</ol>
	{#if interactive}
		<p class="hint">Drag the handles to choose the years compared.</p>
	{/if}
</div>

<style>
	.year-range {
		position: relative;
		margin-top: 8px;
		height: 42px;
	}
	.year-range.interactive {
		height: 60px;
	}
	.track {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		height: 18px;
	}
	.rail {
		position: absolute;
		left: 0;
		right: 0;
		top: 8px;
		height: 1px;
		background: var(--axis);
	}
	.sel {
		position: absolute;
		top: 7px;
		height: 3px;
		border-radius: 2px;
		background: var(--green);
		transition:
			left 200ms ease,
			width 200ms ease;
	}
	.dot,
	.knob {
		position: absolute;
		top: 4px;
		width: 10px;
		height: 10px;
		margin-left: -5px;
		border-radius: 50%;
		background: var(--green);
		transition: left 200ms ease;
	}
	.knob {
		top: 1px;
		width: 16px;
		height: 16px;
		margin-left: -8px;
		background: var(--surface);
		border: 3px solid var(--green);
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
	}
	/* Native inputs sit on top of the drawn track: only their thumbs take pointer events. */
	input[type='range'] {
		position: absolute;
		top: 0;
		height: 18px;
		margin: 0;
		box-sizing: border-box;
		background: transparent;
		-webkit-appearance: none;
		appearance: none;
		pointer-events: none;
	}
	input[type='range']::-webkit-slider-runnable-track {
		background: transparent;
		height: 18px;
	}
	input[type='range']::-moz-range-track {
		background: transparent;
		height: 18px;
	}
	input[type='range']::-webkit-slider-thumb {
		-webkit-appearance: none;
		appearance: none;
		pointer-events: auto;
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: transparent;
		cursor: grab;
	}
	input[type='range']::-moz-range-thumb {
		pointer-events: auto;
		width: 18px;
		height: 18px;
		border: 0;
		border-radius: 50%;
		background: transparent;
		cursor: grab;
	}
	input[type='range']:focus-visible {
		outline: none;
	}
	input[type='range']:focus-visible::-webkit-slider-thumb {
		outline: 2px solid var(--green);
		outline-offset: 2px;
	}
	.ticks {
		list-style: none;
		margin: 0;
		padding: 0;
		position: absolute;
		left: 0;
		right: 0;
		top: 20px;
		height: 18px;
		color: var(--ink-muted);
		font-size: 12px;
		font-variant-numeric: tabular-nums;
	}
	.ticks li {
		position: absolute;
		transform: translateX(-50%);
	}
	.ticks li.in {
		color: var(--ink-2);
	}
	.ticks li.on {
		color: var(--ink);
		font-weight: 700;
	}
	.hint {
		position: absolute;
		left: 0;
		top: 40px;
		margin: 0;
		color: var(--ink-muted);
		font-size: 11px;
	}
	@media (prefers-reduced-motion: reduce) {
		.sel,
		.dot,
		.knob {
			transition: none;
		}
	}
</style>
