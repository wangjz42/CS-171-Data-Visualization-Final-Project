<!--
  Landing page of the combined story (step 1).
    1a  Title in the middle and the question "Who are you?", with arrows pointing to the two boxes on either
        side: pink = NYC Resident (Emily's story), blue = Urban Planner (JZ's story). The boxes are the buttons
        and light up on hover; their illustrations (src/lib/components/landing/) come alive too: windows light
        up in the brownstone, and the office tower converts more floors while the subway train runs.
    1b  Only after a choice, a downward arrow invites the reader to scroll; the chosen story loads below.
  Each story is loaded only when picked (its code and styles), and the choice is kept in the address
  (#nyc-resident or #urban-planner), so a link can open a story directly. The other box switches stories.
-->
<script lang="ts">
	import { onMount, tick, type Component } from 'svelte';
	import { fade } from 'svelte/transition';
	import ResidentArt from '#lib/components/landing/ResidentArt.svelte';
	import PlannerArt from '#lib/components/landing/PlannerArt.svelte';

	type Role = 'nyc-resident' | 'urban-planner';
	// `focus`: shown under the box on hover, keyboard focus, and once chosen
	const ROLES: { id: Role; label: string; focus: string }[] = [
		{
			id: 'nyc-resident',
			label: 'NYC Resident',
			focus: 'Your story will focus on jobs, time and lifestyle.'
		},
		{ id: 'urban-planner', label: 'Urban Planner', focus: 'Your story will focus on macro urban economics.' }
	];
	const LOAD: Record<Role, () => Promise<{ default: Component }>> = {
		'nyc-resident': () => import('#lib/stories/NewYorkerStory.svelte'),
		'urban-planner': () => import('#lib/stories/PlannerStory.svelte')
	};
	// links made before the rename still open the right story
	const OLD_HASH: Record<string, Role> = { 'new-yorker': 'nyc-resident', 'city-planner': 'urban-planner' };

	const KICKER = 'A data story about New York City';
	const TITLE = 'What Happened To Us After Remote Work';

	let ready = $state(false); // 1a: the question and buttons fade in once the page is interactive
	let role: Role | null = $state(null);
	let Story: Component | null = $state(null);
	let loading = $state(false);
	let storyEl: HTMLElement | undefined = $state();
	let hover: Role | null = $state(null); // box under the pointer (or keyboard focus): lights up its arrow
	let reduceMotion = $state(false);

	async function choose(r: Role) {
		if (r === role && Story) return;
		role = r;
		loading = true;
		history.replaceState(history.state, '', `#${r}`);
		Story = (await LOAD[r]()).default;
		loading = false;
	}

	// From the end of either story ("Go to the urban planner's story" / "Go to the NYC resident's story"): back to
	// step 1 with the other role chosen, its story loading below
	function switchStory() {
		window.scrollTo({ top: 0, behavior: 'auto' });
		choose(role === 'urban-planner' ? 'nyc-resident' : 'urban-planner');
	}

	async function scrollToStory() {
		await tick();
		storyEl?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
	}

	onMount(() => {
		ready = true;
		reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const raw = location.hash.slice(1);
		const h = (OLD_HASH[raw] ?? raw) as Role;
		if (h in LOAD) choose(h);
	});
</script>

<svelte:head>
	<title>{TITLE}</title>
	<meta name="description" content="A scrolling data story about remote work and New York City, told for an NYC resident or an urban planner." />
</svelte:head>

<header class="landing" class:chosen={role !== null}>
	<div class="center">
		<p class="kicker">{KICKER}</p>
		<h1>{TITLE}</h1>

		<!-- Step 1a: who are you? The arrows point to the two boxes, which are the choices -->
		<div class="ask" class:ready>
			<p class="prompt" id="who">
				<svg class="point left" class:lit={hover === ROLES[0].id || role === ROLES[0].id} viewBox="0 0 48 16" aria-hidden="true">
					<path d="M46 8H3M9 2L3 8l6 6" />
				</svg>
				<span>Who are you?</span>
				<svg class="point right" class:lit={hover === ROLES[1].id || role === ROLES[1].id} viewBox="0 0 48 16" aria-hidden="true">
					<path d="M2 8h43M39 2l6 6-6 6" />
				</svg>
			</p>
			<p class="sr-only">Pick a box to choose your story.</p>
		</div>
	</div>

	<!-- The two boxes: pink = NYC Resident (left), blue = Urban Planner (right). Clicking one loads its story. -->
	{#each ROLES as r, i (r.id)}
		<button
			type="button"
			class="art {i === 0 ? 'art-left' : 'art-right'}"
			class:active={role === r.id}
			aria-pressed={role === r.id}
			aria-describedby="who"
			onclick={() => choose(r.id)}
			onpointerenter={() => (hover = r.id)}
			onpointerleave={() => (hover = null)}
			onfocus={() => (hover = r.id)}
			onblur={() => (hover = null)}
		>
			<span class="art-box">
				<span class="art-pic">
					{#if i === 0}
						<ResidentArt lit={hover === r.id || role === r.id} />
					{:else}
						<PlannerArt lit={hover === r.id || role === r.id} />
					{/if}
				</span>
				<span class="art-name">{r.label}</span>
				<span class="art-pick">{r.focus}</span>
			</span>
		</button>
	{/each}

	<!-- Step 1b: only after a choice, invite the reader to scroll -->
	{#if role}
		<button type="button" class="scroll-cue" onclick={scrollToStory} transition:fade={{ duration: reduceMotion ? 0 : 400 }}>
			<span>{loading ? 'Loading…' : 'Scroll'}</span>
			<svg viewBox="0 0 16 38" width="16" height="38" aria-hidden="true"><path d="M8 2v33M3.5 29.5 8 35l4.5-5.5" /></svg>
		</button>
	{/if}
</header>

<!-- The chosen story; {#key} remounts it cleanly when the reader switches roles -->
<div bind:this={storyEl} class="story-slot">
	{#key Story}
		{#if Story}
			<Story onswitch={switchStory} />
		{/if}
	{/key}
</div>

<style>
	.landing {
		/* tokens for the landing only; each story keeps its own */
		--bg: #ffffff;
		--ink: #161414;
		--ink-2: #5b5557;
		--muted: #8a8285;
		--line: #d8d2d4;
		--ny: #e46a9e; /* Emily's pink */
		--ny-wash: #f9d6e4;
		--cp: #2a78d6; /* JZ's blue */
		--cp-wash: #d9e7f8;
		--serif: 'Iowan Old Style', 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif;
		--sans: system-ui, -apple-system, 'Segoe UI', sans-serif;

		min-height: 100vh;
		min-height: 100svh;
		display: grid;
		position: relative;
		box-sizing: border-box;
		grid-template-columns: 1fr minmax(300px, 520px) 1fr;
		grid-template-areas: 'left center right';
		background: var(--bg);
		color: var(--ink);
		font-family: var(--sans);
	}
	@media (prefers-color-scheme: dark) {
		.landing {
			--bg: #121011;
			--ink: #f4eff1;
			--ink-2: #c9c0c4;
			--muted: #978d92;
			--line: #3d3538;
			--ny-wash: #3d1a2b;
			--cp: #3987e5;
			--cp-wash: #16263b;
		}
	}

	/* ---- the two choice boxes (illustration placeholders) ---- */
	.art {
		margin: 0;
		padding: 24px;
		display: flex;
		border: 0;
		background: none;
		font: inherit;
		color: inherit;
		text-align: center;
		cursor: pointer;
	}
	.art-left {
		grid-area: left;
		--accent: var(--ny);
		--wash: var(--ny-wash);
	}
	.art-right {
		grid-area: right;
		--accent: var(--cp);
		--wash: var(--cp-wash);
	}
	.art-box {
		flex: 1;
		border-radius: 12px;
		border: 1.5px dashed var(--accent);
		background: var(--wash);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: 28px 12px 24px;
		overflow: hidden;
		transition:
			background 250ms ease,
			border-color 250ms ease,
			box-shadow 250ms ease,
			transform 250ms ease,
			opacity 300ms ease;
	}
	/* the illustration fills the box above the name */
	.art-pic {
		flex: 1;
		min-height: 0;
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 4% 4px;
		box-sizing: border-box;
	}
	.art-name {
		font-family: var(--serif);
		font-size: 1.6rem;
		transition: color 250ms ease;
	}
	.art-pick {
		margin-top: 6px;
		max-width: 24ch;
		min-height: 4.2em; /* room for three lines, so both boxes line up and nothing jumps when it appears */
		font-size: 13px;
		line-height: 1.4;
		font-weight: 600;
		text-wrap: balance;
		color: var(--ink);
		opacity: 0;
		transition: opacity 250ms ease;
	}
	/* hover / keyboard focus: the box lights up and lifts */
	.art:hover .art-box,
	.art:focus-visible .art-box {
		border-style: solid;
		border-width: 2px;
		background: color-mix(in srgb, var(--wash) 70%, var(--accent));
		box-shadow:
			0 0 0 4px color-mix(in srgb, var(--accent) 22%, transparent),
			0 12px 28px -12px color-mix(in srgb, var(--accent) 60%, transparent);
		transform: translateY(-4px);
	}
	/* what the story focuses on: shows as soon as the box is hovered or focused, and stays once chosen */
	.art:hover .art-pick,
	.art:focus-visible .art-pick,
	.art.active .art-pick {
		opacity: 1;
	}
	.art:focus-visible {
		outline: none; /* the box's ring shows focus */
	}
	/* the chosen box stays lit; after a choice, the other side steps back until hovered */
	.art.active .art-box {
		border-style: solid;
		border-width: 2px;
		box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent) 22%, transparent);
	}
	.chosen .art:not(.active):not(:hover):not(:focus-visible) .art-box {
		opacity: 0.4;
	}

	/* ---- center column ---- */
	.center {
		grid-area: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		padding: 48px 16px 96px;
	}
	.kicker {
		margin: 0 0 12px;
		color: var(--ny);
		font-size: 12px;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}
	/* title: italic sans, title case */
	h1 {
		margin: 0;
		font-family: 'Helvetica Neue', Helvetica, Arial, var(--sans);
		font-style: italic;
		font-weight: 500;
		font-size: clamp(2.4rem, 4.4vw, 3.8rem);
		line-height: 1.1;
		letter-spacing: -0.01em;
		text-wrap: balance;
	}

	/* ---- step 1a ---- */
	.ask {
		margin-top: 36px;
		opacity: 0;
		transform: translateY(8px);
		transition:
			opacity 500ms ease 200ms,
			transform 500ms ease 200ms;
	}
	.ask.ready {
		opacity: 1;
		transform: none;
	}
	.prompt {
		margin: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 14px;
		font-family: var(--serif);
		font-style: italic;
		font-size: 1.5rem;
	}
	/* arrows on either side of the question, pointing at the two boxes */
	.point {
		width: 48px;
		height: 16px;
		flex: none;
		fill: none;
		stroke: var(--ink-2);
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition: stroke 250ms ease;
	}
	.point.left {
		animation: nudge-left 1.8s ease-in-out infinite;
	}
	.point.right {
		animation: nudge-right 1.8s ease-in-out infinite;
	}
	.point.left.lit {
		stroke: var(--ny);
	}
	.point.right.lit {
		stroke: var(--cp);
	}
	@keyframes nudge-left {
		0%,
		100% {
			transform: translateX(0);
		}
		50% {
			transform: translateX(-6px);
		}
	}
	@keyframes nudge-right {
		0%,
		100% {
			transform: translateX(0);
		}
		50% {
			transform: translateX(6px);
		}
	}
	.scroll-cue:focus-visible {
		outline: 2px solid var(--cp);
		outline-offset: 3px;
	}

	/* ---- step 1b: shown only after a choice ---- */
	.scroll-cue {
		position: absolute;
		bottom: 28px;
		left: 50%;
		translate: -50% 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		border: 0;
		background: none;
		color: var(--ink-2);
		font: inherit;
		font-size: 13px;
		cursor: pointer;
	}
	.scroll-cue svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.3;
		stroke-linecap: round;
		stroke-linejoin: round;
		animation: nudge 1.6s ease-in-out infinite;
	}
	@keyframes nudge {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(6px);
		}
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
		border: 0;
	}

	/* phones: the boxes sit side by side under the question, and the arrows point down to them */
	@media (max-width: 760px) {
		.landing {
			grid-template-columns: 1fr 1fr;
			grid-template-rows: 1fr auto;
			grid-template-areas:
				'center center'
				'left right';
			padding-bottom: 92px; /* room for the scroll arrow */
		}
		.center {
			padding: 32px 16px 8px;
		}
		.art {
			padding: 8px 8px 0 16px;
			height: 28svh;
		}
		.art-right {
			padding: 8px 16px 0 8px;
		}
		.art-name {
			font-size: 1.25rem;
		}
		.art-box {
			padding: 10px 6px 8px;
			gap: 2px;
		}
		.art-pick {
			margin-top: 0;
			max-width: none;
			min-height: 4.2em; /* three lines in the narrow phone boxes */
			font-size: 11px;
			line-height: 1.35;
		}
		.point.left {
			rotate: -45deg; /* points down-left */
		}
		.point.right {
			rotate: 45deg; /* points down-right */
		}
		.point {
			width: 36px;
		}
		.prompt {
			font-size: 1.3rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.ask,
		.art-box,
		.art-name,
		.art-pick,
		.point {
			transition: none;
		}
		.scroll-cue svg,
		.point.left,
		.point.right {
			animation: none;
		}
		.art:hover .art-box,
		.art:focus-visible .art-box {
			transform: none;
		}
	}
</style>
