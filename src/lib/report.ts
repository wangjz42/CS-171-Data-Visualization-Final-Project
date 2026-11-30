// Scene 4: "Your NYC Remote Work Report". The viewer's answers pick rows of the report tables
// (static/wfh_report/, made by scripts/prepare_report_web.py from wfh_profile_report_data.R) and fill the statements.
// The wording is a port of make_report() in that R script (handoff: wfh_report_viz_handoff.md, sections 4 and 6):
// comparisons within the combined 90% margin of error read "about the same"; ratios read "N times", "X% more/less".
// Every comparison is between groups ("people like you"), never a cause.
// Exact matches only (Emily, Nov 29): the numbers always describe people with exactly the viewer's answers, never the
// R script's fallback rows (shown_*, which dropped answers when fewer than 50 people matched). When the group is small
// the report says so in its footer, and the comparisons that small groups cannot carry are left out.

export type ReportRow = {
	measure: string;
	key: string;
	est: number; // the EXACT match (estimate): % for shares; minutes, dollars, rooms otherwise
	moe: number; // moe90 (0 when nobody, or everybody, in a small group said yes: not a real precision)
	n: number; // survey people who match exactly (unweighted)
	n_yes: number; // of them, people with the outcome (shares only; NaN otherwise)
};
export type ReportTables = {
	odds: Map<string, ReportRow>;
	commute: Map<string, ReportRow>;
	borough: Map<string, ReportRow>;
	newcomer: Map<string, ReportRow>;
	origin: Map<string, ReportRow>;
	money: Map<string, ReportRow>;
	states: { place: string; pct: number }[];
};
export type Profile = {
	age: string;
	sex: string;
	household: string;
	education: string;
	industry: string;
	borough: string;
	remote: string; // 'yes' | 'no' | ''
};

// option lists = the values in the CSVs ('' = skipped → 'Any')
export const OPTIONS = {
	age: ['16-24', '25-34', '35-44', '45-54', '55-64', '65+'],
	sex: ['Female', 'Male'],
	household: ['Never married, no kids', 'Married, no kids', 'Married with kids', 'Single parent', 'Divorced/separated/widowed, no kids'],
	education: ['Less than high school', 'High school or GED', 'Some college or associate', "Bachelor's degree", 'Graduate degree'],
	industry: [
		'Construction, manufacturing & utilities',
		'Wholesale & retail trade',
		'Transportation & warehousing',
		'Information & media',
		'Finance & insurance',
		'Real estate',
		'Professional, scientific & technical services',
		'Administrative & support services',
		'Education',
		'Health care & social assistance',
		'Arts, entertainment, hotels & food',
		'Other services',
		'Public administration'
	],
	borough: ['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island']
};
export const EMPTY_PROFILE: Profile = {
	age: '',
	sex: '',
	household: '',
	education: '',
	industry: '',
	borough: '',
	remote: ''
};

const WORKDAYS = 230; // days a year saved = 2 × one-way minutes × 230 workdays / 1,440
const A = (v: string) => v || 'Any';
export const rowKey = (measure: string, key: string) => `${measure}§${key}`;

export const fmt = (x: number, d = 0) =>
	x.toLocaleString('en-US', {
		minimumFractionDigits: d,
		maximumFractionDigits: d
	});
