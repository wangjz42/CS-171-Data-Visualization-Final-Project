<!--
  SceneQuestion: the question a scene answers, shown large as the scene's first beat. Black text on a NARROW text box
  in the scene's solid background color (no shadow, no glow), sized to the words and kept as small as possible so it
  covers as little of the visualization as it can. `at` places its centre vertically (default: the middle of the
  screen) and `x` its centre horizontally; scenes move it into an empty part of their visualization. It enters (fade + rise) when `show` turns true
  and leaves with the same motion reversed. `z` sets its layer: 0 puts it beneath a visualization that sweeps or
  slides in over it (scenes 2b and 3a).
  Width rule (all scenes): at most 13 characters per line at the title size, and never more than 80% of the screen.
-->
<script lang="ts">
	let {
		text,
		show,
		bg = 'var(--page)',
		at = '50%',
		x = '50%',
		z = 5
	}: { text: string; show: boolean; bg?: string; at?: string; x?: string; z?: number } = $props();
</script>

<div class="q" class:show aria-hidden={!show} style:z-index={z}>
	<h2 style:background={bg} style:top={at} style:--x={x}>{text}</h2>
</div>

<style>
	.q {
		position: absolute;
		inset: 0;
		z-index: 5;
		pointer-events: none;
	}
	h2 {
		position: absolute;
		left: var(--x, 50%);
		width: max-content;
		max-width: min(13ch, 80vw);
		margin: 0;
		padding: 0.2em 0.4em 0.25em;
		border-radius: 4px;
		text-align: center;
		font-size: clamp(1.7rem, 3.3vw, 2.7rem);
		font-weight: 650;
		line-height: 1.12;
		letter-spacing: -0.01em;
		color: var(--ink);
		opacity: 0;
		transform: translate(-50%, calc(-50% + 24px));
		transition:
			opacity 700ms ease,
			transform 700ms cubic-bezier(0.3, 0, 0.2, 1);
	}
	.show h2 {
		opacity: 1;
		transform: translate(-50%, -50%);
	}
	/* phones: always centred horizontally (no side margins to hide in) */
	@media (max-width: 760px) {
		h2 {
			left: 50%;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		h2 {
			transform: translate(-50%, -50%);
			transition: opacity 300ms ease;
		}
	}
</style>
