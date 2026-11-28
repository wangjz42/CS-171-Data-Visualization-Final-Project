<!--
  Landing illustration for the NYC Resident box: a brownstone seen from the street. Some windows show
  someone working from home at a laptop; moving boxes on the sidewalk hint at people moving in and out.
  `lit` (box hovered, focused or chosen): the work-from-home windows light up one after another.
  Colors come from the box: --accent (pink), --wash (box fill) and --ink (line color).
-->
<script>
	/** @type {{ lit?: boolean }} */
	let { lit = false } = $props();

	const COLS = [44, 88, 132]; // window x positions (24 wide)
	const ROWS = [64, 110, 156]; // upper floors (34 tall)
	// [row, col] of windows with someone working at a laptop; the first two are lit from the start
	const HOME = [
		[1, 0],
		[0, 2],
		[0, 1],
		[2, 2],
		[1, 1],
		[2, 0]
	];
	const homeIndex = (r, c) => HOME.findIndex(([hr, hc]) => hr === r && hc === c);
</script>

<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
	<!-- building -->
	<rect class="wall" x="28" y="48" width="144" height="222" />
	<rect class="trim" x="22" y="40" width="156" height="9" rx="1" />
	{#each [30, 46, 62, 78, 94, 110, 126, 142, 158] as x}
		<rect class="trim" x={x} y="49" width="6" height="4" />
	{/each}

	<!-- upper floors: windows (some with someone working from home) -->
	{#each ROWS as y, r}
		{#each COLS as x, c}
			{@const i = homeIndex(r, c)}
			<g class="win" class:on={i >= 0 && (lit || i < 2)} style="--d:{lit ? Math.max(0, i - 2) * 140 : 0}ms">
				<rect class="lintel" x={x - 3} y={y - 6} width="30" height="4" />
				<rect class="pane" x={x} y={y} width="24" height="34" rx="1" />
				{#if i >= 0}
					<g class="who">
						<circle cx={x + 12} cy={y + 15} r="3.6" />
						<path d="M{x + 5} {y + 30} q0 -8 7 -8 q7 0 7 8 z" />
						<rect class="screen" x={x + 7} y={y + 23} width="10" height="6" rx="0.8" />
						<rect x={x + 5} y={y + 29} width="14" height="1.6" />
					</g>
				{/if}
				<rect class="sill" x={x - 2} y={y + 34} width="28" height="3" />
			</g>
		{/each}
	{/each}

	<!-- garden level: windows, door and stoop -->
	<rect class="pane dark" x="44" y="210" width="24" height="28" rx="1" />
	<rect class="pane dark" x="132" y="210" width="24" height="28" rx="1" />
	<path class="door" d="M88 256 V216 a12 12 0 0 1 24 0 V256 z" />
	<circle class="knob" cx="107" cy="238" r="1.4" />
	<rect class="step" x="85" y="256" width="30" height="5" />
	<rect class="step" x="81" y="261" width="38" height="5" />
	<rect class="step" x="77" y="266" width="46" height="4" />

	<!-- moving boxes on the sidewalk -->
	<g class="boxes">
		<rect x="130" y="252" width="24" height="18" />
		<rect x="138" y="238" width="18" height="14" />
		<line x1="130" y1="261" x2="154" y2="261" />
		<line x1="147" y1="238" x2="147" y2="252" />
	</g>

	<!-- street tree and sidewalk -->
	<rect class="trunk" x="12" y="222" width="4" height="48" />
	<circle class="leaves" cx="14" cy="210" r="15" />
	<rect class="curb" x="0" y="270" width="200" height="6" />
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.wall {
		fill: color-mix(in srgb, var(--accent) 22%, var(--wash));
		stroke: var(--ink);
		stroke-opacity: 0.7;
		stroke-width: 1.2;
	}
	.trim,
	.lintel,
	.sill,
	.step,
	.curb {
		fill: color-mix(in srgb, var(--accent) 45%, var(--wash));
		stroke: var(--ink);
		stroke-opacity: 0.7;
		stroke-width: 1;
	}
	.pane {
		fill: color-mix(in srgb, var(--ink) 14%, var(--wash));
		stroke: var(--ink);
		stroke-opacity: 0.7;
		stroke-width: 1.2;
		transition: fill 400ms ease var(--d, 0ms);
	}
	/* a lit window: someone is home, working */
	.win.on .pane {
		fill: color-mix(in srgb, var(--accent) 55%, white);
	}
	.who {
		fill: var(--ink);
		opacity: 0;
		transition: opacity 400ms ease var(--d, 0ms);
	}
	.win.on .who {
		opacity: 0.85;
	}
	.screen {
		fill: #fff;
	}
	.door {
		fill: color-mix(in srgb, var(--accent) 60%, var(--wash));
		stroke: var(--ink);
		stroke-opacity: 0.7;
		stroke-width: 1.2;
	}
	.knob {
		fill: var(--ink);
	}
	.boxes rect {
		fill: color-mix(in srgb, #c89a64 70%, var(--wash)); /* cardboard */
		stroke: var(--ink);
		stroke-opacity: 0.7;
		stroke-width: 1;
	}
	.boxes line {
		stroke: var(--ink);
		stroke-opacity: 0.5;
		stroke-width: 1;
	}
	.trunk {
		fill: var(--ink);
		opacity: 0.6;
	}
	.leaves {
		fill: color-mix(in srgb, var(--accent) 35%, var(--wash));
		stroke: var(--ink);
		stroke-opacity: 0.6;
		stroke-width: 1;
	}
	@media (prefers-reduced-motion: reduce) {
		.pane,
		.who {
			transition: none;
		}
	}
</style>
