import json
import subprocess
from pathlib import Path

import pytest
import yaml

from ironair.model import charge, day, split

ROOT = Path(__file__).resolve().parents[1]
C = yaml.safe_load((ROOT / "config.yml").read_text())


def test_no_current_is_lost():
    for rust in (1.0, 0.5, 0.05):
        iron, gas, _ = split(C, rust, 0.2)
        assert iron >= 0 and gas >= 0 and iron + gas == pytest.approx(0.2)


def test_a_plate_never_makes_iron_faster_than_its_limit():
    assert all(split(C, r, 3.0)[0] <= C["limit"] * r + 1e-9 for r in (1.0, 0.4, 0.1))


def test_bubbles_grow_as_the_rust_runs_out():
    gas = [g for _, g in charge(C, 0.2)["path"]]
    assert all(b >= a - 1e-9 for a, b in zip(gas, gas[1:]))
    assert gas[-1] > 5 * gas[0]


def test_every_size_makes_the_iron_for_the_night():
    for n in C["plates"]:
        assert day(C, n)["full"] * n / 100 == pytest.approx(C["job"], rel=0.002)


def test_more_plates_make_fewer_bubbles():
    b = [day(C, n)["bubbles"] for n in C["plates"]]
    assert b == sorted(b, reverse=True)


def test_the_cheapest_battery_is_neither_the_smallest_nor_the_biggest():
    best = min(C["plates"], key=lambda n: day(C, n)["cost"])
    assert C["plates"][0] < best < C["plates"][-1]


def test_result_holds_when_my_guesses_change():
    for k, f in (("limit", 0.8), ("limit", 1.4), ("start", 0.5), ("start", 2), ("battery", 0.6), ("battery", 1.6)):
        q = {**C, k: C[k] * f}
        assert min(C["plates"], key=lambda n: day(q, n)["cost"]) in range(13, 24), (k, f)


def test_free_power_makes_the_smallest_battery_the_cheapest():
    assert min(C["plates"], key=lambda n: day(C, n, price=0)["cost"]) == C["plates"][0]


def test_web_page_gives_the_same_day():
    js = "import{day}from'./web/model.js';const c=JSON.parse(process.argv[1]);console.log(JSON.stringify(c.plates.map(n=>day(c,n))))"
    got = json.loads(subprocess.run(["node", "--input-type=module", "-e", js, json.dumps(C)], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    for n, r in zip(C["plates"], got):
        w = day(C, n)
        for k in ("full", "bubbles", "power", "cost"):
            assert r[k] == pytest.approx(w[k], rel=1e-6)
