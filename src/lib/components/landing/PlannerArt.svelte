<!--
  Landing illustration for the Urban Planner box: one city block seen in a cut-away, on blueprint grid.
  An office tower whose top floors have been converted to homes (curtains, balconies, plants) sits over a
  subway tunnel with a nearly empty train; a crane on the roof shows the conversion is still going on.
  `lit` (box hovered, focused or chosen): two more office floors turn into homes, the homes' windows light
  up, and the train runs through the tunnel.
  Colors come from the box: --accent (blue), --wash (box fill) and --ink (line color).
-->
<script>
	/** @type {{ lit?: boolean }} */
	let { lit = false } = $props();

	const X0 = 62; // tower left
	const W = 76; // tower width
	const FLOOR = 12;
	const HOMES = [60, 72, 84, 96]; // floors already converted (top)
	const CONVERTING = [108, 120]; // floors that turn into homes on hover
	const OFFICES = [132, 144, 156, 168, 180, 192, 204, 216]; // office floors (down to the street at 228)
	const WINDOWS = [66, 84, 102, 120]; // home window x positions
</script>

<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
	<defs>
		<clipPath id="planner-tunnel"><rect x="6" y="244" width="188" height="34" rx="17" /></clipPath>
	</defs>

	<!-- blueprint grid -->
	<g class="grid">
		{#each Array.from({ length: 11 }, (_, i) => i * 20) as v}
			<line x1={v} y1="0" x2={v} y2="300" />
			<line x1="0" y1={v + 10} x2="200" y2={v + 10} />
		{/each}
	</g>

	<!-- neighbours -->
	<rect class="neighbour" x="10" y="150" width="44" height="78" />
	<rect class="neighbour" x="146" y="118" width="46" height="110" />
	{#each [160, 176, 192, 208] as y}
		<line class="faint" x1="10" y1={y} x2="54" y2={y} />
	{/each}
	{#each [130, 146, 162, 178, 194, 210] as y}
		<line class="faint" x1="146" y1={y} x2="192" y2={y} />
	{/each}

	<!-- crane on the roof -->
	<g class="crane">
		<line x1="122" y1="44" x2="122" y2="8" />
		<line x1="86" y1="10" x2="156" y2="10" />
		<line x1="122" y1="8" x2="100" y2="10" />
		<line x1="122" y1="8" x2="150" y2="10" />
		<line class="cable" x1="94" y1="10" x2="94" y2="30" />
		<rect x="89" y="30" width="10" height="6" />
	</g>

	<!-- tower: roof -->
	<rect class="roof" x={X0} y="44" width={W} height="16" />

	<!-- converted floors: homes -->
	{#each HOMES as y, f}
		{@render home(y, f, true)}
	{/each}

	<!-- floors that convert on hover: office glass fades out, homes fade in -->
	{#each CONVERTING as y, f}
		<g class="layer office-layer" class:gone={lit} style="--d:{f * 220}ms">{@render office(y)}</g>
		<g class="layer home-layer" class:shown={lit} style="--d:{f * 220}ms">{@render home(y, f + 4, lit)}</g>
	{/each}

	<!-- office floors (mostly empty glass) -->
	{#each OFFICES as y}
		{@render office(y)}
	{/each}
	<rect class="outline" x={X0} y="44" width={W} height="184" />

	<!-- street, ground and subway tunnel -->
	<rect class="ground" x="0" y="228" width="200" height="64" />
	<line class="street" x1="0" y1="228" x2="200" y2="228" />
	<rect class="tunnel" x="6" y="244" width="188" height="34" rx="17" />
	<g clip-path="url(#planner-tunnel)">
		<g class="train" class:run={lit}>
			{#each [22, 76, 130] as x, car}
				<rect class="car" x={x} y="251" width="50" height="20" rx="5" />
				{#each [0, 1, 2, 3] as k}
					<rect class="car-win" x={x + 5 + k * 11} y="255" width="8" height="7" rx="1" />
				{/each}
				{#if car === 1}
					<!-- one lone rider -->
					<circle class="rider" cx={x + 20} cy="258" r="2" />
					<rect class="rider" x={x + 18} y="260" width="4" height="3" />
				{/if}
			{/each}
		</g>
	</g>
</svg>

{#snippet home(y, f, glow)}
	<rect class="home-wall" x={X0} y={y} width={W} height={FLOOR} />
	{#each WINDOWS as x, k}
		<rect class="home-win" class:on={glow && (f + k) % 3 !== 0} x={x} y={y + 2} width="10" height="7" style="--d:{(f + k) * 60}ms" />
		<path class="curtain" d="M{x} {y + 2} h3 l-3 4 z M{x + 10} {y + 2} h-3 l3 4 z" />
	{/each}
	<line class="rail" x1={X0} y1={y + FLOOR - 1} x2={X0 + W} y2={y + FLOOR - 1} />
	{#each WINDOWS as x, k}
		{#if (f + k) % 2 === 0}<circle class="plant" cx={x + 12} cy={y + FLOOR - 3} r="2" />{/if}
	{/each}
{/snippet}

{#snippet office(y)}
	<rect class="glass" x={X0} y={y} width={W} height={FLOOR} />
	{#each Array.from({ length: 7 }, (_, i) => X0 + 9.5 + i * 9.5) as x}
		<line class="mullion" x1={x} y1={y} x2={x} y2={y + FLOOR} />
	{/each}
	<line class="slab" x1={X0} y1={y + FLOOR} x2={X0 + W} y2={y + FLOOR} />
{/snippet}

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.grid line {
		stroke: var(--accent);
		stroke-opacity: 0.16;
		stroke-width: 0.6;
	}
	.neighbour {
		fill: color-mix(in srgb, var(--accent) 14%, var(--wash));
		stroke: var(--ink);
		stroke-opacity: 0.35;
		stroke-width: 1;
	}
	.faint {
		stroke: var(--ink);
		stroke-opacity: 0.18;
		stroke-width: 0.8;
	}
	.crane line {
		stroke: var(--ink);
		stroke-opacity: 0.75;
		stroke-width: 1.4;
		stroke-linecap: round;
	}
	.crane .cable {
		stroke-width: 0.8;
	}
	.crane rect {
		fill: var(--accent);
	}
	.roof {
		fill: color-mix(in srgb, var(--accent) 40%, var(--wash));
		stroke: var(--ink);
		stroke-opacity: 0.7;
		stroke-width: 1;
	}
	.home-wall {
		fill: color-mix(in srgb, var(--accent) 30%, var(--wash));
	}
	.home-win {
		fill: color-mix(in srgb, var(--ink) 14%, var(--wash));
		stroke: var(--ink);
		stroke-opacity: 0.6;
		stroke-width: 0.8;
		transition: fill 400ms ease var(--d, 0ms);
	}
	.home-win.on {
		fill: color-mix(in srgb, var(--accent) 50%, white);
	}
	.curtain {
		fill: var(--accent);
	}
	.rail {
		stroke: var(--ink);
		stroke-opacity: 0.7;
		stroke-width: 1;
	}
	.plant {
		fill: color-mix(in srgb, #3f9a5c 80%, var(--wash));
	}
	.glass {
		fill: color-mix(in srgb, var(--accent) 8%, var(--wash));
	}
	.mullion {
		stroke: var(--ink);
		stroke-opacity: 0.3;
		stroke-width: 0.7;
	}
	.slab {
		stroke: var(--ink);
		stroke-opacity: 0.55;
		stroke-width: 0.9;
	}
	.outline {
		fill: none;
		stroke: var(--ink);
		stroke-opacity: 0.75;
		stroke-width: 1.2;
	}
	.layer {
		transition: opacity 500ms ease var(--d, 0ms);
	}
	.office-layer.gone,
	.home-layer {
		opacity: 0;
	}
	.home-layer.shown {
		opacity: 1;
	}
	.ground {
		fill: color-mix(in srgb, var(--accent) 10%, var(--wash));
	}
	.street {
		stroke: var(--ink);
		stroke-opacity: 0.75;
		stroke-width: 1.4;
	}
	.tunnel {
		fill: var(--wash);
		stroke: var(--ink);
		stroke-opacity: 0.7;
		stroke-width: 1.2;
	}
	.car {
		fill: var(--accent);
	}
	.car-win {
		fill: color-mix(in srgb, var(--wash) 85%, white);
	}
	.rider {
		fill: var(--ink);
	}
	/* the train runs through the tunnel and comes back round to where it started */
	.train.run {
		animation: run 3.2s linear infinite;
	}
	@keyframes run {
		0% {
			transform: translateX(0);
		}
		50% {
			transform: translateX(200px);
		}
		50.01% {
			transform: translateX(-200px);
		}
		100% {
			transform: translateX(0);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.train.run {
			animation: none;
		}
		.layer,
		.home-win {
			transition: none;
		}
	}
</style>
