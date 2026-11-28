// Scroll timeline for the whole story (black opening card -> blue card -> subway ridership -> orange card -> office vacancy + rent -> text -> conversion map -> green card -> rent vs income -> lollipop + closing text).
// Every step is measured in screen heights of scrolling, so a pause of 0.5
// always takes half a screen to scroll through, whatever the window size.
// Steps run in this order; change a number to make that step faster or slower.
// Every moment where the screen holds still (pauses, card text, empty axes, finished
// charts) is exactly PAUSE long, so all pauses feel the same.

export const PAUSE = 0.5;

export const STEPS = [
	// --- Opening card (black): the story's question ---
	// The page opens with this card covering the screen; it then scrolls off the top,
	// revealing the blue card underneath.
	{ name: 'openHold', screens: PAUSE }, // "How has remote work changed where New Yorkers work and live?"
	{ name: 'openOut', screens: 1 }, // black card scrolls off the top, blue card underneath

	// --- Blue chapter card ---
	{ name: 'introHold', screens: PAUSE }, // "First, let's look at NYC subway ridership"
	{ name: 'introOut', screens: 1 }, // card scrolls off the top, subway chart underneath

	// --- Subway ridership ---
	{ name: 'axes', screens: PAUSE }, // axes only
	{ name: 'line2019', screens: 1.05 }, // line draws Jan 2019 -> Dec 2019
	{ name: 'pause', screens: PAUSE },
	{ name: 'avg2019', screens: 0.63 }, // 2019 average line draws in
	{ name: 'pause', screens: PAUSE },
	{ name: 'lineRest', screens: 1.89 }, // line draws Jan 2020 -> Dec 2025
	{ name: 'pause', screens: PAUSE },
	{ name: 'avg2025', screens: 0.63 }, // 2025 average line draws in
	{ name: 'highlight', screens: 0.63 }, // gap shaded, "15% less" appears
	{ name: 'subwayEnd', screens: PAUSE }, // pause on the finished chart

	// --- Chapter card transition ---
	// cardIn / cardOut are 1 screen each so the card moves exactly with the scroll,
	// like a normal page section passing over the pinned chart.
	{ name: 'cardIn', screens: 1 }, // orange card scrolls up from the bottom
	{ name: 'cardHold', screens: PAUSE }, // "Let's then look at the office rental market in NYC"
	{ name: 'cardOut', screens: 1 }, // card scrolls off the top, vacancy chart underneath

	// --- Office vacancy (left chart) ---
	{ name: 'vacancyAxes', screens: PAUSE }, // axes only
	{ name: 'vacancyLine', screens: 1.8 }, // line draws left to right
	{ name: 'pause', screens: PAUSE },

	// --- Office rent (right chart) ---
	{ name: 'rentAxes', screens: 0.5 }, // rent chart's axes fade in next to the vacancy chart
	{ name: 'pause', screens: PAUSE },
	{ name: 'rentLine', screens: 1.8 }, // rent line draws left to right
	{ name: 'rentEnd', screens: PAUSE }, // pause on both finished charts

	// --- Black chapter card with the text, then the map ---
	{ name: 'blackIn', screens: 1 }, // black card with the text rolls up over the office charts
	{ name: 'blackHold', screens: PAUSE }, // pause on the text (the map is swapped in behind the card)
	{ name: 'blackOut', screens: 1 }, // card rolls off the top, revealing the map (no bars yet)
	{ name: 'pause', screens: PAUSE },
	{ name: 'barsGrow', screens: 1.5 }, // every bar grows up from its building
	{ name: 'mapEnd', screens: PAUSE }, // pause on the finished map

	// --- Green chapter card: will conversions slow rents? ---
	{ name: 'greenIn', screens: 1 }, // green card rolls up over the map
	{ name: 'greenHold', screens: PAUSE }, // pause on the question (the line charts are swapped in behind it)
	{ name: 'greenShift', screens: 1 }, // the question rolls up and off; the bold title rolls up into place
	{ name: 'greenHold2', screens: PAUSE }, // pause on "Lastly, let's look at the residential rental market in NYC"
	{ name: 'greenOut', screens: 1 }, // card rolls off the top, revealing the rent chart's axes

	// --- Rent (left) and household income (right), not inflation-adjusted ---
	{ name: 'pause', screens: PAUSE }, // rent axes only
	{ name: 'zoriLine', screens: 1.8 }, // monthly rent line draws left to right
	{ name: 'pause', screens: PAUSE },
	{ name: 'incomeAxes', screens: 0.5 }, // income chart's axes fade in next to the rent chart
	{ name: 'pause', screens: PAUSE },
	{ name: 'incomeLine', screens: 1.2 }, // yearly income line draws left to right
	{ name: 'storyEnd', screens: PAUSE }, // pause on both finished charts

	// --- Closing: the two percentages fly into a lollipop chart, text on the right ---
	{ name: 'pctFly', screens: 1.2 }, // charts fade; "+35%" and "+21%" fly down to the lollipop chart
	{ name: 'lollipopForm', screens: 0.8 }, // axis appears and the stems grow up to the landed labels
	{ name: 'closingText', screens: 0.6 }, // closing text slides in on the right
	{ name: 'closingEnd', screens: PAUSE } // pause on the finished closing screen
];

/** Total scroll distance of the story, in screen heights */
export const TOTAL_SCREENS = STEPS.reduce((s, step) => s + step.screens, 0);

/** Start and end of a named step as fractions of overall progress (0-1) */
export function stepRange(name) {
	let start = 0;
	for (const step of STEPS) {
		if (step.name === name) return [start / TOTAL_SCREENS, (start + step.screens) / TOTAL_SCREENS];
		start += step.screens;
	}
	throw new Error(`Unknown story step: ${name}`);
}

/** How far through a named step `progress` is, from 0 (not started) to 1 (done) */
export function stepProgress(progress, name) {
	const [a, b] = stepRange(name);
	return Math.max(0, Math.min(1, (progress - a) / (b - a)));
}
