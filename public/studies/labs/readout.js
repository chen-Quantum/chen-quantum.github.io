// Decision trees attained by the released 19% primal witnesses, in generator-mask order.
// Each terminal pair is one subspace. Do not sample a classical sector at the leaf.
const adaptive = [13,[1,[4,[0,2],[12,14]],[6,[7,9],[5,11]]],[2,[5,[8,13],[1,4]],[4,[3,10],[6,15]]]]
const fixed = [2,[5,[8,[0,5],[8,13]],[8,[1,4],[9,12]]],[5,[8,[2,7],[10,15]],[8,[3,6],[11,14]]]]
const masks = ['g₀','g₁','g₂','g₃']
const letters = h => masks.filter((_,i) => h & (1 << i)).join(' ')
const parity = (x) => (x.toString(2).split('1').length - 1) % 2
const sectors = Array.from({length:16}, (_, i) => i)
function paired(tree){
  return tree.length===2 ? [tree] : [...paired(tree[1]),...paired(tree[2])]
}
function diagram(tree,leaf) {
  const coords = sectors.map(i=>[180+140*Math.sin(i*Math.PI/8),180-140*Math.cos(i*Math.PI/8)])
  return `<svg class="plot" role="img" aria-label="Eight pairs of sectors. The selected pair is ${leaf.join(' and ')}." viewBox="0 0 360 360">
    <circle cx="180" cy="180" r="140" stroke="#c4d5d1" fill="none"/>
    ${paired(tree).sort((a,b)=>Number(a===leaf)-Number(b===leaf)).map(p=>{
      const [x,y] = coords[p[0]], [a,b]=coords[p[1]]
      return `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${p===leaf?'#116a60':'#b6cac7'}" stroke-width="${p===leaf?4:1.7}"/>`
    }).join('')}
    ${coords.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="17" stroke="${leaf.includes(i)?'#116a60':'#a3bfba'}" fill="${leaf.includes(i)?'#116a60':'white'}"/>
      <text x="${x}" y="${y+5}" text-anchor="middle" font-size="15" font-weight="600" fill="${leaf.includes(i)?'white':'#254253'}">${i}</text>`).join('')}
    </svg>`
}
function branch(el) {
  let tree=adaptive
  const bits=[1,0,1]
  el.innerHTML=`<div class="rq-main">
    <div class="rq-steps">
      <div class="controls" role="group" aria-label="Readout policy">
        <button type="button" aria-pressed="true">Adaptive</button>
        <button type="button" aria-pressed="false">Fixed</button>
      </div>
      <div class="rq-headers"><span>Check</span><span>Product</span><span>Outcome bit</span></div>
      ${bits.map((_,i)=>`<div class="rq-step">
        <span>0${i+1}</span><strong></strong><div class="controls" role="group" aria-label="Check ${i+1} outcome">
          <button type="button">0</button><button type="button">1</button>
        </div></div>`).join('')}
      <div class="readout" aria-live="polite"></div>
    </div>
    <div class="rq-diagram"></div>
    </div>
    <details class="rq-key"><summary>Read the masks and verify a branch</summary>
    <p>The generators in order are XZZXI, IXZZX, XIXZZ and ZXIXZ. A mask is the sum of 1, 2, 4 and 8 for the corresponding generators in its product. With mask 13, measure g₀g₂g₃. An eigenvalue of +1 gives bit 0 and −1 gives bit 1.</p><p>For each step, keep sector s if the parity of the common set bits in s and the mask agrees with the chosen bit. Each step halves the number of sectors. The reference is never measured.</p></details>`
  const steps=[...el.querySelectorAll('.rq-step')]
  const modes=el.querySelectorAll('.rq-steps > .controls button')
  function draw(){
    let node=tree, left=sectors
    modes.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(tree===[adaptive,fixed][i])))
    steps.forEach((row,i)=>{
      const mask=node[0]
      row.querySelector('strong').textContent=letters(mask)
      row.querySelectorAll('button').forEach((btn,j)=>btn.setAttribute('aria-pressed',String(j===bits[i])))
      node=node[1+bits[i]]
      left=left.filter(s=>parity(s & mask)===bits[i])
    })
    if(node.join()!==left.join()) throw new Error('Transcript disagrees with parity projection')
    el.querySelector('.rq-diagram').innerHTML=diagram(tree,node)
    el.querySelector('.readout').innerHTML=`<strong>Record ${bits.join('')} preserves sectors ${node.join(' and ')}.</strong> Their binary difference is ${node[0]} ⊕ ${node[1]} = ${node[0]^node[1]}. ${tree===adaptive?'Change an early bit to explore a different branch.':'All eight pairs have this same difference.'}`
  }
  modes.forEach((btn,i)=>btn.onclick=()=>{tree=[adaptive,fixed][i];draw()})
  steps.forEach((row,i)=>row.querySelectorAll('button').forEach((btn,j)=>btn.onclick=()=>{bits[i]=j;draw()}))
  draw()
}
// Each row is [actual gamma, full, fixed, retuned adaptive, frozen adaptive].
// Data source: adaptive-stabilizer-readout/results/replay.csv at cad15274.
const results = [[0.001, 0.9999978142168144, 0.9999979701360465, 0.9999981572339248, 0.9973269592036649], [0.005, 0.9999455271104585, 0.9999493946152763, 0.9999540319619546, 0.9974064310671363], [0.01, 0.9997829650441435, 0.9997982811399267, 0.9998166310300848, 0.9974188406614796], [0.02, 0.999138690836253, 0.9991987330041673, 0.9992705500295416, 0.997156939587723], [0.05, 0.9947437952437153, 0.9950966349992878, 0.9955164913186183, 0.9941354962195187], [0.1, 0.9798073099638153, 0.9810756902076891, 0.9825707774526662, 0.9820377014611277], [0.15, 0.9563992704079561, 0.9589494652158941, 0.9619240359311969, 0.9618264616774218], [0.19, 0.9323532537422085, 0.9360756655474191, 0.9403777882226767, 0.9403777882139475], [0.2, 0.9256778674084188, 0.9297032715022102, 0.9343443790359602, 0.9343387763763231], [0.25, 0.8887534493553364, 0.8942975997958709, 0.9006089352218636, 0.9004252840001374], [0.3, 0.8466913441921793, 0.8536705561491487, 0.8615059639420265, 0.8609494955032984], [0.4, 0.7512085011573953, 0.7604097390466773, 0.7704193225550677, 0.7688261135500054], [0.5, 0.6469722331281671, 0.6570924146018484, 0.6676993080301055, 0.6651183954257429]]
function calibration(el) {
  el.innerHTML=`<div class="controls">
    <label class="rq-slider"><span>Actual damping <output></output></span>
    <input type="range" min="0" max="${results.length-1}" step="1" value="2" aria-label="Damping setting"/></label>
    <div role="group" aria-label="Adaptive decoder calibration">
    <button type="button" aria-pressed="true">Frozen at 19%</button>
    <button type="button" aria-pressed="false">Recalibrated</button></div></div>
    <div class="rq-bars"></div><p class="readout" aria-live="polite"></p>`
  const input=el.querySelector('input'),btns=el.querySelectorAll('button')
  let frozen=true
  function update(){
    const [g,full,fix,retuned,held]=results[+input.value]
    const score=frozen?held:retuned
    const margin=score-fix
    const scores=[full,fix,score]
    const scale=1-Math.min(...scores)
    el.querySelector('output').textContent=Number((100*g).toFixed(2))+'%'
    input.setAttribute('aria-valuetext',el.querySelector('output').textContent)
    btns.forEach((b,i)=>b.setAttribute('aria-pressed', String(i===Number(!frozen))))
    el.querySelector('.rq-bars').innerHTML=`<b>Entanglement loss per 1,000 · lower is better</b>`+
      scores.map((f,i)=>`<div class="rq-bar"><span>${['Full readout','Best fixed',frozen?'Frozen adaptive':'Tuned adaptive'][i]}</span>
        <div><i style="width:${100*(1-f)/scale}%;background:${['#71899a','#b74e28','#116a60'][i]}"></i></div>
        <b>${(1000*(1-f)).toFixed(4)}</b></div>`).join('')
    el.querySelector('.readout').innerHTML=`<strong>The adaptive strategy ${margin>0?'gains':'loses'} ${Number((100*Math.abs(margin)).toPrecision(4))} percentage points of fidelity</strong> relative to the tuned fixed strategy. The chart rescales at each of the 13 simulated damping values. Freezing holds both the tree and its recovery maps fixed.`
  }
  input.oninput=update
  btns.forEach((btn,i)=>btn.onclick=()=>{frozen=!i;update()})
  update()
}
export const labs = {'adaptive-stabilizer-readout': el=>{
  branch(el)
  calibration(document.querySelector('[data-calibration]'))
}}