const cap1 = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const clock = (m: number) => {
	const r = Math.round(m);
	const h = Math.floor(r / 60);
	return `${h % 12 === 0 ? 12 : h % 12}:${String(r % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
const within = (a: ReportRow, b: ReportRow) => Math.abs(a.est - b.est) <= Math.sqrt(a.moe ** 2 + b.moe ** 2);
const theBorough = (b: string) => (b === 'Bronx' ? 'the Bronx' : b);

// One entry per finding, led by its number (Emily, Nov 29): `num` in a big colored box, `tag` a small label next to
// it, `text` the rest (it reads on from the number). Tone (Emily, Nov 29, second round): communicative and
// interpretive, never didactic or deterministic; no number said twice (no "23% (about 1 in 4)"). Formula: set the
// viewer's group against the other groups: the city as a whole, and, for the one answer that stands out most, the
// other categories of that answer (e.g. the other industries). Single-trait groups use the all-"Any" rows of the same
// table, so they are city-wide comparisons of that trait only.
export type ReportEntry = {
	id: string;
	num: string;
	tag: string;
	text: string;
};
export type Report = {
	entries: ReportEntry[];
	// the viewer's group (exact match on age, sex, household, education, industry) in the survey
	base: {
		n: number;
		total: number;
		moe: number;
		nYes: number;
		answered: boolean;
		small: boolean;
		otherSmall: boolean;
	};
};
export const MIN_N = 50; // as in wfh_profile_report_data.R
const MIN_N_RARE = 200; // newcomers (about 4% of workers), as in the R script
const thin = (r: ReportRow, min = MIN_N) => r.n < min;

type Dim = 'age' | 'sex' | 'household' | 'education' | 'industry';
const DIMS: Dim[] = ['age', 'sex', 'household', 'education', 'industry'];
const SHORT_INDUSTRY: Record<string, string> = {
	'Construction, manufacturing & utilities': 'construction & manufacturing',
	'Wholesale & retail trade': 'retail & wholesale',
	'Transportation & warehousing': 'transportation & warehousing',
	'Information & media': 'information & media',
	'Finance & insurance': 'finance & insurance',
	'Real estate': 'real estate',
	'Professional, scientific & technical services': 'professional services',
	'Administrative & support services': 'administrative & support services',
	Education: 'education',
	'Health care & social assistance': 'health care & social assistance',
	'Arts, entertainment, hotels & food': 'arts, hotels & food',
	'Other services': 'other services',
	'Public administration': 'public administration'
};
const HOUSEHOLD: Record<string, string> = {
	'Never married, no kids': 'never-married people without kids',
	'Married, no kids': 'married people without kids',
	'Married with kids': 'married parents',
	'Single parent': 'single parents',
	'Divorced/separated/widowed, no kids': 'divorced, separated or widowed people without kids'
};
const EDUCATION: Record<string, string> = {
	'Less than high school': 'people without a high school diploma',
	'High school or GED': 'high school graduates',
	'Some college or associate': 'people with some college',
	"Bachelor's degree": "bachelor's degree holders",
	'Graduate degree': 'graduate degree holders'
};
// the people in one category; `other` = the shorter form used for the second group in a sentence
const group = (d: Dim, c: string, other = false): string => {
	if (d === 'age') return other ? `those ${c.replace('-', '–')}` : `workers ${c === '65+' ? '65 and over' : c.replace('-', '–')}`;
	if (d === 'sex') return c === 'Female' ? 'women' : 'men';
	if (d === 'household') return HOUSEHOLD[c] ?? c;
	if (d === 'education') return EDUCATION[c] ?? c;
	return other ? `those in ${SHORT_INDUSTRY[c] ?? c}` : `people working in ${SHORT_INDUSTRY[c] ?? c}`;
};
// "your age, with your schooling, in your field": the answers a table row was matched on
const LIKE: Record<string, string> = {
	age: 'your age',
	sex: 'of your sex',
	household: 'in a household like yours',
	education: 'with your schooling',
	industry: 'in your field',
	borough: 'in your borough'
};
const likeYou = (p: Profile, dims: (keyof typeof LIKE)[]) =>
	dims
		.filter((d) => p[d as keyof Profile])
		.map((d) => LIKE[d])
		.reduce((acc, x, i, arr) => (i === 0 ? x : `${acc}${i === arr.length - 1 ? ' and' : ','} ${x}`), '');
// "1 in 13", "6 in 10", "very few" (as one_in_n in the R script)
const oneIn = (r: ReportRow) =>
	r.n_yes < 5 || r.est <= 0 ? 'very few' : r.est >= 50 ? `${Math.round(r.est / 10)} in 10` : `1 in ${Math.round(100 / r.est)}`;

// how a group's value sits next to a reference value, in words
function relWords(a: ReportRow, ref: ReportRow, refLabel: string, higher = 'above', lower = 'below') {
	if (within(a, ref)) return `about the same as ${refLabel}`;
	const r = a.est / ref.est;
	if (r >= 1) {
		if (r < 1.4) return `a bit ${higher} ${refLabel}`;
		if (r < 1.85) return `well ${higher} ${refLabel}`;
		if (r < 2.15) return `about double ${refLabel}`;
		if (r < 2.9) return `more than double ${refLabel}`;
		return `about ${Math.round(r)} times ${refLabel}`;
	}
	if (r > 0.75) return `a bit ${lower} ${refLabel}`;
	if (r > 0.56) return `well ${lower} ${refLabel}`;
	if (r > 0.44) return `about half ${refLabel}`;
	if (r > 0.29) return `about a third of ${refLabel}`;
	return `a small fraction of ${refLabel}`;
}

// The answer that stands out most for one measure: the viewer's category sits at the top (or bottom) of its trait,
// clearly apart from the other end (beyond the combined 90% MOE). Prefers traits not used by an earlier entry.
type Standout = {
	dim: Dim;
	mine: { c: string; r: ReportRow };
	other: { c: string; r: ReportRow };
	top: boolean;
	n: number;
};
function standout(p: Profile, T: Map<string, ReportRow>, measure: string, used: Set<Dim>, min = MIN_N): Standout | null {
	const any = DIMS.map(() => 'Any');
	const city = T.get(rowKey(measure, any.join('|')));
	if (!city) return null;
	const found: (Standout & { score: number })[] = [];
	DIMS.forEach((d, i) => {
		if (!p[d] || d === 'education') return; // Emily, Nov 29: education levels are not set against each other
		const rows = (OPTIONS[d] as string[])
			.map((c) => ({
				c,
				r: T.get(rowKey(measure, any.map((x, j) => (j === i ? c : x)).join('|')))
			}))
			.filter((x) => x.r && !thin(x.r, min)) as { c: string; r: ReportRow }[];
		const mine = rows.find((x) => x.c === p[d]);
		if (!mine || rows.length < 2) return;
		const above = rows.some((x) => x !== mine && x.r.est > mine.r.est && !within(x.r, mine.r));
		const below = rows.some((x) => x !== mine && x.r.est < mine.r.est && !within(x.r, mine.r));
		if (above === below) return; // in the middle, or no clear differences
		const top = !above;
		const sorted = [...rows].sort((x, y) => x.r.est - y.r.est);
		const other = top ? sorted[0] : sorted[sorted.length - 1];
		if (other === mine || within(other.r, mine.r)) return;
		if (Math.max(other.r.est, mine.r.est) / Math.min(other.r.est, mine.r.est) < 1.1) return; // too small to tell a story
		const score = Math.abs(Math.log(mine.r.est / city.est)) * (used.has(d) ? 0.5 : 1);
		found.push({ dim: d, mine, other, top, n: rows.length, score });
	});
	found.sort((a, b) => b.score - a.score);
	return found[0] ?? null;
}
// A standout in two short sentences (Emily, Nov 29: no run-ons): "{your group} {mine}. {The other end} {other}."
// `mineTop` / `mineLow`: your group at the top / bottom; `otherLow` / `otherTop`: the other end. `pair`: the two-group
// form (sex), "{more|less} … than".
type Words = {
	mineTop: string;
	mineLow: string;
	otherLow: string;
	otherTop: string;
	more: string;
	less: string;
	tail: string;
};
function standoutLine(s: Standout, v: (r: ReportRow) => string, w: Words, skipOwn: string) {
	const own = v(s.mine.r) === skipOwn ? '' : ` (${v(s.mine.r)})`;
	const g = cap1(group(s.dim, s.mine.c));
	if (s.n === 2) return `${g} ${s.top ? w.more : w.less} ${group(s.dim, s.other.c)}${w.tail} (${v(s.mine.r)} vs ${v(s.other.r)}).`;
	return `${g} ${s.top ? w.mineTop : w.mineLow}${own}. ${cap1(group(s.dim, s.other.c, true))} ${s.top ? w.otherLow : w.otherTop} (${v(s.other.r)}).`;
}

export function buildReport(p: Profile, T: ReportTables): Report {
	const k5 = [p.age, p.sex, p.household, p.education, p.industry].map(A).join('|');
	const answered = [p.age, p.sex, p.household, p.education, p.industry].some(Boolean);
	const entries: ReportEntry[] = [];
	const used = new Set<Dim>();
	let otherSmall = false; // a finding other than the main group rests on fewer than MIN_N people
	const city = T.odds.get(rowKey('wfh_share', 'Any|Any|Any|Any|Any'));
	const you = T.odds.get(rowKey('wfh_share', k5)); // absent when nobody in the survey matches all the answers
	const pct = (r: ReportRow) => `${fmt(r.est)}%`;

	// your odds: you vs the city, then the answer that stands out, then where you stand
	if (you && city) {
		const s = standout(p, T.odds, 'wfh_share', used);
		if (s) used.add(s.dim);
		// where you stand in your group (Emily, Nov 29)
		const inMajority = p.remote === 'yes' ? you.est >= 50 : you.est < 50;
		const youLine = p.remote ? ` You are among the ${inMajority ? 'majority' : 'minority'} in your group.` : '';
		const trait = s
			? ' ' +
				standoutLine(
					s,
					pct,
					{
						mineTop: 'are among the most likely in the city to work from home',
						mineLow: 'are among the least likely in the city to work from home',
						otherLow: 'are the least likely',
						otherTop: 'are the most likely',
						more: 'are more likely than',
						less: 'are less likely than',
						tail: ' to work from home'
					},
					pct(you)
				)
			: '';
		// a small group cannot carry "double the city's" etc.: just the city's share beside it
		const vs = thin(you) || you.n_yes < 5 ? `. The city's share is ${pct(city)}` : `, ${relWords(you, city, `the city's ${pct(city)}`)}`;
		entries.push({
			id: 'odds',
			num: pct(you),
			tag: 'Work from home',
			text: answered
				? `of New York workers like you work mainly from home${vs}.${trait}${youLine}`
				: `of New York workers work mainly from home.${youLine}`
		});
	}

	// commute: commuters like you vs the city; the answer that stands out; what the trip adds up to (means, R script T7)
	const cm = T.commute.get(rowKey('one_way_commute_minutes', k5));
	const dp = T.commute.get(rowKey('departure_minutes_after_midnight', k5));
	const cmCity = T.commute.get(rowKey('one_way_commute_minutes', 'Any|Any|Any|Any|Any'));
	if (cm && dp && cmCity) {
		if (answered && thin(cm)) otherSmall = true;
		const min = (r: ReportRow) => `${fmt(r.est)} min`;
		const s = standout(p, T.commute, 'one_way_commute_minutes', used);
		if (s) used.add(s.dim);
		const days = fmt((2 * cm.est * WORKDAYS) / 1440);
		const trait = s
			? ' ' +
				standoutLine(
					s,
					min,
					{
						mineTop: 'have among the longest commutes in the city',
						mineLow: 'have among the shortest commutes in the city',
						otherLow: 'have the shortest',
						otherTop: 'have the longest',
						more: 'have longer commutes than',
						less: 'have shorter commutes than',
						tail: ''
					},
					min(cm)
				)
			: '';
		entries.push({
			id: 'commute',
			num: `${fmt(cm.est)} minutes`,
			tag: 'Commute',
			text: `each way is the average trip for ${answered ? 'people like you' : 'New Yorkers'} who go in, leaving home around ${clock(dp.est)}.${answered ? ` The city's average trip is about ${fmt(cmCity.est)} minutes.` : ''} If made five days a week, that adds up to about ${days} full days a year in transit.${p.remote === 'yes' ? " That's time remote workers use elsewhere." : ''}${trait}`
		});
	}

	// borough: workers in your borough, your field and with your schooling, set against the other four boroughs
	if (p.borough) {
		const bk = (b: string) => T.borough.get(rowKey('wfh_share', [b, A(p.industry), A(p.education)].join('|')));
		const yb = bk(p.borough);
		if (yb) {
			const like = likeYou(p, ['industry', 'education']);
			const who = like ? `${p.borough} workers ${like}` : `all workers in ${theBorough(p.borough)}`;
			// set against the other boroughs only when every group is big enough to compare
			const all = OPTIONS.borough.map((b) => ({ b, r: bk(b) })).filter((x) => x.r && !thin(x.r)) as { b: string; r: ReportRow }[];
			let place = '';
			if (thin(yb)) otherSmall = true;
			else if (all.length === 5) {
				all.sort((x, y) => x.r.est - y.r.est);
				const others = all.filter((x) => x.b !== p.borough);
				const isTop = !others.some((x) => x.r.est > yb.est && !within(x.r, yb));
				const isLow = !others.some((x) => x.r.est < yb.est && !within(x.r, yb));
				place = within(all[0].r, all[4].r)
					? ' It barely moves across the five boroughs. People like you work from home at much the same rate wherever they live.'
					: isTop && !isLow
						? ' No borough clearly does more of it.'
						: isLow && !isTop
							? ' It is among the lowest of the five boroughs.'
							: ' That sits in the middle of the five boroughs.';
			}
			entries.push({
				id: 'borough',
				num: pct(yb),
				tag: p.borough,
				text: `of ${who} work from home.${place}`
			});
		}
	}

	// newcomers: share who moved to NYC in the past year, vs the city, and the answer that stands out
	const nc = T.newcomer.get(rowKey('newcomer_share', k5));
	const ncCity = T.newcomer.get(rowKey('newcomer_share', 'Any|Any|Any|Any|Any'));
	if (nc && ncCity) {
		const small = thin(nc, MIN_N_RARE);
		if (answered && small) otherSmall = true;
		const one = oneIn(nc);
		const few = one === 'very few';
		const s = standout(p, T.newcomer, 'newcomer_share', used, MIN_N_RARE);
		if (s) used.add(s.dim);
		const r = nc.est / ncCity.est;
		const read = !answered
			? ''
			: small
				? `. City-wide it's ${oneIn(ncCity)}`
				: within(nc, ncCity)
					? ', about the city-wide rate'
					: `, against ${oneIn(ncCity)} city-wide`;
		const sense =
			!answered || small || within(nc, ncCity)
				? ''
				: r <= 0.67 // ("often new in town" for the high side removed: 1 in 13 is not often; critique.md)
					? ' The vast majority of people like you have called New York home for longer.'
					: '';
		const trait = s
			? ' ' +
				standoutLine(
					s,
					oneIn,
					{
						mineTop: 'are among the most likely in the city to have just arrived',
						mineLow: 'are among the least likely in the city to have just arrived',
						otherLow: 'are the least likely',
						otherTop: 'are the most likely',
						more: 'are more likely than',
						less: 'are less likely than',
						tail: ' to have just arrived'
					},
					one
				)
			: '';
		entries.push({
			id: 'newcomers',
			num: few ? 'Very few' : /^1 in /.test(one) ? one : pct(nc),
			tag: 'Newcomers',
			text: `New York workers${answered ? ' like you' : ''} moved here in the past year${read}.${sense}${trait}`
		});
	}

	// where newcomers your age and with your schooling came from (workers who moved here in the past year), the three
	// origins set against each other; the states that sent the most (all newcomers)
	const ok = [A(p.age), A(p.education)].join('|');
	const origins = ['Another state', 'Abroad', 'Elsewhere in New York State']
		.map((o) => ({
			o,
			r: T.origin.get(rowKey(`origin: ${o}`, ok)),
			all: T.origin.get(rowKey(`origin: ${o}`, 'Any|Any'))
		}))
		.filter((x) => x.r && x.all) as {
		o: string;
		r: ReportRow;
		all: ReportRow;
	}[];
	const states = T.states.filter((s) => !['Abroad', 'Elsewhere in New York State', 'Other / unknown'].includes(s.place)).slice(0, 3);
	if (origins.length === 3 && states.length === 3) {
		origins.sort((a, b) => b.r.est - a.r.est);
		const name = (o: string) => (o === 'Abroad' ? 'abroad' : o === 'Another state' ? 'another state' : 'elsewhere in New York State');
		const [o1, o2] = origins;
		const like = likeYou(p, ['age', 'education']);
		if (like && thin(o1.r)) otherSmall = true;
		const who = like ? `newcomers ${like}` : "last year's newcomers";
		const vsAll =
			like && !thin(o1.r) && !within(o1.r, o1.all)
				? ` That's ${o1.r.est > o1.all.est ? 'more' : 'fewer'} than among all newcomers (${pct(o1.all)}).`
				: '';
		const rest = o2.r.est > 0 ? `, most of the rest from ${name(o2.o)}` : '';
		entries.push({
			id: 'arrivals',
			num: pct(o1.r),
			tag: 'Arrivals',
			text: `of ${who} came from ${name(o1.o)}${rest}.${vsAll} Among the states, ${states[0].place}, ${states[1].place} and ${states[2].place} sent the most people last year.`
		});
	}

	// money and space: remote workers like you vs commuters like you (paired)
	const hk = (m: string, r: string) => T.money.get(rowKey(m, [r, A(p.age), A(p.education), A(p.industry)].join('|')));
	const wr = hk('median_wage_dollars', 'Works mainly from home');
	const wc = hk('median_wage_dollars', 'Commutes');
	const rr = hk('rooms_per_person', 'Works mainly from home');
	const rc = hk('rooms_per_person', 'Commutes');
	if (wr && wc && rr && rc) {
		const k = (x: number) => fmt(Math.round(x / 1000) * 1000);
		const like = likeYou(p, ['age', 'education', 'industry']);
		const small = thin(wr) || thin(wc);
		if (small) otherSmall = true;
		const gap = Math.round(100 * (wr.est / wc.est - 1));
		const cmWho = `Commuters ${like ? 'like you ' : ''}make $${k(wc.est)}.`;
		const pay = small
			? cmWho
			: within(wr, wc)
				? `${cmWho} That's close enough to call it even.`
				: `${cmWho} Remote workers like you earn about ${Math.abs(gap)}% ${gap > 0 ? 'more' : 'less'}.`;
		const room =
			small || within(rr, rc)
				? small
					? `Rooms per person at home: ${fmt(rr.est, 1)} for remote workers, ${fmt(rc.est, 1)} for commuters.`
					: `At home, both have about the same room (${fmt(rr.est, 1)} rooms per person).`
				: `At home, remote workers have ${rr.est > rc.est ? 'more' : 'less'} room: ${fmt(rr.est, 1)} rooms per person vs ${fmt(rc.est, 1)}.`;
		entries.push({
			id: 'money',
			num: `$${k(wr.est)}`,
			tag: 'Pay & space',
			text: `is the typical pay of remote workers ${like || 'in the city'}. ${pay} ${room}`
		});
	}

	return {
		entries,
		base: {
			n: you?.n ?? 0,
			total: city?.n ?? 0,
			moe: you?.moe ?? 0,
			nYes: you?.n_yes ?? 0,
			answered,
			small: answered && (!you || thin(you)),
			otherSmall
		}
	};
}
