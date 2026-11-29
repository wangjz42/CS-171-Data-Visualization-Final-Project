# Remote work and New York City: a two-path scroll story

SvelteKit + D3 + Scrollama. Rules for the build: `CLAUDE.md`. Scene plan, narration and evidence:
`STORYBOARD.md`. Colors: `COLOR.md`.

## How the page is built

- `src/routes/+page.svelte`: the landing page (step 1). Title and "Who are you?" with arrows pointing to the
  two boxes on either side, which are the choices: pink **NYC Resident** (Emily's story) and blue **Urban
  Planner** (JZ's story). The scroll arrow appears only after a choice. The choice is kept in the address
  (`#nyc-resident`, `#urban-planner`; old `#new-yorker` / `#city-planner` links still work).
  The box illustrations are SVG components in `src/lib/components/landing/`: `ResidentArt.svelte` (a
  brownstone; on hover, work-from-home windows light up) and `PlannerArt.svelte` (an office tower over a
  subway tunnel; on hover, two more office floors turn into homes and the train runs).
- `src/lib/stories/NewYorkerStory.svelte`: Emily's story (job ads, population map, rent). Its styles are in
  `src/app.css`, scoped to `.ny-story`.
- `src/lib/stories/PlannerStory.svelte`: JZ's story (subway ridership, office market, conversions,
  rent vs income). Its parts are the `ScrollStory`, chart and map components in `src/lib/components/`.
- Static build for GitHub Pages (`adapter-static`, `.github/workflows/deploy.yml`). Files in `static/` are
  loaded with `asset('file.csv')` so they work under the Pages base path.

## Run it

```sh
npm install
npm run dev        # http://localhost:5173
```

## Working together (both of us push to `main`)

1. Before you start: `git pull --rebase`
2. Commit small, working steps: `git add -A && git commit -m "what changed"`
3. Before you push: `git pull --rebase`, fix any conflicts, check `npm run dev`, then `git push`
4. `src/routes/+page.svelte` holds every scene: say in chat which scene you are editing to avoid conflicts.

## Data not in the repository

- `data_raw/CSA multifamily data/` (CoStar exports) and `static/costar_rent_*` (full dollar tables): licensed,
  never commit. The R scripts that read them (`costar_rent_counties.R`, `costar_rent_regions.R`) live in the
  Final Project folder and write `static/rent_change_*.csv` on your own computer (not committed).
- What IS committed for the rent step (Archive D, 4d): `static/rent_change_web.csv`, only the % change in asking rent per
  county and per city, 2020–2025, rounded to 0.1 (no dollars, no unit counts). Remake it after re-running the
  R scripts: `python3 scripts/prepare_rent_web.py <counties.csv> <regions.csv>`. Keep this repository private.
- `data_raw/atus_*.csv` (IPUMS ATUS extract): too large for GitHub; download your own extract.

---

# sv

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project
npx sv create my-app
```

To recreate this project with the same configuration:

```sh
# recreate this project
npx sv@1.3.0 create --template minimal --types ts --install npm prototype_1
```

## Adding features

Add features to your project with `sv add`:

```sh
npx sv add
```

For example, to add Tailwind CSS:

```sh
npx sv add tailwindcss
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.

---

## Remote work & New York (prototype)

The page in `src/routes/+page.svelte` answers *"How does remote work change the opportunities of New Yorkers?"*

- `scripts/prepare_data.py` turns `static/top10_remote_cities_2019_2026.xlsx` and
  `static/top25_remote_occupations_2019_2026.xlsx` (outputs of the R scripts) into
  `src/lib/data/*.json`. Re-run it (`python3 scripts/prepare_data.py`) after regenerating the xlsx files.
- `src/lib/story.ts` – data loading + helpers (yearly shares, estimated remote postings, formatters).
- `src/lib/components/LineChart.svelte` – NYC vs other cities over time, with compare picker and hover.
- `src/lib/components/Dumbbell.svelte` – 2019 vs 2026 comparison rows (cities and occupations).
- `src/lib/components/BarList.svelte` – 2025 remote/hybrid job-ad volume by city.

Run: `npm install` then `npm run dev -- --open`.
