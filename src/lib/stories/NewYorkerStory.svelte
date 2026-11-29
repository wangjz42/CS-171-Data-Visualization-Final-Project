<!--
  New Yorker story (Emily): the scrollytelling page, now a component loaded by the landing page
  (src/routes/+page.svelte) when the reader picks "New Yorker". Rules: see CLAUDE.md. Scene plan + narration: see STORYBOARD.md.
  Narration below is DRAFT text from STORYBOARD.md and is awaiting review.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	// Emily's styles; every element rule is scoped to .ny-story (see app.css) so they don't reach the other story.
	import '../../app.css';
	import { csv, json, scaleDiverging, interpolatePiYG } from 'd3';
	import { feature, merge } from 'topojson-client';
	import type { Topology, GeometryCollection } from 'topojson-specification';
	import type { Feature, Geometry } from 'geojson';
	import { type Row } from '#lib/components/LineChart.svelte';
	import OccLineup, { type OccFigure } from '#lib/components/OccLineup.svelte';
	import SceneQuestion from '#lib/components/SceneQuestion.svelte';
	import TimeGrid, { type GridPerson, type GridCategory, type GridInfo, type GridBlock, type GridBars } from '#lib/components/TimeGrid.svelte';
	import CsaMap from '#lib/components/CsaMap.svelte';
	import RegionShapes from '#lib/components/RegionShapes.svelte';
	import YearRange from '#lib/components/YearRange.svelte';
	import IsoPeople from '#lib/components/IsoPeople.svelte';

	// Scene 0 (exposition): the question this story answers, about everyday life in New York.
	const QUESTION = 'Has remote work made life in New\u00a0York better?'; // no break inside "New York"
	const CITY = 'New York, NY';

	// ---- Data (loaded in the browser with d3.csv) ------------------------------
	let data: Row[] = $state([]); // NYC monthly rows (isotype, scene 2a)
	let loadError = $state('');

	// Scene 5 data: Census Population Estimates, Vintage 2025 (csa-est2025-alldata.csv) + county shapes.
	type County = Feature<Geometry, { csa: string; name: string }>;
	const NY_CSA = '408';
	// Benchmarks for step 5b: the regions (CSAs) of the 10 cities in top10_remote_cities_2019_2026.csv.
	// Austin, TX belongs to no CSA, so the CSA file has no row for it (csa: null).
	const BENCH: { csa: string | null; label: string }[] = [
		{ csa: '148', label: 'Boston' },
		{ csa: '548', label: 'Washington' },
		{ csa: '488', label: 'San Francisco' },
		{ csa: '408', label: 'New York' },
		{ csa: '122', label: 'Atlanta' },
		{ csa: '176', label: 'Chicago' },
		{ csa: '216', label: 'Denver' },
		{ csa: '429', label: 'Phoenix' },
		{ csa: null, label: 'Austin' },
		{ csa: '500', label: 'Seattle' }
	];
	const YEARS = [2020, 2021, 2022, 2023, 2024, 2025];
	const NYC_BOROUGHS = ['36005', '36047', '36061', '36081', '36085'];
	let nyCounties: County[] = $state([]);
	let nycOutline: Geometry | null = $state(null); // the five boroughs merged into one outline
	let countyPop = $state(new Map<string, Record<number, number>>()); // FIPS -> July population by year
	// Benchmark region shapes (geometry only); their values come from the selected year range.
	let regionShapes: { key: string; label: string; feature: Feature<Geometry> }[] = $state([]);
	let csaPop = $state(new Map<string, Record<number, number>>()); // CSA code -> July population by year
	let changeMax = $state(8); // symmetric color domain, % change
	let mapError = $state('');
	// Step 5d: CoStar multifamily asking rent per county, as % change since Q2 2020 (county rows of rent_change_web.csv).
	// Stored as an index (2020 = 100) so any year range can be compared.
	let rentIndex = $state(new Map<string, Record<number, number>>());
	let rentError = $state('');
	// Step 5d list: rent change for the benchmark cities (CoStar markets; New York = five boroughs), as an index
	// (2020 = 100) by CSA code (region rows of rent_change_web.csv).
	let regionRentIndex = $state(new Map<string, Record<number, number>>());
	// Step 5d (map and city list): true = the width of the $ signs also shows the size of the change (variable
	// font, see $lib/dollars.ts); false = plain $ / $$ / $$$ (the version committed before). Flip to compare.
	const DOLLAR_WIDTH = true;


	// ---- Scene state -----------------------------------------------------------
	// One owner: only Scrollama's onStepEnter sets `step`.
	let step = $state(0);
	// Progress (0..1) through each isotype step, from onStepProgress; it moves the month shown.
	let isoProgress = $state([0, 0, 0, 0, 0, 0, 0]);

	// Step plan (mirrors STORYBOARD.md). Each later step changes ONE thing.
	//   step 0 = 2a question beat ("What happened to working from home?")
	//   steps 1–7 = 2a-i … 2a-vii: isotype, 100 figures = 100 NYC job ads; marked = ads offering remote or hybrid
	//               work. Each step scrolls through its own months (ISO_BEATS below).
	//   step 8 = 2b question beat ("Who gets to work remotely?"): the question in the middle of the pink page; in the
	//               second half the line-up (rule lines + figures) slides in from the left and covers it
	//   step 9 = 2b-i: occupations line-up, ranks 6–10 (figure height = remote/hybrid share, US); builds up as it
	//               scrolls: figures only → rank + title (flashcards) → laptops swipe in + share + 2019 line
	//   step 10 = 2b-ii (long, progress-driven): the scale shrinks to 0–30 %, then ranks 5, 4, 3, 2, 1 swipe in from
	//                the left one at a time, each pushing the figures already standing to the right
	//   (2c–2d, the NYC line chart + city ranking, are archived: archive/scene-2c-2d-city-rank.md)
	//   step 11 = 3a: the scene 3 question; in the second half the full-bleed day grid sweeps in over it
	//   step 12 = 3b: the grid shrinks to the centre (~80% of the screen); survey note, icons, hour labels
	//   steps 13–17 = 3c–3g: one activity at a time in white, everything else in one muted color (GRID_BEATS):
	//                work, then the biggest to the smallest changes: commute, housework, sleep, care
	//   step 18 = 3h: back to full color; hover is live
	//   step 19 = 3i: people view: the columns fly into two stacked bars of mini grids, WFH days over non-WFH days,
	//                with a large figure under them; no numbers. From here the story is about people, not time
	//   steps 20–24 = 3j–3n: who gets a WFH day, and who took advantage? one block per trait level, ordered most to
	//                least (most degrees, most pay; women, then men): WFH bar over non-WFH bar (bar width = head
	//                count), a value right of each bar, the level's icon + label under the bars. Beats: education, pay
	//                (access), exercise (sex), care (sex), housework (sex). Minutes beats show the activity in its own
	//                color on the mute color; share beats in white. (Care by age, couples, commute split and the two
	//                leisure beats were cut on Nov 29; narration kept in STORYBOARD.md.)
	//   (the 3i stacked bars are archived: archive/scene-3i-time-use-bars.md)
	//   step 25 = 5 question beat ("Did New Yorkers leave the city?")
	//   step 26 = 5a: NY region county map; scrolling moves the year 2020 → 2025
	//   step 27 = 5b: adds the benchmark regions on the left (the regions of 10 major US cities); year range resets to 2020–2025
	//   step 28 = 5c: same graphic; text invites the reader to drag the year range
	//   step 29 = 5d: adds $ signs for the change in asking rent (CoStar) on the map and in the city list, which
	//                is re-ranked by rent change; year range resets to 2020–2025
	// Every scene opens with a question beat (SCENE_Q): the question the scene answers, large in the middle of the
	// screen over the visualization. Scene 3's question sits on its first beat (the full-bleed grid).
	const ISO_Q = 0;
	const ISO_STEPS = [1, 2, 3, 4, 5, 6, 7];
	const OCC_Q = 8;
	const OCC_STEPS = [9, 10];
	const GRID_STEPS = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];
	const MAP_Q = 25;
	const MAP_STEP = 26;
	const BENCH_STEP = 27;
	const EXPLORE_MAP_STEP = 28;
	const RENT_STEP = 29;
	// A question beat has two halves (progress through its step): first the question alone on the empty background,
	// then the visualization appears underneath it. The next step removes the question and the explanation begins.
	// Scene 3's question beat is GRID_STEPS[0] (the grid comes in full bleed under it).
	let qProgress: Record<number, number> = $state({});
	const Q_STEPS = $derived([ISO_Q, OCC_Q, GRID_STEPS[0], MAP_Q]);
	const visShown = (q: number) => step > q || (step === q && (qProgress[q] ?? 0) >= 0.45);
	const SCENE_Q = {
		iso: 'What happened to working from home?',
		occ: 'Who gets to work remotely?',
		grid: 'How does remote work change our day?',
		map: 'Did New Yorkers leave the city?'
	};
	// Separate progress value for the map's year animation.
	let mapProgress = $state(0);
	// Step 5b selection (UI state): the reader picks the years compared with the range slider.
	let rangeStart = $state(2020);
	let rangeEnd = $state(2025);

	// Everything the charts show is derived from `step` (and isoProgress for the isotype steps).

	// Isotype (2a): narration and the months each step scrolls through ('YYYY-MM', inclusive; null = latest month).
	// Every number is checked in STORYBOARD.md (scene 2, evidence).
	const ISO_BEATS: { from: string; to: string | null; html: string }[] = [
		{ from: '2019-01', to: '2019-12', html: 'For every 100 NYC job posts, <span class="hl">fewer than 5</span> offered remote or hybrid work.' },
		{ from: '2020-01', to: '2020-06', html: 'In spring 2020, that number <span class="hl">more than doubled</span> in two months.' },
		{ from: '2020-07', to: '2022-03', html: 'For the next two years, it held at <span class="hl">about 15</span>.' },
		{ from: '2022-04', to: '2023-04', html: 'In April 2022, as offices reopened on hybrid schedules, it jumped to <span class="hl">nearly 20</span>.' },
		{ from: '2023-05', to: '2024-04', html: 'A year later, big employers began ordering staff back to the office. By April 2024 it had <span class="hl">slipped to 15</span>.' },
		{ from: '2024-05', to: '2024-07', html: 'But within three months, every <span class="hl">1 in 5</span> jobs had at least a remote option.' },
		{ from: '2024-08', to: null, html: 'Today, not far from its all-time high: the job market provides <span class="hl">20</span> hybrid or remote jobs out of every 100.' }
	];
	const monthIndex = (ym: string) => data.findIndex((d) => (d.date as Date).toISOString().slice(0, 7) === ym);
	const isoRanges = $derived(
		data.length ? ISO_BEATS.map((b) => [monthIndex(b.from), b.to ? monthIndex(b.to) : data.length - 1]) : []
	);
	// Taller steps for longer stretches of time, so the months move at a similar pace.
	const beatHeight = (b: (typeof ISO_BEATS)[number]) => {
		const [y1, m1] = b.from.split('-').map(Number);
		const [y2, m2] = (b.to ?? '2026-08').split('-').map(Number);
		const months = (y2 - y1) * 12 + (m2 - m1) + 1;
		return Math.max(90, Math.min(170, 70 + months * 4));
	};
	const isoMonth = $derived.by(() => {
		if (!isoRanges.length) return null;
		const rel = step - ISO_STEPS[0]; // -1 = the question beat
		const k = Math.min(ISO_STEPS.length - 1, Math.max(0, rel));
		const [lo, hi] = step > ISO_STEPS[ISO_STEPS.length - 1] ? [data.length - 1, data.length - 1] : isoRanges[k];
		const p = rel > k ? 1 : rel < 0 ? 0 : Math.min(1, isoProgress[k] / 0.85); // land on the step's last month before the text leaves
		return data[lo + Math.round(p * (hi - lo))];
	});
	const isoPct = $derived(isoMonth ? Number(isoMonth.Percent) : 0);
	const isoDate = $derived(isoMonth ? (isoMonth.date as Date) : null);
	// Occupations line-up (2b). Data: top25_remote_occupations_2019_2026_summary.csv (R script
	// top25_remote_occupations.R): US job ads, Jan 2019–Aug 2026, posting-weighted share offering remote or hybrid
	// work, ranked by Remote_Share_Pct. Images: static/images/ (white cutouts, trimmed to the figure).
	// Titles are the occupation names in the data (SOC 2018 minor groups), not abbreviated. w × h = image size (px).
	// Laptops: centre (share of the figure's width/height) and the lid's two edges (units of figure height).
	// Measured from Emily's mockups.
	type Laptop = { cx: number; cy: number; u: [number, number]; v: [number, number] };
	const OCC_IMG: Record<string, { src: string; w: number; h: number; laptop: Laptop }> = {
		'23-1000': { src: asset('images/judge.png'), w: 168, h: 310, laptop: { cx: 0.537, cy: 0.334, u: [0.127, 0.007], v: [-0.007, 0.08] } },
		'15-2000': { src: asset('images/mathematical science.png'), w: 200, h: 561, laptop: { cx: 0.837, cy: 0.231, u: [0.128, 0.001], v: [-0.004, 0.085] } },
		'27-3000': { src: asset('images/media professionals.png'), w: 641, h: 1116, laptop: { cx: 0.295, cy: 0.408, u: [0.139, -0.003], v: [0.049, 0.095] } },
		'15-1200': { src: asset('images/software engineer.png'), w: 250, h: 575, laptop: { cx: 0.326, cy: 0.393, u: [0.043, 0.144], v: [-0.087, 0.027] } },
		'11-2000': { src: asset('images/advertising marketing.png'), w: 312, h: 554, laptop: { cx: 0.203, cy: 0.572, u: [0.119, -0.094], v: [0.056, 0.073] } },
		'13-1000': { src: asset('images/business operations.png'), w: 204, h: 334, laptop: { cx: 0.835, cy: 0.39, u: [0.126, 0.075], v: [-0.045, 0.078] } },
		// the last four: Emily's second mockup (Nov 28)
		'19-3000': { src: asset('images/social scientist.png'), w: 147, h: 338, laptop: { cx: 0.486, cy: 0.386, u: [0.171, -0.003], v: [0, 0.087] } },
		'13-2000': { src: asset('images/financial specialists.png'), w: 275, h: 593, laptop: { cx: 0.135, cy: 0.244, u: [0.097, 0.084], v: [-0.046, 0.067] } },
		'41-4000': { src: asset('images/sales representative.png'), w: 149, h: 480, laptop: { cx: 0.509, cy: 0.282, u: [0.037, -0.116], v: [0.077, 0.028] } },
		'23-2000': { src: asset('images/legal support worker.png'), w: 864, h: 1651, laptop: { cx: 0.837, cy: 0.249, u: [0.121, 0.05], v: [-0.029, 0.068] } }
	};
	let occRows: { rank: number; soc: string; title: string; pct: number; share2019: number; rank2019: number; of2019: number }[] =
		$state([]);
	let occError = $state('');
	const occFigures: OccFigure[] = $derived(
		occRows
			.filter((r) => r.rank <= 10 && OCC_IMG[r.soc])
			.map((r) => {
				const m = OCC_IMG[r.soc];
				return { ...r, src: m.src, aspect: m.w / m.h, laptop: m.laptop };
			})
	);
	// 2b-ii is one long step: as it scrolls, ranks 5, 4, 3, 2, 1 join the line-up one at a time.
	let occProgress = $state(0);
	// 2b-i builds up as it scrolls: figures only on the way in; rank + title on reaching the step; then laptops,
	// the remote share and the 2019 line.
	let occBuild = $state(0);
	const occStage = $derived(step < OCC_STEPS[0] ? 0 : step > OCC_STEPS[0] ? 2 : occBuild < 0.3 ? 1 : 2);
	const occAdded = $derived(
		step < OCC_STEPS[1] ? 0 : step > OCC_STEPS[1] ? 5 : Math.min(5, 1 + Math.floor(occProgress / 0.15))
	);
	// Scene 3: time use on a workday (American Time Use Survey via IPUMS; five boroughs, 2020–2025, weighted).
	// Data: static/atus_demographics_outputs/02_group_summary.csv (R script atus_demographics_g1_g2.R, Final Project).
	// G1 = worked at home on the diary day (any work episode at home); G2 = worked that day, none of it at home.
	// One diary day per person, so this compares different people, not the same person on two days.
	// Activities are mutually exclusive ATUS codes; "Everything else" = 1,440 minus the rest.
	// (The 3i stacked bars that used these means are archived: archive/scene-3i-time-use-bars.md.)
	// Scene 3a–b day grid: static/atus_demographics_outputs/05_timeline_slots.csv (R script atus_timeline_slots.R): one
	// row per person, 288 letters = what they were doing in each 5 minutes from 4 am. Columns already in page order
	// (Group 1, then Group 2, each by work start time).
	// Color schemes to compare (COLOR.md, "Day grid"): pick one with ?grid=a|b|c|d in the URL; GRID_DEFAULT otherwise.
	// Nine colors: "other travel" shares the "everything else" color (ten hues would be too many to tell apart).
	// Codes: S sleep, W work, C commute, H housework, K care, X sports, L leisure, E eating, O everything else.
	const GRID_DEFAULT = 'b'; // Night (Emily, Nov 28)
	const GRID_SCHEMES: Record<string, { name: string; colors: Record<string, string> }> = {
		a: { name: 'Story', colors: { S: '#cbb6c0', W: '#7d7278', C: '#e46a9e', H: '#f2a600', K: '#6a4ce2', X: '#0f7a43', L: '#2ab0e8', E: '#c0392b', O: '#f3ecef' } },
		b: { name: 'Night', colors: { S: '#2f2a4a', W: '#c6bcc2', C: '#e46a9e', H: '#f2a600', K: '#8a63f0', X: '#1f9d55', L: '#2ab0e8', E: '#b02a1a', O: '#f5eff2' } },
		c: { name: 'Okabe–Ito', colors: { S: '#cbc2c7', W: '#0072b2', C: '#d55e00', H: '#e69f00', K: '#cc79a7', X: '#009e73', L: '#56b4e9', E: '#f0e442', O: '#faf8f9' } },
		d: { name: 'Focus: commute', colors: { S: '#e9e1e5', W: '#b3a7ad', C: '#d6246e', H: '#ddd4d9', K: '#ddd4d9', X: '#ddd4d9', L: '#ddd4d9', E: '#ddd4d9', O: '#ddd4d9' } }
	};
	let gridScheme = $state(GRID_DEFAULT);
	const GRID_LABELS: [string, string][] = [
		['S', 'Sleep'], ['W', 'Work'], ['C', 'Commute'], ['H', 'Housework and cooking'], ['K', 'Caring for others'],
		['X', 'Sports and exercise'], ['L', 'Relaxing and leisure'], ['E', 'Eating'], ['O', 'Everything else']
	];
	const gridCats: GridCategory[] = $derived.by(() => {
		const c = (GRID_SCHEMES[gridScheme] ?? GRID_SCHEMES[GRID_DEFAULT]).colors;
		return [
			...GRID_LABELS.map(([code, label]) => ({ code, label, color: c[code] })),
			{ code: 'T', label: 'Other travel', color: c.O, legend: false }
		];
	});
	// Hover labels on the grid (3b): what each activity covers, the group's weighted daily average (02_group_summary.csv,
	// same numbers as the 3c bars) and a plain comparison with the other group (raw difference, rounded). Which gaps
	// hold after controls is in STORYBOARD.md (scene 3) for the narration. Codes T (other travel) and O share a color.
	const GRID_TEXT: Record<string, { label: string; item: string | null; desc: string | Record<string, string> }> = {
		S: { label: 'Sleep', item: 'sleep_min', desc: 'Sleeping, including naps.' },
		// WFH days: 85% of their work minutes were at home (weighted; the rest is the 20 partly-at-home days)
		W: { label: 'Work', item: 'work_min', desc: { G1: 'Paid work, main or second job, mostly at home.', G2: 'Paid work, main or second job, away from home.' } },
		C: { label: 'Commute', item: 'commute_min', desc: 'Travel to and from work.' },
		H: { label: 'Housework and cooking', item: 'housework_min', desc: 'Cleaning, laundry, cooking, household management.' },
		K: { label: 'Caring for others', item: 'care_min', desc: 'Looking after children or adults, at home or elsewhere.' },
		X: { label: 'Sports and exercise', item: 'sports_min', desc: 'Taking part in sports, exercise or recreation.' },
		L: { label: 'Relaxing and leisure', item: 'leisure_min', desc: 'TV, socializing, relaxing, hobbies.' },
		E: { label: 'Eating', item: 'eating_min', desc: 'Eating and drinking.' },
		O: { label: 'Everything else', item: null, desc: 'Personal care, shopping, errands, other travel, school, volunteering, phone calls.' }
	};
	let timeMeans: Record<string, { G1: number; G2: number }> = $state({});
	let timePct: Record<string, { G1: number; G2: number }> = $state({}); // % doing any, by group
	const gridInfo: Record<string, GridInfo> = $derived.by(() => {
		if (!timeMeans.work_min) return {};
		const named = Object.values(GRID_TEXT).filter((t) => t.item);
		const rest = (g: 'G1' | 'G2') => 1440 - named.reduce((s, t) => s + timeMeans[t.item!][g], 0);
		return Object.fromEntries(
			Object.entries(GRID_TEXT).map(([code, t]) => [
				code,
				{
					label: t.label,
					desc: t.desc,
					avg: t.item ? { ...timeMeans[t.item] } : { G1: rest('G1'), G2: rest('G2') }
				}
			])
		);
	});
	// Beats of the grid scene, one per step from GRID_STEPS[1] on. focus = codes shown in white (everything else in
	// the mute color); null = full colors. Numbers: weighted means in 02_group_summary.csv; work start/end = medians of
	// weekday diaries in 05_timeline_slots.csv (unweighted). Evidence in STORYBOARD.md, scene 3.
	type Trait = 'sex' | 'wfh_type' | 'age_grp' | 'education' | 'household' | 'pay';
	type Who = { act: string; split: Record<string, Trait | null>; metric: 'pct' | 'min' | 'share' | 'none' };
	// people beats, graphic standard (Emily, Nov 29): education and pay = solid mini grids, work in its own color;
	// exercise, care, housework = hollow bars, the people who did the activity filled in the dark Night color, the
	// activity in its own color
	const NIGHT_DARK = '#2f2a4a';
	// bars (people beats): see GridBars in TimeGrid; fill = behind the people who did the activity ('hollow' only)
	const GRID_BEATS: { focus: string[] | null; html: string; who?: Who; bars?: GridBars; fill?: string }[] = [
		{ focus: null, html: 'The American Time Use Survey asks participants to recount how they spent one day, minute by minute. Each column is one New Yorker\'s workday, recorded between 2020 and 2025.' },
		{ focus: ['W'], html: 'New Yorkers love to <b>work</b>: WFH days end later (about 6 pm vs 5 pm on weekdays) and are more broken up, with other things mixed in. When they work on weekends, WFH is mostly a short session. TL;DR: <span class="hl">30 minutes less work</span> on WFH days (7 h 15 min vs 7 h 45 min).' },
		{ focus: ['C'], html: 'The biggest change: the <b>commute</b>. Days away from home cost <span class="hl">1 h 11 min</span> of travel; on WFH days, just 11 minutes. That\'s about an hour back, every day.' },
		{ focus: ['H'], html: 'WFH days also allow <span class="hl">half an hour more</span> <b>housework and cooking</b>: 1 h 17 min vs 47 min.' },
		{ focus: ['S'], html: '<b>Sleep</b> barely differs (8 h 7 min vs 8 h 33 min), and WFH workers don\'t sleep in: on weekdays both wake around 7 am. They <span class="hl">go to bed later</span>, though: about 11:10 pm vs 10:30 pm.' },
		{ focus: ['K'], html: 'Time <b>caring for others</b>, mostly children at home, more than doubles: <span class="hl">36 minutes vs 15</span>.' },
		{ focus: null, html: 'Hover over the grid to compare any activity.' },
		// 3i: the people view, no numbers. 3j–3s: who gets a WFH day, and who took advantage? (06_who_by_trait.csv,
		// weighted; one block per trait level, doers first; 'share' = the level's weighted share of its group)
		// narration: Emily's script (Nov 29); evidence in STORYBOARD.md, scene 3
		{ focus: null, who: { act: 'sports', split: { G1: null, G2: null }, metric: 'none' },
			html: 'Now, who <b>benefits</b> the most from WFH?' },
		{ focus: ['W'], who: { act: 'sports', split: { G1: 'education', G2: 'education' }, metric: 'share' },
			html: '<span class="hl">9 in 10</span> WFH workers have a college <b>degree</b>, vs about 4 in 10 of those who don\'t work from home.' },
		{ focus: ['W'], who: { act: 'sports', split: { G1: 'pay', G2: 'pay' }, metric: 'share' },
			html: 'And they\'re <b>paid</b> more: <span class="hl">6 in 10</span> earn $1,500 or more a week, vs 2 in 10 of those who worked away. Typical weekly pay: $1,923 vs $808.' },
		{ focus: ['X'], who: { act: 'sports', split: { G1: 'sex', G2: 'sex' }, metric: 'pct' }, bars: 'hollow', fill: NIGHT_DARK,
			html: 'Who took advantage? On WFH days, <span class="hl">far more men</span> <b>exercised</b>, twice the share of women. For commuters, fewer than 1 in 10 men and women did.' },
		{ focus: ['K'], who: { act: 'care', split: { G1: 'sex', G2: 'sex' }, metric: 'min' }, bars: 'hollow', fill: NIGHT_DARK,
			html: 'Women spent more time <b>caring</b>, most of it for children: on WFH days, <span class="hl">more than triple</span> their time on commute days. Men\'s barely changes.' },
		{ focus: ['H'], who: { act: 'housework', split: { G1: 'sex', G2: 'sex' }, metric: 'min' }, bars: 'hollow', fill: NIGHT_DARK,
			html: 'However, men <span class="hl">doubled</span> their time on <b>housework and cooking</b> on WFH days. Women still do more.' }
	];
	// the one color for everything that is not in focus; options to compare with ?mute=a|b|c (COLOR.md, "Day grid")
	const MUTE_OPTIONS: Record<string, string> = { a: '#2f2a4a', b: '#4a2840', c: '#34313a' };
	let gridMute = $state('a');
	const gridBeat = $derived(Math.min(GRID_BEATS.length - 1, Math.max(0, step - GRID_STEPS[1])));
	// 3a: full bleed; 3b and after: inset with labels. Hover only in the last beat.
	const gridInset = $derived(step >= GRID_STEPS[1]);
	const gridFocus = $derived(step >= GRID_STEPS[1] && step <= GRID_STEPS[GRID_STEPS.length - 1] ? GRID_BEATS[gridBeat].focus : null);
	// people beats: the activity in its own category color (graphic standard above); story beats before: white
	const gridFocusColor = $derived(
		gridFocus && GRID_BEATS[gridBeat]?.who ? (gridCats.find((c) => c.code === gridFocus![0])?.color ?? '#ffffff') : '#ffffff'
	);
	const HOVER_BEAT = GRID_BEATS.findIndex((b) => b.html.startsWith('Hover'));
	const gridLive = $derived(step >= GRID_STEPS[1] && gridBeat === HOVER_BEAT);
	// "who" beats: re-sort the columns. Each group (G1, then G2) is split by the beat's trait (or not), and inside each
	// part the people who did the highlighted activity come first (most 5-minute slots first). Labels under each part
	// give the weighted share doing it or the weighted mean minutes (06_who_by_trait.csv; unsplit groups use
	// 02_group_summary.csv).
	const TRAIT_LEVELS: Record<Trait, [string, string][]> = {
		sex: [['Female', 'Women'], ['Male', 'Men']],
		wfh_type: [['fully at home', 'Fully at home'], ['partly at home', 'Partly at home']],
		age_grp: [['15-29', '15–29'], ['30-44', '30–44'], ['45-64', '45–64'], ['65+', '65+']],
		// most to least (Emily, Nov 29): most degrees, most pay first; women, then men
		education: [['Graduate', 'Graduate'], ["Bachelor's", "Bachelor's"], ['No degree', 'No degree']],
		household: [['No partner', 'No partner'], ['Both work', 'Both work'], ['One earner', 'One earner']],
		pay: [['$1,500+', '$1,500+'], ['Under $1,500', 'Under $1,500'], ['Not reported', 'Not reported']]
	};
	let whoRows: { activity: string; group: string; trait: string; level: string; n: number; share: number; pct: number; min: number }[] = $state([]);
	const ACT_ITEM: Record<string, string> = { sports: 'sports_min', care: 'care_min', housework: 'housework_min', commute: 'commute_min', leisure: 'leisure_min' };
	const fmtMin = (m: number) => {
		const r = Math.round(m);
		return r >= 60 ? `${Math.floor(r / 60)} h${r % 60 ? ` ${r % 60} min` : ''}` : `${r} min`;
	};
	// The icon under each block: Emily's isotypes in static/images (Nov 29); the default cutout figure for men, pay
	// not reported and no degree
	const LEVEL_ICON: Record<string, string> = {
		Female: 'images/women isotype.png',
		"Bachelor's": 'images/bachelor isotype.png',
		Graduate: 'images/graduate isotype.png',
		'Under $1,500': 'images/mid income isotype.png',
		'$1,500+': 'images/high income isotype.png'
	};
	const iconFor = (lvl: string) => asset((LEVEL_ICON[lvl] ?? 'iso_figure.png') as 'iso_figure.png');
	const gridWho = $derived.by((): { blocks: GridBlock[] | null } => {
		const b = step >= GRID_STEPS[1] && step <= GRID_STEPS[GRID_STEPS.length - 1] ? GRID_BEATS[gridBeat] : null;
		if (!b?.who || !gridPeople.length) return { blocks: null };
		const w = b.who;
		const codes = b.focus ?? [];
		const amount = gridPeople.map((p) => [...p.slots].filter((c) => codes.includes(c)).length);
		const val = (pct: number, min: number, share: number) =>
			w.metric === 'none' ? '' : w.metric === 'pct' ? `${Math.round(pct)}%` : w.metric === 'share' ? `${Math.round(share)}%` : fmtMin(min);
		const blocks: GridBlock[] = [];
		const blockOf = (key: string, label: string) => {
			let bl = blocks.find((x) => x.key === key);
			if (!bl) blocks.push((bl = { key, label, icon: iconFor(key), rows: [] }));
			return bl;
		};
		for (const g of ['G1', 'G2']) {
			const members = gridPeople.map((p, i) => ({ p, i })).filter((x) => x.p.group === g);
			const trait = w.split[g];
			// a group not split by this beat's trait gets a block of its own (the commute beat: days away from home);
			// when neither group is split, both share one block (3i)
			const solo = w.split.G1 || w.split.G2 ? (g === 'G1' ? 'All WFH days' : 'Days away from home') : 'All workers';
			const parts = trait
				? TRAIT_LEVELS[trait].map(([lvl, label]) => ({ key: lvl, label, lvl, list: members.filter((x) => x.p[trait] === lvl) }))
				: [{ key: solo, label: solo, lvl: '', list: members }];
			for (const part of parts) {
				const sorted = [...part.list].sort((a, c) => amount[c.i] - amount[a.i] || a.i - c.i);
				const row = trait ? whoRows.find((r) => r.activity === w.act && r.group === g && r.trait === trait && r.level === part.lvl) : null;
				const pct = row ? row.pct : (timePct[ACT_ITEM[w.act]]?.[g as 'G1' | 'G2'] ?? 0);
				const min = row ? row.min : (timeMeans[ACT_ITEM[w.act]]?.[g as 'G1' | 'G2'] ?? 0);
				blockOf(part.key, part.label).rows.push({ group: g, members: sorted.map((x) => x.i), value: val(pct, min, row?.share ?? 100) });
			}
		}
		return { blocks };
	});
	// 3b: the question shows first; the survey note replaces it as the pink laptop lands on the WFH figure (the laptop
	// starts 2.1 s after the inset begins and takes 1.2 s; see TimeGrid). Resets when the grid goes full bleed again.
	let gridIntroDone = $state(false);
	$effect(() => {
		if (!gridInset) {
			gridIntroDone = false;
			return;
		}
		const t = setTimeout(() => (gridIntroDone = true), 3000);
		return () => clearTimeout(t);
	});
	let gridPeople: GridPerson[] = $state([]);
	let timeError = $state('');
	const fmtPct1 = (p: number) => (Math.round(p * 10 + 1e-6) / 10).toFixed(1);
	const fmtMonth = (d: Date | null) => !d ? '' : d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

	// ---- Scene 5 derived values --------------------------------------------------
	const mapYear = $derived(
		step < MAP_STEP ? 2020 : step > MAP_STEP ? 2025 : 2020 + Math.round(Math.min(1, mapProgress / 0.8) * 5)
	);
	const showBench = $derived(step >= BENCH_STEP);
	const showRent = $derived(step >= RENT_STEP && rentIndex.size > 0);
	const pctChange = (pop: Record<number, number>, to: number, from = 2020) => (pop[to] / pop[from] - 1) * 100;
	// Years compared: 5a = 2020 → scroll-driven year; 5b = the reader's range.
	const fromYear = $derived(showBench ? rangeStart : 2020);
	const toYear = $derived(showBench ? rangeEnd : mapYear);
	const mapValues = $derived(
		new Map([...countyPop].map(([id, pop]) => [id, pctChange(pop, toYear, fromYear)] as [string, number]))
	);
	// Rent rise for the same years as the map (Q2 of each year, the quarter ending just before July 1).
	const rentValues = $derived(
		new Map([...rentIndex].map(([id, idx]) => [id, (idx[toYear] / idx[fromYear] - 1) * 100] as [string, number]))
	);
	const rentSymbols = $derived(
		showRent
			? { values: rentValues, name: 'Asking rent', widthByValue: DOLLAR_WIDTH }
			: null
	);
	// Benchmark regions for the selected range, ranked by change (largest first): population change in 5b–5c,
	// rent change in 5d (when the rent file is loaded).
	const rankByRent = $derived(showRent && regionRentIndex.size > 0);
	const regions = $derived(
		regionShapes
			.map((r) => {
				const idx = regionRentIndex.get(r.key);
				return {
					...r,
					value: csaPop.has(r.key) ? pctChange(csaPop.get(r.key)!, toYear, fromYear) : 0,
					rent: idx ? (idx[toYear] / idx[fromYear] - 1) * 100 : null
				};
			})
			.sort((a, b) => (rankByRent ? (b.rent ?? -Infinity) - (a.rent ?? -Infinity) : b.value - a.value))
	);
	const divColor = $derived(
		// ColorBrewer PiYG (COLOR.md): pink = decrease, near-white = 0, green = increase; symmetric domain.
		scaleDiverging([-changeMax, 0, changeMax], interpolatePiYG).clamp(true)
	);
	const color = (v: number) => divColor(v);
	// Legend gradient sampled from the same d3 scale, so it matches the map exactly.
	const rampCss = $derived(
		`linear-gradient(to right, ${Array.from({ length: 11 }, (_, i) => divColor(-changeMax + (2 * changeMax * i) / 10)).join(', ')})`
	);


	onMount(() => {
		let scroller: { setup: Function; resize: () => void; destroy: () => void } | undefined;
		let cancelled = false;

		const onResize = () => scroller?.resize();

		(async () => {
			try {
				// Census CSA file: one row per CSA, CBSA, metro division and county (STCOU = county FIPS).
				const [csaRows, topo] = await Promise.all([
					csv(asset('csa-est2025-alldata.csv')),
					json<Topology<{ counties: GeometryCollection<{ csa: string; name: string }> }>>(asset('csa_counties.topo.json'))
				]);
				if (cancelled || !topo) return;
				const pops = new Map<string, Record<number, number>>();
				const csaPops = new Map<string, Record<number, number>>();
				for (const r of csaRows) {
					const pop = Object.fromEntries(YEARS.map((y) => [y, +r[`POPESTIMATE${y}`]!]));
					if (r.LSAD === 'County or equivalent' && r.CSA === NY_CSA) pops.set(r.STCOU!, pop);
					if (r.LSAD === 'Combined Statistical Area') csaPops.set(r.CSA!, pop);
				}
				csaPop = csaPops;
				const all = feature(topo, topo.objects.counties).features as County[];
				nyCounties = all.filter((f) => f.properties.csa === NY_CSA && pops.has(f.id as string));
				countyPop = pops;
				nycOutline = merge(
					topo,
					topo.objects.counties.geometries.filter((g) => NYC_BOROUGHS.includes(String(g.id))) as never
				);
				// Color domain: the largest county change for any pair of years the reader can choose.
				const maxAbs = Math.max(
					...[...pops.values()].flatMap((p) =>
						YEARS.flatMap((a) => YEARS.filter((b) => b > a).map((b) => Math.abs(pctChange(p, b, a))))
					)
				);
				changeMax = Math.ceil(maxAbs / 2) * 2;
				regionShapes = BENCH.filter((b) => b.csa !== null).map((b) => ({
					key: b.csa!,
					label: b.label,
					feature: {
						type: 'Feature' as const,
						properties: {},
						geometry: merge(
							topo,
							topo.objects.counties.geometries.filter(
								(g) => (g.properties as { csa?: string } | undefined)?.csa === b.csa
							) as never
						)
					}
				}));
			} catch (e) {
				mapError = 'Could not load the population files (csa-est2025-alldata.csv, csa_counties.topo.json).';
				console.error(e);
			}

			try {
				// Rent (step 5d): one web-safe file with only % changes (no dollars), made by
				// scripts/prepare_rent_web.py from the CoStar outputs of the R scripts.
				// county rows -> houses on the map; region rows -> houses in the city list.
				const rows = await csv(asset('rent_change_web.csv'));
				if (cancelled) return;
				const county = new Map<string, Record<number, number>>();
				const region = new Map<string, Record<number, number>>();
				for (const r of rows) {
					const target = r.level === 'county' ? county : region;
					const rec = target.get(r.id!) ?? {};
					rec[+r.year!] = 100 + +r.rent_change_pct!;
					target.set(r.id!, rec);
				}
				rentIndex = county;
				regionRentIndex = region;
			} catch (e) {
				rentError = 'Could not load rent_change_web.csv from static/ (run scripts/prepare_rent_web.py).';
				console.error(e);
			}

			try {
				const rows = await csv(asset('atus_demographics_outputs/02_group_summary.csv'));
				if (cancelled) return;
				timeMeans = Object.fromEntries(
					rows
						.filter((r) => r.section?.startsWith('minutes per day'))
						.map((r) => [r.item!, { G1: +r['G1 worked at home_mean']!, G2: +r['G2 worked away only_mean']! }])
				);
				timePct = Object.fromEntries(
					rows
						.filter((r) => r.section?.startsWith('minutes per day'))
						.map((r) => [r.item!, { G1: 100 * +r['G1 worked at home_pct_any']!, G2: 100 * +r['G2 worked away only_pct_any']! }])
				);
			} catch (e) {
				timeError = 'Could not load atus_demographics_outputs/02_group_summary.csv from static/.';
				console.error(e);
			}

			try {
				const g = await csv(asset('atus_demographics_outputs/05_timeline_slots.csv'));
				if (cancelled) return;
				gridPeople = g.map((r) => ({ ...r, group: r.group!, day_type: r.day_type!, wfh_type: r.wfh_type!, slots: r.slots! }) as GridPerson);
				const who = await csv(asset('atus_demographics_outputs/06_who_by_trait.csv'));
				if (cancelled) return;
				whoRows = who.map((r) => ({ activity: r.activity!, group: r.group!, trait: r.trait!, level: r.level!, n: +r.n!, share: +r.share_of_group!, pct: +r.pct_doing!, min: +r.mean_min! }));
			} catch (e) {
				timeError = 'Could not load atus_demographics_outputs/05_timeline_slots.csv from static/.';
				console.error(e);
			}

			try {
				const occ = await csv(asset('top25_remote_occupations_2019_2026_summary.csv'), (d) => ({
					rank: +d.Rank!,
					soc: d.SOC_Code!,
					title: d.Occupation!,
					pct: +d.Remote_Share_Pct!,
					share2019: +d.Share_2019_Pct!,
					rank2019: +d.Rank_2019!,
					of2019: +d.Occupations_Ranked!
				}));
				if (cancelled) return;
				occRows = occ;
			} catch (e) {
				occError = 'Could not load top25_remote_occupations_2019_2026_summary.csv from static/.';
				console.error(e);
			}

			try {
				const all = await csv(asset('top10_remote_cities_2019_2026.csv'), (d) => ({
					city: d.City!,
					label: d.City_Label!,
					date: new Date(`${d.Date}T00:00:00Z`),
					Percent: +d.Percent!,
					Percent_3MA: +d.Percent_3MA!,
					N: +d.N!
				}));
				if (cancelled) return;
				data = all
					.filter((d) => d.city === CITY)
					.map(({ date, Percent, Percent_3MA, N }) => ({ date, Percent, Percent_3MA, N }))
					.sort((a, b) => a.date.getTime() - b.date.getTime());
			} catch (e) {
				loadError = 'Could not load top10_remote_cities_2019_2026.csv from static/.';
				console.error(e);
				return;
			}

			// day-grid color scheme to compare (?grid=a|b|c|d)
			const g = new URLSearchParams(location.search).get('grid');
			if (g && GRID_SCHEMES[g]) gridScheme = g;
			const mu = new URLSearchParams(location.search).get('mute');
			if (mu && MUTE_OPTIONS[mu]) gridMute = mu;

			// Scrollama is browser-only: import and call it inside onMount.
			const { default: scrollama } = await import('scrollama');
			if (cancelled) return;
			scroller = scrollama();
			scroller
				.setup({ step: '.scrolly .step', offset: 0.5, progress: true })
				.onStepEnter(({ index }: { index: number }) => {
					step = index;
					// 5b's text describes 2020–2025, so the range starts there each time 5b is entered.
					// 5d's text also describes 2020–2025.
					if (index === BENCH_STEP || index === RENT_STEP) [rangeStart, rangeEnd] = [2020, 2025];
				})
				.onStepProgress(({ index, progress: p }: { index: number; progress: number }) => {
					if (Q_STEPS.includes(index)) qProgress[index] = p;
					if (ISO_STEPS.includes(index)) isoProgress[index - ISO_STEPS[0]] = p;
					if (index === MAP_STEP) mapProgress = p;
					if (index === OCC_STEPS[1]) occProgress = p;
					if (index === OCC_STEPS[0]) occBuild = p;
				})
				.onStepExit(({ index, direction }: { index: number; direction: 'up' | 'down' }) => {
					if (Q_STEPS.includes(index)) qProgress[index] = direction === 'down' ? 1 : 0;
					// Snap progress animations to their end state if the reader scrolls quickly past.
					if (ISO_STEPS.includes(index)) isoProgress[index - ISO_STEPS[0]] = direction === 'down' ? 1 : 0;
					if (index === MAP_STEP) mapProgress = direction === 'down' ? 1 : 0;
					if (index === OCC_STEPS[1]) occProgress = direction === 'down' ? 1 : 0;
					if (index === OCC_STEPS[0]) occBuild = direction === 'down' ? 1 : 0;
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

<!-- Page title and description live on the landing page (src/routes/+page.svelte). -->
<div class="ny-story">

<!-- Scene 0: Title page ------------------------------------------------------->
<header class="title-page">
	<div class="title-inner">
		<h1>{QUESTION}</h1>
		<p class="subtitle">
			In 2019, less than <span class="num">1 in 20</span> New York job ads offered remote or hybrid work; today,
			about <span class="num">1 in 5</span> do.
		</p>
	</div>
	<!-- Title animation: scroll to activate and scroll past. TBD (design later). -->
	<div class="title-animation" aria-hidden="true"></div>
</header>

<!-- Scene 2a: isotype. Layers: 100 cutout figures (background, around an empty middle), the number + month
     (fixed in the middle), and the narration, which scrolls in and rests just above the number. -->
<section class="scrolly iso-scene" aria-label="Remote and hybrid job ads in New York City, shown as 100 people, 2019 to 2026">
	<div class="graphic">
		<div class="iso-bg vis" class:vis-hidden={!visShown(ISO_Q)}>
			{#if isoMonth}
				<IsoPeople
					count={Math.floor(isoPct)}
					holeW={560}
					holeH={330}
					src={asset('iso_figure.png')}
					label={`${Math.floor(isoPct)} of 100 figures marked remote or hybrid: ${isoPct.toFixed(1)}% of New York job ads offered remote or hybrid work in ${fmtMonth(isoDate)}`}
				/>
			{:else if loadError}
				<p class="status">{loadError}</p>
			{/if}
		</div>
		<SceneQuestion text={SCENE_Q.iso} show={step === ISO_Q} />
		{#if isoMonth}
			<!-- data label: the share and the month, in the middle, under the narration (not during the question) -->
			<div class="data-label" class:hide={step < ISO_STEPS[0]} aria-live="polite">
				<span class="dl-value">{isoPct.toFixed(1)}%</span>
				<span class="dl-sub">{fmtMonth(isoDate)}</span>
			</div>
			<p class="dl-key" class:hide={step < ISO_STEPS[0]}><i class="key-laptop"></i>1 figure = 1 in 100 NYC job ads; laptop = remote or hybrid</p>
		{/if}
	</div>

	<div class="steps">
		<!-- the question beat, then 2a-i … 2a-vii: one short narration per stretch of months -->
		<div class="step q-step"></div>
		{#each ISO_BEATS as beat, k (beat.from)}
			<div class="step overlay" class:active={step === ISO_STEPS[k]} style:min-height={`${beatHeight(beat)}vh`}>
				<p class="narrative">{@html beat.html}</p>
			</div>
		{/each}
	</div>
</section>

<!-- Scene 2b: occupations line-up. Layers: the rule-line wall (0–30 %) and the cutout figures (background), the
     narration at the top. Figure height = share of US job ads offering remote or hybrid work. -->
<section class="scrolly occ-scene" aria-label="Occupations with the largest share of US job ads offering remote or hybrid work, 2019 to 2026">
	<div class="graphic">
		<!-- the question first, in the middle of the page; the line-up slides in from the left over it -->
		{#if occFigures.length}
			<SceneQuestion text={SCENE_Q.occ} show={step === OCC_Q} bg="var(--pink-bg)" z={0} />
		{/if}
		<div class="occ-bg slide" class:slid-out={!visShown(OCC_Q)}>
			{#if occFigures.length}
				<OccLineup
					figures={occFigures}
					added={occAdded}
					stage={occStage}
					label={`Cutout figures whose heights show the share of US job ads offering remote or hybrid work, by occupation: ${occFigures
						.filter((f) => f.rank > 5 - occAdded)
						.map((f) => `${f.rank}. ${f.title} ${fmtPct1(f.pct)}% (2019: ${fmtPct1(f.share2019)}%, ranked ${f.rank2019} of ${f.of2019})`)
						.join('; ')}`}
				/>
			{:else if occError}
				<p class="status">{occError}</p>
			{/if}
		</div>
		{#if occFigures.length}
			<div class="occ-narr">
				<!-- arrives with the laptops (stage 2), as they land -->
				<p class="occ-lead occ-later" class:show={occStage >= 2}>These occupations <span class="hl">rank highest</span> for the share of remote and hybrid jobs.</p>
			</div>
			<p class="dl-key occ-key vis" class:vis-hidden={!visShown(OCC_Q)}>Figure height = share of US job ads offering remote or hybrid work, Jan 2019–Aug 2026. Source: WFH Map (Hansen et al.)</p>
		{/if}
	</div>

	<div class="steps">
		<!-- 2b-i: ranks 6–10, built up as it scrolls (titles, then laptops + readings + 2019). 2b-ii (long): the scale shrinks, then ranks 5 → 1 swipe in one at a time.
		     Empty scroll triggers. -->
		<div class="step q-step"></div>
		<div class="step occ-step"></div>
		<div class="step occ-step add"></div>
	</div>
</section>

<!-- Scene 3a–3b: the day grid. 3a: full bleed, no text. 3b: shrinks to the centre; question + labels appear. -->
<section class="scrolly grid-scene" aria-label="The workday of 266 New York workers, one column per person, 4 am to 4 am">
	<div class="graphic">
		<!-- beneath the grid: the full-bleed sweep covers it in the second half of the beat -->
		<SceneQuestion text={SCENE_Q.grid} show={step === GRID_STEPS[0]} z={0} />
		<div class="time-narr grid-narr">
			<!-- the narration; the survey note arrives as the laptop lands -->
			<div class="grid-beats" aria-live="polite">
				{#each GRID_BEATS as b, k (k)}
					<p class="grid-sub" class:active={gridIntroDone && gridBeat === k}>{@html b.html}</p>
				{/each}
			</div>
		</div>
		<div class="grid-chart" class:inset={gridInset}>
			{#if gridPeople.length}
				<TimeGrid
					people={gridPeople}
					categories={gridCats}
					groups={[
						{ key: 'G1', label: 'WFH days', compare: 'WFH days', icon: asset('iso_figure.png'), laptop: true },
						{ key: 'G2', label: 'Non-WFH days', compare: 'non-WFH days', icon: asset('iso_figure.png') }
					]}
					show={visShown(GRID_STEPS[0])}
					labels={gridInset}
					interactive={gridLive}
					info={gridInfo}
					focus={gridFocus}
					focusColor={gridFocusColor}
					blocks={gridWho.blocks}
					bars={gridWho.blocks ? (GRID_BEATS[gridBeat].bars ?? 'grid') : 'grid'}
					doerFill={gridWho.blocks ? (GRID_BEATS[gridBeat].fill ?? null) : null}
					lift={70}
					mute={MUTE_OPTIONS[gridMute]}
					label="Grid of 266 columns, one per New York worker, showing what each was doing in every 5 minutes of one workday (4 am at the bottom), 2020 to 2025; work-from-home days on the left, other workdays on the right, each sorted by work start time"
				/>
			{:else if timeError}
				<p class="status">{timeError}</p>
			{/if}
		</div>
	</div>
	<div class="steps">
		<!-- 3a: full bleed; 3b: inset; 3c–3g: one activity at a time; 3h: hover -->
		{#each GRID_STEPS as k (k)}
			<div class="step time-step" class:short={k > GRID_STEPS[1]} class:qbeat={k === GRID_STEPS[0]}></div>
		{/each}
	</div>
</section>

<!-- Scene 5: Climax (5a): population change in the New York region ------------>
<section class="scrolly scene5" aria-label="Population change by county in the New York region, 2020 to 2025">
	<div class="graphic">
		<!-- in the empty space left of the map (centred on phones) -->
		<SceneQuestion text={SCENE_Q.map} show={step === MAP_Q} x="19%" />
		<div class="graphic-inner vis" class:vis-hidden={!visShown(MAP_Q)}>
			<div class="map-head">
				<p class="map-label">
					{#if showRent}
						Population change (color) and asking-rent change ($ signs), {fromYear}–{toYear}
					{:else if showBench}
						Population change by county, July {fromYear}–July {toYear}: the New York region
					{:else}
						Population change by county since July 2020: the New York region
					{/if}
				</p>
				<!-- Legend (COLOR.md): words at both ends, zero marked, symmetric ticks -->
				<div class="map-legend" aria-label={`Color scale: % decrease (pink) to % increase (green), −${changeMax} to +${changeMax}, neutral at 0`}>
					<div class="legend-word">% decrease</div>
					<div class="ramp-wrap" aria-hidden="true">
						<div class="ramp" style:background={rampCss}><span class="zero"></span></div>
						<div class="legend-ticks"><span>−{changeMax}</span><span>0</span><span>+{changeMax}</span></div>
					</div>
					<div class="legend-word">% increase</div>
				</div>
			</div>
			<div class="graphic-chart">
				{#if nyCounties.length}
					<CsaMap
						features={nyCounties}
						values={mapValues}
						{color}
						year={toYear}
						from={fromYear}
						callout={nycOutline ? { outline: nycOutline, text: 'New York City (5 boroughs)' } : null}
						symbols={rentSymbols}
						label={`Map of the New York-Newark combined statistical area, counties colored by population change from July ${fromYear} to July ${toYear}`}
					/>
				{:else if mapError}
					<p class="status">{mapError}</p>
				{:else}
					<p class="status">Loading map…</p>
				{/if}
			</div>
			<!-- Vertical year range at the top right of the map, easy to reach and touch.
			     5a: shows the scroll-driven year. 5b–5c: the reader drags a start/end range. -->
			<div class="year-slot" class:bench={showBench}>
				{#if showBench}
					<YearRange years={YEARS} bind:start={rangeStart} bind:end={rangeEnd} interactive />
				{:else}
					<YearRange years={YEARS} start={2020} end={mapYear} />
				{/if}
			</div>
			<!-- Step 5b graphic: benchmark regions, narrow column left of the map -->
			<div class="graphic-rank" aria-hidden={!showBench}>
				{#if regions.length}
					<RegionShapes
						{regions}
						{color}
						highlight={NY_CSA}
						missing={BENCH.filter((b) => b.csa === null).map((b) => b.label)}
						visible={showBench}
						title={rankByRent
							? `Cities ranked by asking-rent change, ${fromYear}–${toYear}`
							: `Population change by region, July ${fromYear}–July ${toYear}`}
						rent={rankByRent
							? {
									widthByValue: DOLLAR_WIDTH,
									note: 'Shape color: population change (whole region). $ signs: asking rent, same key as the map (CoStar markets, roughly the core metro; New York = the five boroughs).'
								}
							: null}
					/>
				{/if}
			</div>
		</div>
	</div>

	<div class="steps">
		<div class="step q-step"></div>
		<!-- Step 5a: map; scrolling moves the year 2020 → 2025 (establishes the graphic) -->
		<div class="step" class:active={step === MAP_STEP} class:pre={step < MAP_STEP}>
			<div class="step-text">
				<p class="card-text">
					New York City lost <span class="hl">4.4%</span> of its residents by 2022, then regained more than half of
					that loss by 2025. The rest of the region grew every year.
				</p>
			</div>
		</div>

		<!-- Steps 5b + 5c share one text column (like 2b + 2c); the .step divs are empty scroll triggers. -->
		<div class="step-group">
			<div class="group-text">
				<p class="card-text" class:active={step === BENCH_STEP || step === EXPLORE_MAP_STEP}>
					From 2020 to 2025 the New York region ranks <span class="hl">7th</span> of 9. Only Chicago and San
					Francisco did worse; both lost residents.
				</p>
				<p class="card-text hint" class:active={step === EXPLORE_MAP_STEP}>
					Drag the year handles to compare other years. From 2022 to 2025 the region rises to
					<span class="hl">5th</span>, ahead of Washington, Boston, Chicago and San Francisco.
				</p>
			</div>
			<div class="group-steps">
				<!-- Step 5b: adds the benchmark regions (same 10 cities as step 2b) -->
				<div class="step trigger" data-offset="0.1"></div>
				<!-- Step 5c: same graphic; long, so readers have time to drag the years -->
				<div class="step trigger explore" data-offset="0.1"></div>
			</div>
		</div>

		<!-- Step 5d: adds proportional house arrows for the change in apartment asking rents -->
		<div class="step" class:active={step === RENT_STEP} data-offset="0.1">
			<div class="step-text">
				<p class="card-text">
					Apartment asking rents rose in all 30 counties. From 2020 to 2025 they rose about 10% in the five boroughs
					and <span class="hl">19%</span> in the rest of the region.
				</p>
				{#if rentError}<p class="status">{rentError}</p>{/if}
			</div>
		</div>
	</div>
</section>

<footer class="sources">
	<p>
		Data: share of new job ads explicitly offering hybrid or fully remote work, from Hansen, Lambert, Bloom,
		Davis, Sadun &amp; Taska, “Remote Work across Jobs, Companies, and Space” (2023), data compiled 28 Sep
		2026. File: <code>top10_remote_cities_2019_2026.csv</code>.
	</p>
	<p>
		Population: U.S. Census Bureau, Population Estimates Program, Vintage 2025, combined statistical areas and
		their counties (<code>csa-est2025-alldata.csv</code>); change is from July 1, 2020 to July 1 of each year.
		County shapes: Census Bureau 2025 cartographic boundary file (1:500,000).
	</p>
	<p>
		Rent: Source: CoStar Group, Inc. Multifamily asking rent per unit (all bedrooms and building classes), second
		quarter of each year; on the map, dollar signs show the % change between the years selected ($ under 10%, $$ 10–20%, $$$ 20% or more;
		hover a county for the exact %); the city list uses the same signs. With width on, wider signs mean a bigger change. Connecticut values are for Fairfield County, which covers both Census planning
		regions shown. A few counties have few tracked apartments (Pike, Putnam, Hunterdon, Sussex).
	</p>
</footer>
</div>

<style>
	/* ---- Title page (precedent: Dropbox "State of Work") ---------------------- */
	/* Same position and type sizes as the City Planner story's opening card: a block centred on screen,
	   left-aligned text, max 960px wide (title 26ch, paragraph 34em). */
	.title-page {
		position: relative;
		min-height: 100vh;
		min-height: 100svh;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 24px;
		background: var(--pink-bg); /* step 0: pink */
	}
	.title-inner {
		width: 100%;
		max-width: 960px;
	}
	h1 {
		max-width: 26ch;
		font-size: clamp(1.9rem, 4vw, 3.3rem);
		font-weight: 700;
		line-height: 1.08;
		letter-spacing: -0.01em;
		color: var(--ink);
		text-wrap: pretty;
	}
	.subtitle {
		max-width: 34em;
		margin-top: 32px;
		font-size: clamp(1.1rem, 1.8vw, 1.35rem);
		line-height: 1.5;
		color: var(--ink-2);
	}
	@media (max-width: 560px) {
		.subtitle {
			margin-top: 20px;
		}
	}
	.title-animation {
		/* placeholder for the scroll-activated title animation (TBD) */
		display: none;
	}
	/* no scroll cue on the title page: the landing page's arrow already invites scrolling */

	/* ---- Scrollytelling ------------------------------------------------------ */
	.scrolly {
		position: relative;
	}
	.scrolly {
		/* three columns: step 2b bars (left) | line chart (centered) | step text (right).
		   Both side columns share one width so the line chart sits in the middle of the screen. */
		--side: min(22vw, 300px);
		--gap: 48px;
		--max: 1440px;
	}
	.graphic {
		position: sticky;
		top: 0;
		height: 100vh;
		height: 100svh;
		width: 100%;
	}
	.graphic-inner {
		position: relative;
		height: 100%;
		max-width: var(--max);
		margin: 0 auto;
		padding: 48px calc(var(--side) + var(--gap) + 32px);
		display: flex;
		flex-direction: column;
	}
	.graphic-chart {
		flex: 1;
		min-height: 0;
	}
	.graphic-rank {
		position: absolute;
		left: 32px;
		width: var(--side);
		top: 48px; /* aligned with the top of the line chart */
		pointer-events: none;
	}
	.status {
		color: var(--ink-muted);
	}
	.steps {
		position: relative;
		margin-top: -100vh;
		margin-top: -100svh;
		padding: 60vh 0 70vh; /* top: the chart pins before drawing starts; bottom: stays pinned until the last step */
		pointer-events: none;
		max-width: var(--max);
		margin-left: auto;
		margin-right: auto;
	}
	.step {
		min-height: 90vh;
		display: flex;
		justify-content: flex-end; /* text column on the right */
		align-items: flex-start;
		padding: 0 32px 30vh; /* bottom padding: text un-sticks before the next step's text arrives */
	}
	.step-text {
		/* no visible box: plain text on the page color (the background only hides what scrolls beneath) */
		pointer-events: auto;
		width: var(--side);
		position: sticky;
		top: 8vh; /* sits above the step 2b bars */
		background: var(--page);
		padding: 4px 0;
	}
	/* Steps 2b + 2c: one sticky text column over two empty scroll triggers (same grid cell). */
	.step-group {
		display: grid;
		padding: 0 32px;
	}
	.group-text,
	.group-steps {
		grid-area: 1 / 1;
	}
	.group-text {
		justify-self: end;
		align-self: start;
		position: sticky;
		top: 8vh;
		width: var(--side);
		pointer-events: auto;
		z-index: 1;
	}
	.group-text .card-text {
		background: var(--page);
		padding: 4px 0;
		opacity: 0.3;
		transition: opacity 250ms ease;
	}
	.group-text .card-text.active {
		opacity: 1;
	}
	/* 2c lands just below 2b and stays hidden until its step */
	.group-text .hint {
		margin-top: 40px;
		opacity: 0;
	}
	.step.trigger {
		min-height: 0;
		height: 60vh;
		padding: 0;
	}
	/* step 2c stays on screen longer so readers can hover the line and explore the ranking */
	.step.trigger.explore {
		height: 110vh;
	}
	/* inactive steps: fade the text */
	.step-text > :global(*) {
		opacity: 0.3;
		transition: opacity 250ms ease;
	}
	.step.active .step-text > :global(*) {
		opacity: 1;
	}
	.card-text {
		font-size: 1.15rem;
		font-weight: 400;
		line-height: 1.45;
		color: var(--ink);
	}
	/* key phrase: green underline (green = highlight) */
	.hl {
		text-decoration: underline;
		text-decoration-color: var(--green);
		text-decoration-thickness: 3px;
		text-underline-offset: 5px;
	}

	@media (max-width: 760px) {
		.scrolly {
			--side: auto;
		}
		.graphic-inner {
			padding: 20px 16px 16px;
		}
		.graphic-chart {
			flex: none;
			height: 50svh; /* chart stays in the top part of the screen; text uses the bottom */
		}
		.graphic-rank {
			/* on phones the bars replace the line chart in the same spot */
			left: 16px;
			right: 16px;
			width: auto;
			top: 20px;
			bottom: auto;
			height: 50svh;
			transform: none;
			background: var(--page);
		}
		.graphic-rank[aria-hidden='true'] {
			background: transparent;
		}
		.step {
			padding: 0 16px;
			align-items: flex-end;
		}
		.step-text {
			width: 100%;
			/* text pins to the bottom of the screen while its step scrolls through */
			position: sticky;
			top: auto;
			bottom: 3svh;
			padding: 12px 0;
		}
		.card-text {
			font-size: 1.1rem;
		}
		.step-group {
			padding: 0 16px;
		}
		.group-text {
			width: 100%;
			align-self: end;
			top: auto;
			bottom: 3svh;
		}
		.group-text .hint {
			margin-top: 8px;
		}
	}

	/* ---- Scene 2a: isotype (layers: figures behind, narrative + number in the empty middle) */
	.iso-bg {
		position: absolute;
		inset: 0;
		padding: 16px 16px 40px;
	}
	/* the number sits just below the middle of the screen; the narration rests right above it */
	.data-label {
		position: absolute;
		left: 50%;
		top: calc(50% + 32px);
		transform: translateX(-50%);
		display: flex;
		flex-direction: column;
		align-items: center;
		font-variant-numeric: tabular-nums;
		pointer-events: none;
	}
	.dl-value {
		font-size: clamp(2.2rem, 4.2vw, 3.4rem);
		font-weight: 700;
		line-height: 1.05;
		color: var(--green);
	}
	.dl-sub {
		font-size: 14px;
		color: var(--ink-2);
	}
	.dl-key {
		position: absolute;
		left: 50%;
		bottom: 14px;
		transform: translateX(-50%);
		margin: 0;
		display: flex;
		align-items: center;
		gap: 6px;
		white-space: nowrap;
		font-size: 12px;
		color: var(--ink-muted);
	}
	.key-laptop {
		display: inline-block;
		width: 12px;
		height: 8px;
		border-radius: 1px;
		background: var(--pink);
	}
	.iso-scene .step.overlay {
		justify-content: center;
		align-items: flex-start;
		padding: 0 16px;
	}
	.narrative {
		position: sticky;
		top: 50vh;
		transform: translateY(calc(-100% - 24px)); /* rests above the number, with a gap */
		max-width: 24ch;
		margin: 0;
		padding: 0;
		color: var(--ink);
		text-align: center;
		font-size: clamp(1.4rem, 2.5vw, 2.1rem);
		font-weight: 400;
		line-height: 1.3;
		/* no box: a halo in the page colour keeps the text legible while it scrolls over the figures */
		text-shadow:
			0 0 6px var(--page),
			0 0 12px var(--page),
			0 0 18px var(--page);
		pointer-events: auto;
		opacity: 0;
		transition: opacity 300ms ease;
	}
	.step.active .narrative {
		opacity: 1;
	}
	/* key phrase: a green underline (not coloured text) */
	.narrative :global(.hl) {
		text-decoration-line: underline;
		text-decoration-color: var(--green);
		text-decoration-thickness: 2px;
		text-underline-offset: 0.2em;
		text-decoration-skip-ink: none;
	}
	/* scene 0: the two shares in the highlight green */
	.subtitle .num {
		color: var(--green);
		font-weight: 700;
	}
	/* ---- Scene 2b: occupations line-up -------------------------------------- */
	.occ-scene .graphic {
		background: var(--pink-bg);
	}
	.occ-bg {
		position: absolute;
		inset: 0;
		z-index: 1;
		background: var(--pink-bg); /* opaque: covers the question as it slides in */
	}
	.occ-bg.slide {
		transition: transform 1100ms cubic-bezier(0.45, 0, 0.2, 1);
	}
	.occ-bg.slid-out {
		transform: translateX(-100%);
	}
	/* 2b-i starts a little after the wall pins, so the figures stand alone first */
	.occ-scene .steps {
		padding: 40vh 0 40vh;
	}
	.step.occ-step {
		min-height: 0;
		height: 150vh;
		padding: 0;
	}
	/* one figure joins about every 50vh of scrolling */
	.step.occ-step.add {
		height: 330vh;
	}
	.occ-narr {
		position: absolute;
		z-index: 2;
		top: 4vh;
		left: 50%;
		transform: translateX(-50%);
		width: min(920px, calc(100% - 32px));
		text-align: center;
		/* a halo in the wall colour keeps the text legible over the rule lines */
		text-shadow:
			0 0 4px var(--pink-bg),
			0 0 10px var(--pink-bg);
	}
	.occ-later {
		opacity: 0;
		transition: opacity 250ms ease;
	}
	.occ-later.show {
		opacity: 1;
		transition: opacity 500ms ease 900ms; /* the laptops take ~1.1 s to swipe in */
	}
	.occ-lead {
		margin: 0;
		font-size: clamp(1.2rem, 2vw, 1.6rem);
		line-height: 1.3;
		color: var(--ink);
	}
	.occ-key {
		z-index: 2;
		bottom: 10px;
		white-space: normal;
		text-align: center;
		width: calc(100% - 32px);
		justify-content: center;
		color: var(--ink-2);
	}

	/* ---- Scene 3: time use ------------------------------------------------------ */
	.step.time-step {
		min-height: 0;
		height: 120vh;
		padding: 0;
	}
	.time-narr {
		position: absolute;
		top: 4vh;
		left: 50%;
		transform: translateX(-50%);
		width: min(820px, calc(100% - 32px));
		text-align: center;
	}
	.grid-scene .steps {
		padding: 60vh 0 50vh;
	}
	/* 3a: the grid fills the screen edge to edge; 3b: it shrinks to ~80% of the screen, centred, with room for
	   the question above and the hour labels on the left */
	.grid-chart {
		position: absolute;
		z-index: 1; /* over the scene question (3a) */
		top: 0;
		right: 0;
		bottom: 0;
		left: 0;
		transition:
			top 1800ms cubic-bezier(0.45, 0, 0.2, 1),
			right 1800ms cubic-bezier(0.45, 0, 0.2, 1),
			bottom 1800ms cubic-bezier(0.45, 0, 0.2, 1),
			left 1800ms cubic-bezier(0.45, 0, 0.2, 1);
	}
	.grid-chart.inset {
		top: calc(4vh + 190px);
		right: 10vw;
		bottom: 9vh; /* room for the two-line labels under the re-sorted columns */
		left: 10vw;
	}
	/* beat narration: all beats in one grid cell, the active one shown */
	.grid-beats {
		display: grid;
	}
	.grid-beats > p {
		grid-area: 1 / 1;
		margin: 0;
		opacity: 0;
		transition: opacity 300ms ease;
	}
	.grid-beats > p.active {
		opacity: 1;
		transition: opacity 400ms ease 200ms;
	}
	.grid-sub :global(b) {
		font-weight: 700;
	}
	.grid-sub :global(.hl) {
		color: var(--ink);
		text-decoration-line: underline;
		text-decoration-color: var(--green);
		text-decoration-thickness: 2px;
		text-underline-offset: 0.2em;
	}
	/* the explanation waits until the question has gone */
	.step.pre .step-text > :global(*) {
		opacity: 0;
	}
	/* question beats: an empty step, about one screen of scrolling */
	.step.q-step {
		min-height: 0;
		height: 150vh; /* first half: the question alone; second half: the visualization underneath */
		padding: 0;
	}
	.step.time-step.qbeat {
		height: 160vh;
	}
	/* the visualization waits for the second half of the question beat */
	.vis {
		transition: opacity 700ms ease;
	}
	.vis.vis-hidden {
		opacity: 0;
	}
	.data-label,
	.dl-key {
		transition: opacity 400ms ease;
	}
	.data-label.hide,
	.dl-key.hide {
		opacity: 0;
	}
	.step.time-step.short {
		height: 90vh;
	}
	/* the narration takes the title's place, so it reads as the main text */
	.grid-sub {
		justify-self: center;
		max-width: 44em;
		font-size: clamp(1.05rem, 1.55vw, 1.3rem);
		line-height: 1.4;
		color: var(--ink);
	}

	@media (max-width: 760px) {
		.iso-bg {
			padding: 12px 8px 36px;
		}
		.occ-lead {
			font-size: 1.05rem;
		}
			.grid-sub {
			font-size: 1rem;
		}
		.grid-chart.inset {
			top: calc(4vh + 230px);
			right: 12px;
			bottom: 4vh;
			left: 48px;
		}

		.narrative {
			font-size: 1.2rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.narrative {
			transition: none;
		}
	}

	/* ---- Scene 5 map ---------------------------------------------------------- */
	/* the map leaves a strip on its right for the vertical year range */
	.scene5 .graphic-chart {
		padding-right: 72px;
	}
	.year-slot {
		position: absolute;
		top: 120px; /* just below the title and legend */
		right: calc(var(--side) + var(--gap) + 32px); /* right edge of the map column */
		z-index: 2;
	}
	@media (max-width: 760px) {
		.scene5 .graphic-chart {
			padding-right: 60px;
		}
		.year-slot {
			top: 96px;
			right: 16px;
		}
		/* 5b–5c on phones: the list covers the map, so the slider column gets its own background */
		.year-slot.bench {
			top: 20px;
			right: 0;
			padding-right: 16px;
			padding-top: 76px;
			height: 50svh;
			background: var(--page);
		}
		/* the benchmark list (5b–5c) also leaves room for the year range */
		.scene5 .graphic-rank {
			right: 76px;
		}
	}
	.map-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 24px;
	}
	.map-label {
		flex-basis: 100%;
		color: var(--ink);
		font-size: 14px;
		font-weight: 600;
	}
	.map-legend {
		display: flex;
		align-items: flex-start;
		gap: 8px;
		color: var(--ink-2);
		font-size: 12px;
	}
	.legend-word {
		line-height: 10px;
	}
	.ramp-wrap {
		display: flex;
		flex-direction: column;
		gap: 3px;
		width: 160px;
	}
	.ramp {
		position: relative;
		height: 10px;
		border-radius: 2px;
	}
	/* zero mark: a short dark tick through the middle of the bar */
	.ramp .zero {
		position: absolute;
		left: 50%;
		top: -3px;
		width: 2px;
		height: 16px;
		margin-left: -1px;
		background: var(--ink);
		border-radius: 1px;
	}
	.legend-ticks {
		display: flex;
		justify-content: space-between;
		color: var(--ink-muted);
		font-size: 11px;
		font-variant-numeric: tabular-nums;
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
