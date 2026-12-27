import { play } from './case.js'
import { field } from './scene.js'
import { day } from './model.js'
import D from './data.json'
const C = D.config, n0 = Math.round, at = {}, get = n => at[n] ??= day(C, n), rup = x => '₹' + x.toFixed(1), wait = ms => new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : ms))
let best = 11; for (let n = 11; n <= 30; n++) if (get(n).cost < get(best).cost) best = n
const still = (n, h) => { const p = get(n).path, k = Math.min(p.length - 1, Math.max(0, n0(h / 6 * p.length) - 1)); return { plates: n, hour: h, iron: h ? p[k][0] : 0, gas: h ? p[k][1] : 0 } }
play({
  repo: 'rust-or-bubbles', world: field, look: { exposure: .82, bloom: .12, threshold: 1.6, vignette: .25 }, env: .55, bakeAt: [0, 9, 8], first: { ...still(16, 5.2), gas: .4, iron: .5, now: true }, replay: 'Build a battery',
  views: { intro: t => t ? [[-10, 6, 19], [-1.2, -1.4, 0], 50] : innerWidth / innerHeight < 1.5 ? [[-13.5, 6.2, 19], [-8.6, -.2, 0], 50] : [[-11.5, 4.6, 12.5], [-5.6, 2.9, 0], 48], play: t => t ? [[-13, 11.5, 31], [-1.2, -6.6, 0], 50] : [[-9.2, 6.4, 14.6], [-.7, .55, 0], 46], story: t => t ? [[-10.5, 6.6, 22], [-.9, -3.6, 0], 50] : [[-8, 5.6, 16], [3.9, 2.5, 0], 46] },
  game(api) {
    let n = 11, tries = 0, me = 0, low = null; const ok = []
    const dial = on => {
      const e = api.html(`<div class="pk"><button id="less" aria-label="One plate less" ${on ? '' : 'disabled'}>−</button><b id="pn">${n}</b><button id="more" aria-label="One plate more" ${on ? '' : 'disabled'}>+</button><input type="range" min="11" max="30" value="${n}" aria-label="Plates in the battery" ${on ? '' : 'disabled'}><span id="pf"></span></div>`), show = () => { e.querySelector('#pn').textContent = n; e.querySelector('input').value = n; e.querySelector('#pf').innerHTML = `plates, each<br>${n0(1000 / n)}% full by evening` }
      const go = v => { n = Math.max(11, Math.min(30, v)); show(); api.set({ plates: n, hour: 0, iron: 0, gas: 0 }); api.snd.tone([300 + n * 9], 'triangle', .05, .06, .12) }; show(); e.querySelector('#less').onclick = () => go(n - 1); e.querySelector('#more').onclick = () => go(n + 1); e.querySelector('input').oninput = x => go(+x.target.value)
    }
    const ask = first => { api.dots(3, tries, ok); dial(true); api.set({ plates: n, hour: 0, iron: 0, gas: 0 }); if (first) api.say('How big is your battery?', 'The night needs the iron of ten full plates. You need at least 11. More plates cost more money. You have three days to find the cheapest size.'); api.acts([['Charge for six hours', run, 'go']], false) }
    const run = async () => {
      const id = ++me, live = () => id === me && api.mode === 'play', q = get(n); dial(false); api.acts([], false); api.say('Charging', 'Rust turns to iron. Watch for the bubbles.')
      for (let i = 1; i <= 48; i++) { await wait(115); if (!live()) return; const k = n0(i / 48 * q.path.length) - 1; api.set({ plates: n, hour: i / 8, iron: q.path[k][0], gas: q.path[k][1] }); if (i % 12 === 0) api.snd.hiss(.3, 2600, .02 + .1 * q.path[k][1]) }
      const good = q.cost < get(best).cost * 1.012, was = low; if (low === null || q.cost < low) low = q.cost; tries++; ok.push(good); api.dots(3, tries - 1, ok); api.snd[good ? 'good' : 'bad']()
      api.dials([['Current lost to bubbles', n0(q.bubbles), '%', q.bubbles / 40, q.bubbles > 14], ['Solar power for each kWh back', q.power.toFixed(1), ' kWh', q.power / 3.2], ['Cost of each kWh back', rup(q.cost), '', q.cost / 11, !good]])
      const why = good ? 'A few empty places in each plate cost less than the bubbles did.' : n < best ? 'The plates were nearly full, and the last part of the charge mostly made bubbles. Try more plates.' : 'Few bubbles, but you paid for iron that you hardly use. Try fewer plates.'
      const done = good || tries === 3; api.say(good ? `${rup(q.cost)}. That is as cheap as it gets` : `${rup(q.cost)} for each kWh${was !== null && q.cost < was ? ', and better' : ''}`, done && !good ? why.replace(/ Try.*$/, '') + ` The cheapest size here is ${best} plates.` : why)
      api.acts([done ? ['One last question', quiz, 'go'] : ['Try another size', () => ask(false), 'go']])
    }
    const Q = [['less', 'Fewer plates', 'Power is free, so waste some'], ['same', 'The same', 'Physics did not change'], ['more', 'More plates', 'Save every bit of power']]
    const quiz = () => { me++; api.dots(0, 0, []); api.set({ ...still(best, 6) }); const e = api.html(Q.map(q => `<button class="ch big" data-q="${q[0]}"><b>${q[1]}</b><span>${q[2]}</span></button>`).join('')); api.say('Now the solar power is free', 'At noon the grid has too much sun and nobody wants it. What is the cheapest battery now?'); api.acts([], false); e.querySelectorAll('.ch').forEach(b => b.onclick = () => end(b.dataset.q)) }
    const end = k => { const good = k === 'less', c = m => day(C, m, 0).cost; api.set({ ...still(11, 6) }); api.html(Q.map((q, i) => `<div class="ch big ${i ? '' : 'yes'} ${q[0] === k ? 'me' : ''}"><b>${[11, best, 23][i]} plates</b><span>${rup(c([11, best, 23][i]))} for each kWh back</span></div>`).join('')); api.snd[good ? 'good' : 'bad'](); api.say(good ? 'Yes. Then bubbles are cheap' : 'Then bubbles cost almost nothing', 'With free power only the battery costs money, so the small one wins. The right size depends on the price of power. But hydrogen burns, so someone has to pay for safe vents too.'); api.acts([['See the answer', api.story, 'go'], ['Play again', api.again]]) }
    ask(true)
  },
  steps: [
    [`${n0(get(11).bubbles)}%`, 'of the current makes bubbles when the battery is only just big enough', 'Eleven plates must be 91% full by evening. The rust runs out, and the current looks for something else to do.', { ...still(11, 6) }],
    [`${n0(100 * get(11).path.at(-1)[1])}%`, 'is lost in the last minutes of the day', `In the first hour it was only ${n0(100 * get(11).path[30][1])}%. Nearly all the waste comes at the end of the charge.`, { ...still(11, 6) }],
    [`${best} plates`, 'are the cheapest way to do the same job', `Each plate stops at ${n0(get(best).full)}% full. Bubbles take ${n0(get(best).bubbles)}%, and a kWh costs ${rup(get(best).cost)} instead of ${rup(get(11).cost)}. From 14 to 18 plates the cost is almost equal.`, { ...still(best, 6) }],
    ['30 plates', 'save a little more power, but cost more', `Bubbles fall to ${n0(get(30).bubbles)}%. That is not worth so much iron that never works.`, { ...still(30, 6) }],
    ['Free sun', 'changes the answer', 'When power costs nothing, waste costs nothing, and the smallest battery wins. I also tried other guesses, and the best size stayed between 13 and 23 plates. All numbers here are simulated.', { ...still(11, 4) }]]
})
