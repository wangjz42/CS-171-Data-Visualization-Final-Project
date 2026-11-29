"""Web copies of the scene 4 report tables ("Your NYC Remote Work Report").

Input : Final Project/wfh_report_data/*.csv, written by wfh_profile_report_data.R (the .xlsx is the source of truth).
Output: static/wfh_report/*.csv, loaded by the page with d3.csv.

The estimate tables keep the EXACT match for every combination of answers (Emily, Nov 29: the numbers must never
differ from the viewer's choices, so the R script's fallback columns, shown_* and relaxed_choices, are not used):
measure, key, est (estimate), moe (moe90), n (unweighted people), n_yes (people with the outcome; NA for means and
medians), rounded to 4 decimals. Rows nobody matches (n = 0, estimate NA) are dropped; the page reports such a group as
missing. Standard errors and intervals are dropped. Small tables (newcomer origins citywide, example personas, statements) are copied as they are.

Run from the repo root:  python3 scripts/prepare_report_web.py "<path to Final Project>/wfh_report_data"
"""
import csv, os, sys

src = sys.argv[1] if len(sys.argv) > 1 else '../Final Project/wfh_report_data'
out = 'static/wfh_report'
os.makedirs(out, exist_ok=True)

SLIM = ['report_wfh_odds', 'report_commute', 'report_borough', 'report_newcomer_share', 'report_newcomer_origin',
        'report_home_money', 'report_wfh_by_tenure', 'report_employment']
COPY = ['report_newcomer_states', 'report_example_personas', 'report_statements']

def r(x, d):
    try:
        return f'{float(x):.{d}f}'
    except ValueError:
        return x  # NA

for name in SLIM:
    with open(os.path.join(src, name + '.csv'), newline='') as f, open(os.path.join(out, name + '.csv'), 'w', newline='') as g:
        rd = csv.DictReader(f)
        w = csv.writer(g)
        w.writerow(['measure', 'key', 'est', 'moe', 'n', 'n_yes'])
        rows = 0
        for row in rd:
            if row['estimate'] in ('NA', '') or row['n'] in ('0', ''):
                continue
            w.writerow([row['measure'], row['key'], r(row['estimate'], 4), r(row['moe90'], 4), row['n'], row.get('n_yes', 'NA') or 'NA'])
            rows += 1
    print(f'{name}: {rows} rows, {os.path.getsize(os.path.join(out, name + ".csv")) / 1e6:.2f} MB')

for name in COPY:
    with open(os.path.join(src, name + '.csv'), 'rb') as f, open(os.path.join(out, name + '.csv'), 'wb') as g:
        g.write(f.read())
    print(f'{name}: copied')
