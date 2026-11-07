"""
Convert the R-script outputs in static/ into small JSON files the Svelte app imports.

Run from the prototype_1 folder:   python3 scripts/prepare_data.py
Re-run whenever you regenerate the xlsx files with the R scripts.
"""
import json
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
STATIC = ROOT / "static"
OUT = ROOT / "src" / "lib" / "data"
OUT.mkdir(parents=True, exist_ok=True)

# ---- Cities: monthly remote/hybrid share of new job postings ----------------
c = pd.read_excel(STATIC / "top10_remote_cities_2019_2026.xlsx")
c["Date"] = pd.to_datetime(c["Date"])
cities = []
for (city, label, state, rank, avg), g in c.groupby(
    ["City", "City_Label", "State", "Rank", "Avg_Percent_2019_2026"], sort=False
):
    g = g.sort_values("Date")
    cities.append(
        {
            "city": city,
            "label": label,
            "state": state,
            "rank": int(rank),
            "avg": round(float(avg), 2),
            "series": [
                {
                    "d": r.Date.strftime("%Y-%m"),
                    "p": round(float(r.Percent), 2),
                    "p3": round(float(r.Percent_3MA), 2),
                    "n": int(r.N),
                }
                for r in g.itertuples()
            ],
        }
    )
cities.sort(key=lambda x: x["rank"])
(OUT / "cities.json").write_text(json.dumps(cities, separators=(",", ":")))

# ---- Occupations (US-wide): remote share 2019 vs 2026 -----------------------
o = pd.read_excel(STATIC / "top25_remote_occupations_2019_2026.xlsx", sheet_name="summary")
occs = [
    {
        "rank": int(r.Rank),
        "soc": r.SOC_Code,
        "name": r.Occupation,
        "avg": round(float(r.Remote_Share_Pct), 2),
        "s2019": round(float(r.Share_2019_Pct), 2),
        "s2026": round(float(r.Share_2026_Jan_Aug_Pct), 2),
        "postings": int(r.Total_Postings),
    }
    for r in o.itertuples()
]
(OUT / "occupations.json").write_text(json.dumps(occs, separators=(",", ":")))

print(f"cities.json: {len(cities)} cities, {len(cities[0]['series'])} months each")
print(f"occupations.json: {len(occs)} occupations")
