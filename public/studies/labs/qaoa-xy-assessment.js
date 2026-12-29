// Project-specific controls. All examples use public data or identified teaching models.
const ink = '#13283a',
  teal = '#157568',
  rust = '#b74e28',
  violet = '#6355a6'
const line = '#c4d3d0',
  muted = '#536770'
const seq = (n) => Array.from({ length: n }, (_, i) => i)
const svg = (w, h, label, elements) =>
  `<svg class="plot" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" fill="${ink}">${elements}</svg>`
const text = (x, y, content, anchor = 'start', color = ink, size = 14) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}">${content}</text>`
const select = (name, label, options, initial = 0) =>
  `<label>${label}<select name="${name}">${options.map((o, i) => `<option value="${i}"${initial === i ? ' selected' : ''}>${o}</option>`).join('')}</select></label>`
const styles = `
  .sci-twin {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,272px),1fr));gap:clamp(12px,3vw,32px);align-items:center;margin:24px 0}
  .sci-twin > * {min-width:0}
  .sci-lab .controls {align-items:end}
  .sci-lab .controls label {max-width:100%;min-width:0}
  .sci-lab svg {display:block;font-family:inherit;font-weight:500;font-variant-numeric:tabular-nums}
  .sci-lab input[type=range] {margin-inline:0;min-width:0;width:100%}
  .sci-lab select {max-width:100%;min-width:0}
  .sci-lab .sci-legend {color:${muted};font-size:13px;line-height:1.55;margin:12px 0 0}
  .sci-lab .sci-chart {margin-inline:auto;width:100%;max-width:420px}
  .sci-lab .sci-detail {font-size:15px;line-height:1.55;color:${ink};font-variant-numeric:tabular-nums}
  .sci-lab .sci-detail strong {color:${teal};font-weight:650}
  .sci-bars {display:grid;gap:15px;margin:18px 0}
  .sci-bars > div {display:grid;grid-template-columns:1fr auto;align-items:center;gap:7px;font-size:14px}
  .sci-bars .rail {grid-column:1/-1;height:11px;background:#dde6e2;border-radius:4px;overflow:hidden}
  .sci-bars .rail span {display:block;height:100%;border-radius:4px}
  .sci-lab .sci-graph {position:relative;max-width:320px;margin:auto;width:100%}
  .sci-graph button {display:grid;place-items:center;position:absolute;transform:translate(-50%,-50%);width:clamp(39px,16%,48px);aspect-ratio:1;border-radius:50%;background:white;cursor:pointer;color:${ink};font-weight:700;font-size:16px;border:2px solid #819b97}
  .sci-graph button:hover {box-shadow:0 0 0 4px #15756820}
  .sci-graph button[aria-pressed=true] {background:${teal};color:white;border-color:${teal}}
  .sci-graph button:focus-visible {outline:3px solid ${rust};outline-offset:4px}
  .sci-frames {display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .sci-frames > div {display:grid;gap:7px;text-align:center;font-size:13px;line-height:1.3}
  .sci-lab .sci-log {display:grid;margin:0;gap:0;font-size:14px;line-height:1.4}
  .sci-log div {padding:10px 0;display:grid;grid-template-columns:minmax(68px,0.4fr) 1fr;gap:12px;border-top:1px solid ${line}}
  .sci-log dd, .sci-log dt {margin:0}
  .sci-log dd {font-weight:600;text-align:right;overflow-wrap:anywhere}
  .sci-log dd small {display:block;font-weight:500;font-size:12px}
`

function init(el, controls, visual) {
  el.classList.add('sci-lab')
  if (!document.getElementById('sci-lab-style')) {
    const style = document.createElement('style')
    style.id = 'sci-lab-style'
    style.textContent = styles
    document.head.appendChild(style)
  }
  el.innerHTML = `<div class="controls">${controls}</div>
    <div class="sci-twin">${visual}</div>
    <p class="readout" role="status" aria-atomic="true"></p>`
  return (selector) => el.querySelector(selector)
}
const bar = (label, value, color, tag) => `<div><span>${label}</span><b>${tag}</b>
  <div class="rail"><span style="background:${color};width:${100 * value}%"></span></div></div>`

