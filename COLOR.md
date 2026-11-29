# Color: population change choropleth (Archive D, steps 4a and 4b)

Status: **decided — ColorBrewer PiYG** (`d3.interpolatePiYG`), applied Nov 7 to the population-change map
scale only. Earlier in the day option E (orchid + olive) was used; Emily switched to PiYG (option B below).
Preview of the options: `docs/color_candidates.png`.

## 1. The variable

| | |
|---|---|
| Variable | % change in July 1 population between two years (county in 4a, whole region in 4b) |
| Data type | **Quantitative** (a signed ratio, e.g. −3.8% … +7.2%) |
| Scale family | **Diverging**: two sequential ramps that meet at a neutral zero |
| Meaningful midpoint | 0% = no change |
| Range in the data | −7.0% to +7.2% for counties (any pair of years 2020–2025); regions −0.9% to +7.2% |

**Note on the classification.** The brief said "type qualitative, family sequential." Because the values
are numbers with a direction and a meaningful zero, the type is quantitative and the right family is
diverging:

- *qualitative* scales are for unordered categories (boroughs, cities), not amounts;
- a *sequential* scale runs one way (low → high) and would hide the split between losing and gaining
  residents, which is the story here;
- a *diverging* scale is two sequential ramps (pink for loss, green for gain) joined at a neutral 0, which
  is exactly what the rest of the brief asks for.

## 2. Rules

1. **Two directions, one hue each.** Pink = decrease, green = increase. Darker = bigger change.
2. **Neutral, meaningful zero.** 0% maps to a light warm gray (not pure white and not the page color), so
   "no change" reads as its own value and county borders stay visible.
3. **Symmetric domain.** `[-8, 0, +8]`, the same distance on both sides of 0, so −4% and +4% look equally
   strong. 8 = the largest county change for any pair of years (7.2%), rounded up. Values beyond ±8 are
   clamped. The domain stays fixed when the year slider moves, so colors are comparable across ranges.
4. **Perceptually uniform interpolation.** `d3.scaleDiverging` with
   `d3.piecewise(d3.interpolateLab, [neg, mid, pos])`: interpolating in CIELAB makes equal steps in % look
   like roughly equal steps in color. The two end colors are matched in lightness (OKLCH L ≈ 0.53–0.57),
   so neither direction looks heavier than the other.
5. **Legend.** A continuous bar with a tick mark at 0. Words at both ends a reader understands:
   **"% decrease"** on the left, **"% increase"** on the right. Number ticks **−8, 0, +8** under the bar.
6. **Never color alone.** Hovering a county shows its name and value; the NYC boroughs are called out; the
   4b ranking prints every value; the step text states the claim in words.

## 3. Candidate color pairs

Measured with the dataviz palette validator's math (OKLab ΔE ×100; color-blind views use Machado
simulation). "Ends" compares the full −8% and +8% colors; "±2%" compares −2% and +2%, a typical county.
A ΔE under about 6 means the two directions are hard to tell apart.

| | Decrease (−8) | Zero | Increase (+8) | Ends ΔE: normal / deutan / protan / tritan | ±2% ΔE: normal / deutan | Contrast vs page (−8 / +8) | Verdict |
|---|---|---|---|---|---|---|---|
| A. Current | `#b8336f` | `#f3eef0` | `#0f7a43` | 29.6 / **5.4** / 13.7 / 28.9 | 7.3 / **1.4** | 5.3 / 5.1 | Fails for deuteranopia: pink and mint turn the same gray-brown |
| B. ColorBrewer PiYG | `#c51b7d` | `#f7f7f7` | `#4d9221` | 35.7 / 11.9 / 25.4 / 29.5 | 8.8 / 3.5 | 5.2 / 3.6 | Good; well-known tested palette. Green end a bit lighter than pink |
| **C. Recommended** | `#b0307e` | `#f3f1ef` | `#4a8a1e` | 32.3 / 12.9 / 23.6 / 25.1 | 8.1 / 3.7 | 5.5 / 4.0 | Magenta-pink + yellow-green, ends balanced in lightness; stays pink |
| D. Raspberry + teal | `#c0306a` | `#f3f1f1` | `#1d8270` | 27.8 / **2.7** / 12.5 / 30.8 | 6.9 / **0.6** | 5.1 / 4.4 | Attractive but fails badly for deuteranopia |
| E. Orchid + olive | `#a8429a` | `#f3f1ef` | `#5f8a1a` | 30.8 / **17.3** / 24.5 / 18.1 | 7.8 / **4.8** | 5.0 / 3.8 | Most color-blind-robust; pink leans purple, green leans olive |

