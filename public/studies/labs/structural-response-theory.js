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

function flux(el) {
  const $ = init(
    el,
    `<label style="flex:1 1 200px"><span>Sphere radius <output></output></span>
    <input type="range" min="0.5" max="5" step="0.1" value="2" aria-label="Sphere radius in meters"></label>
    ${select('sign', 'Point charge', ['Positive', 'Negative'])}`,
    '<div class="sci-chart"></div><div class="sci-detail"></div>',
  )
  const update = () => {
    const r = +$('input').value
    const negative = $('select').value === '1'
    const c = negative ? violet : teal
    const a = r * r
    const e = 1 / a
    const R = 24 * r
    $('output').textContent = r.toFixed(1) + ' m'
    const arrows = seq(12)
      .map(
        (k) => `<g transform="rotate(${k * 30} 162 146)">
      <path d="M162 134V15" stroke="${line}" stroke-width="1.6"/>
      <path transform="translate(162 51) rotate(${negative ? 180 : 0})" d="M-5 5L0 -5L5 5Z" fill="${c}"/></g>`,
      )
      .join('')
    $('.sci-chart').innerHTML = svg(
      324,
      296,
      `Cross-section of a sphere at radius ${r} meters, field directed ${negative ? 'inward' : 'outward'}`,
      `<circle cx="162" cy="146" r="${R}" fill="${c}" fill-opacity=".08" stroke="${c}" stroke-width="2.2"/>
       <ellipse cx="162" cy="146" rx="${R}" ry="${R * 0.32}" fill="none" stroke="${c}" stroke-dasharray="4 3"/>
       ${arrows}<circle cx="162" cy="146" r="10" fill="${c}"/>${text(162, 151, negative ? '−' : '+', 'middle', 'white', 17)}` +
        text(162, 293, 'Field direction only', 'middle', muted),
    )
    const x = (v) => 43 + (280 * Math.log(v / 0.5)) / Math.log(10)
    const y = (v) => 113 - 53 * Math.log10(v)
    const quantities = [
      ['Area', a, rust],
      ['Field magnitude', e, teal],
      ['Flux ratio', 1, violet],
    ]
    $('.sci-detail').innerHTML =
      svg(
        348,
        236,
        'Area grows as radius squared, field magnitude decays as its inverse, normalized flux remains one',
        text(2, 16, 'Relative to 1 m', 'start', ink, 14) +
          [0.1, 1, 10]
            .map((v) => text(34, y(v) + 5, v, 'end', muted) + `<path d="M43 ${y(v)}H323" stroke="${line}"/>`)
            .join('') +
          [0.5, 1, 2, 5].map((v) => text(x(v), 212, v, 'middle', muted)).join('') +
          text(183, 234, 'Radius (m), log scales', 'middle', muted, 13) +
          `<path d="M${x(r)} 32V194" stroke="${ink}" stroke-dasharray="3 4"/>` +
          quantities
            .map(
              (
                [, v, col],
                i,
              ) => `<path d="M43 ${y(0.5 ** [2, -2, 0][i])}L323 ${y(5 ** [2, -2, 0][i])}" stroke="${col}" stroke-width="2.5"/>
       <circle cx="${x(r)}" cy="${y(v)}" r="5" fill="${col}" stroke="white" stroke-width="1"/>`,
            )
            .join(''),
      ) +
      '<div class="sci-bars">' +
      quantities
        .map(
          ([label, v, col]) =>
            `<div><span style="color:${col}">${label}</span><b>${Number(v.toPrecision(3))}×</b></div>`,
        )
        .join('') +
      '</div>'
    $('.readout').textContent =
      `At ${r.toFixed(1)} m the field points ${negative ? 'inward' : 'outward'}. Surface area scales as r² and field strength as 1/r². Their product keeps the signed electric flux at Q/ε₀, ${negative ? 'negative' : 'positive'} here. Each ratio uses the same charge at 1 m.`
  }
  $('input').oninput = $('select').onchange = update
  update()
}

export const labs = { 'structural-response-theory': flux }
