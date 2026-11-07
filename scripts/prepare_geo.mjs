// Build a small TopoJSON of the counties in the combined statistical areas (CSAs) used by step 5a.
//
// Inputs
//   static/csa-est2025-alldata.csv   Census Population Estimates, Vintage 2025 (CSA file with counties)
//   County shapes, best available:
//     1. data_raw/cb_<year>_us_county_500k (.zip, or the unzipped folder with .shp/.dbf/.prj)
//        Census cartographic boundary file (1:500,000, shoreline-clipped). High fidelity.
//        From https://www2.census.gov/geo/tiger/GENZ<year>/shp/ (2022 or later, so Connecticut uses
//        planning regions like Vintage 2025).
//     2. fallback: @severo_bo/us-atlas-2023 (same Census 2023 boundaries, simplified to 1:10,000,000)
// Output
//   static/csa_counties.topo.json    one "counties" object; each feature has id = county FIPS and
//                                    properties { csa, name }
//
// Run from the prototype_1 folder:  node scripts/prepare_geo.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { topology } from 'topojson-server';

const require = createRequire(import.meta.url);

// New York plus the benchmark regions shown in step 5b: the regions (CSAs) of the 10 cities ranked in
// step 2b. Austin, TX is not part of any CSA, so it is not in the CSA file.
const CSAS = {
	'408': 'New York-Newark, NY-NJ-CT-PA',
	'148': 'Boston-Worcester-Providence, MA-RI-NH',
	'548': 'Washington-Baltimore-Arlington, DC-MD-VA-WV-PA',
	'488': 'San Jose-San Francisco-Oakland, CA',
	'122': 'Atlanta--Athens-Clarke County--Sandy Springs, GA-AL',
	'176': 'Chicago-Naperville, IL-IN-WI',
	'216': 'Denver-Aurora-Greeley, CO',
	'429': 'Phoenix-Mesa, AZ',
	'500': 'Seattle-Tacoma, WA'
};

// --- county list from the Census CSV (latin-1 encoded) -----------------------
const csv = readFileSync(new URL('../static/csa-est2025-alldata.csv', import.meta.url), 'latin1');
const lines = csv.trim().split(/\r?\n/);
const header = lines[0].split(',');
const iCSA = header.indexOf('CSA');
const iST = header.indexOf('STCOU');
const iLSAD = header.indexOf('LSAD');
// Simple CSV split that respects quoted names ("New York-Newark, NY-NJ-CT-PA").
const split = (line) => line.match(/("([^"]*)"|[^,]*)(,|$)/g).map((c) => c.replace(/,$/, '').replace(/^"|"$/g, ''));

const countyCsa = new Map();
for (const line of lines.slice(1)) {
	const c = split(line);
	if (c[iLSAD] === 'County or equivalent' && CSAS[c[iCSA]]) countyCsa.set(c[iST], c[iCSA]);
}

// d3-geo draws on a sphere and expects clockwise outer rings; GeoJSON from other tools is often
// counter-clockwise, which d3 reads as "everything except this county". Reverse any polygon whose
// spherical area is more than half the globe.
const { geoArea } = require('d3');
function d3Winding(geom) {
	if (!geom) return geom;
	const fix = (rings) => (geoArea({ type: 'Polygon', coordinates: rings }) > 2 * Math.PI ? rings.map((r) => [...r].reverse()) : rings);
	if (geom.type === 'Polygon') return { ...geom, coordinates: fix(geom.coordinates) };
	if (geom.type === 'MultiPolygon') return { ...geom, coordinates: geom.coordinates.map(fix) };
	return geom;
}

// --- shapes -------------------------------------------------------------------
const rawDir = new URL('../data_raw/', import.meta.url);
// Accept the Census download as a .zip or as the unzipped folder.
const CB = /^cb_\d{4}_us_county_(500k|5m)(\.zip)?$/;
const cbName = existsSync(rawDir) ? readdirSync(rawDir).find((f) => CB.test(f)) : undefined;
function cbInput(name) {
	if (name.endsWith('.zip')) return { cmd: 'input.zip', files: { 'input.zip': readFileSync(new URL(name, rawDir)) } };
	const dir = new URL(`${name}/`, rawDir);
	const files = {};
	for (const ext of ['shp', 'shx', 'dbf', 'prj', 'cpg']) {
		const f = new URL(`${name}.${ext}`, dir);
		if (existsSync(f)) files[`input.${ext}`] = readFileSync(f);
	}
	return { cmd: 'input.shp', files };
}

let kept;
if (cbName) {
	// High-fidelity path: read the Census shapefile with mapshaper, keep only our counties, and simplify
	// lightly for New York (the main map) and more for the small benchmark silhouettes.
	const mapshaper = require('mapshaper');
	const input = cbInput(cbName);
	const ids = (pred) => JSON.stringify([...countyCsa].filter(([, csa]) => pred(csa)).map(([id]) => id));
	const run = async (idList, simplify) => {
		const out = await mapshaper.applyCommands(
			`-i ${input.cmd} -filter "${idList.replace(/"/g, "'")}.indexOf(GEOID) > -1" ` +
				`-proj wgs84 -simplify ${simplify} keep-shapes -o out.json format=geojson precision=0.00001`,
			input.files
		);
		return JSON.parse(out['out.json']).features;
	};
	const features = [...(await run(ids((c) => c === '408'), '100%')), ...(await run(ids((c) => c !== '408'), '4%'))];
	kept = features.map((f) => ({
		type: 'Feature',
		id: f.properties.GEOID,
		properties: { csa: countyCsa.get(f.properties.GEOID), name: f.properties.NAME },
		geometry: d3Winding(f.geometry)
	}));
	const empty = kept.filter((f) => !f.geometry).map((f) => f.id);
	if (empty.length) console.warn('Counties with empty geometry after simplification:', empty.join(', '));
	kept = kept.filter((f) => f.geometry);
	console.log('Shapes from', cbName);
} else {
	const us = require('@severo_bo/us-atlas-2023/counties-10m.json');
	const all = feature(us, us.objects.counties);
	kept = all.features
		.filter((f) => countyCsa.has(f.id))
		.map((f) => ({ ...f, properties: { csa: countyCsa.get(f.id), name: f.properties.name } }));
	console.log('Shapes from @severo_bo/us-atlas-2023 (low detail). Add data_raw/cb_2023_us_county_500k.zip for more.');
}

const missing = [...countyCsa.keys()].filter((id) => !kept.some((f) => f.id === id));
const missingNY = missing.filter((id) => countyCsa.get(id) === '408');
if (missingNY.length) {
	console.error('New York counties in the CSV with no shape:', missingNY.join(', '));
	process.exit(1);
}
// Benchmark silhouettes only need the outline, so a tiny missing county (e.g. an independent city) is OK.
if (missing.length) console.warn('Benchmark counties with no shape (silhouette drawn without them):', missing.join(', '));

const topo = topology({ counties: { type: 'FeatureCollection', features: kept } }, 1e5);
writeFileSync(new URL('../static/csa_counties.topo.json', import.meta.url), JSON.stringify(topo));

const byCsa = {};
for (const f of kept) byCsa[f.properties.csa] = (byCsa[f.properties.csa] ?? 0) + 1;
console.log('Wrote static/csa_counties.topo.json:', kept.length, 'counties', byCsa);
