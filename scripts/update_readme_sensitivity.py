"""Write the 5, 10 and 25 mile sensitivity table from cached route fits."""

import argparse
import json
from pathlib import Path

from compute_routes import longest_gap

ROOT = Path(__file__).resolve().parent.parent
START = "<!-- sensitivity table start -->"
END = "<!-- sensitivity table end -->"
DISTANCES = (5, 10, 25)


def table() -> str:
    listings = json.loads((ROOT / "public/data/listings.json").read_text(encoding="utf-8"))
    routes = json.loads((ROOT / "public/data/routes.json").read_text(encoding="utf-8"))
    lines = [
        START,
        "## How distance changes the gap",
        "",
        "A listing counts when its mapped location is within the stated distance of today's route line. "
        "The gap is the longest distance along that line between consecutive counted listings. "
        "Town-center locations and modern roads make these figures approximate.",
        "",
        "| Drive | 5 miles | 10 miles | 25 miles |",
        "|---|---:|---:|---:|",
    ]
    for route in routes:
        gaps = [longest_gap(listings, route["id"], distance)["miles"] for distance in DISTANCES]
        values = ["No measure" if gap is None else f"{round(gap):,} mi" for gap in gaps]
        lines.append(f"| {route['name']} | {' | '.join(values)} |")
    lines.extend(["", END])
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="fail if the README table is out of date")
    args = parser.parse_args()
    path = ROOT / "README.md"
    current = path.read_text(encoding="utf-8")
    content = table()
    if START in current and END in current:
        start = current.index(START)
        end = current.index(END, start) + len(END)
        updated = current[:start] + content + current[end:]
    else:
        marker = "## Limitations"
        if marker not in current:
            raise SystemExit("README limitations section not found")
        updated = current.replace(marker, content + "\n\n" + marker, 1)
    if args.check:
        if current != updated:
            raise SystemExit("README sensitivity table is out of date")
        print("README sensitivity table is current.")
    else:
        path.write_text(updated, encoding="utf-8")
        print("Updated README sensitivity table.")


if __name__ == "__main__":
    main()
