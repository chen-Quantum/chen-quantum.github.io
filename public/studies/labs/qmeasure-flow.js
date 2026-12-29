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

function measurement(el) {
  // For a pure state (sin θ, 0, cos θ), Var(X) = cos² θ, Var(Z) = sin² θ.
  plot(
    el,
    slider('shots', 'Copies for X', 1, 99, 1, 50) + slider('angle', 'Bloch angle', 0, 90, 1, 22),
    (w, get, set) => {
      const n = get('shots'),
        theta = (get('angle') * Math.PI) / 180
      set('shots', n)
      set('angle', get('angle') + '°')
      const vx = Math.cos(theta) ** 2,
        vz = Math.sin(theta) ** 2
      const risk = (i) => vx / i + vz / (100 - i)
      const best = seq(99, (i) => i + 1).reduce((p, i) => (risk(i) < risk(p) ? i : p))
      const x = (i) => 36 + ((w - 50) * (i - 1)) / 98,
        y = (r) => 245 - (132 * (Math.log10(r) + 2)) / 2
      let svg =
        label(0, 14, `X · ${n} copies`, teal) + label(w, 14, `Z · ${100 - n} copies`, violet, 'end')
      for (let i = 0; i < 100; i++) {
        const dx = w / 25
        svg += box(
          (i % 25) * dx + 1,
          26 + Math.floor(i / 25) * 11,
          dx - 2,
          8,
          i < n ? teal : violet,
          2,
        )
      }
      svg += label(0, 95, 'Total MSE') + label(w, 95, 'Log scale', muted, 'end', 12)
      for (const p of [1, 0.1, 0.01])
        svg += line(x(1), y(p), x(99), y(p)) + label(29, y(p) + 4, p, muted, 'end', 12)
      for (const i of [1, 25, 50, 75, 99]) svg += label(x(i), 265, i, muted, 'middle', 12)
      svg += label(x(50), 287, 'Copies for X', muted, 'middle', 12)
      svg += path(
        seq(99, (i) => [x(i + 1), y(risk(i + 1))]),
        ink,
      )
      svg +=
        line(x(n), y(risk(n)), x(n), 245, rust, 1.4, '4 3') +
        dot(x(best), y(risk(best)), teal, 7) +
        dot(x(n), y(risk(n)), rust, 4.5)
      return [
        293,
        svg,
        `<strong style="color:${rust}">Your error ${risk(n).toFixed(4)}.</strong> <strong style="color:${teal}">Minimum ${risk(best).toFixed(4)} at ${best} X and ${100 - best} Z.</strong> This textbook example uses 100 independent copies of a pure state in the XZ plane. For angle θ measured from +Z, the total mean squared error is cos²(θ)/n<sub>X</sub> + sin²(θ)/n<sub>Z</sub>. Choosing the optimal split here requires knowing θ. This illustrates the budget constraint independently of the private method.`,
        `Independent X and Z measurements. Total mean squared error ${risk(n).toFixed(4)}, minimized at ${best} measurements on X.`,
      ]
    },
  )
}

export const labs = { 'qmeasure-flow': measurement }
