<!--
  The full scroll story:
    black opening card -> blue chapter card -> subway ridership -> orange chapter card -> office vacancy + rent side by side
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
	import TimeLineChart from './TimeLineChart.svelte';
	import RentIncomeClosing from './RentIncomeClosing.svelte';
	import rentIncome from '#lib/data/rent_income.json';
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
			text: "First, let's look at NYC subway ridership",
			color: 'blue',
			y: cardPos(null, 'introOut'),
			hint: false
		},
		{
			key: 'market',
			text: "Let's then look at the office rental market in NYC",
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
		},
		{
			key: 'residential',
			// Two stages on one card: the question, then it rolls up and the bold title rolls in
			slides: [
				{
					text: 'With so many conversion projects adding residential units to the market, you would expect them to slow down the increase in rent, if not stop it from growing. But is that the case in reality?',
					long: true
				},
				{ text: "Lastly, let's look at the residential rental market in NYC", long: false }
			],
			shift: stepProgress(progress, 'greenShift'),
			color: 'green',
			y: cardPos('greenIn', 'greenOut'),
			hint: false
		},
		{
			// Opening card: last in the list so it sits on top of the blue card at the start
			key: 'opening',
			title: 'How has remote work changed where New\u00a0Yorkers work and live?', // no break inside "New Yorkers"
			text: 'Many white-collar workers now enjoy a flexible work schedule. What has this done to shape our economic behaviors?',
			color: 'black',
			y: cardPos(null, 'openOut'),
			hint: true,
			long: true
		}
	]);
	// the blue card is underneath the opening card until that card scrolls away
	const openingOut = $derived(stepProgress(progress, 'openOut'));

	// Swap charts once the orange card fully covers the screen, so the change is hidden
	const showVacancy = $derived(stepProgress(progress, 'cardHold') > 0);
	const hintOpacity = $derived(1 - Math.min(1, stepProgress(progress, 'openOut') * 4));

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

	// ---- rent vs income (after the map) ---------------------------------------
	// Swapped in for the map once the green card fully covers the screen
	const showRent = $derived(stepProgress(progress, 'greenHold') > 0);
	const incomeIn = $derived(stepProgress(progress, 'incomeAxes'));
	const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	// Zillow rent index: monthly, nominal dollars
	const rentPts = rentIncome.zori.map((d) => {
		const [yy, mm] = d.date.split('-').map(Number);
		return { t: yy * 12 + mm - 1, v: d.v, label: `${MONTHS[mm - 1]} ${yy}` };
	});
	// ACS median household income: one value per year, placed on that year's tick, nominal dollars
	const incomePts = rentIncome.income.map((d) => ({ t: d.year * 12, v: d.v, label: String(d.year) }));
	const pct = (a, b) => `${b >= a ? '+' : ''}${Math.round((b / a - 1) * 100)}%`;
	const rentValid = rentPts.filter((p) => p.v !== null);
	const incValid = incomePts.filter((p) => p.v !== null);
	const rentChange = `${pct(rentValid[0].v, rentValid[rentValid.length - 1].v)} since ${rentValid[0].label}`;
	const incomeChange = `${pct(incValid[0].v, incValid[incValid.length - 1].v)} since ${incValid[0].label}`;

	// ---- closing: percentages fly from the line charts into a lollipop chart ------
	const easeIO = (v) => (v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2);
	const flyRaw = $derived(stepProgress(progress, 'pctFly'));
	const fly = $derived(easeIO(flyRaw));
	const form = $derived(stepProgress(progress, 'lollipopForm'));
	const closingTextK = $derived(easeIO(stepProgress(progress, 'closingText')));
	const chartsFade = $derived(1 - Math.min(1, flyRaw / 0.4)); // line charts fade out early in the flight
	const lolliItems = [
		{
			key: 'zoriLine',
			label: 'Rent',
			sub: `${rentValid[0].label} – ${rentValid[rentValid.length - 1].label}`,
			pct: (rentValid[rentValid.length - 1].v / rentValid[0].v - 1) * 100
		},
		{
			key: 'incomeLine',
			label: 'Household income',
			sub: `${incValid[0].label} – ${incValid[incValid.length - 1].label}`,
			pct: (incValid[incValid.length - 1].v / incValid[0].v - 1) * 100
		}
	];

	// Where each label starts (on the line charts) and lands (on the lollipop chart), in
	// pixels relative to the pinned stage. Measured from the page on every scroll.
	let stage = $state(/** @type {HTMLElement | undefined} */ (undefined));
	let flyFrom = $state(/** @type {Record<string, {x:number,y:number,size:number}>} */ ({}));
	let flyTo = $state(/** @type {Record<string, {x:number,y:number,size:number}>} */ ({}));
	function measure(selector, attr) {
		const out = {};
		if (!stage) return out;
		const s = stage.getBoundingClientRect();
		for (const el of stage.querySelectorAll(selector)) {
			const r = el.getBoundingClientRect();
			out[el.getAttribute(attr)] = {
				x: r.left + r.width / 2 - s.left,
				y: r.top + r.height / 2 - s.top,
				size: parseFloat(getComputedStyle(el).fontSize)
			};
		}
		return out;
	}
	$effect(() => {
		// Both ends stay laid out (the line charts are only hidden, never removed), so the
		// start and landing spots are simply re-measured as the page scrolls or resizes.
		progress;
		viewportH;
		stageW;
		if (showRent) {
			flyFrom = measure('[data-change]', 'data-change');
			flyTo = measure('[data-target]', 'data-target');
		}
	});
	const flying = $derived(flyRaw > 0 && flyRaw < 1);
	const lerp = (a, b, t) => a + (b - a) * t;
	const money = (v) => `$${Math.round(v).toLocaleString('en-US')}`;
	// these two charts have longer source lines, so leave a little more room around the plots
	const pairMaxH = $derived(stacked ? (viewportH - 64) / 2 - 150 : viewportH - 190);
