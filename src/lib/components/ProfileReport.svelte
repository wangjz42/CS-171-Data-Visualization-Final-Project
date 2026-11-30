<!--
  ProfileReport: scene 4, beat 2, the viewer's report. A4 sheet on the page color of scene 1. Graphic style after
  Emily's references (Nov 29): a fashion one-sheet layout (photo top-left, big bold title, no highlight) and a
  type-on-color-blocks list: each finding's number in a saturated box, its label in a small box beside it; the insight
  below is plain text in the finding's dark hue (revised Nov 29: only the numbers stay highlighted). Each finding leads with its number and has its own pair of
  categorical colors (Okabe–Ito hues, as in scene 3). No bullets. Type sizes follow the sheet's width (container
  units). Renders exactly the props it is given (CLAUDE.md).
-->
<script lang="ts">
	import type { Profile, Report } from '#lib/report.js';
	import { fmt } from '#lib/report.js';

	// overlay: the pink-laptop layer (static/images/remote png.png), laid over the figure when the viewer mainly works from home
	let { report, profile, photo, overlay = null }: { report: Report; profile: Profile; photo: string; overlay?: string | null } = $props();

	const ROWS: { id: keyof Profile; label: string }[] = [
		{ id: 'age', label: 'Age' },
		{ id: 'sex', label: 'Sex' },
		{ id: 'household', label: 'Household' },
		{ id: 'education', label: 'Education' },
		{ id: 'industry', label: 'Industry' },
		{ id: 'borough', label: 'Borough' },
		{ id: 'remote', label: 'Works from home' }
	];
	const val = (id: keyof Profile) => {
		const v = profile[id];
		if (!v) return '—';
		if (id === 'remote') return v === 'yes' ? 'Mainly' : 'No, mostly goes in';
		return v;
	};
	// per finding: number box (saturated) and text block (pale), Okabe–Ito hues; every pair is dark-on-light or
	// light-on-dark (contrast checked, ≥ 4.5:1 for the text blocks)
	const COLORS: Record<string, { nb: string; nf: string; tb: string; tf: string; ink?: string }> = {
		odds: { nb: '#0072b2', nf: '#ffffff', tb: '#d7e7f4', tf: '#0b3f6b' },
		commute: { nb: '#d55e00', nf: '#ffffff', tb: '#f7dcc9', tf: '#7a3300' },
		borough: { nb: '#009e73', nf: '#ffffff', tb: '#f4d6e4', tf: '#005a41', ink: '#cc79a7' }, // insight text in Okabe–Ito reddish purple (Emily, Nov 29)
		newcomers: { nb: '#111111', nf: '#fdf6f9', tb: '#ece6da', tf: '#111111' },
		arrivals: { nb: '#56b4e9', nf: '#0d2240', tb: '#23308c', tf: '#d6e8f7' },
		money: { nb: '#e69f00', nf: '#1a1200', tb: '#dbeadb', tf: '#1d5e34' }
	};
	// the text's color: the darker shade of the pair (the insight text sits on the paper, unhighlighted)
	const lum = (h: string) => parseInt(h.slice(1, 3), 16) * 0.3 + parseInt(h.slice(3, 5), 16) * 0.59 + parseInt(h.slice(5, 7), 16) * 0.11;
	const c = (id: string) => {
		const k = COLORS[id] ?? COLORS.newcomers;
		return { ...k, ink: k.ink ?? (lum(k.tb) < lum(k.tf) ? k.tb : k.tf) };
	};
</script>

