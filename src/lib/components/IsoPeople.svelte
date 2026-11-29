<!--
  IsoPeople: isotype of 100 identical cutout figures (one image, `src`) = 100 New York job ads. The first `count`
  figures (in a fixed, shuffled order, so they are scattered across the crowd) are "remote or hybrid":
  a pink laptop pops up in front of them.
  Layout: even, full rows around an empty space in the middle of the screen (for the narrative and the
  number), so every row is complete and the text never sits on top of a figure.
  Fills its container (the background layer of the scene); renders exactly the props it is given (CLAUDE.md).
-->
<script lang="ts">
	let {
		count,
		total = 100,
		holeW = 560,
		holeH = 240,
		src,
		label = ''
	}: {
		count: number; // figures shown as remote or hybrid (0..total)
		total?: number;
		holeW?: number; // minimum size (px) of the empty space kept in the middle
		holeH?: number;
		src: string; // the figure image
		label?: string; // accessible name
	} = $props();

	let width = $state(1200);
	let height = $state(800);

	// Grid search: cols × rows minus a centred hole of w × h cells must hold exactly `total` figures, the hole must
	// be centred on whole cells and big enough for the text. Pick the layout with the largest figures.
	const grid = $derived.by(() => {
		let best: { cols: number; rows: number; w: number; h: number; cell: number } | null = null;
		for (let c = 4; c <= 30; c++) {
			for (let r = 3; r <= 30; r++) {
				const cell = Math.min((width * 0.96) / c, (height * 0.94) / r);
				for (let w = 1; w <= c; w++) { // w = c: a full-width band (narrow screens)
					if ((c - w) % 2) continue;
					const h = (c * r - total) / w;
					if (!Number.isInteger(h) || h < 1 || h >= r || (r - h) % 2) continue;
					if (w * cell < Math.min(holeW, width * 0.9) || h * cell < Math.min(holeH, height * 0.3)) continue;
					if (!best || cell > best.cell) best = { cols: c, rows: r, w, h, cell };
				}
			}
		}
		// no layout leaves enough room (very small screens): plain grid, no hole
		if (!best) {
			const c = Math.max(5, Math.round(Math.sqrt((total * width) / Math.max(1, height))));
			const r = Math.ceil(total / c);
			best = { cols: c, rows: r, w: 0, h: 0, cell: Math.min((width * 0.96) / c, (height * 0.94) / r) };
		}
		return best;
	});

	// Positions in reading order, skipping the hole.
	const slots = $derived.by(() => {
		const { cols, rows, w, h, cell } = grid;
		const x0 = (width - cols * cell) / 2;
		const y0 = (height - rows * cell) / 2;
		const c0 = (cols - w) / 2;
		const r0 = (rows - h) / 2;
		const out: { x: number; y: number }[] = [];
		for (let r = 0; r < rows && out.length < total; r++)
			for (let c = 0; c < cols && out.length < total; c++) {
				if (w && c >= c0 && c < c0 + w && r >= r0 && r < r0 + h) continue;
				out.push({ x: x0 + c * cell + cell / 2, y: y0 + r * cell + cell / 2 });
			}
		return out;
	});

	// Fixed shuffled order (seeded), so laptops appear scattered and the same figures keep theirs.
	function order(n: number) {
		let s = 7;
		const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
		const a = Array.from({ length: n }, (_, i) => i);
		for (let i = n - 1; i > 0; i--) {
			const j = Math.floor(rand() * (i + 1));
			[a[i], a[j]] = [a[j], a[i]];
		}
		return a;
	}
	const rankOf = $derived.by(() => {
		const r = new Array(total);
		order(total).forEach((fig, k) => (r[fig] = k));
		return r as number[];
	});

	// The figure image (a white paper-cutout person on a photo, 242 × 303 px), fitted into a 100 × 100 unit cell
	// centred on 0,0 with a little gap around it.
	const IMG_H = 88;
	const IMG_W = (IMG_H * 242) / 303;
</script>

<div class="iso" bind:clientWidth={width} bind:clientHeight={height}>
	<svg {width} {height} role="img" aria-label={label}>
		{#each slots as s, i (i)}
			<g class="fig" class:on={rankOf[i] < count} transform={`translate(${s.x},${s.y}) scale(${grid.cell / 100})`}>
				<image class="cutout" href={src} x={-IMG_W / 2} y={-IMG_H / 2} width={IMG_W} height={IMG_H} />
				<g class="pop">
					<!-- laptop in front of the figure: lid facing us, thin base -->
					<rect class="lid" x="-19" y="12" width="38" height="24" rx="3" />
					<circle class="logo" cx="0" cy="24" r="2.6" />
					<rect class="lid" x="-25" y="36" width="50" height="4" rx="2" />
				</g>
			</g>
		{/each}
	</svg>
</div>

<style>
	.iso {
		width: 100%;
		height: 100%;
		overflow: hidden;
	}
	svg {
		display: block;
	}
	.cutout {
		filter: drop-shadow(0 1px 1.5px rgba(31, 26, 29, 0.16));
	}
	/* the remote/hybrid laptop pops in */
	.pop {
		transform: translateY(10px) scale(0.2);
		transform-box: fill-box;
		transform-origin: center bottom;
		opacity: 0;
		transition:
			transform 350ms cubic-bezier(0.3, 1.5, 0.5, 1),
			opacity 200ms ease;
	}
	.fig.on .pop {
		transform: none;
		opacity: 1;
	}
	.lid {
		fill: var(--pink);
	}
	.logo {
		fill: #ffffff;
		opacity: 0.7;
	}
	@media (prefers-reduced-motion: reduce) {
		.pop {
			transition: none;
		}
	}
</style>