</script>

<svelte:window bind:innerHeight={viewportH} />

<section class="story" bind:this={section} style="height:{length * 100}vh">
	<div class="sticky" bind:this={stage}>
		{#if showRent}
			<div
				class="pair"
				class:stacked
				bind:clientWidth={stageW}
				style="opacity:{chartsFade}; visibility:{chartsFade > 0 ? 'visible' : 'hidden'}"
				inert={flyRaw > 0}
			>
				<div class="panel">
					<TimeLineChart
						points={rentPts}
						title="NYC Rent"
						axisLabel="Typical asking rent per month"
						yStep={1000}
						tick={(v) => (v === 0 ? '$0' : `$${v / 1000}k`)}
						value={money}
						changeLabel={rentChange}
						hideChange={flyRaw > 0}
						source="Source: Zillow Observed Rent Index (ZORI), New York city, all homes plus multifamily, smoothed, monthly. Not adjusted for inflation."
						lineStep="zoriLine"
						{progress}
						maxHeight={pairMaxH}
					/>
				</div>
				<div
					class="panel"
					style="opacity:{incomeIn}; transform:translateY({(1 - incomeIn) * 16}px)"
					inert={incomeIn === 0}
				>
					<TimeLineChart
						points={incomePts}
						title="NYC Median Household Income"
						axisLabel="Median household income per year"
						yStep={25000}
						tick={(v) => (v === 0 ? '$0' : `$${v / 1000}k`)}
						value={money}
						changeLabel={incomeChange}
						hideChange={flyRaw > 0}
						gapLabel="no 2020 data"
						dots
						source="Source: U.S. Census Bureau, American Community Survey 1-year estimates, table B19013, New York city. Each year in that year's dollars, not adjusted for inflation. No 1-year estimates were released for 2020."
						lineStep="incomeLine"
						{progress}
						maxHeight={pairMaxH}
					/>
				</div>
			</div>
		{:else if showMap}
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

		{#if showRent}
			<!-- closing screen sits behind the line charts until the percentages fly over to it -->
			<div class="closing-layer" style="opacity:{flyRaw > 0 ? 1 : 0}" inert={flyRaw === 0}>
				<RentIncomeClosing items={lolliItems} {form} textK={closingTextK} showValues={flyRaw >= 1} />
			</div>
		{/if}

		<!-- the two percentages in flight -->
		{#if flying}
			{#each lolliItems as d}
				{@const a = flyFrom[d.key]}
				{@const b = flyTo[d.key]}
				{#if a && b}
					<span
						class="flyer"
						aria-hidden="true"
						style="left:{lerp(a.x, b.x, fly)}px; top:{lerp(a.y, b.y, fly)}px; font-size:{lerp(a.size, b.size, fly)}px"
					>
						+{Math.round(d.pct)}%
					</span>
				{/if}
			{/each}
		{/if}

		{#each cards as card (card.key)}
			<div
				class="card {card.color}"
				class:opening={card.key === 'opening'}
				style="transform: translateY({card.y}%); visibility: {card.y > -100 && card.y < 100 ? 'visible' : 'hidden'}"
				aria-hidden={card.y !== 0 || (card.key === 'intro' && openingOut === 0)}
			>
				{#if card.title}
					<!-- title + paragraph, left-aligned as one block -->
					<div class="block">
						<p class="title">{card.title}</p>
						<p class="long">{card.text}</p>
					</div>
				{:else if card.slides}
					<!-- slides stacked one screen apart; they roll up 1:1 with the scroll -->
					<div class="slides" style="transform:translateY({-card.shift * 100}%)">
						{#each card.slides as slide, i}
							<div class="slide" style="top:{i * 100}%">
								<p class:long={slide.long}>{slide.text}</p>
							</div>
						{/each}
					</div>
				{:else}
					{#each Array.isArray(card.text) ? card.text : [card.text] as para}
						<p class:long={card.long}>{para}</p>
					{/each}
				{/if}
				{#if card.hint}
					<!-- scroll cue pinned to the bottom; the arrow bobs to invite scrolling -->
					<span class="scroll-cue" style="opacity:{hintOpacity}">
						<span>Scroll</span>
						<span class="arrow" aria-hidden="true">↓</span>
					</span>
				{/if}
			</div>
		{/each}
	</div>
</section>

<style>
	.story {
		position: relative;
	}
	/* Closing screen: lollipop chart + text, filling the pinned stage */
	.closing-layer {
		position: absolute;
		inset: 0;
		box-sizing: border-box;
		padding: 24px;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	/* A percentage label flying from a line chart to the lollipop chart */
	.flyer {
		position: absolute;
		z-index: 5;
		transform: translate(-50%, -50%);
		font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
		font-weight: 700;
		color: #0b0b0b;
		white-space: nowrap;
		pointer-events: none;
	}
	@media (prefers-color-scheme: dark) {
		.flyer {
			color: #f0efec;
		}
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
		overflow: hidden;
		pointer-events: none;
		will-change: transform;
	}
	.card.blue {
		--card: #2a78d6;
	}
	.card.black {
		--card: #000;
	}
	/* deep zoning green, close to Cities: Skylines II high-density residential; white text ~5:1 */
	.card.green {
		--card: #1f7f45;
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
		text-wrap: balance; /* even line lengths, no lone last word */
		margin: 0;
		max-width: 18ch;
		text-align: center;
		color: #fff;
		font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
		font-size: clamp(1.9rem, 5vw, 3.4rem);
		font-weight: 700;
		line-height: 1.25; /* all card titles */
	}
	/* Longer paragraph on the black card: wide (landscape) block, normal reading size, no box */
	/* Multi-stage card: each slide fills the card and rolls up in turn */
	.slides {
		position: absolute;
		inset: 0;
		will-change: transform;
	}
	.slide {
		position: absolute;
		left: 0;
		right: 0;
		height: 100%;
		box-sizing: border-box;
		padding: 24px;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.card p.long + p.long {
		margin-top: -12px; /* the card's 28px flex gap is too loose between paragraphs */
	}
	.card p.long {
		width: 100%;
		max-width: 760px;
		text-align: left;
		text-wrap: pretty; /* lines fill the full width, so the block stays centred */
		font-size: 1.15rem;
		font-weight: 400;
		line-height: 1.6;
	}
	/* Opening card: bold title over a paragraph, left-aligned, block centred on screen */
	.card .block {
		width: 100%;
		max-width: 760px;
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.card p.title {
		max-width: none;
		text-align: left;
		text-wrap: pretty;
		font-size: clamp(1.9rem, 4.6vw, 3.2rem);
	}
	.card .block p.long {
		max-width: none;
		font-size: clamp(1.15rem, 2.4vw, 1.55rem);
		line-height: 1.5;
	}
	/* the green card's question: a little larger, and narrower so the block sits centred */
	.slide p.long {
		max-width: 680px;
		font-size: clamp(1.15rem, 2.4vw, 1.55rem);
		line-height: 1.5;
	}
	@media (max-width: 560px) {
		.card p.long {
			font-size: 1rem;
		}
		.slide p.long,
		.card .block p.long {
			font-size: 1.15rem;
		}
	}
	/* Large bold white (>= 18.7px bold counts as large text, so >= 3:1 passes WCAG AA on both card colors) */
	/* Opening card: black, white title over light grey text */
	.card.opening .block {
		max-width: 960px;
		gap: 0;
	}
	.card.opening p.title {
		max-width: 26ch;
		font-size: clamp(1.9rem, 4vw, 3.3rem); /* line height 1.25, same as the other card titles */
		color: #fff;
	}
	.card.opening .block p.long {
		max-width: 34em;
		margin-top: 32px;
		font-size: clamp(1.1rem, 1.8vw, 1.35rem);
		color: #dcdbd6;
	}
	.scroll-cue {
		position: absolute;
		left: 50%;
		bottom: 28px;
		transform: translateX(-50%);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
		font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
		font-size: 0.8rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: #b9b8b2;
	}
	.scroll-cue .arrow {
		font-size: 1.4rem;
		line-height: 1;
		animation: bob 1.6s ease-in-out infinite;
	}
	@keyframes bob {
		0%,
		100% {
			transform: translateY(0);
			opacity: 1;
		}
		50% {
			transform: translateY(8px);
			opacity: 0.55;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.scroll-cue .arrow {
			animation: none;
		}
	}
	@media (max-width: 560px) {
		.card.opening .block p.long {
			margin-top: 20px;
		}
	}
</style>
