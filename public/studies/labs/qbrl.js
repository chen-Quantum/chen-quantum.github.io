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

// Combinatorial illustration only. No unpublished QBRL scores or implementation.
function routing(el) {
  const $ = init(
    el,
    select(
      'pair',
      'Tokens that need experts 1 and 2',
      ['A + B', 'A + C', 'A + D', 'B + C', 'B + D', 'C + D'],
      1,
    ) + select('rule', 'Assignment rule', ['Local choices', 'Fixed balanced', 'Context-aware'], 1),
    '<div class="sci-chart"></div><div class="sci-detail"></div>',
  )
  const letters = 'ABCD'
  const update = () => {
    const pair = [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 2],
      [1, 3],
      [2, 3],
    ][+$('[name=pair]').value]
    const rule = +$('[name=rule]').value
    const order = pair.concat(seq(4).filter((k) => !pair.includes(k)))
    const targets = [[0, 0, 2, 3], [0, 1, 2, 3], seq(4).map((k) => order.indexOf(k))][rule]
    const loads = seq(4).map((k) => targets.filter((t) => t === k).length)
    const fits = loads.filter((n) => n === 1).length
    const together =
      pair
        .map((i) => targets[i])
        .sort()
        .join('') === '01'
    const token = (k) => (pair.includes(k) ? violet : teal)
    const y = (k) => 50 + 54 * k
    const lines = targets
      .map(
        (e, i) =>
          `<path d="M40 ${y(i)} C130 ${y(i)} 155 ${y(e)} 243 ${y(e)}" fill="none" stroke="${token(i)}" stroke-width="4"/>`,
      )
      .join('')
    const nodes = seq(4)
      .map(
        (k) => `<circle cx="35" cy="${y(k)}" r="19" fill="${token(k)}"/>
        ${text(35, y(k) + 5, letters[k], 'middle', 'white', 16)}
        <rect x="224" y="${y(k) - 19}" width="38" height="38" rx="8" fill="white" stroke="${k < 2 ? violet : teal}" stroke-width="2"/>
        ${text(243, y(k) + 5, k + 1, 'middle', ink, 16)}
        ${text(314, y(k) + 5, loads[k], 'middle', loads[k] === 1 ? muted : rust, 17)}`,
      )
      .join('')
    $('.sci-chart').innerHTML = svg(
      349,
      244,
      targets.map((t, k) => `Token ${letters[k]} to expert ${t + 1}`).join(', '),
      text(35, 15, 'Token', 'middle') +
        text(243, 15, 'Expert', 'middle') +
        text(314, 15, 'Load', 'middle') +
        lines +
        nodes,
    )
    $('.sci-detail').innerHTML = `<strong>${fits} / 4 experts</strong> receive one token.<br>
      Pair requirement <b style="color:${together ? teal : rust}">${together ? 'met' : 'missed'}</b>
      <p class="sci-legend">Each token needs one expert. The two purple tokens must use experts 1 and 2 in either order. The remaining tokens use 3 and 4, one each.</p>
      <p class="sci-legend">Of the 24 one-to-one assignments, four satisfy both conditions.</p>`
    $('.readout').textContent =
      (fits !== 4
        ? 'The local choices overload expert 1 and leave expert 2 idle.'
        : together
          ? 'This route balances the load and respects the chosen pair.'
          : 'Every expert gets one token, yet the required pair lands on the wrong experts.') +
      ' This four-token example illustrates the constraints only. It uses hand-written rules independent of the QBRL prototype.'
  }
  el.querySelector('.controls').onchange = update
  update()
}

export const labs = { 'qbrl': routing }
