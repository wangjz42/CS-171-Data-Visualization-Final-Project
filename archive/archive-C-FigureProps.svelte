<!--
  Archive C (Nov 29): not used; replaced by Emily's isotypes in static/images/.
  FigureProps: props drawn over the cutout figure (static/iso_figure.png, 242 × 303) so a block in the scene 3 people
  view says who it is without reading: a wig (women), one or two books (bachelor's / graduate degree), a calculator
  showing the pay band, a question mark (pay not reported). Pink like the scene 2 laptops, with white details.
  Coordinates are in the figure image's pixels (head about x 87–171, y 5–110; shoulders from y 120).
-->
<script lang="ts" module>
	export type FigureProp = 'wig' | 'book' | 'books' | 'calc' | 'unknown';
</script>

<script lang="ts">
	let { props = [], text = '' }: { props?: FigureProp[]; text?: string } = $props();
</script>

<svg viewBox="0 0 242 303" aria-hidden="true">
	{#if props.includes('wig')}
		<!-- long hair: over the crown (with a fringe) and down both sides to the shoulders, the face left clear -->
		<path
			class="p"
			d="M62 154 C70 132 78 108 80 78 C66 -16 192 -16 178 78 C180 108 188 132 196 154 C180 162 162 158 156 140 L156 68 C156 54 150 46 142 48 C136 40 122 40 116 48 C108 46 102 54 102 68 L102 140 C96 158 78 162 62 154 Z"
		/>
	{/if}
	{#if props.includes('book') || props.includes('books')}
		<!-- held at the chest: one book, or a stack of two -->
		{@const y0 = props.includes('books') ? 236 : 250}
		{#each props.includes('books') ? [[84, 90], [90, 80]] : [[84, 90]] as [x, w], k (k)}
			<!-- cover, a darker spine band, the white page block at the end -->
			<rect class="p" {x} y={y0 + 24 * k} width={w} height="20" rx="3" />
			<rect class="p2" x={x + 8} y={y0 + 24 * k} width="5" height="20" />
			<rect class="w" x={x + w - 16} y={y0 + 24 * k + 4} width="12" height="12" rx="1.5" />
		{/each}
	{/if}
	{#if props.includes('calc')}
		<g>
			<rect class="p" x="96" y="196" width="66" height="84" rx="7" />
			<rect class="w" x="103" y="203" width="52" height="20" rx="3" />
			<text x="152" y="217.5" text-anchor="end">{text}</text>
			{#each [0, 1, 2] as r (r)}
				{#each [0, 1, 2] as c (c)}
					<rect class="w" x={105 + c * 17} y={230 + r * 16} width="12" height="10" rx="2" />
				{/each}
			{/each}
		</g>
	{/if}
	{#if props.includes('unknown')}
		<text class="q" x="129" y="268" text-anchor="middle">?</text>
	{/if}
</svg>

<style>
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		filter: drop-shadow(0 1px 1.5px rgba(31, 26, 29, 0.2));
	}
	.p {
		fill: var(--pink);
	}
	.p2 {
		fill: #c94f84;
	}
	.w {
		fill: #fff;
	}
	text {
		font-size: 11px;
		font-weight: 700;
		fill: var(--ink);
		font-variant-numeric: tabular-nums;
	}
	.q {
		font-size: 92px;
		font-weight: 800;
		fill: var(--pink);
	}
</style>
