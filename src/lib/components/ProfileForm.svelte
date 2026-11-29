<!--
  ProfileForm: scene 4, beat 1, "Who are you?" (Emily's sketch: the figure, then the questions). Each question sits
  on its own line above its drop-down; the drop-downs have no box, only an underline and a down arrow. The values are
  the ones the report tables use; every question may be skipped ("—" = any). The small figure follows the answer to
  "Sex". Edits the `profile` it is given (bindable). Type: the site's font, as in the rest of the story.
-->
<script lang="ts">
	import { OPTIONS, type Profile } from '#lib/report.js';

	// overlay: the pink-laptop layer, laid over the figure once "Do you primarily work from home?" is answered yes
	let {
		profile = $bindable(),
		photo,
		overlay = null,
		show = true
	}: { profile: Profile; photo: string; overlay?: string | null; show?: boolean } = $props();

	const FIELDS: { id: keyof Profile; q: string; options: string[]; hint?: string }[] = [
		{ id: 'age', q: 'Age', options: OPTIONS.age },
		{ id: 'sex', q: 'Sex', options: OPTIONS.sex, hint: 'The census records only female and male.' },
		{ id: 'household', q: 'What is your household like?', options: OPTIONS.household },
		{ id: 'education', q: 'How far did you go in school?', options: OPTIONS.education },
		{ id: 'industry', q: 'What industry do you work in?', options: OPTIONS.industry },
		{ id: 'borough', q: 'Which borough do you live in?', options: OPTIONS.borough },
		{ id: 'remote', q: 'Do you primarily work from home?', options: ['yes', 'no'] }
	];
	const optLabel = (id: keyof Profile, o: string) => (id === 'remote' ? (o === 'yes' ? 'Yes, mostly' : 'No, I mostly go in') : o);
</script>

<div class="form" class:show>
	<form class="qs" onsubmit={(e) => e.preventDefault()} aria-label="Who are you? Your answers make the report that follows">
		<header class="head">
			<span class="who"><img src={photo} alt="" />{#if overlay}<img class="over" src={overlay} alt="" />{/if}</span>
			<h2>Who are you?</h2>
		</header>
		<div class="grid">
			{#each FIELDS as f (f.id)}
				<label class="q" class:short={f.id === 'age' || f.id === 'sex'}>
					<span class="k">{f.q}</span>
					<span class="pick">
						<select bind:value={profile[f.id]}>
							<option value="">—</option>
							{#each f.options as o (o)}
								<option value={o}>{optLabel(f.id, o)}</option>
							{/each}
						</select>
						<svg class="arrow" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" /></svg>
					</span>
					{#if f.hint}<span class="hint">{f.hint}</span>{/if}
				</label>
			{/each}
		</div>
		<p class="note">Skip any question. Scroll on for your report.</p>
	</form>
</div>

<style>
	.form {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		padding: 6vh 16px;
		opacity: 0;
		transform: translateY(24px);
		transition:
			opacity 600ms ease,
			transform 600ms cubic-bezier(0.3, 0, 0.2, 1);
	}
	.form.show {
		opacity: 1;
		transform: none;
	}
	.qs {
		width: min(640px, 100%);
		color: var(--ink);
	}
	.head {
		display: flex;
		align-items: flex-end;
		gap: 18px;
		margin-bottom: 4vh;
	}
	/* the figure, small (a quarter of its earlier size) */
	.who {
		position: relative;
		display: block;
		flex: none;
		height: 13vh;
		aspect-ratio: 242 / 303;
	}
	.who img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	h2 {
		margin: 0;
		font-size: clamp(1.7rem, 3.3vw, 2.7rem); /* as the scene questions */
		font-weight: 650;
		line-height: 1.05;
		letter-spacing: -0.01em;
	}
	/* two columns: age and sex share the first row; each question then takes a full row */
	.grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 2.2vh 32px;
	}
	.q {
		grid-column: 1 / -1;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	.q.short {
		grid-column: auto;
	}
	.k {
		font-size: clamp(13px, 1.05vw, 15px);
		font-weight: 500;
		color: var(--ink-2);
	}
	/* a modern drop-down: no box, an underline and a down arrow */
	.pick {
		position: relative;
		display: block;
		border-bottom: 1.5px solid var(--ink);
	}
	select {
		width: 100%;
		appearance: none;
		border: 0;
		border-radius: 0;
		background: transparent;
		padding: 4px 28px 6px 0;
		font: inherit;
		font-size: clamp(16px, 1.35vw, 19px);
		font-weight: 600;
		color: var(--ink);
		cursor: pointer;
	}
	select:focus-visible {
		outline: none;
	}
	.pick:focus-within {
		border-bottom-color: var(--green);
		box-shadow: 0 1.5px 0 var(--green);
	}
	.arrow {
		position: absolute;
		right: 4px;
		top: 50%;
		width: 12px;
		height: 8px;
		translate: 0 -50%;
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
		pointer-events: none;
	}
	.hint {
		font-size: 12px;
		color: var(--ink-muted, var(--ink-2));
	}
	.note {
		margin: 3vh 0 0;
		font-size: clamp(13px, 1vw, 15px);
		color: var(--ink-2);
	}
	@media (max-width: 560px) {
		.form {
			place-items: start center;
			padding-top: 3vh;
		}
		.head {
			margin-bottom: 2.4vh;
		}
		.who {
			height: 10vh;
		}
		.grid {
			gap: 1.6vh 20px;
		}
		select {
			font-size: 15px;
		}
		.hint {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.form {
			transition: opacity 300ms ease;
			transform: none;
		}
	}
</style>
