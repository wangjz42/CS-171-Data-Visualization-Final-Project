// Svelte action for the chart annotations: works out how wide a text box needs to be for
// its longest line, so left-aligned, wrapped text sits centered in the box (equal space
// on both sides) instead of leaving a gap on the right.
// It measures an invisible copy of the box (so it never fights the component's own inline
// styles) and reports the width through `onfit`; the component puts it in the box's style.
export function fitToLines(node, params) {
	let { maxWidth, onfit } = params;
	const fit = () => {
		if (!node.parentNode) return;
		const copy = /** @type {HTMLElement} */ (node.cloneNode(true));
		copy.style.cssText = `position:absolute;visibility:hidden;left:0;top:0;width:auto;max-width:${maxWidth}px`;
		node.parentNode.appendChild(copy);
		const range = document.createRange();
		range.selectNodeContents(copy);
		const widest = Math.max(0, ...[...range.getClientRects()].map((r) => r.width));
		const cs = getComputedStyle(copy);
		const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
		copy.remove();
		if (widest) onfit(Math.min(maxWidth, widest + pad + 0.5)); // +0.5 so the text never re-wraps
	};
	fit();
	document.fonts?.ready.then(fit);
	return {
		update(p) {
			({ maxWidth, onfit } = p);
			fit();
		}
	};
}
