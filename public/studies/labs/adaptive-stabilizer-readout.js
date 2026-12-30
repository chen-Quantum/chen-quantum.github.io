const styles = `
.pv-lab{--sea:#12675c;--ink:#132f40;--line:#ccdad8;display:grid;gap:18px;min-width:0;color:var(--ink);font:500 15px/1.5 Inter,system-ui,sans-serif;overflow-wrap:anywhere}
.pv-lab *{box-sizing:border-box;min-width:0}
.pv-lab .pv-flag,.pv-lab .pv-cap{font-size:11px;line-height:1.6;font-weight:700;letter-spacing:.085em;text-transform:uppercase}
.pv-lab .pv-flag{display:flex;align-items:center;gap:9px;color:var(--sea)}
.pv-lab .pv-flag::before{content:"";width:9px;height:9px;flex:none;border-radius:50%;background:var(--sea);box-shadow:0 0 0 4px #d6ebe3;margin-left:4px}
.pv-lab .pv-view{display:grid;gap:16px}
.pv-lab .pv-row{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.pv-lab .pv-group{display:grid;gap:8px}
.pv-lab .pv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,225px),1fr));gap:12px}
.pv-lab button{font:600 14px/1.35 Inter,system-ui,sans-serif;max-width:100%;min-height:44px;cursor:pointer;padding:10px 16px;border:1px solid #a8bcb8;border-radius:9px;background:#fff;color:var(--ink);transition:background .15s,border-color .15s}
.pv-lab button:hover{border-color:var(--sea);background:#e9f7f3}
.pv-lab button[aria-pressed=true]{background:var(--sea);color:white;border-color:var(--sea)}
.pv-lab button:focus-visible{outline:3px solid #147e91;outline-offset:3px}
.pv-lab .pv-tile{display:grid;align-content:center;gap:7px;background:white;border:1px solid var(--line);border-radius:12px;padding:clamp(14px,2.6vw,24px)}
.pv-lab .pv-night{background:#102d3d;color:#fafdfb;border-color:#102d3d}
.pv-lab .pv-night .pv-cap{color:#85e2c8}
.pv-lab .pv-title{font:400 clamp(23px,3vw,32px)/1.18 "DM Serif Display",Georgia,serif;letter-spacing:-.02em}
.pv-lab .pv-display{padding:16px;border-radius:12px;display:flex;gap:14px;justify-content:center;align-items:center;background:#e3eff7;border:1px solid #c8dce9}
.pv-lab .pv-display.gold{background:#fff1d3;border-color:#efdbab}
.pv-lab .pv-badge{display:grid;gap:6px;text-align:center;font-size:13px;font-weight:650;width:min(42%,148px);color:#203948}
.pv-lab svg{display:block;width:100%;height:auto}
.pv-lab .pv-selected svg{filter:drop-shadow(0 3px 4px #13786844)}
.pv-lab .pv-selected{color:#096254}
.pv-lab .pv-note{padding:2px 0 2px 14px;border-left:3px solid #22816c;font-size:15px;line-height:1.65}
.pv-lab .pv-job{display:grid;place-items:center;border:1px solid #c1dcd4;background:#e9f6f1;color:#125b50;border-radius:8px;width:40px;height:42px;font-size:17px;font-weight:650}
.pv-lab .pv-night .pv-job{background:#274858;border-color:#436471;color:white}
.pv-lab .pv-move{background:#ffe3a5!important;border-color:#eeb649!important;color:#513800!important}
.pv-lab .pv-slot{height:42px;width:40px;border:1px dashed #91afa9;border-radius:8px}
.pv-lab .pv-glyph{display:inline-grid;place-items:center;border:1px solid var(--line);border-radius:9px;padding:8px;width:44px;background:#f4f9f7;color:var(--sea)}
@media(prefers-reduced-motion:no-preference){.pv-lab .pv-tile,.pv-lab .pv-badge{animation:pv-in .2s ease-out both}@keyframes pv-in{from{opacity:.6;transform:translateY(3px)}to{opacity:1;transform:none}}}
`

function group(title, items, value) {
  return `<div class="pv-group"><div class="pv-cap">${title}</div>
    <div class="pv-row" role="group" aria-label="${title}">${items.map(([id, text]) =>
      `<button type="button" data-pick="${id}" aria-pressed="${value===id}">${text}</button>`
    ).join('')}</div></div>`
}

function mount(el, render) {
  el.innerHTML = `<style>${styles}</style><div class="pv-lab">
    <div class="pv-flag">Conceptual illustration · Fictional scenario</div>
    <div class="pv-view"></div>
    <div class="pv-note" role="status" aria-live="polite" aria-atomic="true"></div>
  </div>`
  const view = el.querySelector('.pv-view')
  const message = el.querySelector('.pv-note')
  function update(action) {
    const [html, note] = render(action)
    view.innerHTML = html
    message.textContent = note
    if (action) {
      const buttons = [...view.querySelectorAll('button')]
      const next = buttons.find(b => b.dataset.pick === action) || buttons[0]
      next?.focus({preventScroll:true})
    }
  }
  view.addEventListener('click', event => {
    const button = event.target.closest('[data-pick]')
    if (button) update(button.dataset.pick)
  })
  update()
}