**Why A and D fail.** Deuteranopia (about 1 in 20 men) loses the red–green axis. A bluish or mint green
and a red-leaning pink then differ only in lightness, so loss and gain look alike. Pushing the pink toward
magenta (more blue) and the green toward yellow-green (more yellow) keeps the two directions apart along
the blue–yellow axis that color-blind readers still see. B, C and E all do this.

**Recommendation was C; final choice is B, ColorBrewer PiYG** (chosen by Emily after trying E).

| In use | Value |
|---|---|
| Scale | `d3.scaleDiverging([-8, 0, 8], d3.interpolatePiYG).clamp(true)` |
| −8% end | `#8e0152` (dark magenta) |
| 0 | `#f7f7f7` (near-white) |
| +8% end | `#276419` (dark green) |
| Dark mode | same scale (PiYG is defined for light backgrounds; its near-white zero still reads as "no change" on the dark page) |

PiYG is ColorBrewer's pink/yellow-green diverging scheme, listed as color-blind safe; its green leans
yellow, which keeps it apart from the pink for deuteranopia (ends ΔE 11.9 in the table above). Unlike the
custom pairs, `d3.interpolatePiYG` follows ColorBrewer's own lightness curve rather than Lab
interpolation, and its two ends are not exactly equal in lightness (pink slightly darker).

## 4. Known limits and options

- **Small changes look pale.** ±0.5% is only ΔE ≈ 3 from neutral, and one-year ranges on the slider are
  mostly within ±1.5%, so the map looks washed out for short ranges. That is honest (the changes are small),
  but two options exist:
  - keep the fixed linear scale (recommended for comparability across ranges);
  - use `d3.scaleDivergingSqrt`, which boosts small values. The legend must then show non-linear tick
    spacing, and readers may overestimate small changes.
- **Color-blind separation shrinks near zero** for every palette (±2% deutan ΔE 3.5–4.8). The sign of small
  changes therefore also needs the non-color cues in rule 6.
- **Hue meaning is shared with the rest of the page.** Green is also the "highlight" color (NYC line, NYC
  row). In this scene green means growth; the NYC highlight uses a green outline, not a green fill, to keep
  the two apart.

## 5. Implementation (done)

```js
// +page.svelte:
const divColor = scaleDiverging([-changeMax, 0, changeMax], interpolatePiYG).clamp(true);
// src/app.css --div-* tokens only record PiYG's end/middle colors for reference.
```

Legend: "% decrease" / "% increase" at the ends, a dark tick at 0, numbers −8 / 0 / +8. The legend
gradient is sampled from the same d3 scale (Lab), so it matches the map exactly.

---

# Color: day grid (scene 3a–3b)

