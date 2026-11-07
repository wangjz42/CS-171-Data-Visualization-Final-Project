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
