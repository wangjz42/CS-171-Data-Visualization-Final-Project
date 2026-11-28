<!--
  The full scroll story:
    blue chapter card -> subway ridership -> orange chapter card -> office vacancy + rent side by side
    -> black card with text on why offices are being converted -> map of conversions (bars grow).
  One pinned (position: sticky) stage holds the charts while the reader scrolls
  through a tall section. Scroll position becomes `progress` (0 -> 1); each
  chart and chapter card read their own steps from #lib/storyTimeline.js.
  Scrolling back up rewinds everything.
-->
<script>
	import SubwayRidershipChart from './SubwayRidershipChart.svelte';
	import QuarterlyAreaChart from './QuarterlyAreaChart.svelte';
	import ConversionMap from './ConversionMap.svelte';
	import vacancyData from '#lib/data/office_vacancy_rate.json';
	import rentData from '#lib/data/office_rent_per_sf.json';
	import { TOTAL_SCREENS, stepProgress } from '#lib/storyTimeline.js';

	// Section = scroll distance of all steps + one screen for the pinned stage
	const length = TOTAL_SCREENS + 1;

	let section = $state(/** @type {HTMLElement | undefined} */ (undefined));
	let viewportH = $state(800);
	let progress = $state(0);

	function update() {
		if (!section) return;
		const rect = section.getBoundingClientRect();
		const scrollable = rect.height - window.innerHeight;
		progress = scrollable > 0 ? Math.max(0, Math.min(1, -rect.top / scrollable)) : 1;
	}

	$effect(() => {
		let frame = 0;
		const onScroll = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(update);
		};
		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	});

	// ---- chapter cards ------------------------------------------------------
	// Linear on purpose: a card moves 1:1 with the scroll, like a page section.
	// Position as % of screen height: 100 = below the screen, 0 = covering it, -100 = above it
	const cardPos = (inStep, outStep) => {
		const out = stepProgress(progress, outStep);
		if (out > 0) return -out * 100;
		return inStep ? (1 - stepProgress(progress, inStep)) * 100 : 0; // no inStep = starts covering
	};
	const cards = $derived([
		{
			key: 'intro',
			text: "First, we'll look at NYC subway ridership",
			color: 'blue',
			y: cardPos(null, 'introOut'),
			hint: true
		},
		{
			key: 'market',
			text: "We'll now look at the office space rental market",
			color: 'orange',
			y: cardPos('cardIn', 'cardOut'),
			hint: false
		},
		{
			key: 'why',
			text:
				'As more people shifted to hybrid work after the pandemic, demand for office space waned. In response, owners across New York City are converting office buildings into housing to match the changing market. The 467-m tax break for office conversions, which took effect on January 15, 2025, has added further incentive, though many of these projects were planned well before it.',
			color: 'black',
			y: cardPos('blackIn', 'blackOut'),
			hint: false,
			long: true
		}
	]);

	// Swap charts once the orange card fully covers the screen, so the change is hidden
	const showVacancy = $derived(stepProgress(progress, 'cardHold') > 0);
	const hintOpacity = $derived(1 - Math.min(1, stepProgress(progress, 'introOut') * 4));

	// ---- office charts ------------------------------------------------------
	// Vacancy sits on the left from the start; the rent chart's space is reserved on the
	// right and its axes fade in after the vacancy line is drawn.
	let stageW = $state(1000);
	const stacked = $derived(stageW < 720); // phones: rent chart goes below vacancy
	// room left for the plots after titles and the source line under each chart
	const officeMaxH = $derived(stacked ? (viewportH - 64) / 2 - 96 : viewportH - 170);
	const rentIn = $derived(stepProgress(progress, 'rentAxes'));

	// Swap the office charts for the map once the black card fully covers the screen
	const showMap = $derived(stepProgress(progress, 'blackHold') > 0);
</script>

<svelte:window bind:innerHeight={viewportH} />

