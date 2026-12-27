// The same model as in src/ironair/model.py. A test checks that both give equal results.
export function split(c, rust, i) {
  let lo = -.3, hi = 3, v = 0, iron = 0
  for (let k = 0; k < 40; k++) { v = (lo + hi) / 2; const push = c.speed * rust * Math.exp(v / c.tafel), top = c.limit * rust; iron = rust > 0 ? push * top / (push + top) : 0; if (iron + c.speed * c.start * Math.exp(v / c.tafel) > i) hi = v; else lo = v }
  iron = Math.min(iron, i); return [iron, i - iron, v]
}
export function charge(c, i, h = c.hours) {
  const dt = h / c.steps, path = []; let rust = 1, gas = 0, work = 0
  for (let k = 0; k < c.steps; k++) { let [a, , v] = split(c, rust, i); a = Math.min(a, rust / dt); rust -= a * dt; gas += (i - a) * dt; work += i * dt * (c.volt + v + c.wire * i * 6); path.push([1 - rust, (i - a) / i]) }
  return { iron: 1 - rust, gas, work, path }
}
export function day(c, plates, price = c.price) {
  const need = c.job / plates; let lo = need / c.hours, hi = 8 * lo; for (let k = 0; k < 30; k++) { const i = (lo + hi) / 2; if (charge(c, i).iron > need) hi = i; else lo = i }
  const r = charge(c, hi), power = r.work / need / c.out, buy = plates / c.job * c.battery * c.year / c.days
  return { full: 100 * r.iron, bubbles: 100 * r.gas / (r.gas + r.iron), power, cost: price * power + buy, path: r.path }
}
