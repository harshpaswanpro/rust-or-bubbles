# Rust or bubbles

> **Should an iron battery be charged to the top?** No. When the battery was only just big enough for the night, 36% of the charging current made hydrogen bubbles. With 60% spare plates it was 10%, and each kWh was a quarter cheaper.

An iron-air battery stores power by turning rust back into iron. The same current can also split water and make hydrogen. When little rust is left, more and more of the current goes into bubbles.

**[Build a battery](https://harshpaswanpro.github.io/rust-or-bubbles/)**

[![A glass battery tank in a solar field by the sea, with iron plates that are half rust and half metal](assets/tank.jpg)](https://harshpaswanpro.github.io/rust-or-bubbles/)

**You have three days.** Choose how many plates go into the tank, charge for six hours of sun, and find the cheapest size.

## Why I made it

I read that [Meine Electric in Chennai is building an iron-air battery that charges in six hours](https://www.meineelectric.com/). I interned at a chlor-alkali plant, where hydrogen is a product. Here it is waste, and I wanted to know what fast charging does to it. I do not know how their battery works inside, and nothing here describes it.

## What it found

The night needs the iron of ten full plates. Charging takes six hours.

![Share of the current that makes bubbles over six hours, and the cost of each kWh by battery size](assets/size.png)

| Plates | Full by evening | Current lost to bubbles | Cost of each kWh back |
|---|---|---|---|
| 11 | 91% | 36% | ₹10.3 |
| 13 | 77% | 15% | ₹7.9 |
| **16** | 63% | 10% | **₹7.7** |
| 20 | 50% | 8% | ₹7.9 |
| 30 | 33% | 6% | ₹8.8 |

- **The waste comes at the end.** With 11 plates the bubbles took 8% of the current at first and 80% in the last minutes.
- **The best size is wide.** From 14 to 18 plates the cost is almost equal.
- **Slow charging helps too.** With 12 hours instead of six, 11 plates lost 19%.
- **Free power changes the answer.** If the midday sun costs nothing, the smallest battery is the cheapest.

I first thought that the shape of the charge over the day would matter most. In an early test it hardly did.

## How it works

- `src/ironair/model.py` finds, for each minute, the voltage at which both reactions together take the current. Iron needs rust that is still there. Hydrogen only needs water.
- It then finds the steady current that makes enough iron in six hours, and adds the cost of power and battery.
- `web/` runs the same model in the browser. A test checks that it matches Python.
- Another test changes my main guesses up and down. The best size stayed between 13 and 23 plates.

```
pip install -e ".[dev]"
python -m ironair      # writes reports/, assets/size.png and web/data.json
pytest -q
npm install && npm run build
```

## Limits

The speeds of the two reactions are my guesses. For comparison, [a published study](https://dx.doi.org/10.1149/2.034208jes) gives 55 to 70% as the usual charging efficiency of iron plates, and reached 96% with a better plate. A plate like that needs far fewer spare places. Prices are my guesses too. I left out losses while the battery waits, ageing, and the cost of venting hydrogen, which burns easily. The first real step would be to measure the gas from one small cell over a full charge.

A practice project by Harsh Paswan. Not connected to any company.

**[See all my projects](https://harshpaswanpro.github.io/)** in one room.
