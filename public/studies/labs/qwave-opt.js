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

function wave(el) {
  const n = 19
  const loss = seq(
    n,
    (i) => 1 - Math.exp(-(((i - 5) / 1.4) ** 2)) - 0.67 * Math.exp(-(((i - 13) / 1.4) ** 2)),
  )
  plot(
    el,
    slider('phase', 'Phase scale', 0, 2, 0.05, 1) +
      buttons('mix', 'Mixing', ['Mixer on', 'Mixer off']),
    (w, get, set) => {
      const eta = get('phase'),
        mix = !get('mix')
      set('phase', eta.toFixed(2) + 'π')
      const re = loss.map((x) => Math.cos(eta * Math.PI * x)),
        im = loss.map((x) => -Math.sin(eta * Math.PI * x))
      const mean = (v) => v.reduce((a, b) => a + b, 0) / n
      const r = mean(re),
        s = mean(im)
      const p = seq(n, (i) => (mix ? ((2 * r - re[i]) ** 2 + (2 * s - im[i]) ** 2) / n : 1 / n))
      const dx = (w - 14) / n,
        x = (i) => 7 + (i + 0.5) * dx
      const y = (i) => 37 + 62 * (1 - loss[i]),
        baseline = 271,
        scale = 111 / 0.32
      let svg =
        label(0, 14, 'Illustrative loss') +
        label(w, 14, '19 candidates', muted, 'end') +
        path(
          seq(n, (i) => [x(i), y(i)]),
          ink,
        ) +
        label(0, 144, 'Sampling probability') +
        label(w, 144, '1/19 uniform', muted, 'end', 12)
      for (let i = 0; i < n; i++) {
        const c = i === 5 ? teal : i === 13 ? rust : '#91a9b8'
        svg += box(x(i) - 0.37 * dx, baseline - scale * p[i], dx * 0.74, scale * p[i], c, 2)
        if (i === 5 || i === 13) {
          svg +=
            dot(x(i), y(i), c, 5) + label(x(i), y(i) + 21, i === 5 ? 'A' : 'B', c, 'middle', 14, 700)
          svg += label(x(i), baseline + 19, i === 5 ? 'A' : 'B', c, 'middle', 14, 700)
        }
      }
      svg +=
        line(0, baseline - scale / n, w, baseline - scale / n, ink, 1.3, '4 4') +
        line(0, baseline, w, baseline)
      const desc =
        !mix || eta === 0
          ? 'The distribution stays uniform.'
          : p[5] < p[13]
            ? 'The deeper minimum A is sampled less often than B at this setting.'
            : 'Try setting the phase scale to 1.50π to reverse the ordering of A and B.'
      return [
        296,
        svg,
        `<strong>A ${percent(p[5])} &nbsp; B ${percent(p[13])}.</strong> ${desc} This toy step starts with equal amplitudes, applies a phase proportional to loss, then optionally reflects each complex amplitude about their mean. It omits local refinement.`,
        `Two loss minima. At A the sampling probability is ${percent(p[5])}. At B it is ${percent(p[13])}.`,
      ]
    },
    note(
      'qwave-opt',
      'Recorded experiment 03',
      'On the 2D Rastrigin function, the best losses for seeds 0 and 1 were 4.892 and 1.013 for QWO, versus 0.241 and 1.038 for random search. Lower is better. QWO used 1,593 and 1,589 evaluations, while random search used 1,312 each time.',
    ),
  )
}

export const labs = { 'qwave-opt': wave }
