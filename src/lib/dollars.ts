// Dollar-sign symbols for rent change (Archive D step 4d), shared by the county map and the city list.
//
// Count = the 10-point band of |% change|: $ under 10%, $$ 10–20%, $$$ 20% or more (− in front for a fall).
// Width (optional, Roboto Flex's wdth axis): the TOTAL width of the signs grows with |%| across all bands, so a
// wider string always means a bigger change ($$ at 19% is narrower than $$$ at 21%). Each band maps its 10 points
// linearly onto a total width in em; at a band boundary the extra sign comes in at the same total width.
//   band 1 ($):   0–10%  -> 0.34–0.70 em   (one sign from narrowest to almost widest)
//   band 2 ($$):  10–20% -> 0.70–1.20 em   (two signs, 0.35–0.60 em each)
//   band 3 ($$$): 20–30% -> 1.20–2.21 em   (three signs, 0.40–0.74 em each)
import '@fontsource-variable/roboto-flex/full.css'; // the full file: the wdth-only subset barely changes width

export const BANDS = [
	{ n: 1, label: '0–10%' },
	{ n: 2, label: '10–20%' },
	{ n: 3, label: '20–30%' }
];
export const count = (v: number) => (Math.abs(v) < 10 ? 1 : Math.abs(v) < 20 ? 2 : 3);
export const glyph = (v: number) => `${v < 0 ? '−' : ''}${'$'.repeat(count(v))}`;

const BAND_EM = [
	[0.34, 0.7],
	[0.7, 1.2],
	[1.2, 2.21]
];
// Measured advance width of one "$" (em) for Roboto Flex at wght 800, opsz 144, by wdth.
const WDTH_EM: [number, number][] = [
	[25, 0.3398], [39, 0.3804], [53, 0.4209], [67, 0.4619], [81, 0.5024], [95, 0.543],
	[102, 0.5645], [116, 0.6143], [130, 0.6641], [144, 0.7139], [151, 0.7388]
];
const WDTH_MIN = 25;
const WDTH_MAX = 151;

// em per sign -> wdth, by linear interpolation in the measured table
function wdthForEm(em: number) {
	if (em <= WDTH_EM[0][1]) return WDTH_MIN;
	for (let k = 1; k < WDTH_EM.length; k++) {
		const [w0, e0] = WDTH_EM[k - 1];
		const [w1, e1] = WDTH_EM[k];
		if (em <= e1) return w0 + ((em - e0) / (e1 - e0)) * (w1 - w0);
	}
	return WDTH_MAX;
}
/** Total width of the signs for a % change, in em. */
export const totalEm = (v: number) => {
	const n = count(v);
	const pos = Math.max(0, Math.min(1, (Math.abs(v) - (n - 1) * 10) / 10));
	const [lo, hi] = BAND_EM[n - 1];
	return lo + pos * (hi - lo);
};
/** wdth axis value for each sign of a % change. */
export const wdthOf = (v: number) => wdthForEm(totalEm(v) / count(v));
/** CSS font-variation-settings for a wdth (null = plain font). opsz is pinned to the display size: at the small
 *  optical sizes the browser picks automatically, Roboto Flex narrows its width range. */
export const variation = (w: number | null) => (w == null ? null : `'wdth' ${w.toFixed(1)}, 'wght' 800, 'opsz' 144`);
/** Widest possible string (em), for sizing a column. */
export const MAX_EM = 2.21;