// Index by the binary integer with vertex 0 on the left. Each pair lists the
// published p=1 probabilities for standard and XY-QAOA (results/results_summary.json).
const probabilities = [
  [0.0036844829, 0],
  [0.0261623626, 0],
  [0.0370145368, 0],
  [0.0566330617, 0.0375811789],
  [0.036810091, 0],
  [0.0937306741, 0.0066749665],
  [0.058205186, 0.0651848013],
  [0.0092936379, 0],
  [0.0370145368, 0],
  [0.0566330617, 0.033328801],
  [0.0992805729, 0.6422467686],
  [0.0085776932, 0],
  [0.058205186, 0.0232523538],
  [0.0092936379, 0],
  [0.0064930406, 0],
  [0.0056788719, 0],
  [0.036810091, 0],
  [0.0937306741, 0.0869403915],
  [0.058205186, 0.0181354408],
  [0.0092936379, 0],
  [0.0504519164, 0.0423624559],
  [0.0210307581, 0],
  [0.0046879489, 0],
  [0.0069663887, 0],
  [0.058205186, 0.0442928417],
  [0.0092936379, 0],
  [0.0064930406, 0],
  [0.0056788719, 0],
  [0.0046879489, 0],
  [0.0069663887, 0],
  [0.0144640142, 0],
  [0.0103236768, 0],
]
function vertexCover(el) {
  const points = [
    [44, 40],
    [236, 40],
    [140, 124],
    [44, 208],
    [236, 208],
  ]
  const edges = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 4],
    [2, 3],
    [3, 4],
  ]
  const $ = init(
    el,
    `<button type="button" data-best>Show optimum</button>
     <button type="button" data-clear>Clear selection</button>`,
    `<div class="sci-graph"><div data-network></div>
      ${points
        .map(
          ([x, y], k) => `<button type="button" aria-label="Vertex ${k}" aria-pressed="false"
          style="top:${(100 * y) / 248}%;left:${(100 * x) / 280}%">${k}</button>`,
        )
        .join('')}</div>
    <div class="sci-detail"></div>`,
  )
  let chosen = [1, 0, 0, 0, 1]
  const buttons = [...el.querySelectorAll('.sci-graph button')]
  const update = () => {
    let hits = 0
    const graph = edges
      .map(([a, b]) => {
        const on = chosen[a] || chosen[b]
        hits += on
        return `<path d="M${points[a]}L${points[b]}" stroke="${on ? teal : '#95a7a7'}" stroke-width="${on ? 4 : 2}" stroke-dasharray="${on ? 'none' : '5 4'}"/>`
      })
      .join('')
    $('[data-network]').innerHTML = svg(280, 248, `${hits} of 7 edges covered`, graph)
    buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(!!chosen[k])))
    const bits = chosen.join('')
    const n = chosen.reduce((a, b) => a + b, 0)
    const p = probabilities[parseInt(bits, 2)]
    const fmt = (v) => (100 * v).toFixed(2) + '%'
    const status =
      n === 2 ? (hits === 6 ? 'Optimal pair' : 'Feasible pair') : `${n} selected, exactly 2 required`
    $('.sci-detail').innerHTML = `<strong>${bits}</strong> · ${hits} of 7 edges covered<br>${status}
      <div class="sci-bars">${bar('X + penalty', p[0], rust, fmt(p[0]))}${bar('XY mixer', p[1], teal, fmt(p[1]))}</div>
      <p class="sci-legend">Probability of this exact bitstring in the published depth-one runs. Vertex 0 is the leftmost bit.</p>`
    $('.readout').textContent =
      `${status}. ${hits} of 7 edges covered. ` +
      (n === 2
        ? `The XY mixer samples this pair with probability ${fmt(p[1])}. All ten pairs together carry 100% of the XY probability and 68.33% of the X probability.`
        : 'The XY mixer preserves the number of selected vertices, so this choice has zero probability. The penalty still allows it.')
  }
  buttons.forEach(
    (b, k) =>
      (b.onclick = () => {
        chosen[k] ^= 1
        update()
      }),
  )
  $('[data-best]').onclick = () => {
    chosen = [0, 1, 0, 1, 0]
    update()
  }
  $('[data-clear]').onclick = () => {
    chosen.fill(0)
    update()
  }
  update()
}

export const labs = { 'qaoa-xy-assessment': vertexCover }
