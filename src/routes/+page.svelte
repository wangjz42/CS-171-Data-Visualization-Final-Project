<!--
  Scrollytelling page. Rules: see CLAUDE.md. Scene plan + narration: see STORYBOARD.md.
  Narration below is DRAFT text from STORYBOARD.md and is awaiting review.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { csv } from 'd3';
	import LineChart, { type Row } from '#lib/components/LineChart.svelte';

	const QUESTION = 'How can the flexible work economy improve our lives and cities?';
	const CITY = 'New York, NY';

	// ---- Data (loaded in the browser with d3.csv) ------------------------------
	let data: Row[] = $state([]);
	let loadError = $state('');

	// ---- Scene state -----------------------------------------------------------
	// One owner: only Scrollama's onStepEnter sets `step`.
	let step = $state(0);
	// Separate progress value (0..1) through the drawing step, from onStepProgress.
	let progress = $state(0);

	// Step plan (mirrors STORYBOARD.md scene 2). Each later step changes ONE thing.
	const DRAW_STEP = 1; // step 2b: scrolling draws 2019 → 2026

	// Everything the chart shows is derived from `step` (and `progress` for the drawing step).
	// Per-step settings (index = step). Same measure and no highlighted year in steps 2a/2b.
	const MEASURE_BY_STEP = ['Percent', 'Percent'];
	const HIGHLIGHT_BY_STEP: (number | null)[] = [null, null];
	const measure = $derived(MEASURE_BY_STEP[step] ?? 'Percent');
	const xDomain = $derived<[Date, Date]>(
		data.length ? [data[0].date, data[data.length - 1].date] : [new Date(Date.UTC(2019, 0, 1)), new Date(Date.UTC(2026, 7, 1))]
	);
	const highlightedYear = $derived(HIGHLIGHT_BY_STEP[step] ?? null);
	// Finish drawing at 80% of the step so the full line is visible before the text leaves.
	const drawProgress = $derived(
		step < DRAW_STEP ? 0 : step > DRAW_STEP ? 1 : Math.min(1, progress / 0.8)
	);

	onMount(() => {
		let scroller: { setup: Function; resize: () => void; destroy: () => void } | undefined;
		let cancelled = false;

		const onResize = () => scroller?.resize();

		(async () => {
			try {
				const rows = await csv('/top10_remote_cities_2019_2026.csv', (d) =>
					d.City === CITY
						? { date: new Date(`${d.Date}T00:00:00Z`), Percent: +d.Percent!, Percent_3MA: +d.Percent_3MA!, N: +d.N! }
						: null
				);
				if (cancelled) return;
				data = rows.sort((a, b) => a.date.getTime() - b.date.getTime());
			} catch (e) {
				loadError = 'Could not load top10_remote_cities_2019_2026.csv from static/.';
				console.error(e);
				return;
			}

			// Scrollama is browser-only: import and call it inside onMount.
			const { default: scrollama } = await import('scrollama');
			if (cancelled) return;
			scroller = scrollama();
			scroller
				.setup({ step: '.scrolly .step', offset: 0.5, progress: true })
				.onStepEnter(({ index }: { index: number }) => {
					step = index;
				})
				.onStepProgress(({ index, progress: p }: { index: number; progress: number }) => {
					if (index === DRAW_STEP) progress = p;
				})
				.onStepExit(({ index, direction }: { index: number; direction: 'up' | 'down' }) => {
					// Snap the drawing to its end state if the reader scrolls quickly past it.
					if (index === DRAW_STEP) progress = direction === 'down' ? 1 : 0;
				});
			window.addEventListener('resize', onResize);
		})();

		return () => {
			cancelled = true;
			window.removeEventListener('resize', onResize);
			scroller?.destroy();
		};
	});
</script>

<svelte:head>
	<title>{QUESTION}</title>
	<meta name="description" content="A scrolling data story about remote work and New York City." />
</svelte:head>

<!-- Scene 0: Title page ------------------------------------------------------->
<header class="title-page">
	<div class="title-inner">
		<p class="kicker">A data story about New York City</p>
		<h1>{QUESTION}</h1>
		<p class="subtitle">
			Remote work is part of everyday life in New York. How does it change our lives and our city?
		</p>
	</div>
	<!-- Title animation: scroll to activate and scroll past. TBD (design later). -->
	<div class="title-animation" aria-hidden="true"></div>
	<p class="scroll-cue" aria-hidden="true"><span>Scroll</span><span class="arrow">↓</span></p>
</header>