function badge(name, square, striped, selected) {
  const shape = square ? '<rect x="32" y="32" width="56" height="56" rx="7"/>' : '<circle cx="60" cy="60" r="29"/>'
  const pattern = striped ? '<path d="M42 47h36 M35 60h50 M42 73h36" stroke="white" stroke-width="6"/>' : ''
  return `<div class="pv-badge ${selected?'pv-selected':''}" aria-label="Badge ${name} is a ${striped?'striped':'solid'} ${square?'square':'circle'}">
    <svg viewBox="0 0 120 115" aria-hidden="true">
      <rect x="6" y="6" width="108" height="102" rx="16" fill="white" stroke="${selected?'#127367':'#c2d2d5'}" stroke-width="${selected?4:1}"/>
      <rect x="44" y="15" width="32" height="6" rx="3" fill="#d2dbdc"/>
      <g fill="#244762">${shape}${pattern}</g>
    </svg>${selected?'Match · ':''}Badge ${name}</div>`
}

function clue(el) {
  let gold = false, question = '', compare = false, comparisonQuestion = ''
  mount(el, action => {
    if (action === 'compare') {
      compare = true
      comparisonQuestion = ''
    } else if (action === 'blue' || action === 'gold') {
      compare = false
      gold = action === 'gold'
      question = ''
    } else if (compare && (action === 'shape' || action === 'pattern')) {
      comparisonQuestion = action
    } else if (action) {
      question = action
    }
    const mode = compare ? 'compare' : gold ? 'gold' : 'blue'
    const modeControls = group('View mode', [
      ['blue', 'Blue drawer'],
      ['gold', 'Gold drawer'],
      ['compare', 'Compare both'],
    ], mode)
    if (compare) {
      const blueAnswer = comparisonQuestion
        ? comparisonQuestion === 'shape' ? 'Square fits' : 'Both are solid'
        : 'Ask one question'
      const goldAnswer = comparisonQuestion
        ? comparisonQuestion === 'pattern' ? 'Striped fits' : 'Both are circles'
        : 'Ask one question'
      const blueCards = badge('A',false,false,false) +
        badge('B',true,false,comparisonQuestion === 'shape')
      const goldCards = badge('C',false,true,comparisonQuestion === 'pattern') +
        badge('D',false,false,false)
      return [
        modeControls +
        '<div class="pv-grid">' +
          `<div class="pv-tile"><span class="pv-cap">Blue drawer</span>
            <div class="pv-display">${blueCards}</div>
            <strong class="pv-title">${blueAnswer}</strong>
            <span>Shape separates the badges. Pattern does not.</span></div>` +
          `<div class="pv-tile gold"><span class="pv-cap">Gold drawer</span>
            <div class="pv-display gold">${goldCards}</div>
            <strong class="pv-title">${goldAnswer}</strong>
            <span>Pattern separates the badges. Shape does not.</span></div>` +
        '</div>' +
        group('Ask the same question in both drawers', [
          ['shape', 'Ask about shape'],
          ['pattern', 'Ask about pattern'],
        ], comparisonQuestion),
        !comparisonQuestion
          ? 'Compare the same question in both drawers. The useful question depends on the first clue.'
          : comparisonQuestion === 'shape'
            ? 'Shape resolves the blue drawer, but leaves the gold drawer ambiguous.'
            : 'Pattern resolves the gold drawer, but leaves the blue drawer ambiguous.'
      ]
    }
    const solved = gold ? question === 'pattern' : question === 'shape'
    const answer = question === 'shape' ? (gold ? 'A circle' : 'A square') : (gold ? 'Striped' : 'Solid')
    const cards = gold ? badge('C',false,true,solved) + badge('D',false,false,false)
      : badge('A',false,false,solved) + badge('B',true,false,solved)
    return [
      modeControls +
      `<div class="pv-grid"><div class="pv-display ${gold?'gold':''}">${cards}</div>
        <div class="pv-tile pv-night"><span class="pv-cap">Witness reply</span>
        <strong class="pv-title">${question?answer:'One question left'}</strong>
        <span>${question ? solved ? 'Only one badge fits.' : 'Both badges fit.' : 'Which detail would narrow it down?'}</span></div></div>` +
      group('Ask about the badge', [['shape','What shape?'],['pattern','What pattern?']],question),
      !question ? 'Look at the two badges. What is different about them?' :
        solved ? `Badge ${gold?'C':'B'} fits the description. Would this question still help in the other drawer?` :
        'That clue fits both badges. Try asking about the other detail.'
    ]
  })
}

export const labs = { 'adaptive-stabilizer-readout': clue }
