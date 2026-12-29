// Public results are transcribed from the linked study files. The small models
// below are stand-alone teaching examples. No training or remote calls occur.
const ink = '#13283a',
  teal = '#157568',
  rust = '#b74e28',
  violet = '#6355a6'
const grid = '#cedbd9',
  muted = '#486071'
const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))
const percent = (x) => (100 * x).toFixed(2) + '%'
const line = (x, y, u, v, c = grid, w = 1, dash = '') =>
  `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash || 'none'}"/>`
const box = (x, y, w, h, c, r = 3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const label = (x, y, text, color = ink, anchor = 'start', size = 13, weight = 550) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}" font-weight="${weight}">${text}</text>`
const dot = (x, y, c, r = 4) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#fff" stroke-width="1.5"/>`
const path = (xy, c, dash = '') =>
  `<polyline points="${xy.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${dash || 'none'}"/>`
const slider = (id, text, min, max, step, value) =>
  `<label style="flex:1 1 194px;min-width:0;max-width:375px"><span style="display:flex;justify-content:space-between;gap:8px">${text}<output data-value="${id}"></output></span><input aria-label="${text}" type="range" data-input="${id}" min="${min}" max="${max}" step="${step}" value="${value}" style="width:100%;accent-color:${teal}"></label>`
const buttons = (id, name, choices) =>
  `<div role="group" aria-label="${name}" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">${choices.map((c, i) => `<button type="button" data-input="${id}" value="${i}" aria-pressed="${!i}">${c}</button>`).join('')}</div>`

function plot(el, controls, draw, foot = '') {
  el.innerHTML = `<div class="controls" style="align-items:center">${controls}</div>
    <div style="margin:20px 0 12px;width:100%" data-figure></div>
    <div class="readout" aria-live="polite" aria-atomic="true"></div>${foot}`
  const host = el.querySelector('[data-figure]')
  const input = (key) =>
    +el.querySelector(`[data-input="${key}"]:is(input,[aria-pressed="true"])`).value
  const output = (key, value) => {
    el.querySelector(`[data-value="${key}"]`).textContent = value
  }
  let width
  function paint() {
    width = host.clientWidth
    const w = Math.max(260, width)
    const [height, graphic, summary, alt] = draw(w, input, output)
    host.innerHTML = `<svg class="plot" viewBox="0 0 ${w} ${height}" style="display:block;width:100%;font-variant-numeric:tabular-nums" role="img" aria-label="${alt}">${graphic}</svg>`
    el.querySelector('.readout').innerHTML = summary
  }
  el.querySelectorAll('button[data-input]').forEach((b) =>
    b.addEventListener('click', () => {
      b.parentNode
        .querySelectorAll('button')
        .forEach((btn) => btn.setAttribute('aria-pressed', String(btn === b)))
      paint()
    }),
  )
  el.querySelectorAll('input[data-input]').forEach((r) => r.addEventListener('input', paint))
  paint()
  new ResizeObserver(() => {
    if (width !== host.clientWidth) paint()
  }).observe(host)
}

const note = (code, anchor, text) =>
  `<p style="margin:16px 0 0;border-top:1px solid ${grid};padding-top:14px;font-size:.88rem;line-height:1.65;color:${muted}">
    <a style="text-decoration:underline;text-underline-offset:3px;color:${teal}" href="https://github.com/chen-Quantum/${code}/blob/main/outputs/experiments/all_metrics.csv">${anchor}</a>. ${text}</p>`

function field(el) {
  plot(
    el,
    slider('time', 'Final time', 0.1, 2, 0.05, 1) + slider('count', 'Snapshots', 1, 8, 1, 4),
    (w, get, set) => {
      const t = get('time'),
        k = get('count'),
        times = seq(k, (i) => ((i + 1) * t) / k)
      set('time', t.toFixed(2))
      set('count', k)
      const a = (t) => Math.sin(Math.PI * t) ** 2,
        b = (t) => Math.sin(2 * Math.PI * t) ** 2
      const x = (t) => 34 + ((w - 46) * t) / 2,
        y = (p) => 224 - 158 * p
      let svg =
        label(0, 14, 'Probability of state 1') +
        line(0, 38, 21, 38, teal, 2.5) +
        label(27, 42, 'H = πX', teal) +
        line(116, 38, 137, 38, violet, 2.5, '4 4') +
        label(143, 42, 'H = 2πX', violet)
      for (const p of [0, 0.5, 1])
        svg += line(x(0), y(p), x(2), y(p)) + label(24, y(p) + 4, p, muted, 'end', 12)
      for (const u of [0, 0.5, 1, 1.5, 2]) svg += label(x(u), 244, u, muted, 'middle', 12)
      for (const u of times) svg += line(x(u), y(0), x(u), y(1), muted, 1, '3 4')
      for (const [fn, c] of [
        [a, teal],
        [b, violet],
      ]) {
        svg += path(
          seq(301, (i) => [x(i / 150), y(fn(i / 150))]),
          c,
          c === violet ? '6 4' : '',
        )
        for (const u of times) svg += dot(x(u), y(fn(u)), c, c === teal ? 6 : 4)
      }
      svg += label(x(1), 265, 'Time', muted, 'middle', 12)
      const gap = times.reduce((total, u) => total + Math.abs(a(u) - b(u)), 0) / k
      return [
        270,
        svg,
        `<strong>Mean absolute gap ${(100 * gap).toFixed(1)} percentage points.</strong> At the last snapshot, the two probabilities are ${percent(a(t))} and ${percent(b(t))}. This toy system starts in |0⟩. The two Pauli X generators rotate it at different rates. Set the final time to 1 and try a single snapshot to see both paths end at the same value. The trained classifier uses learned projections and weights.`,
        `Probability trajectories under two generators. Average absolute gap at ${k} snapshots is ${(100 * gap).toFixed(1)} percentage points.`,
      ]
    },
    note(
      'qifm',
      'Recorded experiment 01',
      'With 20 training examples on 2D XOR, QIFM classified 27 and 23 of 32 test examples correctly on seeds 0 and 1. The RBF SVM classified 28 and 27 correctly.',
    ),
  )
}

export const labs = { 'qifm': field }
