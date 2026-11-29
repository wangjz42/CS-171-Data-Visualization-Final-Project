# Archive B: time use on a workday, stacked bars (was scene 3i)

Renamed Nov 29: "3i" is now the people view of the day grid; this file keeps the old stacked bars.

Removed from `src/lib/stories/NewYorkerStory.svelte` on Nov 29, 2026 (Emily: "eliminate 3i", replaced by the "who took
advantage" beats on the day grid). The component stays in the repo, unused: `src/lib/components/TimeUseBars.svelte`.
Data: `static/atus_demographics_outputs/02_group_summary.csv` (still loaded for the grid's hover averages).

To restore: put the markup back after the day-grid section, re-add the script pieces, import TimeUseBars, add a
`TIME_STEP` constant after the grid steps and shift the later step numbers by 1.

## Markup

```svelte
<!-- Scene 3c: time use on a workday. Layers: stacked bars (background), narration at the top, key at the bottom. -->
<section class="scrolly time-scene" aria-label="How New York workers spend a workday, working from home versus away, 2020 to 2025">
	<div class="graphic">
		<div class="time-narr">
			<p class="occ-lead">
				On days they worked from home, New York workers commuted <span class="hl">about an hour less</span> and
				exercised <span class="hl">about 16 minutes more</span>.
			</p>
		</div>
		<div class="time-chart">
			{#if timeGroups.length}
				<TimeUseBars
					groups={timeGroups}
					activities={TIME_ACTS}
					show={step >= TIME_STEP}
					label="Average minutes per day by activity, New York City workers 2020 to 2025: worked from home that day versus worked only away from home"
				/>
			{:else if timeError}
				<p class="status">{timeError}</p>
			{/if}
		</div>
		<p class="dl-key occ-key">
			Average minutes per day on a workday (bar = 24 hours), five boroughs, 2020–2025, weighted. One diary day per person:
			these are different people, not the same person on two days. Source: American Time Use Survey via IPUMS.
		</p>
	</div>
	<div class="steps">
		<!-- 3: the bars grow in; hover for exact values -->
		<div class="step time-step"></div>
	</div>
</section>
```

## Script pieces

```ts
	const TIME_ACTS: (Activity & { item: string | null })[] = [
		{ key: 'sleep', label: 'Sleep', item: 'sleep_min', color: '#d9c5ce', ink: 'dark' },
		{ key: 'work', label: 'Work', item: 'work_min', color: '#b3a3ab', ink: 'dark' },
		{ key: 'commute', label: 'Commute', item: 'commute_min', color: '#e46a9e', ink: 'dark' },
		{ key: 'housework', label: 'Housework and cooking', item: 'housework_min', color: '#f2a600', ink: 'dark' },
		{ key: 'care', label: 'Caring for others', item: 'care_min', color: '#6a4ce2', ink: 'light' },
		{ key: 'sports', label: 'Sports and exercise', item: 'sports_min', color: '#0f7a43', ink: 'light' },
		{ key: 'leisure', label: 'Relaxing and leisure', item: 'leisure_min', color: '#2ab0e8', ink: 'dark' },
		{ key: 'other', label: 'Everything else', item: null, color: '#ece1e6', ink: 'dark' }
	];
	let timeGroups: TimeGroup[] = $state([]);

				const mins = (col: string) => {
					const get = (item: string) => +rows.find((r) => r.item === item)![col]!;
					const shown = TIME_ACTS.filter((a) => a.item).map((a) => ({ key: a.key, label: a.label, minutes: get(a.item!) }));
					const rest = 1440 - shown.reduce((t, s) => t + s.minutes, 0);
					const eat = get('eating_min');
					const shop = get('shopping_min');
					return [
						...shown,
						{
							key: 'other',
							label: 'Everything else',
							minutes: rest,
							note: `Eating ${Math.round(eat)}, shopping ${Math.round(shop)}, all other ${Math.round(rest - eat - shop)} min`
						}
					];
				};
				timeGroups = [
					{ key: 'g1', label: 'Worked from home', short: 'From home', sub: `that day · ${n['n_G1 worked at home']} people`, segments: mins('G1 worked at home_mean') },
					{ key: 'g2', label: 'Worked away', short: 'Away', sub: `none at home · ${n['n_G2 worked away only']} people`, segments: mins('G2 worked away only_mean') }
				];
```