Status: **decided — C. Okabe–Ito, revised** (Emily, Nov 29; `GRID_DEFAULT = 'c'`): light work and sleep the lightest
color: sleep `#f2eef0`, work `#aeb7c0` (light blue-grey), everything else `#d9d2d6` (was sleep `#cbc2c7`, work `#0072b2`,
everything else `#faf8f9`); the accents are unchanged. Worst pair (OKLab ΔE ×100): normal 8.2 (sleep vs everything
else), deutan 7.6 (care vs sports, Okabe–Ito's own), protan 7.3 (work vs leisure), tritan 5.6. From 3i on, the bars'
solid fill and outline use the sleep color, so on the pale page they are very light. The other schemes stay for
comparison: `?grid=a|b|c|d|e|f|g|h`.

## 1. The variable

| | |
|---|---|
| Variable | What a person was doing in a 5-minute slot (activity category) |
| Data type | **Qualitative** (unordered categories) |
| Scale family | **Categorical**: one distinct color per category, no order implied |
| Categories | 9: sleep, work, commute, housework and cooking, caring for others, sports and exercise, relaxing and leisure, eating, everything else ("other travel" shares the everything-else color: ten hues are too many to tell apart, and the dataviz rule is to fold past eight) |

## 2. Rules (same method as the choropleth above)

1. **Every pair is checked, not just neighbours.** In a gutterless grid any two categories can touch, so the
   worst pair over all 36 pairs is what counts (OKLab ΔE ×100; Machado simulation for colour-blind views).
2. **Targets.** Normal vision ≥ 15 for every pair (below that, even full-colour readers confuse them).
   Colour-blind views ≥ 8 is the goal; 6–8 is allowed only with a second cue (legend + hover, which come in a
   later beat).
3. **Big neutral fields, small accents.** Sleep and work fill most of the grid, so they get quiet colours that
   differ by lightness; the smaller activities get the saturated hues, so differences between the two groups
   (commute, exercise, housework, care) are what the eye finds.
4. **Contrast.** Several hues are below 3:1 against the page (pink, yellow, light blue). They are fills that
   touch each other, not text; the legend and hover carry the labels.

## 3. Candidate schemes

| | Sleep | Work | Commute | Housework | Care | Sports | Leisure | Eating | Everything else | Worst pair ΔE: normal / deutan / protan / tritan |
|---|---|---|---|---|---|---|---|---|---|---|
| **A. Story** | `#cbb6c0` | `#7d7278` | `#e46a9e` | `#f2a600` | `#6a4ce2` | `#0f7a43` | `#2ab0e8` | `#c0392b` | `#f3ecef` | 15.0 / 6.9 / 7.0 / 7.5 |
| **B. Night** (in use) | `#2f2a4a` | `#c6bcc2` | `#e46a9e` | `#f2a600` | `#8a63f0` | `#1f9d55` | `#2ab0e8` | `#b02a1a` | `#f5eff2` | 15.3 / **9.7** / **9.8** / **10.1** |
| **C. Okabe–Ito** (in use, revised: sleep `#f2eef0`, work `#aeb7c0`, everything else `#d9d2d6`) | `#cbc2c7` | `#0072b2` | `#d55e00` | `#e69f00` | `#cc79a7` | `#009e73` | `#56b4e9` | `#f0e442` | `#faf8f9` | 15.0 / 7.6 / 9.5 / 8.5 |
| **D. Focus: commute** | `#e9e1e5` | `#b3a7ad` | `#d6246e` | `#ddd4d9` (all other activities) | | | | | | not categorical (one accent) |
| **E. Paul Tol bright** | `#d6d2d6` | `#3d3b40` | `#ee6677` | `#ccbb44` | `#aa3377` | `#228833` | `#66ccee` | `#4477aa` | `#ffffff` | 12.9 / 8.3 / 6.4 / 3.3 |
| **F. Paul Tol muted** | `#332288` | `#aaa4aa` | `#cc6677` | `#ddcc77` | `#aa4499` | `#117733` | `#88ccee` | `#882255` | `#ffffff` | 12.2 / **9.0** / **9.5** / **9.3** |
| **G. ColorBrewer Set2** | `#e3dfe1` | `#b3b3b3` | `#fc8d62` | `#ffd92f` | `#e78ac3` | `#66c2a5` | `#8da0cb` | `#a6d854` | `#ffffff` | 9.0 / 2.1 / 1.5 / 4.6 |
| **H. ColorBrewer Dark2** | `#d9d5d7` | `#666666` | `#d95f02` | `#e6ab02` | `#7570b3` | `#1b9e77` | `#66a61e` | `#e7298a` | `#ffffff` | 10.5 / 1.7 / 6.4 / 4.9 |

- **A. Story**: the page's pink/green family; sleep and work in warm greys. Passes normal vision; the
  colour-blind worst pairs (sports–eating, work–commute) sit in the 6–8 band, so it needs the legend/hover cue.
- **B. Night**: sleep in deep indigo, work in light grey, so the day reads as a lit band against the night and
  the rhythm (when people wake, work, go to bed) is the first thing you see. **Most colour-blind-robust**
  (every pair ≥ 9.7 in all four views). Strongest visual, but the dark field dominates the page.
- **C. Okabe–Ito**: the standard colour-blind-safe palette (Okabe & Ito 2008) with neutral sleep. Work becomes a
  strong blue block, which competes with the accents.
- **E–H (Nov 29 preview, `docs/grid_schemes_tol_brewer.png` and `_people.png`; `?grid=e|f|g|h`)**: the published
  qualitative sets mapped with the same rule (quiet neutrals for sleep and work, the hues for the smaller activities).
  Neutrals tuned for the worst pair. **F. Tol muted** is the only one that holds in every colour-blind view (≥ 9), and
  reads like Night (indigo sleep). **E. Tol bright** is safe for red-green vision except grey sleep vs light-blue
  leisure (protan 6.4) and fails for tritan (green vs blue). **G/H ColorBrewer** are not colour-blind safe (Set2
  care vs leisure 1.5 protan, Dark2 sports vs eating 1.7 deutan); G is also low-contrast (pastels on pale sleep).
  None reaches 15 for normal vision (Night 15.3, Okabe–Ito 15.0).
- **D. Focus: commute**: not a categorical scheme; everything grey except commute, as an example of a
  narration beat that highlights one category (e.g. "the commute band only exists on non-WFH days").

**Story beats (3c–3g): focus + mute.** One activity in white (`#ffffff`), everything else in a single muted
color, cross-fading between beats. White on the mute color is far above 10:1 contrast for every option, and
because only two colors are on screen, colour vision does not matter for these beats. Options (`?mute=a|b|c`,
preview `docs/grid_mute_options.png`):

| | Mute color | Note |
|---|---|---|
| **a. Night indigo** (default) | `#2f2a4a` | the Night scheme's sleep color, so the beats read as "the night closes in" around one activity |
| b. Plum | `#4a2840` | warmer, ties to the page's pink family |
| c. Charcoal | `#34313a` | most neutral; white reads as pure light |

**Hover highlight (3h).** Hovering a cell keeps that activity in that group at full colour and dims everything
else to 16% opacity over a backdrop chosen by the highlighted colour's luminance: a dark backdrop (`#1f1a2e`)
behind light activities (work, everything else, leisure …), the page colour behind dark ones (sleep), so the
highlighted cells always stand out.

Checked with the dataviz palette validator's math (`validate_palette.js`, deltaE over all pairs).


# Color: scene 2 background (occupation line-up)

Status: **decided — grey gradient with noise** (Emily's mockup, Nov 29). The scene 3 Okabe–Ito greys: sleep
`#f2eef0` (light) at the 30% end, work `#aeb7c0` (darker) at the 0% end, with 10% monochrome noise (as Photoshop's
Add Noise; 4% in the mockup, then 8%, 10% on Nov 29). Grid lines rgba(70, 78, 90) at 6% (minor) and 16% (every 5%);
inner shadow rgba(70, 80, 95, 0.56) (25% stronger than first). Drawn on a canvas in `OccLineup.svelte`. The wall covers only the plot, from the 0% line to the top
line, and keeps the same height in 2a and 2b; the gradient is tied to the percentages, so in 2a (top line 25%) the
wall's top is not yet the lightest grey, and when the scale zooms out to 30% the lighter end slides in. Grid lines
above the top line are hidden (as before). Rule lines: translucent blue-grey; inner shadow on the figures: blue-grey,
lit from the centre (even rim, blur 2px); the laptops have no shadow. The dithered trials (two-color grain, Bayer)
were replaced; the flat walls stay as `?occ=flat-a … flat-d` and `?occ=pink`.

## Earlier: flat walls


Status: **options, Nov 29** (Emily: eliminate the pink background; review next). The figures are now the
`*_pink.png` cutouts (the page's pale pink, `#fcf6f9`). Compare with `?occ=…` in the page URL; preview
`docs/scene2_backgrounds.png`. The wall color covers **only the scale**: from the top line down to the 0% line,
between the margins; the rest of the screen (narration, titles under the feet, % labels) is the page color, as in
scene 1 (Emily, Nov 29). The figures carry an **inner shadow** (SVG filter: light from the top left, plus a faint inner
edge) instead of a drop shadow. Each option sets the wall, its rule lines, the inner-shadow tint and, on the dark wall,
the readings above the heads (`OCC_BG` in `NewYorkerStory.svelte`; the line-up reads `--occ-wall`, `--occ-rule`,
`--occ-rule-major`, `--occ-inner`, `--occ-reading`).

| | Wall | Note |
|---|---|---|
| pink (before) | `#f9d6e4` | the old pink wall |
| **A. Paper** (default for now) | `#e9e5e7` | quiet light neutral; the pale figures rely on their edge shadow |
| B. Stone | `#cdc7ca` | mid neutral; figures stand out more |
| C. Sky | `#b9d6ea` | a light tint of Okabe–Ito blue, ties to scene 3 |
| D. Ink | `#2b2a31` | dark; the readings above the heads switch to light green |
