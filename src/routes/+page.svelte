<!--
  Landing page of the combined story (step 1).
    1a  Title in the middle, an illustration on each side (placeholders for now), and the question
        "Who are you?" with two buttons: New Yorker (Emily's story) or City Planner (JZ's story).
    1b  After a choice, a downward arrow invites the reader to scroll; the chosen story loads below.
  Each story is loaded only when picked (its code and styles), and the choice is kept in the address
  (#new-yorker or #city-planner), so a link can open a story directly. The other button switches stories.
-->
<script lang="ts">
	import { onMount, tick, type Component } from 'svelte';

	type Role = 'new-yorker' | 'city-planner';
	const ROLES: { id: Role; label: string; art: string }[] = [
		{ id: 'new-yorker', label: 'New Yorker', art: 'New Yorker' },
		{ id: 'city-planner', label: 'City Planner', art: 'City Planner' }
	];
	const LOAD: Record<Role, () => Promise<{ default: Component }>> = {
		'new-yorker': () => import('#lib/stories/NewYorkerStory.svelte'),
		'city-planner': () => import('#lib/stories/PlannerStory.svelte')
	};

	// Placeholder copy: edit freely.
	const KICKER = 'A data story about New York City';
	const TITLE = 'How can the flexible work economy improve our lives and cities?';
	const DEK = 'Remote work changed where New Yorkers live and how the city uses its offices.';
	const BYLINE = 'By Emily Yan and JZ Wang';

	let ready = $state(false); // 1a: the question and buttons fade in once the page is interactive
	let role: Role | null = $state(null);
	let Story: Component | null = $state(null);
	let loading = $state(false);
	let storyEl: HTMLElement | undefined = $state();

	async function choose(r: Role) {
		if (r === role && Story) return;
		role = r;
		loading = true;
		history.replaceState(history.state, '', `#${r}`);
		Story = (await LOAD[r]()).default;
		loading = false;
	}

	async function scrollToStory() {
		await tick();
		storyEl?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
	}

	onMount(() => {
		ready = true;
		const h = location.hash.slice(1) as Role;
		if (h in LOAD) choose(h);
	});
</script>

<svelte:head>
	<title>{TITLE}</title>
	<meta name="description" content="A scrolling data story about remote work and New York City, told for a New Yorker or a city planner." />
</svelte:head>

<header class="landing" class:chosen={role !== null}>
	<!-- Left illustration: New Yorker (placeholder) -->
	<figure class="art art-left" class:active={role === 'new-yorker'} aria-hidden="true">
		<div class="art-box">
			<span class="art-tag">Illustration placeholder</span>
			<span class="art-name">New Yorker</span>
		</div>
	</figure>

	<div class="center">
		<p class="kicker">{KICKER}</p>
		<h1>{TITLE}</h1>
		<p class="dek">{DEK}</p>
		<p class="byline">{BYLINE}</p>

		<!-- Step 1a: who are you? -->
		<div class="ask" class:ready>
			<p class="prompt" id="who">Who are you?</p>
			<div class="choices" role="group" aria-labelledby="who">
				{#each ROLES as r (r.id)}
					<button
						type="button"
						class="choice"
						class:picked={role === r.id}
						aria-pressed={role === r.id}
						onclick={() => choose(r.id)}
					>
						{r.label}
					</button>
				{/each}
			</div>
		</div>

		<!-- Step 1b: after a choice, invite the reader to scroll -->
		<button
			type="button"
			class="scroll-cue"
			class:show={role !== null}
			tabindex={role ? 0 : -1}
			aria-hidden={!role}
			onclick={scrollToStory}
		>
			<span>{loading ? 'Loading…' : 'Scroll'}</span>
			<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12 4v15M5 12l7 7 7-7" /></svg>
		</button>
	</div>

	<!-- Right illustration: City Planner (placeholder) -->
	<figure class="art art-right" class:active={role === 'city-planner'} aria-hidden="true">
		<div class="art-box">
			<span class="art-tag">Illustration placeholder</span>
			<span class="art-name">City Planner</span>
		</div>
	</figure>
</header>

<!-- The chosen story; {#key} remounts it cleanly when the reader switches roles -->
<div bind:this={storyEl} class="story-slot">
	{#key Story}
		{#if Story}
			<Story />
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
		grid-template-columns: 1fr minmax(300px, 520px) 1fr;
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

	/* ---- illustrations (placeholders) ---- */
	.art {
		margin: 0;
		padding: 24px;
		display: flex;
	}
	.art-box {
		flex: 1;
		border-radius: 12px;
		border: 1.5px dashed var(--line);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 6px;
		transition:
			background 300ms ease,
			border-color 300ms ease,
			opacity 300ms ease;
	}
	.art-left .art-box {
		background: var(--ny-wash);
		border-color: var(--ny);
	}
	.art-right .art-box {
		background: var(--cp-wash);
		border-color: var(--cp);
	}
	.art-tag {
		font-size: 12px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-2);
	}
	.art-name {
		font-family: var(--serif);
		font-size: 1.6rem;
	}
	/* after a choice, the other side steps back */
	.chosen .art:not(.active) .art-box {
		opacity: 0.35;
	}

	/* ---- center column ---- */
	.center {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		padding: 48px 16px 96px;
		position: relative;
	}
	.kicker {
		margin: 0 0 12px;
		color: var(--ny);
		font-size: 12px;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}
	h1 {
		margin: 0;
		font-family: var(--serif);
		font-weight: 400;
		font-size: clamp(1.9rem, 3.4vw, 2.9rem);
		line-height: 1.08;
		letter-spacing: 0.01em;
		text-transform: uppercase;
		text-wrap: balance;
	}
	.dek {
		margin: 16px 0 0;
		font-family: var(--serif);
		font-style: italic;
		font-size: 1.15rem;
		line-height: 1.35;
		color: var(--ink-2);
		text-wrap: balance;
	}
	.byline {
		margin: 14px 0 0;
		font-size: 13px;
		font-weight: 600;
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
		margin: 0 0 12px;
		font-family: var(--serif);
		font-style: italic;
		font-size: 1.3rem;
	}
	.choices {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 12px;
	}
	.choice {
		font: inherit;
		font-size: 15px;
		font-weight: 600;
		padding: 10px 22px;
		border-radius: 999px;
		border: 1.5px solid var(--ink);
		background: transparent;
		color: var(--ink);
		cursor: pointer;
		transition:
			background 200ms ease,
			color 200ms ease;
	}
	.choice:hover {
		background: color-mix(in srgb, var(--ink) 8%, transparent);
	}
	.choice.picked {
		background: var(--ink);
		color: var(--bg);
	}
	.choice:focus-visible,
	.scroll-cue:focus-visible {
		outline: 2px solid var(--cp);
		outline-offset: 3px;
	}

	/* ---- step 1b ---- */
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
		opacity: 0;
		pointer-events: none;
		transition: opacity 400ms ease;
	}
	.scroll-cue.show {
		opacity: 1;
		pointer-events: auto;
	}
	.scroll-cue svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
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

	/* phones: no room for side illustrations; the title column fills the screen */
	@media (max-width: 760px) {
		.landing {
			grid-template-columns: 1fr;
		}
		.art {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.ask,
		.art-box,
		.scroll-cue {
			transition: none;
		}
		.scroll-cue svg {
			animation: none;
		}
	}
</style>