<!-- Scene 2: Rising action: remote work stayed after COVID --------------------->
<section class="scrolly" aria-label="Remote and hybrid job ads in New York City, 2019 to 2026">
	<div class="graphic">
		<div class="graphic-inner">
			<div class="graphic-head">
				<p class="graphic-title">New York City: share of new job ads offering hybrid or remote work</p>
				<p class="graphic-sub">
					Monthly, % of new job ads · Jan 2019 – Aug 2026 · Offers in job ads, not a count of remote workers
				</p>
			</div>
			<div class="graphic-chart">
				{#if loadError}
					<p class="status">{loadError}</p>
				{:else if data.length}
					<LineChart
						{data}
						{measure}
						{xDomain}
						{highlightedYear}
						progress={drawProgress}
						label="New York City"
					/>
				{:else}
					<p class="status">Loading data…</p>
				{/if}
			</div>
		</div>
	</div>

	<div class="steps">
		<!-- Step 2a: establish the graphic -->
		<div class="step" class:active={step === 0}>
			<div class="card">
				<h2>What this line measures</h2>
				<p>
					The share of new NYC job ads that offer hybrid or fully remote work. In 2019, it stayed between 3.8%
					and 5.0%.
				</p>
			</div>
		</div>

		<!-- Step 2b: scrolling draws 2019 → 2026 -->
		<div class="step" class:active={step === 1}>
			<div class="card">
				<h2>The rise of remote work</h2>
				<p>
					By April 2020, the share had jumped to 11.1%. Since 2022 it has stayed above 15%, and in August 2026
					it was 20.6%: about one in five job ads.
				</p>
			</div>
		</div>
	</div>
</section>

<footer class="sources">
	<p>
		Data: share of new job ads explicitly offering hybrid or fully remote work, from Hansen, Lambert, Bloom,
		Davis, Sadun &amp; Taska, “Remote Work across Jobs, Companies, and Space” (2023), data compiled 28 Sep
		2026. File: <code>top10_remote_cities_2019_2026.csv</code>, New York, NY.
	</p>
</footer>

<style>
	/* ---- Title page (precedent: Dropbox "State of Work") ---------------------- */
	.title-page {
		position: relative;
		min-height: 100vh;
		min-height: 100svh;
		display: grid;
		align-content: center;
		padding: 72px 24px 96px;
		background: var(--pink-bg); /* step 0: pink */
	}
	.title-inner {
		max-width: 1080px;
		margin: 0 auto;
		width: 100%;
	}
	.kicker {
		color: var(--green);
		font-weight: 600;
		font-size: 0.9rem;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		margin-bottom: 20px;
	}
	h1 {
		font-size: clamp(2rem, 4.8vw, 3.75rem);
		font-weight: 700;
		line-height: 1.1;
		letter-spacing: -0.015em;
		max-width: 20ch;
		color: var(--ink);
	}
	.subtitle {
		margin-top: 28px;
		max-width: 52ch;
		font-size: clamp(1.05rem, 1.6vw, 1.3rem);
		color: var(--ink-2);
	}
	.title-animation {
		/* placeholder for the scroll-activated title animation (TBD) */
		display: none;
	}
	.scroll-cue {
		position: absolute;
		left: 50%;
		bottom: 28px;
		transform: translateX(-50%);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		color: var(--ink-2);
		font-size: 0.8rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.arrow {
		font-size: 1.2rem;
		animation: nudge 1.8s ease-in-out infinite;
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
	@media (prefers-reduced-motion: reduce) {
		.arrow {
			animation: none;
		}
	}

	/* ---- Scrollytelling ------------------------------------------------------ */
	.scrolly {
		position: relative;
	}
	.graphic {
		position: sticky;
		top: 0;
		height: 100vh;
		height: 100svh;
		width: 100%;
	}
	.graphic-inner {
		height: 100%;
		max-width: 1280px;
		margin: 0 auto;
		/* chart on the left; the right column is reserved for the sticky text cards */
		padding: 48px calc(min(34%, 400px) + 64px) 32px 32px;
		display: flex;
		flex-direction: column;
	}
	.graphic-title {
		font-weight: 700;
		font-size: 1.05rem;
	}
	.graphic-sub {
		color: var(--ink-2);
		font-size: 0.875rem;
		margin-top: 2px;
	}
	.graphic-chart {
		flex: 1;
		min-height: 0;
		margin-top: 16px;
	}
	.status {
		color: var(--ink-muted);
	}
	.steps {
		position: relative;
		margin-top: -100vh;
		margin-top: -100svh;
		padding: 30vh 0 70vh; /* bottom spacer keeps the graphic pinned until drawing finishes */
		pointer-events: none;
		max-width: 1280px;
		margin-left: auto;
		margin-right: auto;
	}
	.step {
		min-height: 90vh;
		display: flex;
		justify-content: flex-end; /* text column on the right */
		align-items: flex-start;
		padding: 0 32px 30vh; /* bottom padding: a card un-sticks before the next one arrives */
	}
	.card {
		pointer-events: auto;
		width: min(34%, 400px);
		/* sticky: the card holds still beside the chart while its step scrolls through */
		position: sticky;
		top: 32vh;
		background: var(--surface);
		border: 1px solid var(--border);
		border-left: 4px solid var(--border);
		border-radius: 12px;
		padding: 20px 22px;
		box-shadow: 0 6px 24px rgba(0, 0, 0, 0.06);
		transition: border-color 250ms ease;
	}
	.step.active .card {
		border-left-color: var(--green); /* green = highlight */
	}
	/* inactive steps: fade the text, keep the card background solid so it never shows through */
	.card > :global(*) {
		opacity: 0.35;
		transition: opacity 250ms ease;
	}
	.step.active .card > :global(*) {
		opacity: 1;
	}
	.card h2 {
		font-size: 1.25rem;
		font-weight: 700;
		margin-bottom: 8px;
	}
	.card p:last-child {
		color: var(--ink-2);
	}

	@media (max-width: 760px) {
		.graphic-inner {
			padding: 20px 16px 16px;
		}
		.graphic-chart {
			flex: none;
			height: 44svh; /* chart stays in the top part of the screen; cards use the bottom */
		}
		.step {
			padding: 0 16px;
			align-items: flex-end;
		}
		.card {
			width: 100%;
			/* card pins to the bottom of the screen while its step scrolls through */
			position: sticky;
			top: auto;
			bottom: 3svh;
			padding: 14px 16px;
			font-size: 0.9rem;
			background: var(--surface);
		}
		.card h2 {
			font-size: 1.05rem;
		}
	}

	.sources {
		max-width: 1080px;
		margin: 0 auto;
		padding: 32px 24px 64px;
		color: var(--ink-muted);
		font-size: 0.8125rem;
		border-top: 1px solid var(--grid);
	}
</style>
