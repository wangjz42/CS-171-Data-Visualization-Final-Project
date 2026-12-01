<!--
  New Yorker story (Emily): the scrollytelling page, now a component loaded by the landing page
  (src/routes/+page.svelte) when the reader picks "New Yorker". Rules: see CLAUDE.md. Scene plan + narration: see STORYBOARD.md.
  Narration below is DRAFT text from STORYBOARD.md and is awaiting review.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';

	// onswitch: the landing page's hand-off to the other story (4b's "urban planner's story" choice)
	let { onswitch }: { onswitch?: () => void } = $props();
	// Emily's styles; every element rule is scoped to .ny-story (see app.css) so they don't reach the other story.
	import '../../app.css';
	import { csv } from 'd3';
	import { type Row } from '#lib/components/LineChart.svelte';
	import OccLineup, { type OccFigure } from '#lib/components/OccLineup.svelte';
	import SceneQuestion from '#lib/components/SceneQuestion.svelte';
	import TimeGrid, { type GridPerson, type GridCategory, type GridInfo, type GridBlock, type GridBars } from '#lib/components/TimeGrid.svelte';
	import IsoPeople from '#lib/components/IsoPeople.svelte';
	import ProfileForm from '#lib/components/ProfileForm.svelte';
	import ProfileReport from '#lib/components/ProfileReport.svelte';
	import { buildReport, EMPTY_PROFILE, MIN_N, OPTIONS, rowKey, type Profile, type ReportRow, type ReportTables } from '#lib/report.js';

	// Scene 0 (exposition): the question this story answers, about everyday life in New York.
	const QUESTION = 'Has remote work made life in New\u00a0York better?'; // no break inside "New York"
	const CITY = 'New York, NY';

	// ---- Data (loaded in the browser with d3.csv) ------------------------------
	let data: Row[] = $state([]); // NYC monthly rows (isotype, scene 1)
	let loadError = $state('');



	// ---- Scene state -----------------------------------------------------------
	// One owner: only Scrollama's onStepEnter sets `step`.
	let step = $state(0);
	// Progress (0..1) through each isotype step, from onStepProgress; it moves the month shown.
	let isoProgress = $state([0, 0, 0, 0, 0, 0, 0]);

	// Step plan (mirrors STORYBOARD.md). Each later step changes ONE thing.
	//   step 0 = scene 1 question beat ("What happened to working from home?")
	//   steps 1–7 = 1a … 1g: isotype, 100 figures = 100 NYC job ads; marked = ads offering remote or hybrid
	//               work. Each step scrolls through its own months (ISO_BEATS below).
	//   step 8 = scene 2 question beat ("Who gets to work remotely?"): the question in the middle of the pink page; in the
	//               second half the line-up (rule lines + figures) slides in from the left and covers it
	//   step 9 = 2a: occupations line-up, ranks 6–10 (figure height = remote/hybrid share, US); builds up as it
	//               scrolls: figures only → rank + title (flashcards) → laptops swipe in + share + 2019 line
	//   step 10 = 2b (long, progress-driven): the scale shrinks to 0–30 %, then ranks 5, 4, 3, 2, 1 swipe in from
	//                the left one at a time, each pushing the figures already standing to the right
	//   (Archive A, the NYC line chart + city ranking: archive/archive-A-city-rank.md)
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
	//   (Archive B, the time-use stacked bars: archive/archive-B-time-use-bars.md)
	//   (Archive D, the population map + rents, was scene 4: archive/archive-D-population-map-rents.md)
	// Every scene opens with a question beat (SCENE_Q): the question the scene answers, large in the middle of the
	// screen over the visualization. Scene 3's question sits on its first beat (the full-bleed grid).
	const ISO_Q = 0;
	const ISO_STEPS = [1, 2, 3, 4, 5, 6, 7];
	const OCC_Q = 8;
	const OCC_STEPS = [9, 10];
	const GRID_STEPS = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];
	// scene 4: 4a the questionnaire ("Who are you?"), 4b the report (an A4 sheet that scrolls past)
	const REPORT_STEPS = [25, 26];
	// A question beat has two halves (progress through its step): first the question alone on the empty background,
	// then the visualization appears underneath it. The next step removes the question and the explanation begins.
	// Scene 3's question beat is GRID_STEPS[0] (the grid comes in full bleed under it).
	let qProgress: Record<number, number> = $state({});
	const Q_STEPS = $derived([ISO_Q, OCC_Q, GRID_STEPS[0]]);
	const visShown = (q: number) => step > q || (step === q && (qProgress[q] ?? 0) >= 0.45);
	// Scene 2 wall (Emily, Nov 29: a grey gradient with noise; flat walls to compare with ?occ=flat-a … flat-d, or pink).
	// The color covers only the scale (top line to the 0% line); the rest of the screen is the page, as in scene 1.
	// Each option sets the wall, its rule lines, the figures' inner shadow and (dark wall) the readings above the heads.
	type OccWall = { name: string; vars: Record<string, string>; gradient?: { light: string; dark: string; noise?: number } };
	// Emily's mockup (Nov 29): the scene 3 Okabe–Ito greys, sleep (light, at 30%) to work (darker, at 0%), 10% noise
	const OCC_BG: Record<string, OccWall> = {
		a: {
			name: 'Okabe–Ito greys + 10% noise',
			// Nov 29 tune: noise 10%, grid lines 6% (minor) / 16% (every 5%), inner shadow 25% stronger
			vars: { '--occ-rule': 'rgba(70, 78, 90, 0.06)', '--occ-rule-major': 'rgba(70, 78, 90, 0.16)', '--occ-inner': 'rgba(70, 80, 95, 0.56)', '--occ-halo': '#f2eef0' },
			gradient: { light: '#f2eef0', dark: '#aeb7c0', noise: 0.1 }
		},
		pink: { name: 'Pink (before)', vars: { '--occ-wall': 'var(--pink-bg)' } },
		'flat-a': { name: 'Paper', vars: { '--occ-wall': '#e9e5e7', '--occ-rule': 'rgba(60, 50, 56, 0.12)', '--occ-rule-major': 'rgba(60, 50, 56, 0.3)', '--occ-inner': 'rgba(60, 45, 52, 0.4)' } },
		'flat-b': { name: 'Stone', vars: { '--occ-wall': '#cdc7ca', '--occ-rule': 'rgba(40, 34, 38, 0.14)', '--occ-rule-major': 'rgba(40, 34, 38, 0.32)', '--occ-inner': 'rgba(40, 30, 35, 0.42)' } },
		'flat-c': { name: 'Sky (Okabe–Ito blue, light)', vars: { '--occ-wall': '#b9d6ea', '--occ-rule': 'rgba(20, 60, 100, 0.13)', '--occ-rule-major': 'rgba(20, 60, 100, 0.32)', '--occ-inner': 'rgba(20, 50, 90, 0.4)' } },
		'flat-d': { name: 'Ink', vars: { '--occ-wall': '#2b2a31', '--occ-reading': '#6fd39a', '--occ-rule': 'rgba(255, 255, 255, 0.1)', '--occ-rule-major': 'rgba(255, 255, 255, 0.26)', '--occ-inner': 'rgba(0, 0, 0, 0.55)' } }
	};
	let occBg = $state('a');
	const occVars = $derived(Object.entries(OCC_BG[occBg].vars).map(([k, v]) => `${k}: ${v}`).join('; '));
	const SCENE_Q = {
		iso: 'What happened to working from home?',
		occ: 'Who gets to work remotely?',
		grid: 'How does remote work change our day?'
	};


	// Everything the charts show is derived from `step` (and isoProgress for the isotype steps).

	// Isotype (scene 1): narration and the months each step scrolls through ('YYYY-MM', inclusive; null = latest month).
	// Every number is checked in STORYBOARD.md (scene 1, evidence).
	const ISO_BEATS: { from: string; to: string | null; html: string; wide?: boolean }[] = [
		{ from: '2019-01', to: '2019-12', html: 'Prior to COVID, fewer than <span class="hl">5 in 100</span> jobs offered remote or hybrid work.' },
		{ from: '2020-01', to: '2020-06', html: 'In spring 2020, that number <span class="hl">more than doubled</span> in two months.' },
		{ from: '2020-07', to: '2022-03', html: 'For two years, it remained at about <span class="hl">15</span>.' },
		{ from: '2022-04', to: '2023-04', html: 'Two years after COVID, the share of remote jobs offered climbed to <span class="hl">20</span>.' },
		{ from: '2023-05', to: '2024-04', html: 'As back-to-office popularized, the share eased slightly, to about <span class="hl">16</span> by spring 2024.' },
		{ from: '2024-05', to: '2024-07', html: 'Not long after, the share was back at <span class="hl">20%</span>, mostly because there were less job openings; the number of remote ads barely changed.', wide: true },
		{ from: '2024-08', to: null, html: 'Close to its highest since 2019: in August 2026, about <span class="hl">20</span> in every <b>100</b> New York job ads offered hybrid or remote work.' }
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
	// Occupations line-up (scene 2). Data: top25_remote_occupations_2019_2026_summary.csv (R script
	// top25_remote_occupations.R): US job ads, Jan 2019–Aug 2026, posting-weighted share offering remote or hybrid
	// work, ranked by Remote_Share_Pct. Images: static/images/*_pink.png (Emily, Nov 29: cutouts in the page's pale pink,
	// trimmed to the figure; same sizes as the white versions, so the laptop positions still fit).
	// Titles are the occupation names in the data (SOC 2018 minor groups), not abbreviated. w × h = image size (px).
	// Laptops: centre (share of the figure's width/height) and the lid's two edges (units of figure height).
	// Measured from Emily's mockups.
	type Laptop = { cx: number; cy: number; u: [number, number]; v: [number, number] };
	const OCC_IMG: Record<string, { src: string; w: number; h: number; laptop: Laptop }> = {
		'23-1000': { src: asset('images/judge_pink.png'), w: 168, h: 310, laptop: { cx: 0.537, cy: 0.334, u: [0.127, 0.007], v: [-0.007, 0.08] } },
		'15-2000': { src: asset('images/mathematical science_pink.png'), w: 200, h: 561, laptop: { cx: 0.837, cy: 0.231, u: [0.128, 0.001], v: [-0.004, 0.085] } },
		'27-3000': { src: asset('images/media professionals_pink.png'), w: 641, h: 1116, laptop: { cx: 0.295, cy: 0.408, u: [0.139, -0.003], v: [0.049, 0.095] } },
		'15-1200': { src: asset('images/software engineer_pink.png'), w: 250, h: 575, laptop: { cx: 0.326, cy: 0.393, u: [0.043, 0.144], v: [-0.087, 0.027] } },
		'11-2000': { src: asset('images/advertising marketing_pink.png'), w: 312, h: 554, laptop: { cx: 0.203, cy: 0.572, u: [0.119, -0.094], v: [0.056, 0.073] } },
		'13-1000': { src: asset('images/business operations_pink.png'), w: 204, h: 334, laptop: { cx: 0.835, cy: 0.39, u: [0.126, 0.075], v: [-0.045, 0.078] } },
		// the last four: Emily's second mockup (Nov 28)
		'19-3000': { src: asset('images/social scientist_pink.png'), w: 147, h: 338, laptop: { cx: 0.486, cy: 0.386, u: [0.171, -0.003], v: [0, 0.087] } },
		'13-2000': { src: asset('images/financial specialists_pink.png'), w: 275, h: 593, laptop: { cx: 0.135, cy: 0.244, u: [0.097, 0.084], v: [-0.046, 0.067] } },
		'41-4000': { src: asset('images/sales representative_pink.png'), w: 149, h: 480, laptop: { cx: 0.509, cy: 0.282, u: [0.037, -0.116], v: [0.077, 0.028] } },
		'23-2000': { src: asset('images/legal support worker_pink.png'), w: 864, h: 1651, laptop: { cx: 0.837, cy: 0.249, u: [0.121, 0.05], v: [-0.029, 0.068] } }
	};
	let occRows: { rank: number; soc: string; title: string; pct: number; share2019: number; rank2019: number; rank2026: number; of2019: number }[] =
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
	// 2b is one long step: as it scrolls, ranks 5, 4, 3, 2, 1 join the line-up one at a time.
	let occProgress = $state(0);

	// ---- Scene 4: "Your NYC Remote Work Report" -------------------------------------------------------------
	// The viewer's answers (4a) pick rows of the report tables (static/wfh_report/, ACS 2024, NYC; made by
	// scripts/prepare_report_web.py from wfh_profile_report_data.R) and fill the statements of the sheet (4b).
	let profile: Profile = $state({ ...EMPTY_PROFILE });
	let reportTables: ReportTables | null = $state(null);
	let reportError = $state('');
	const report = $derived(reportTables ? buildReport(profile, reportTables) : null);
	// the photo follows the answer to "Sex" (Emily's isotypes)
	const reportPhoto = $derived(
		asset((profile.sex === 'Female' ? 'images/women isotype.png' : profile.sex === 'Male' ? 'images/men isotype.png' : 'iso_figure.png') as 'iso_figure.png')
	);
	// a remote worker holds the pink laptop: Emily's layer over the figure, in 4a and 4b (Nov 29)
	const reportOverlay = $derived(profile.remote === 'yes' ? asset('images/remote png.png' as 'iso_figure.png') : null);

	// After the report (Emily, Nov 29): 1) a random profile: random answers to the seven questions. The five
	// survey answers are drawn among the combinations at least MIN_N people in the survey match exactly (121 of the
	// 3,900 possible), so the random report is one the survey can describe; borough and remote are drawn freely.
	// Then back to the top of the sheet. 2) the urban planner's story: back to the landing page's first step with
	// "Urban Planner" chosen.
	const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
	const fullProfiles = $derived.by(() => {
		const t = reportTables as ReportTables | null; // (TS narrows the $state(null) to null here)
		return t ? [...t.odds.values()].filter((r) => !r.key.includes('Any') && r.n >= MIN_N).map((r) => r.key) : [];
	});
	function randomProfile() {
		const now = [profile.age, profile.sex, profile.household, profile.education, profile.industry].join('|');
		const keys = fullProfiles.filter((k) => k !== now);
		const [age, sex, household, education, industry] = keys.length
			? pick(keys).split('|')
			: [pick(OPTIONS.age), pick(OPTIONS.sex), pick(OPTIONS.household), pick(OPTIONS.education), pick(OPTIONS.industry)];
		profile = { age, sex, household, education, industry, borough: pick(OPTIONS.borough), remote: pick(['yes', 'no']) };
		if (reportStepEl) {
			const top = window.scrollY + reportStepEl.getBoundingClientRect().top - vh * 0.5 + 2;
			window.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
		}
	}
	function toPlanner() {
		if (onswitch) onswitch();
		else location.href = `${location.pathname}#urban-planner`; // opened on its own: the landing page reads the hash
	}

	// 4b: the sheet is taller than the screen; scrolling the beat moves it up until its foot is in view
	let vh = $state(800);
	let sheetH = $state(0);
	const SHEET_GAP = 32; // px of page above and below the sheet
	const sheetOverflow = $derived(Math.max(0, sheetH + 2 * SHEET_GAP - vh));
	const reportStepH = $derived(vh * 0.5 + sheetOverflow); // one scroll module, plus the sheet's overflow
	// how far the reader has scrolled into 4b (px), read from the step itself on scroll (its height changes with the
	// sheet, so Scrollama's cached progress is not used here)
	let reportStepEl: HTMLDivElement | undefined = $state();
	let reportScrolled = $state(0);
	const onReportScroll = () => {
		if (reportStepEl) reportScrolled = vh * 0.5 - reportStepEl.getBoundingClientRect().top;
	};
	const sheetShift = $derived(Math.min(sheetOverflow, Math.max(0, reportScrolled - vh * 0.15)));
	// 2a builds up as it scrolls: figures only on the way in; rank + title on reaching the step; then laptops,
	// the remote share and the 2019 line.
	let occBuild = $state(0);
	const occStage = $derived(step < OCC_STEPS[0] ? 0 : step > OCC_STEPS[0] ? 2 : occBuild < 0.3 ? 1 : 2);
	const occAdded = $derived(
		// one figure per scroll module (50vh of the 250vh step), the last one held for a module
		step < OCC_STEPS[1] ? 0 : step > OCC_STEPS[1] ? 5 : Math.min(5, 1 + Math.floor(occProgress / 0.2))
	);
	// Scene 3: time use on a workday (American Time Use Survey via IPUMS; five boroughs, 2020–2025, weighted).
	// Data: static/atus_demographics_outputs/02_group_summary.csv (R script atus_demographics_g1_g2.R, Final Project).
	// G1 = worked at home on the diary day (any work episode at home); G2 = worked that day, none of it at home.
	// One diary day per person, so this compares different people, not the same person on two days.
	// Activities are mutually exclusive ATUS codes; "Everything else" = 1,440 minus the rest.
	// (The time-use stacked bars that used these means are archived (Archive B): archive/archive-B-time-use-bars.md.)
	// Scene 3a–b day grid: static/atus_demographics_outputs/05_timeline_slots.csv (R script atus_timeline_slots.R): one
	// row per person, 288 letters = what they were doing in each 5 minutes from 4 am. Columns already in page order
	// (Group 1, then Group 2, each by work start time).
	// Color schemes to compare (COLOR.md, "Day grid"): pick one with ?grid=a|b|c|d|e|f|g|h in the URL; GRID_DEFAULT otherwise.
	// Nine colors: "other travel" shares the "everything else" color (ten hues would be too many to tell apart).
	// Codes: S sleep, W work, C commute, H housework, K care, X sports, L leisure, E eating, O everything else.
	const GRID_DEFAULT = 'c'; // Okabe–Ito (Emily, Nov 29, chosen over ColorBrewer Set2); Night ('b') with ?grid=b
	const GRID_SCHEMES: Record<string, { name: string; colors: Record<string, string> }> = {
		a: { name: 'Story', colors: { S: '#cbb6c0', W: '#7d7278', C: '#e46a9e', H: '#f2a600', K: '#6a4ce2', X: '#0f7a43', L: '#2ab0e8', E: '#c0392b', O: '#f3ecef' } },
		b: { name: 'Night', colors: { S: '#2f2a4a', W: '#c6bcc2', C: '#e46a9e', H: '#f2a600', K: '#8a63f0', X: '#1f9d55', L: '#2ab0e8', E: '#b02a1a', O: '#f5eff2' } },
		// Okabe–Ito with a light work color and sleep the lightest (Emily, Nov 29; was S #cbc2c7, W #0072b2, O #faf8f9)
		c: { name: 'Okabe–Ito', colors: { S: '#f2eef0', W: '#aeb7c0', C: '#d55e00', H: '#e69f00', K: '#cc79a7', X: '#009e73', L: '#56b4e9', E: '#f0e442', O: '#d9d2d6' } },
		d: { name: 'Focus: commute', colors: { S: '#e9e1e5', W: '#b3a7ad', C: '#d6246e', H: '#ddd4d9', K: '#ddd4d9', X: '#ddd4d9', L: '#ddd4d9', E: '#ddd4d9', O: '#ddd4d9' } },
		// Paul Tol (personal.sron.nl/~pault) and ColorBrewer qualitative sets, Nov 29 preview (COLOR.md, "Day grid")
		e: { name: 'Tol bright', colors: { S: '#d6d2d6', W: '#3d3b40', C: '#ee6677', H: '#ccbb44', K: '#aa3377', X: '#228833', L: '#66ccee', E: '#4477aa', O: '#ffffff' } },
		f: { name: 'Tol muted', colors: { S: '#332288', W: '#aaa4aa', C: '#cc6677', H: '#ddcc77', K: '#aa4499', X: '#117733', L: '#88ccee', E: '#882255', O: '#ffffff' } },
		g: { name: 'ColorBrewer Set2', colors: { S: '#e3dfe1', W: '#b3b3b3', C: '#fc8d62', H: '#ffd92f', K: '#e78ac3', X: '#66c2a5', L: '#8da0cb', E: '#a6d854', O: '#ffffff' } },
		h: { name: 'ColorBrewer Dark2', colors: { S: '#d9d5d7', W: '#666666', C: '#d95f02', H: '#e6ab02', K: '#7570b3', X: '#1b9e77', L: '#66a61e', E: '#e7298a', O: '#ffffff' } }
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
	// exercise, care, housework = hollow bars, the people who did the activity filled in the sleep color of the scheme, the
	// activity in its own color
	// the base of the bars = the scheme's sleep color (Night #2f2a4a, Okabe–Ito #cbc2c7; Emily, Nov 29)
	const gridSleep = $derived((GRID_SCHEMES[gridScheme] ?? GRID_SCHEMES[GRID_DEFAULT]).colors.S);
	const gridSleepDark = $derived(parseInt(gridSleep.slice(1, 3), 16) < 0x80);
	// bars (people beats): see GridBars in TimeGrid; fill = behind the people who did the activity ('hollow' only)
	// notes = secondary insights, shown under each block's icon (Emily, Nov 29), keyed by trait level
	const GRID_BEATS: { focus: string[] | null; html: string; who?: Who; bars?: GridBars; fill?: string; notes?: Record<string, string> }[] = [
		{ focus: null, html: 'The American Time Use Survey records how participants spent one day, minute by minute. Every column is one New Yorker\'s workday, recorded between 2020 and 2025.' },
		{ focus: ['W'], html: 'On WFH days, <b>work</b> ends later (about 6 pm vs 5 pm on weekdays) and is more broken up, with other things mixed in. Overall, <span class="hl">30 minutes less work</span> on WFH days (7 h 15 min vs 7 h 45 min).' },
		{ focus: ['C'], html: 'The biggest change: the <b>commute</b>. Days away from home cost <span class="hl">1 h 11 min</span> of travel; on WFH days, just 11 minutes. About an hour less travel on an average WFH day.' },
		{ focus: ['H'], html: 'On WFH days, people spent <span class="hl">half an hour more</span> on <b>housework and cooking</b>: 1 h 17 min vs 47 min.' },
		{ focus: ['S'], html: '<b>Sleep</b> barely differs (8 h 7 min vs 8 h 33 min), and WFH workers don\'t sleep in: on weekdays both wake around 7 am. They <span class="hl">go to bed later</span>, though: about 11:10 pm vs 10:30 pm.' },
		{ focus: ['K'], html: 'Time <b>caring for others</b>, mostly children at home, is more than twice as high on WFH days: <span class="hl">36 minutes vs 15</span>.' },
		{ focus: null, html: 'Hover over the grid to compare any activity.' },
		// 3i: the people view, no numbers. 3j–3n: who gets a WFH day, and who took advantage? (06_who_by_trait.csv,
		// weighted; one block per trait level, doers first; 'share' = the level's weighted share of its group)
		// narration: Emily's script (Nov 29); evidence in STORYBOARD.md, scene 3
		{ focus: null, who: { act: 'sports', split: { G1: null, G2: null }, metric: 'none' },
			html: 'Now, who has WFH days, and how do they spend them?' },
		{ focus: ['W'], who: { act: 'sports', split: { G1: 'education', G2: 'education' }, metric: 'share' },
			html: '<span class="hl">9 in 10</span> WFH workers have a college <b>degree</b>, vs about 4 in 10 of those who don\'t work from home.',
			// weighted mean work minutes by education, WFH vs commute days (atus_00009.csv; STORYBOARD.md, 3j)
			notes: {
				Graduate: 'Work about an hour less on WFH days: 7&nbsp;h&nbsp;17&nbsp;min vs 8&nbsp;h&nbsp;19&nbsp;min on commute days, the longest workday of any group.',
				"Bachelor\'s": 'Work half an hour less on WFH days: 7&nbsp;h&nbsp;7&nbsp;min vs 7&nbsp;h&nbsp;39&nbsp;min.',
				'No degree': 'Work about the same either way (7&nbsp;h&nbsp;43&nbsp;min vs 7&nbsp;h&nbsp;38&nbsp;min). Only 14 had a WFH day.'
			} },
		{ focus: ['W'], who: { act: 'sports', split: { G1: 'pay', G2: 'pay' }, metric: 'share' },
			html: 'And they\'re <b>paid</b> more: <span class="hl">6 in 10</span> earn $1,500 or more a week, vs 2 in 10 of those who worked away.',
			// medians of reported weekly earnings (02_group_summary.csv): each falls in the band it sits under
			notes: { '$1,500+': 'Typical pay of a WFH worker: $1,923 a week.', 'Under $1,500': 'Typical pay of those who worked away: $808 a week.' } },
		{ focus: ['X'], who: { act: 'sports', split: { G1: 'sex', G2: 'sex' }, metric: 'pct' }, bars: 'hollow', fill: 'sleep',
			html: 'On WFH days, men were <span class="hl">twice as likely</span> as women to <b>exercise</b>.',
			notes: { Female: '23% exercised on WFH days; on commute days, fewer than 1&nbsp;in&nbsp;10 (9%).', Male: '46% exercised on WFH days; on commute days, fewer than 1&nbsp;in&nbsp;10 (7%).' } },
		{ focus: ['K'], who: { act: 'care', split: { G1: 'sex', G2: 'sex' }, metric: 'min' }, bars: 'hollow', fill: 'sleep',
			html: 'Women spent <span class="hl">more time</span> <b>caring</b>, most of it for children.' }, // notes removed (critique.md, Nov 29)
		{ focus: ['H'], who: { act: 'housework', split: { G1: 'sex', G2: 'sex' }, metric: 'min' }, bars: 'hollow', fill: 'sleep',
			html: 'However, men on WFH days spent <span class="hl">twice as long</span> on <b>housework and cooking</b> as men on commute days.',
			notes: { Female: 'Still do more: 1&nbsp;h&nbsp;29&nbsp;min on WFH days, 1&nbsp;h&nbsp;9&nbsp;min on commute days.', Male: '1&nbsp;h on WFH days, 29&nbsp;min on commute days.' } }
	];
	// the one color for everything that is not in focus; options to compare with ?mute=a|b|c (COLOR.md, "Day grid")
	const MUTE_OPTIONS: Record<string, string> = { a: '#2f2a4a', b: '#4a2840', c: '#34313a' };
	let gridMute = $state(''); // '' = the scheme's sleep color
	// Okabe–Ito's sleep beat: sleep is the mute color itself, so that beat draws sleep darker on a pale mute
	const SLEEP_BEAT_LIGHT = { mute: '#efe9ec', focus: '#7d7178' };
	const gridBeat = $derived(Math.min(GRID_BEATS.length - 1, Math.max(0, step - GRID_STEPS[1])));
	// 3a: full bleed; 3b and after: inset with labels. Hover only in the last beat.
	const gridInset = $derived(step >= GRID_STEPS[1]);
	const gridFocus = $derived(step >= GRID_STEPS[1] && step <= GRID_STEPS[GRID_STEPS.length - 1] ? GRID_BEATS[gridBeat].focus : null);
	const gridSleepBeat = $derived(!gridSleepDark && !!gridFocus?.includes('S'));
	const gridMuteColor = $derived(gridMute ? MUTE_OPTIONS[gridMute] : gridSleepBeat ? SLEEP_BEAT_LIGHT.mute : gridSleep);
	// people beats: the activity in its own category color (graphic standard above); story beats before: white
	// Night (dark sleep): 3c–3h in white; Okabe–Ito (light sleep): every highlight in the activity's own color
	const gridFocusColor = $derived(
		!gridFocus
			? '#ffffff'
			: gridSleepBeat
				? SLEEP_BEAT_LIGHT.focus
				: GRID_BEATS[gridBeat]?.who || !gridSleepDark
					? (gridCats.find((c) => c.code === gridFocus![0])?.color ?? '#ffffff')
					: '#ffffff'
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
		Female: 'images/women isotype bw.png',
		Male: 'images/men isotype bw.png',
		'All workers': 'iso_figure.png', // 3i: the original color figure (Emily, Nov 29)
		"Bachelor's": 'images/bachelor isotype bw.png',
		Graduate: 'images/graduate isotype bw.png',
		'Under $1,500': 'images/mid income isotype bw.png',
		'$1,500+': 'images/high income isotype bw.png'
	};
	// scene 3 uses the black-and-white versions of the isotypes (Emily, Nov 29); scenes 1–2 keep the color cutout
	const SCENE3_FIGURE = 'iso_figure bw.png';
	const iconFor = (lvl: string) => asset((LEVEL_ICON[lvl] ?? SCENE3_FIGURE) as 'iso_figure.png');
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
			if (!bl) blocks.push((bl = { key, label, icon: iconFor(key), note: b.notes?.[key], rows: [] }));
			return bl;
		};
		for (const g of ['G1', 'G2']) {
			const members = gridPeople.map((p, i) => ({ p, i })).filter((x) => x.p.group === g);
			const trait = w.split[g];
			// a group not split by this beat's trait gets a block of its own (the commute beat: days away from home);
			// when neither group is split, both share one block (3i)
			// (3i: one unlabeled block for everyone, Emily, Nov 29)
			const solo = w.split.G1 || w.split.G2 ? (g === 'G1' ? 'All WFH days' : 'Days away from home') : 'All workers';
			const parts = trait
				? TRAIT_LEVELS[trait].map(([lvl, label]) => ({ key: lvl, label, lvl, list: members.filter((x) => x.p[trait] === lvl) }))
				: [{ key: solo, label: w.split.G1 || w.split.G2 ? solo : '', lvl: '', list: members }];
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



	onMount(() => {
		let scroller: { setup: Function; resize: () => void; destroy: () => void } | undefined;
		let cancelled = false;

		const onResize = () => scroller?.resize();

		(async () => {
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
					rank2026: +d.Rank_2026_Jan_Aug!,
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
			const ob = new URLSearchParams(location.search).get('occ');
			if (ob && OCC_BG[ob]) occBg = ob;
			const mu = new URLSearchParams(location.search).get('mute');
			if (mu && MUTE_OPTIONS[mu]) gridMute = mu;

			// scene 4 report tables: loaded in the background (about 11 MB), so the story does not wait for them
			(async () => {
				try {
					const NAMES = ['report_wfh_odds', 'report_commute', 'report_borough', 'report_newcomer_share', 'report_newcomer_origin', 'report_home_money'] as const;
					const [odds, commute, borough, newcomer, origin, money, states] = await Promise.all([
						...NAMES.map((n) => csv(asset(`wfh_report/${n}.csv` as 'iso_figure.png'))),
						csv(asset('wfh_report/report_newcomer_states.csv' as 'iso_figure.png'))
					]);
					if (cancelled) return;
					const toMap = (rows: Record<string, string | undefined>[]) =>
						new Map<string, ReportRow>(
							rows.map((r) => [
								rowKey(r.measure!, r.key!),
								{ measure: r.measure!, key: r.key!, est: +r.est!, moe: +r.moe!, n: +r.n!, n_yes: r.n_yes === 'NA' ? NaN : +r.n_yes! }
							])
						);
					reportTables = {
						odds: toMap(odds),
						commute: toMap(commute),
						borough: toMap(borough),
						newcomer: toMap(newcomer),
						origin: toMap(origin),
						money: toMap(money),
						states: states.map((r) => ({ place: r.origin_place!, pct: +r.share_of_newcomers_pct! }))
					};
				} catch (e) {
					reportError = 'Could not load the report tables from static/wfh_report/ (run scripts/prepare_report_web.py).';
					console.error(e);
				}
			})();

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
					if (Q_STEPS.includes(index)) qProgress[index] = p;
					if (ISO_STEPS.includes(index)) isoProgress[index - ISO_STEPS[0]] = p;
					if (index === OCC_STEPS[1]) occProgress = p;
					if (index === OCC_STEPS[0]) occBuild = p;
				})
				.onStepExit(({ index, direction }: { index: number; direction: 'up' | 'down' }) => {
					if (Q_STEPS.includes(index)) qProgress[index] = direction === 'down' ? 1 : 0;
					// Snap progress animations to their end state if the reader scrolls quickly past.
					if (ISO_STEPS.includes(index)) isoProgress[index - ISO_STEPS[0]] = direction === 'down' ? 1 : 0;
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
<svelte:window bind:innerHeight={vh} onscroll={onReportScroll} />
<div class="ny-story">

<!-- Scene 0: Title page ------------------------------------------------------->
<header class="title-page">
	<div class="title-inner">
		<h1>{QUESTION}</h1>
		<!-- intro (Nov 29): background (the job-ad numbers, scene 1) and the questions scenes 2–3 answer -->
		<p class="subtitle">
			Before COVID, fewer than <span class="num">1 in 20</span> New York job ads offered remote or hybrid work.
			Today, about <span class="num">1 in 5</span> do. In 2024, about <span class="num">1 in 8</span> New York workers
			worked mainly from home. But who actually gets that option, and what do they do with the hour the commute
			used to take? From job ads to a single day, minute by minute, here is who works from home, and how their days
			look.
		</p>
	</div>
	<!-- Title animation: scroll to activate and scroll past. TBD (design later). -->
	<div class="title-animation" aria-hidden="true"></div>
</header>

<!-- Scene 1: isotype. Layers: 100 cutout figures (background, around an empty middle), the number + month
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
		<!-- the question beat, then 1a … 1g: one short narration per stretch of months -->
		<div class="step q-step"></div>
		{#each ISO_BEATS as beat, k (beat.from)}
			<div class="step overlay" class:active={step === ISO_STEPS[k]} style:min-height={`${beatHeight(beat)}vh`}>
				<p class="narrative" class:wide={beat.wide}>{@html beat.html}</p>
			</div>
		{/each}
	</div>
</section>

<!-- Scene 2: occupations line-up. Layers: the rule-line wall (0–30 %) and the cutout figures (background), the
     narration at the top. Figure height = share of US job ads offering remote or hybrid work. -->
<section class="scrolly occ-scene" style={occVars} aria-label="Occupations with the largest share of US job ads offering remote or hybrid work, 2019 to 2026">
	<div class="graphic">
		<!-- the question first, in the middle of the page; the line-up slides in from the left over it -->
		{#if occFigures.length}
			<SceneQuestion text={SCENE_Q.occ} show={step === OCC_Q} z={0} />
		{/if}
		<div class="occ-bg slide" class:slid-out={!visShown(OCC_Q)}>
			{#if occFigures.length}
				<OccLineup
					figures={occFigures}
					gradient={OCC_BG[occBg].gradient ?? null}
					added={occAdded}
					stage={occStage}
					label={`Cutout figures whose heights show the share of US job ads offering remote or hybrid work, by occupation: ${occFigures
						.filter((f) => f.rank > 5 - occAdded)
						.map((f) => `${f.rank}. ${f.title} ${fmtPct1(f.pct)}% (2019: ${fmtPct1(f.share2019)}%; ranked ${f.rank2019} of ${f.of2019} in 2019, ${f.rank2026} in 2026)`)
						.join('; ')}`}
				/>
			{:else if occError}
				<p class="status">{occError}</p>
			{/if}
		</div>
		{#if occFigures.length}
			<div class="occ-narr">
				<!-- arrives with the laptops (stage 2), as they land -->
				<p class="occ-lead occ-later" class:show={occStage >= 2}>These occupations <span class="hl">rank highest</span> for the share of remote and hybrid positions out of all their positions.</p>
			</div>
			<p class="dl-key occ-key vis" class:vis-hidden={!visShown(OCC_Q)}>Figure height = share of US job ads offering remote or hybrid work, Jan 2019–Aug 2026. Source: WFH Map (Hansen et al.)</p>
		{/if}
	</div>

	<div class="steps">
		<!-- 2a: ranks 6–10, built up as it scrolls (titles, then laptops + readings + 2019). 2b (long): the scale shrinks, then ranks 5 → 1 swipe in one at a time.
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
						{ key: 'G1', label: 'WFH days', compare: 'WFH days', icon: asset(SCENE3_FIGURE as 'iso_figure.png'), laptop: true },
						{ key: 'G2', label: 'Non-WFH days', compare: 'non-WFH days', icon: asset(SCENE3_FIGURE as 'iso_figure.png') }
					]}
					show={visShown(GRID_STEPS[0])}
					labels={gridInset}
					interactive={gridLive}
					info={gridInfo}
					focus={gridFocus}
					focusColor={gridFocusColor}
					blocks={gridWho.blocks}
					bars={gridWho.blocks ? (GRID_BEATS[gridBeat].bars ?? 'grid') : 'grid'}
					doerFill={gridWho.blocks && GRID_BEATS[gridBeat].fill ? gridSleep : null}
					frame={gridSleep}
					lift={70}
					mute={gridMuteColor}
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

<!-- Scene 4: your report. 4a: "Who are you?" (the questionnaire, Emily's sketch). 4b: the report, an A4 sheet in the
     manner of a résumé / fashion one-sheet, slides up over the form and scrolls past. -->
<section class="scrolly report-scene" aria-label="Your New York remote work report">
	<div class="graphic">
		<ProfileForm bind:profile photo={reportPhoto} overlay={reportOverlay} show={step >= REPORT_STEPS[0] - 1 && step < REPORT_STEPS[1]} />
		<div class="sheet-slot" class:in={step >= REPORT_STEPS[1]} aria-hidden={step < REPORT_STEPS[1]}>
			<div class="sheet-move" style:transform={`translateY(${-sheetShift}px)`} bind:clientHeight={sheetH}>
				{#if report}
					<ProfileReport {report} {profile} photo={reportPhoto} overlay={reportOverlay} />
					<nav class="next" aria-label="What next">
						<button type="button" onclick={randomProfile}>See a random profile</button>
						<button type="button" onclick={toPlanner}>Go to the urban planner's story <span aria-hidden="true">→</span></button>
					</nav>
				{:else}
					<p class="status">{reportError || 'Loading your report…'}</p>
				{/if}
			</div>
		</div>
	</div>
	<div class="steps">
		<div class="step rep-step"></div>
		<div class="step rep-step" style:height={`${reportStepH}px`} bind:this={reportStepEl}></div>
	</div>
</section>

<footer class="sources">
	<!-- every scene's source (critique.md, F1) -->
	<p>
		Job ads (scenes 0–2): share of new job ads explicitly offering hybrid or fully remote work, New York City
		(scenes 0–1) and US occupations (scene 2), Jan 2019–Aug 2026, from Hansen, Lambert, Bloom, Davis, Sadun &amp;
		Taska, “Remote Work across Jobs, Companies, and Space” (2023), data compiled 28 Sep 2026.
	</p>
	<p>
		The workday (scene 3): American Time Use Survey 2020–2025, New York City residents, weighted (IPUMS ATUS).
		Your report (scene 4): American Community Survey 2024 1-year, New York City residents (IPUMS USA).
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
		background: #aeb7c0; /* scene 0: the Okabe–Ito work grey (Emily, Nov 29; was the pink) */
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
		color: #3a3236; /* 6.1:1 on the grey */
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
		/* three columns (built for Archive A): ranking bars (left) | line chart (centered) | step text (right).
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

		.step {
			padding: 0 16px;
			align-items: flex-end;
		}

	}

	/* ---- Scene 1: isotype (layers: figures behind, narrative + number in the empty middle) */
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
	/* a long beat (1f): a wider box, so it sets in four lines (Emily, Nov 29) */
	.narrative.wide {
		max-width: 30ch; /* four lines at every width checked (390–1440 px), still close to the empty middle */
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
		color: #0b5e33; /* a deeper green: 3.9:1 on the grey, bold */
		font-weight: 700;
	}
	/* ---- Scene 2: occupations line-up -------------------------------------- */
	.occ-scene .graphic {
		background: var(--page); /* the colored wall is only the scale (OccLineup) */
	}
	.occ-bg {
		position: absolute;
		inset: 0;
		z-index: 1;
		background: var(--page); /* opaque: covers the question as it slides in */
	}
	.occ-bg.slide {
		transition: transform 1100ms cubic-bezier(0.45, 0, 0.2, 1);
	}
	.occ-bg.slid-out {
		transform: translateX(-100%);
	}
	/* 2a starts a little after the wall pins, so the figures stand alone first */
	.occ-scene .steps {
		padding: 40vh 0 50vh; /* bottom: one module, then the slide to scene 3 */
	}
	.step.occ-step {
		min-height: 0;
		height: 150vh;
		padding: 0;
	}
	/* SCROLL MODULE (Emily, Nov 29): from 2b on, every beat is one module of scrolling, 50vh, the pace at which the
	   occupations join here; a question beat is two (the question alone, then the visualization); a change of scene
	   is three (the last beat held for one, then the 100vh slide to the next scene's pinned graphic). 2b: one
	   figure per module, ranks 5 → 1, the last held for one. */
	.step.occ-step.add {
		height: 250vh;
	}
	.occ-narr {
		position: absolute;
		z-index: 2;
		top: 4vh;
		left: 50%;
		transform: translateX(-50%);
		width: min(920px, calc(100% - 32px));
		text-align: center;
		/* a halo in the page colour keeps the text legible */
		text-shadow:
			0 0 4px var(--occ-halo, var(--page)),
			0 0 10px var(--occ-halo, var(--page));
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

	/* ---- Scene 4: your report -------------------------------------------------------- */
	.report-scene .graphic {
		overflow: hidden;
	}
	.report-scene .steps {
		padding: 50vh 0 50vh; /* scene change: one module held, then the slide (scroll module) */
	}
	.step.rep-step {
		min-height: 0;
		height: 50vh;
		padding: 0;
	}
	/* the sheet: A4, as wide as fits (at most 760px), slides up over the form */
	.sheet-slot {
		position: absolute;
		/* centred with auto margins, not `left: 50%; translate: -50% 0`: the production CSS minifier drops `translate`
		   in a rule that also sets `transform`, which pushed the sheet to the right on GitHub Pages */
		left: 0;
		right: 0;
		margin-inline: auto;
		top: 32px;
		width: min(760px, calc(100vw - 32px));
		transform: translateY(110vh);
		transition: transform 900ms cubic-bezier(0.3, 0, 0.2, 1);
		pointer-events: none;
	}
	.sheet-slot.in {
		transform: none;
		pointer-events: auto;
	}
	.sheet-move {
		will-change: transform;
	}
	/* after the sheet: two choices (Emily, Nov 29) */
	.next {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 12px 16px;
		margin-top: 28px;
	}
	.next button {
		font: inherit;
		font-size: 16px;
		font-weight: 600;
		color: var(--ink);
		background: transparent;
		border: 1.5px solid var(--ink);
		border-radius: 999px;
		padding: 10px 20px;
		cursor: pointer;
		transition:
			background 200ms ease,
			color 200ms ease;
	}
	.next button:hover,
	.next button:focus-visible {
		background: var(--ink);
		color: var(--page);
		outline: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.sheet-slot {
			transition: none;
		}
	}

	/* ---- Scene 3: time use ------------------------------------------------------ */
	.step.time-step {
		min-height: 0;
		height: 50vh; /* one module */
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
		padding: 50vh 0 50vh; /* top: the grid is pinned when the question arrives; bottom: one module */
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

	/* question beats: an empty step, about one screen of scrolling */
	.step.q-step {
		min-height: 0;
		height: 150vh; /* first half: the question alone; second half: the visualization underneath */
		padding: 0;
	}
	.step.time-step.qbeat {
		height: 100vh; /* two modules */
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
		height: 50vh;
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

	/* ---- Scene 4 map ---------------------------------------------------------- */

	.sources {
		max-width: 1080px;
		margin: 0 auto;
		padding: 32px 24px 64px;
		color: var(--ink-muted);
		font-size: 0.8125rem;
		border-top: 1px solid var(--grid);
	}
</style>
