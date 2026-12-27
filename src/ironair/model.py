"""Where does the current go when an iron-air battery is charged: into iron or into hydrogen bubbles?"""

import math


def split(c, rust, i):
    """One moment. rust: share of the plate still rust. i: current, in plates per hour. Gives (iron, bubbles, extra volts)."""
    lo, hi = -0.3, 3.0
    for _ in range(40):    # find the voltage at which both reactions together take the current
        v = (lo + hi) / 2
        push = c["speed"] * rust * math.exp(v / c["tafel"])
        top = c["limit"] * rust
        iron = push * top / (push + top) if rust > 0 else 0.0
        gas = c["speed"] * c["start"] * math.exp(v / c["tafel"])
        if iron + gas > i:
            hi = v
        else:
            lo = v
    iron = min(iron, i)
    return iron, i - iron, v


def charge(c, i, hours=None):
    """Charge one rusty plate with a steady current. Gives the path as a list of steps."""
    h = hours or c["hours"]
    dt, rust, gas, work, path = h / c["steps"], 1.0, 0.0, 0.0, []
    for _ in range(c["steps"]):
        a, b, v = split(c, rust, i)
        a = min(a, rust / dt)
        rust -= a * dt
        gas += (i - a) * dt
        work += i * dt * (c["volt"] + v + c["wire"] * i * 6)
        path.append((1 - rust, (i - a) / i))
    return {"iron": 1 - rust, "gas": gas, "work": work, "path": path}


def day(c, plates, hours=None, price=None):
    """The steady current that makes the iron for one night, and what the day costs per kWh that comes back."""
    h, need = hours or c["hours"], c["job"] / plates
    lo, hi = need / h, 8 * need / h
    for _ in range(30):
        i = (lo + hi) / 2
        if charge(c, i, h)["iron"] > need:
            hi = i
        else:
            lo = i
    r = charge(c, hi, h)
    power = r["work"] / need / c["out"]                               # kWh in for each kWh out
    buy = plates / c["job"] * c["battery"] * c["year"] / c["days"]    # rupees for each kWh out
    p = c["price"] if price is None else price
    return {"plates": plates, "full": 100 * r["iron"], "bubbles": 100 * r["gas"] / (r["gas"] + r["iron"]), "power": power, "paypower": p * power, "paybattery": buy, "cost": p * power + buy, "path": r["path"]}