<section class="story" bind:this={section} style="height:{length * 100}vh">
	<div class="sticky">
		{#if showMap}
			<ConversionMap {progress} maxHeight={viewportH - 48} />
		{:else if showVacancy}
			<div class="pair" class:stacked bind:clientWidth={stageW}>
				<div class="panel">
					<QuarterlyAreaChart
						data={vacancyData}
						valueKey="rate"
						title="NYC Office Vacancy Rate"
						axisLabel="Office vacancy rate"
						yStep={0.04}
						tick={(v) => `${Math.round(v * 100)}%`}
						value={(v) => `${(v * 100).toFixed(1)}%`}
						unit="vacant"
						note="As remote work became popular after the pandemic, the office vacancy rate increased."
						source="Source: CoStar. Quarterly office vacancy rate."
						lineStep="vacancyLine"
						{progress}
						maxHeight={officeMaxH}
					/>
				</div>
				<div
					class="panel"
					style="opacity:{rentIn}; transform:translateY({(1 - rentIn) * 16}px)"
					inert={rentIn === 0}
				>
					<QuarterlyAreaChart
						data={rentData}
						valueKey="rent"
						title="NYC Office Rent per Sq Ft"
						axisLabel="Direct rent per sq ft, inflation-adjusted"
						yStep={25}
						tick={(v) => `$${Math.round(v)}`}
						value={(v) => `$${v.toFixed(2)}`}
						unit="per sq ft"
						endSub="per sq ft"
						note="Because of this reduced demand, rent for office space is falling."
						source="Source: CoStar. Quarterly direct rent per sq ft, adjusted for inflation."
						lineStep="rentLine"
						{progress}
						maxHeight={officeMaxH}
					/>
				</div>
			</div>
		{:else if !showVacancy}
			<SubwayRidershipChart {progress} maxHeight={viewportH - 180} />
		{/if}

		{#each cards as card (card.key)}
			<div
				class="card {card.color}"
				style="transform: translateY({card.y}%); visibility: {card.y > -100 && card.y < 100 ? 'visible' : 'hidden'}"
				aria-hidden={card.y !== 0}
			>
				<p class:long={card.long}>{card.text}</p>
				{#if card.hint}
					<span class="hint" style="opacity:{hintOpacity}">Scroll to begin ↓</span>
				{/if}
			</div>
		{/each}
	</div>
</section>

<style>
	.story {
		position: relative;
	}
	/* Office vacancy (left) and rent (right), side by side; stacked on phones */
	.pair {
		display: flex;
		gap: 16px;
		width: 100%;
		max-width: 1280px;
	}
	.pair.stacked {
		flex-direction: column;
		gap: 10px;
	}
	.panel {
		flex: 1 1 0;
		min-width: 0;
		display: flex;
	}
	.sticky {
		position: sticky;
		top: 0;
		height: 100vh;
		height: 100svh;
		overflow: hidden;
		box-sizing: border-box;
		padding: 16px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 12px;
	}
	/* Full-screen chapter cards, in the color of the chart that follows */
	.card {
		--card: #eb6834;
		position: absolute;
		inset: 0;
		z-index: 10;
		display: flex;
		flex-direction: column;
		gap: 28px;
		align-items: center;
		justify-content: center;
		padding: 24px;
		box-sizing: border-box;
		background: var(--card);
		pointer-events: none;
		will-change: transform;
	}
	.card.blue {
		--card: #2a78d6;
	}
	.card.black {
		--card: #000;
	}
	@media (prefers-color-scheme: dark) {
		.card {
			--card: #d95926;
		}
		.card.blue {
			--card: #3987e5;
		}
		.card.black {
			--card: #000;
		}
	}
	.card p {
		margin: 0;
		max-width: 18ch;
		text-align: center;
		color: #fff;
		font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
		font-size: clamp(1.9rem, 5vw, 3.4rem);
		font-weight: 700;
		line-height: 1.15;
	}
	/* Longer paragraph on the black card: wide (landscape) block, normal reading size, no box */
	.card p.long {
		max-width: 760px;
		text-align: left;
		font-size: 1.15rem;
		font-weight: 400;
		line-height: 1.6;
	}
	@media (max-width: 560px) {
		.card p.long {
			font-size: 1rem;
		}
	}
	/* Large bold white (>= 18.7px bold counts as large text, so >= 3:1 passes WCAG AA on both card colors) */
	.hint {
		font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
		font-size: 1.2rem;
		font-weight: 700;
		color: #fff;
	}
</style>
