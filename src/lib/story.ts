// Data helpers for the remote-work story.
// Raw JSON is generated from the R-script outputs by scripts/prepare_data.py.
import citiesRaw from '#lib/data/cities.json';
import occupationsRaw from '#lib/data/occupations.json';

export interface MonthPoint {
	d: string; // "YYYY-MM"
	p: number; // % of new postings offering hybrid/remote work
	p3: number; // 3-month moving average of p
	n: number; // number of new postings that month
	date: Date;
}

export interface City {
	city: string; // "New York, NY"
	label: string; // "New York"
	state: string;
	rank: number; // rank by 2019–2026 average share (1 = highest)
	avg: number;
	series: MonthPoint[];
}

export interface Occupation {
	rank: number;
	soc: string;
	name: string;
	avg: number;
	s2019: number;
	s2026: number;
	postings: number;
}

export const NYC = 'New York, NY';

type RawCity = Omit<City, 'series'> & { series: Omit<MonthPoint, 'date'>[] };

export const cities: City[] = (citiesRaw as RawCity[])
	.map((c) => ({
		...c,
		series: c.series.map((s) => {
			const [y, m] = s.d.split('-').map(Number);
			return { ...s, date: new Date(Date.UTC(y, m - 1, 1)) };
		})
	}))
	.sort((a, b) => a.rank - b.rank);

export const occupations: Occupation[] = occupationsRaw as Occupation[];

/** Posting-weighted remote share for the months whose "YYYY-MM" starts with `prefix`. */
export function shareFor(c: City, prefix: string): number {
	const rows = c.series.filter((s) => s.d.startsWith(prefix));
	const n = rows.reduce((a, s) => a + s.n, 0);
	return rows.reduce((a, s) => a + s.p * s.n, 0) / n;
}

/** Estimated number of postings offering hybrid/remote work in months starting with `prefix`. */
export function remotePostingsFor(c: City, prefix: string): number {
	return c.series.filter((s) => s.d.startsWith(prefix)).reduce((a, s) => a + (s.p / 100) * s.n, 0);
}

/** Total postings in months starting with `prefix`. */
export function postingsFor(c: City, prefix: string): number {
	return c.series.filter((s) => s.d.startsWith(prefix)).reduce((a, s) => a + s.n, 0);
}

export const lastMonth = cities[0].series[cities[0].series.length - 1].date;

export const fmtPct = (v: number, digits = 1) => `${v.toFixed(digits)}%`;
export const fmtMonth = (d: Date) =>
	d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
export const fmtCompact = (v: number) =>
	v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e4 ? `${Math.round(v / 1e3)}K` : Math.round(v).toLocaleString('en-US');
