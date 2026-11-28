"""Make the one web-safe rent file the page loads: static/rent_change_web.csv

Input (local only, never committed: CoStar license; written by the R scripts in the Final Project folder)
  rent_change_ny_counties_2020_2025.csv   county rows   (costar_rent_counties.R)
  rent_change_regions_2020_2025.csv       city rows     (costar_rent_regions.R)

Output (committed; the repository is private)
  static/rent_change_web.csv with only what the map and the city list need:
    level            county | region
    id               county FIPS (map) or Census CSA code (city list)
    year             2020 ... 2025 (Q2 of each year)
    rent_change_pct  % change in asking rent since Q2 2020, rounded to 1 decimal
  Dropped on purpose: dollar rents, tracked-unit counts, CoStar geography names and flags.

Run from the repository folder:
  python3 scripts/prepare_rent_web.py [counties.csv] [regions.csv]
  (defaults: the two files in static/)
"""
import csv
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
counties_csv = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "static" / "rent_change_ny_counties_2020_2025.csv"
regions_csv = Path(sys.argv[2]) if len(sys.argv) > 2 else root / "static" / "rent_change_regions_2020_2025.csv"
out_csv = root / "static" / "rent_change_web.csv"

YEARS = {str(y) for y in range(2020, 2026)}


def read(path: Path, level: str, id_col: str):
    if not path.exists():
        sys.exit(f"Missing {path}. Run the R script first (see the docstring).")
    with path.open(newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            if r["year"] not in YEARS:
                continue
            yield {
                "level": level,
                "id": r[id_col].zfill(5) if level == "county" else r[id_col],
                "year": int(r["year"]),
                "rent_change_pct": round(float(r["rent_change_pct"]), 1),
            }


rows = [*read(counties_csv, "county", "fips"), *read(regions_csv, "region", "csa")]

# Checks: every id has all six years, 2020 is the zero base, and the expected counts.
by_id: dict[tuple[str, str], list[dict]] = {}
for r in rows:
    by_id.setdefault((r["level"], r["id"]), []).append(r)
for key, rs in by_id.items():
    assert len(rs) == len(YEARS), f"{key} has {len(rs)} years"
    assert next(r for r in rs if r["year"] == 2020)["rent_change_pct"] == 0, f"{key}: 2020 is not 0"
n_county = sum(1 for k in by_id if k[0] == "county")
n_region = sum(1 for k in by_id if k[0] == "region")
assert n_county == 30 and n_region == 9, f"expected 30 counties and 9 regions, got {n_county} and {n_region}"

rows.sort(key=lambda r: (r["level"], r["id"], r["year"]))
with out_csv.open("w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["level", "id", "year", "rent_change_pct"])
    w.writeheader()
    w.writerows(rows)
print(f"Wrote {out_csv.relative_to(root)}: {n_county} counties + {n_region} regions x {len(YEARS)} years = {len(rows)} rows")
