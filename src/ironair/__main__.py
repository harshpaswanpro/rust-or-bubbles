"""python -m ironair : writes reports/, assets/size.png and web/data.json"""

import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import yaml

from .model import day

ROOT = Path(__file__).resolve().parents[2]


def main() -> None:
    c = yaml.safe_load((ROOT / "config.yml").read_text())
    rows = [day(c, n) for n in c["plates"]]
    for r in rows:
        path = r.pop("path")
        r["last"] = 100 * path[-1][1]
        r["path"] = [[round(a, 4), round(b, 4)] for a, b in path[5::6]]    # one point for every six minutes
        print({k: round(v, 2) for k, v in r.items() if k != "path"})
    slow = {n: day(c, n, hours=12)["bubbles"] for n in (11, 16)}
    best = {p: min(c["plates"], key=lambda n: day(c, n, price=p)["cost"]) for p in (0, 1, 3, 6)}
    print("bubbles in 12 hours", slow, "| cheapest size by power price", best)
    (ROOT / "reports/results.json").write_text(json.dumps({"sizes": [{k: v for k, v in r.items() if k != "path"} for r in rows], "bubbles_12_hours": slow, "best_size_by_price": best}, indent=1))
    (ROOT / "web/data.json").write_text(json.dumps({"config": c, "rows": rows, "slow": slow, "best": best}))
    fig, (a, b) = plt.subplots(1, 2, figsize=(10, 3.7))
    for n, col in ((11, "#c8501e"), (16, "#2f6f9f")):
        r = next(q for q in rows if q["plates"] == n)
        a.plot([0.1 * (i + 1) for i in range(60)], [100 * q[1] for q in r["path"]], color=col, lw=2.2)
        a.text(5.9, 100 * r["path"][-1][1] + 4, f"{n} plates", color=col, ha="right", fontsize=10)
    a.set(ylim=(0, 100), xlim=(0, 6), xlabel="Hours of charging")
    a.set_title("Share of the current that makes bubbles, %", loc="left", fontsize=11)
    x = [r["plates"] for r in rows]
    b.stackplot(x, [r["paybattery"] for r in rows], [r["paypower"] for r in rows], colors=["#8fa3ad", "#f0a83c"], lw=0)
    b.text(27.5, 1.1, "Battery", ha="center", color="#22313a", fontsize=10)
    b.text(27.5, 5, "Power", ha="center", color="#22313a", fontsize=10)
    b.set(xticks=[11, 16, 20, 25, 30], xlim=(11, 30), ylim=(0, 11), xlabel="Plates in the battery (the night needs ten)")
    b.set_title("Rupees for each kWh that comes back (simulated)", loc="left", fontsize=11)
    for q in (a, b):
        q.spines[["top", "right"]].set_visible(False)
    fig.tight_layout(w_pad=4)
    fig.savefig(ROOT / "assets/size.png", dpi=130)


if __name__ == "__main__":
    main()