<article class="sheet" aria-label="Your New York remote work report">
	<header class="top">
		<span class="photo"><img src={photo} alt="" />{#if overlay}<img class="over" src={overlay} alt="" />{/if}</span>
		<h2 class="title"><span>Your remote</span><br /><span>work report</span></h2>
		<!-- the framing (critique.md, Nov 29): a provocation, not social profiling -->
		<p class="frame">Not a prediction about you: what the 2024 census records for New Yorkers who gave the same answers.</p>
		<dl class="facts">
			{#each ROWS as r (r.id)}
				<div class="fact">
					<dt>{r.label}</dt>
					<dd><span>{val(r.id)}</span></dd>
				</div>
			{/each}
		</dl>
	</header>

	<ol class="entries">
		{#each report.entries as e (e.id)}
			{@const k = c(e.id)}
			<li class="entry" style:--nb={k.nb} style:--nf={k.nf} style:--tb={k.tb} style:--tf={k.tf} style:--ink-e={k.ink}>
				<p class="lead"><span class="num">{e.num}</span><span class="tag">{e.tag}</span></p>
				<p class="text">{e.text}</p>
			</li>
		{/each}
	</ol>

	<footer class="foot">
		{#if report.base}
		{@const b = report.base}
		<!-- exact matches only (Emily, Nov 29): when the group is small, say so plainly and warn about the margin -->
		{#if !b.answered}
			<p>Based on all {fmt(b.total)} New York workers in the survey.</p>
		{:else if b.n === 0}
			<p class="warn">
				There is no one in the survey with exactly your answers: 0 out of {fmt(b.total)} New York workers surveyed. The findings
				about people like you are left out.
			</p>
		{:else if b.small}
			<p class="warn">
				There are seriously not enough people like you in the survey: only {fmt(b.n)} out of {fmt(b.total)} New York workers
				surveyed are like you. Read these numbers with care: with so few people, they could be far off{b.moe > 0 && b.nYes >= 5
					? ` (the work-from-home share alone has a margin of error of ±${fmt(b.moe)} points)`
					: ', and the usual margin of error cannot be measured'}.
			</p>
		{:else}
			<p>
				Based on {fmt(b.n)} New York workers like you{b.otherSmall
					? '. Some findings rest on smaller groups; read them with care'
					: ''}.
			</p>
		{/if}
		{/if}
		<p>
			“Like you” = people with the same answers; comparisons between groups, not causes. Works from home = main way of
			working last week. Source: American Community Survey 2024 1-year (IPUMS USA), New York City.
		</p>
	</footer>
</article>

<style>
	.sheet {
		container-type: inline-size;
		position: relative;
		width: 100%;
		aspect-ratio: 210 / 297;
		box-sizing: border-box;
		padding: max(10px, 1.25cqw) max(10px, 1.4cqw) max(8px, 1cqw); /* a quarter of the earlier margin (Emily, Nov 29) */
		background: var(--page); /* the paper: scene 1's background */
		color: #111;
		border: 1px solid rgba(31, 26, 29, 0.12);
		box-shadow: 0 10px 40px rgba(31, 26, 29, 0.14);
		display: flex;
		flex-direction: column;
		font-family: var(--font); /* the site's typeface, as in the rest of the story */
	}
	/* highlight blocks: each line of text on its own tight block of color */
	.facts dd span,
	.num,
	.tag {
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
	}
	.top {
		display: grid;
		grid-template-columns: 34% 1fr;
		grid-template-rows: auto auto 1fr; /* title, the framing line, the answers */
		column-gap: 3.5cqw;
		align-items: start;
		margin-bottom: 4cqw;
	}
	.photo {
		grid-row: 1 / 4;
		position: relative;
		display: block;
		width: 100%;
		aspect-ratio: 242 / 303;
	}
	/* the figure and, for remote workers, the laptop layer on top (same 242 × 303 frame) */
	.photo img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.title {
		margin: 0 0 2.6cqw;
		font-size: 6.4cqw;
		font-weight: 700;
		line-height: 1.04;
		letter-spacing: -0.015em;
	}
	.frame {
		margin: -1.2cqw 0 2.4cqw;
		font-size: max(10px, 1.7cqw);
		line-height: 1.3;
		color: #4a4247;
	}
	.facts {
		margin: 0;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.4cqw 2.4cqw;
	}
	.fact {
		min-width: 0;
	}
	.facts dt {
		font-size: max(9px, 1.35cqw);
		color: #6b6268;
		margin-bottom: 0.3cqw;
	}
	.facts dd {
		margin: 0;
		font-size: max(11px, 2cqw);
		line-height: 1.2;
	}
	.facts dd span {
		background: #e9e3e6;
		padding: 0 0.15em;
	}
	/* the findings */
	.entries {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 3.2cqw;
	}
	.lead {
		margin: 0;
		display: flex;
		align-items: stretch;
		gap: 0;
		line-height: 1;
	}
	.num {
		background: var(--nb);
		color: var(--nf);
		font-size: 6.4cqw;
		font-weight: 700;
		letter-spacing: -0.015em;
		padding: 0.04em 0.14em 0.06em;
	}
	.tag {
		align-self: flex-start;
		background: var(--tf); /* the dark shade, so the small label stays readable (≥ 6:1) */
		color: var(--tb);
		font-size: max(9px, 1.6cqw);
		font-weight: 600;
		line-height: 1.05;
		padding: 0.25em 0.35em;
		margin-left: 0.25cqw;
		max-width: 12ch;
	}
	/* the insight: plain text in the finding's dark hue (no highlight), 2 pt smaller than before */
	.text {
		margin: 0.6em 0 0;
		font-size: max(12px, 2.55cqw);
		font-weight: 400;
		line-height: 1.3;
		color: var(--ink-e);
	}
	.foot {
		margin-top: auto;
		padding-top: 4cqw;
		font-size: max(9px, 1.35cqw);
		line-height: 1.3;
		color: #6b6268;
	}
	.foot p {
		margin: 0 0 0.6em;
	}
	.foot .warn {
		color: #8a2c00; /* vermillion's dark shade: a caution, readable at small size */
		font-weight: 600;
	}
	/* narrow sheets (phones): the answers move under the photo, across the page */
	@container (max-width: 520px) {
		.top {
			grid-template-columns: 34% 1fr;
		}
		.photo {
			grid-row: 1;
		}
		.title {
			font-size: 8cqw;
		}
		.frame {
			grid-column: 1 / -1;
			margin: 3cqw 0 0;
			font-size: max(11px, 2.6cqw);
		}
		.facts {
			grid-column: 1 / -1;
			margin-top: 3cqw;
		}
		.num {
			font-size: 9cqw;
		}
	}
</style>
