// Public simulation tables and client-side comparisons. Source blobs are listed below.
const ink = '#13283a', teal = '#157568', rust = '#b74e28', muted = '#476171';
const mean = values => values.reduce((sum, x) => sum + x, 0) / values.length;
const pct = (p, n = 3) => (100 * p).toFixed(n) + '%';
const signed = (x, n = 2) => (x > 0 ? '+' : '') + x.toFixed(n);
const closest = (xs, v) => xs.reduce((best, x, i) =>
  Math.abs(x - v) < Math.abs(xs[best] - v) ? i : best, 0);

const panelStyle = `
.pe-lab { container-type:inline-size; --pe-muted:#476171; font-variant-numeric:tabular-nums; color:#13283a; min-width:0 }
.pe-lab .pe-bar {display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px}
.pe-lab .controls {display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.pe-lab .controls button {min-height:42px;font-size:13px;line-height:1.35;cursor:pointer;white-space:normal}
.pe-lab .pe-note {font-size:12px;color:var(--pe-muted);line-height:1.55;margin:18px 0 5px}
.pe-lab .pe-chart {display:block;width:100%;max-width:100%;height:auto;cursor:crosshair;touch-action:pan-y;user-select:none;overflow:visible}
.pe-lab .pe-values {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(128px,100%),1fr));gap:14px;padding:15px 0;border-block:1px solid #cddbd4;margin:14px 0}
.pe-lab .pe-values span {display:flex;align-items:center;gap:8px;line-height:1.3;font-size:13px;color:var(--pe-muted)}
.pe-lab .pe-values strong {display:block;margin-top:5px;font-size:clamp(21px,3vw,28px);line-height:1.15;letter-spacing:-.025em;font-weight:600}
.pe-lab .pe-values i {display:inline-block;flex:none;width:15px;border-top:3px solid}
.pe-lab .pe-scrub {margin-top:8px;display:grid;grid-template-columns:auto 1fr auto;gap:18px;align-items:center;font-size:14px;font-weight:600}
.pe-lab .pe-scrub output {color:#105a50;text-align:right;white-space:nowrap}
.pe-lab .pe-scrub input[type=range] {width:100%;min-width:0;height:36px;cursor:pointer;accent-color:#157568;margin:0}
.pe-lab .readout {margin:0;font-size:15px;line-height:1.65}
.pe-lab details {color:var(--pe-muted);font-size:13px;line-height:1.6;margin-top:14px}
.pe-lab summary {cursor:pointer;font-weight:600;text-decoration:underline;text-underline-offset:3px;padding:5px 0}
.pe-lab details p {margin:4px 0 0}
@container (max-width:460px) {
  .pe-lab .pe-values:has(div:nth-child(3)) {grid-template-columns:repeat(3,1fr);gap:6px}
  .pe-lab .pe-values:has(div:nth-child(3)) strong {font-size:clamp(16px,5.4cqw,21px)}
  .pe-lab .pe-values:has(div:nth-child(3)) span {font-size:12px;gap:5px}
  .pe-lab .pe-values:has(div:nth-child(3)) i {display:none}
  .pe-lab .pe-bar .controls {width:100%}
  .pe-lab .pe-bar .controls button {flex:1 1 0;min-width:0}
}
@container (max-width:580px) {
  .pe-lab .pe-scrub {grid-template-columns:auto 1fr;gap:0 8px;font-size:13px}
  .pe-lab .pe-scrub input[type=range] {grid-column:1/-1;grid-row:2}
  .pe-lab .controls button {font-size:12px;padding:8px 10px}
}
`;

// Common chart geometry. The range control exposes every point to keyboard users.
function mount(el, cfg) {
  let mode = 0, pos = cfg.start;
  const n = cfg.x.length, id = 'pe-' + cfg.id;
  const buttons = labels => labels.map(label => '<button type="button">' + label + '</button>').join('');
  el.innerHTML = `<div class="pe-lab">
    <style>${panelStyle}</style>
    <div class="pe-bar">
      <div class="controls pe-modes" role="group" aria-label="${cfg.group}">${buttons(cfg.modes)}</div>
      ${cfg.jumps ? `<div class="controls pe-jumps" role="group" aria-label="Jump to a setting">${buttons(cfg.jumps.map(j => j[0]))}</div>` : ''}
    </div>
    <p class="pe-note">${cfg.title}</p>
    <svg class="pe-chart plot" role="img" aria-label="${cfg.title}"></svg>
    <div class="pe-scrub"><label for="${id}">${cfg.label}</label>
      <input id="${id}" type="range" min="0" max="${n - 1}" step="1" value="${pos}">
      <output for="${id}"></output></div>
    <div class="pe-values"></div>
    <p class="readout" aria-live="polite" aria-atomic="true"></p>
    <details><summary>How to read this comparison</summary><p>${cfg.help}</p></details>
  </div>`;
  const root = el.querySelector('.pe-lab'), get = selector => root.querySelector(selector);
  const plot = get('.pe-chart'), input = get('input'), modes = root.querySelectorAll('.pe-modes button');
  let toPos, previousWidth = 0;

  function draw(result) {
    const { lines, ticks, formatTick, dots, meanLine } = result;
    const w = Math.max(plot.clientWidth, 225), h = w < 380 ? 212 : 242;
    const left = 39, right = w - 16, top = 13, bottom = h - 29;
    const min = ticks[0], max = ticks.at(-1), xMin = cfg.x[0], xMax = cfg.x.at(-1);
    const x = v => left + (right - left) * (v - xMin) / (xMax - xMin);
    const y = v => bottom - (bottom - top) * (v - min) / (max - min);
    const xx = x(cfg.x[pos]);
    toPos = clientX => {
      const r = plot.getBoundingClientRect();
      const u = ((clientX - r.left) / r.width * w - left) / (right - left);
      return closest(cfg.x, xMin + u * (xMax - xMin));
    };
    const rule = (x1, y1, x2, y2, color, dash = '') =>
      `<line x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}" stroke="${color}" stroke-dasharray="${dash || 'none'}"/>`;
    const text = (a, b, t, anchor = 'middle') =>
      `<text x="${a}" y="${b}" font-size="11.5" fill="${muted}" text-anchor="${anchor}">${t}</text>`;
    let out = ticks.map(t =>
      rule(left, y(t), right, y(t), t === 0 ? '#869c98' : '#d7e1dd') +
      text(left - 7, y(t) + 4, formatTick(t), 'end')).join('');
    const xTicks = w < 420 ? cfg.small : cfg.ticks;
    out += xTicks.map(t => text(x(t), bottom + 21, t)).join('');
    out += rule(xx, top, xx, bottom, '#75918a', '3 3');
    if (meanLine !== undefined) out += rule(left, y(meanLine), right, y(meanLine), ink, '5 4');
    lines.forEach(({ values, color, dashed }) => {
      if (dots) {
        out += values.map((v, i) =>
          `<circle cx="${x(cfg.x[i])}" cy="${y(v)}" r="${w < 420 ? 2.35 : 3.35}" fill="${color}" opacity=".8"/>`).join('');
      } else {
        const points = values.map((v, i) => x(cfg.x[i]).toFixed(2) + ',' + y(v).toFixed(2)).join(' ');
        out += `<polyline points="${points}" stroke="${color}" stroke-width="2.6" stroke-dasharray="${dashed ? '7 4' : 'none'}" fill="none" stroke-linejoin="round"/>`;
      }
    });
    for (const {values,color,dashed} of lines) {
      const yy = y(values[pos]);
      out += dashed
        ? `<rect x="${xx-4.5}" y="${yy-4.5}" width="9" height="9" fill="${color}" stroke="white" stroke-width="1.5"/>`
        : `<circle cx="${xx}" cy="${yy}" r="5.3" fill="${color}" stroke="white" stroke-width="1.7"/>`;
    }
    plot.setAttribute('viewBox', `0 0 ${w} ${h}`);
    plot.setAttribute('aria-label', cfg.title + '. ' + result.alt);
    plot.innerHTML = out;
  }
  function update() {
    const result = cfg.run(mode, pos);
    modes.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === mode)));
    input.value = pos;
    input.setAttribute('aria-valuetext', result.cursor);
    get('output').value = result.cursor;
    get('.pe-values').innerHTML = result.values.map(([label,value,color,dashed]) =>
      `<div><span>${color ? `<i style="border-color:${color};border-top-style:${dashed ? 'dashed' : 'solid'}"></i>` : ''}${label}</span><strong>${value}</strong></div>`).join('');
    get('.readout').textContent = result.note;
    draw(result);
  }
  const move = i => { if (pos !== i) { pos = i; update(); } };
  input.addEventListener('input', () => move(input.valueAsNumber));
  modes.forEach((btn, i) => btn.addEventListener('click', () => { mode = i; update(); }));
  root.querySelectorAll('.pe-jumps button').forEach((btn, i) =>
    btn.addEventListener('click', () => move(cfg.jumps[i][1])));
  plot.addEventListener('pointerdown', e => {if (e.isPrimary) { plot.setPointerCapture(e.pointerId); move(toPos(e.clientX)); }});
  plot.addEventListener('pointermove', e => {if (plot.hasPointerCapture(e.pointerId)) move(toPos(e.clientX));});
  update();
  new ResizeObserver(([entry]) => {
    if (entry.contentRect.width !== previousWidth) {
      previousWidth = entry.contentRect.width;
      draw(cfg.run(mode, pos));
    }
  }).observe(root);
}

function pulseLab(el) {
  // Offset centers come in symmetric pairs at ±0.025, ±0.075, ..., ±2.975 MHz.
  const x = Array.from({length:60}, (_,i) => (i+1)/20);
  const curves = Array.from({length:6}, (_,col) => x.map((_,i) =>
    mean(offsets.slice(59-i,61+i).map(row => row[col+1]))));
  mount(el, {
    id:'pulse', start:x.length-1,x, group:'Calibration assumption',
    modes:['Fixed phases','Recalibrate','Fixed with noise'], label:'Drift window',
    title:'Mean gate infidelity (%) by drift half-width in MHz. Lower is better.',
    ticks:[.05,.5,1,1.5,2,2.5,3], small:[.05,1,2,3],
    help:'Each point averages all simulated bin centers inside a symmetric frequency window. Centers are spaced by 0.05 MHz. The original three design offsets at 0 and ±3 MHz are excluded. Recalibration assumes the actual drift is known. The noise model adds relaxation and dephasing while keeping the zero-offset phases. The vertical scale changes with the model.',
    run(mode,i) {
      const a=curves[mode], b=curves[mode+3], diff = 100*Math.abs(a[i]-b[i]);
      const note = `Across ${2*(i+1)} equally weighted offsets, the ${a[i]<b[i] ? '32' : '96'} ns pulse has the lower average error by ${diff.toFixed(diff<.01 ? 5 : 3)} percentage points.`;
      const cursor = '±' + x[i].toFixed(2) + ' MHz';
      return {
        cursor, ticks:[[0,.1,.2,.3,.4,.5],[0,.05,.1,.15,.2],[0,.2,.4,.6,.8]][mode], formatTick:String,
        lines:[{values:a.map(p=>100*p),color:teal},{values:b.map(p=>100*p),color:rust,dashed:true}],
        alt:cursor + '. ' + note, note,
        values:[['32 ns',pct(a[i],4),teal],['96 ns',pct(b[i],4),rust,true]]
      };
    }
  });
}

// chen-Quantum/coupler-atlas-preview/index.html, blob 70a943208b5d897dc6a43bdee6205289f56ce8f2
// offset in MHz, 32 ns fixed/recalibrated/noisy, 96 ns fixed/recalibrated/noisy
const offsets = [
  [-2.975,0.00604407315,0.00397125312,0.00741893116,0.01248376022,0.00483651901,0.0159633897],
  [-2.925,0.00584944303,0.00384735353,0.00722468182,0.01206124219,0.00467073321,0.01554270594],
  [-2.875,0.00565822496,0.00372564053,0.00703383533,0.01164617663,0.00450799279,0.01512943127],
  [-2.825,0.0054704179,0.00360611262,0.00684639067,0.0112385565,0.00434828975,0.01472355873],
  [-2.775,0.00528602075,0.00348876829,0.00666234674,0.01083837459,0.00419161605,0.01432508117],
  [-2.725,0.00510503239,0.003373606,0.00648170242,0.01044562352,0.00403796367,0.0139339913],
  [-2.675,0.00492745163,0.00326062418,0.00630445653,0.01006029572,0.00388732455,0.0135502816],
  [-2.625,0.00475327723,0.00314982125,0.00613060784,0.00968238344,0.00373969062,0.01317394441],
  [-2.575,0.0045825079,0.00304119561,0.00596015508,0.00931187876,0.00359505382,0.01280497188],
  [-2.525,0.00441514233,0.00293474564,0.00579309692,0.00894877357,0.00345340605,0.01244335598],
  [-2.475,0.00425117913,0.00283046967,0.00562943201,0.00859305961,0.00331473921,0.01208908852],
  [-2.425,0.00409061687,0.00272836606,0.00546915891,0.00824472843,0.00317904518,0.01174216112],
  [-2.375,0.00393345409,0.0026284331,0.00531227618,0.00790377139,0.00304631586,0.01140256524],
  [-2.325,0.00377968926,0.00253066908,0.00515878229,0.00757017972,0.00291654309,0.01107029217],
  [-2.275,0.00362932082,0.00243507228,0.00500867568,0.00724394444,0.00278971874,0.01074533303],
  [-2.225,0.00348234714,0.00234164094,0.00486195476,0.00692505643,0.00266583463,0.01042767875],
  [-2.175,0.00333876658,0.00225037329,0.00471861787,0.00661350639,0.00254488262,0.01011732013],
  [-2.125,0.00319857742,0.00216126753,0.0045786633,0.00630928485,0.00242685451,0.00981424779],
  [-2.075,0.0030617779,0.00207432185,0.00444208932,0.00601238217,0.00231174211,0.00951845216],
  [-2.025,0.00292836623,0.00198953442,0.00430889414,0.00572278856,0.00219953724,0.00922992355],
  [-1.975,0.00279834056,0.00190690337,0.00417907591,0.00544049407,0.00209023167,0.00894865207],
  [-1.925,0.00267169899,0.00182642683,0.00405263275,0.00516548857,0.0019838172,0.0086746277],
  [-1.875,0.00254843957,0.0017481029,0.00392956272,0.00489776177,0.0018802856,0.00840784023],
  [-1.825,0.00242856034,0.00167192968,0.00380986386,0.00463730324,0.00177962862,0.00814827931],
  [-1.775,0.00231205925,0.00159790521,0.00369353414,0.00438410238,0.00168183803,0.00789593443],
  [-1.725,0.00219893422,0.00152602753,0.0035805715,0.00413814843,0.00158690558,0.00765079493],
  [-1.675,0.00208918313,0.00145629469,0.00347097381,0.00389943047,0.001494823,0.00741284997],
  [-1.625,0.00198280381,0.00138870466,0.00336473892,0.00366793744,0.00140558203,0.00718208859],
  [-1.575,0.00187979405,0.00132325544,0.00326186463,0.00344365812,0.00131917438,0.00695849964],
  [-1.525,0.00178015159,0.00125994499,0.00316234869,0.00322658112,0.00123559179,0.00674207186],
  [-1.475,0.00168387411,0.00119877125,0.0030661888,0.00301669493,0.00115482595,0.0065327938],
  [-1.425,0.00159095928,0.00113973214,0.00297338263,0.00281398786,0.00107686857,0.00633065388],
  [-1.375,0.0015014047,0.00108282556,0.00288392779,0.0026184481,0.00100171135,0.00613564037],
  [-1.325,0.00141520793,0.00102804941,0.00279782185,0.00243006366,0.00092934597,0.0059477414],
  [-1.275,0.00133236648,0.00097540153,0.00271506234,0.00224882243,0.00085976413,0.00576694493],
  [-1.225,0.00125287783,0.00092487978,0.00263564675,0.00207471214,0.00079295749,0.00559323881],
  [-1.175,0.00117673941,0.00087648198,0.00255957252,0.00190772038,0.00072891774,0.00542661071],
  [-1.125,0.00110394859,0.00083020594,0.00248683703,0.00174783459,0.00066763654,0.00526704818],
  [-1.075,0.00103450272,0.00078604943,0.00241743765,0.00159504208,0.00060910555,0.00511453862],
  [-1.025,0.0009683991,0.00074401024,0.00235137168,0.00144933002,0.00055331642,0.0049690693],
  [-0.975,0.00090563497,0.0007040861,0.00228863638,0.00131068542,0.00050026082,0.00483062734],
  [-0.925,0.00084620755,0.00066627475,0.00222922898,0.00117909516,0.00044993039,0.00469919973],
  [-0.875,0.00079011401,0.00063057389,0.00217314666,0.00105454601,0.00040231677,0.0045747733],
  [-0.825,0.00073735146,0.00059698121,0.00212038654,0.00093702455,0.0003574116,0.00445733478],
  [-0.775,0.00068791698,0.0005654944,0.00207094573,0.00082651728,0.00031520651,0.00434687075],
  [-0.725,0.00064180761,0.0005361111,0.00202482127,0.00072301052,0.00027569315,0.00424336764],
  [-0.675,0.00059902035,0.00050882894,0.00198201016,0.0006264905,0.00023886313,0.00414681177],
  [-0.625,0.00055955215,0.00048364555,0.00194250938,0.00053694327,0.00020470809,0.00405718932],
  [-0.575,0.00052339991,0.00046055852,0.00190631585,0.00045435479,0.00017321964,0.00397448634],
  [-0.525,0.00049056051,0.00043956543,0.00187342643,0.00037871087,0.00014438941,0.00389868875],
  [-0.475,0.00046103076,0.00042066384,0.00184383798,0.0003099972,0.00011820901,0.00382978234],
  [-0.425,0.00043480745,0.0004038513,0.00181754729,0.00024819933,0.00009467006,0.00376775278],
  [-0.375,0.00041188733,0.00038912533,0.00179455111,0.0001933027,0.00007376417,0.00371258562],
  [-0.325,0.00039226708,0.00037648343,0.00177484616,0.00014529262,0.00005548295,0.00366426626],
  [-0.275,0.00037594337,0.0003659231,0.0017584291,0.00010415426,0.00003981801,0.00362278],
  [-0.225,0.00036291282,0.0003574418,0.00174529657,0.0000698727,0.00002676095,0.00358811201],
  [-0.175,0.00035317199,0.00035103699,0.00173544516,0.00004243286,0.00001630339,0.00356024734],
  [-0.125,0.00034671743,0.00034670611,0.00172887141,0.00002181956,0.00000843693,0.00353917092],
  [-0.075,0.00034354563,0.00034444656,0.00172557183,0.00000801751,0.00000315318,0.00352486755],
  [-0.025,0.00034365303,0.00034425576,0.00172554289,0.00000101127,4.4372e-7,0.00351732194],
  [0.025,0.00034703606,0.00034613108,0.00172878102,7.8532e-7,3.0018e-7,0.00351651864],
  [0.075,0.00035369108,0.00035006989,0.00173528259,0.000007324,0.00000271415,0.00352244213],
  [0.125,0.00036361442,0.00035606953,0.00174504396,0.00002061154,0.00000767724,0.00353507674],
  [0.175,0.00037680238,0.00036412734,0.00175806143,0.00004063204,0.00001518104,0.00355440671],
  [0.225,0.0003932512,0.00037424062,0.00177433127,0.00006736953,0.00002521716,0.00358041616],
  [0.275,0.0004129571,0.00038640668,0.00179384971,0.00010080788,0.0000377772,0.00361308909],
  [0.325,0.00043591626,0.00040062279,0.00181661292,0.00014093089,0.00005285277,0.00365240939],
  [0.375,0.00046212479,0.00041688621,0.00184261706,0.0001877222,0.00007043547,0.00369836086],
  [0.425,0.0004915788,0.00043519419,0.00187185824,0.0002411654,0.00009051691,0.00375092717],
  [0.475,0.00052427433,0.00045554395,0.00190433252,0.00030124393,0.00011308869,0.00381009189],
  [0.525,0.00056020741,0.00047793272,0.00194003594,0.00036794114,0.00013814242,0.00387583849],
  [0.575,0.00059937401,0.00050235767,0.00197896449,0.00044124027,0.00016566971,0.00394815033],
  [0.625,0.00064177007,0.00052881599,0.00202111411,0.00052112446,0.00019566218,0.00402701067],
  [0.675,0.00068739148,0.00055730484,0.00206648073,0.00060757674,0.00022811143,0.00411240266],
  [0.725,0.00073623411,0.00058782137,0.00211506021,0.00070058005,0.00026300908,0.00420430934],
  [0.775,0.00078829378,0.00062036269,0.00216684841,0.0008001172,0.00030034675,0.00430271367],
  [0.825,0.00084356626,0.00065492593,0.00222184111,0.00090617094,0.00034011606,0.00440759851],
  [0.875,0.00090204732,0.00069150819,0.00228003409,0.00101872389,0.00038230864,0.00451894659],
  [0.925,0.00096373266,0.00073010653,0.00234142306,0.00113775859,0.00042691609,0.00463674059],
  [0.975,0.00102861795,0.00077071802,0.00240600371,0.00126325746,0.00047393006,0.00476096304],
  [1.025,0.00109669881,0.00081333972,0.00247377169,0.00139520286,0.00052334218,0.00489159642],
  [1.075,0.00116797086,0.00085796864,0.00254472262,0.00153357702,0.00057514408,0.0050286231],
  [1.125,0.00124242965,0.00090460182,0.00261885207,0.00167836209,0.0006293274,0.00517202534],
  [1.175,0.0013200707,0.00095323624,0.00269615559,0.00182954014,0.00068588377,0.00532178533],
  [1.225,0.00140088949,0.0010038689,0.00277662866,0.00198709312,0.00074480485,0.00547788516],
  [1.275,0.00148488148,0.00105649676,0.00286026677,0.00215100291,0.00080608229,0.00564030682],
  [1.325,0.00157204209,0.00111111677,0.00294706533,0.0023212513,0.00086970773,0.00580903223],
  [1.375,0.00166236667,0.00116772588,0.00303701975,0.00249781998,0.00093567284,0.00598404321],
  [1.425,0.00175585059,0.001226321,0.00313012538,0.00268069056,0.00100396928,0.00616532149],
  [1.475,0.00185248914,0.00128689905,0.00322637753,0.00286984456,0.0010745887,0.00635284871],
  [1.525,0.00195227759,0.00134945691,0.00332577151,0.00306526341,0.0011475228,0.00654660645],
  [1.575,0.00205521117,0.00141399146,0.00342830256,0.00326692848,0.00122276323,0.00674657618],
  [1.625,0.00216128509,0.00148049956,0.00353396589,0.00347482101,0.00130030168,0.00695273928],
  [1.675,0.0022704945,0.00154897807,0.00364275669,0.0036889222,0.00138012985,0.00716507709],
  [1.725,0.00238283454,0.0016194238,0.0037546701,0.00390921315,0.0014622394,0.00738357081],
  [1.775,0.0024983003,0.00169183359,0.00386970123,0.00413567488,0.00154662206,0.00760820161],
  [1.825,0.00261688683,0.00176620423,0.00398784516,0.00436828833,0.00163326951,0.00783895054],
  [1.875,0.00273858915,0.00184253251,0.00410909692,0.00460703436,0.00172217347,0.00807579862],
  [1.925,0.00286340227,0.0019208152,0.00423345154,0.00485189376,0.00181332565,0.00831872674],
  [1.975,0.00299132113,0.00200104907,0.00436090397,0.00510284724,0.00190671777,0.00856771575],
  [2.025,0.00312234066,0.00208323085,0.00449144916,0.00535987543,0.00200234155,0.00882274641],
  [2.075,0.00325645573,0.00216735728,0.00462508201,0.00562295889,0.00210018874,0.0090837994],
  [2.125,0.00339366122,0.00225342508,0.0047617974,0.00589207809,0.00220025106,0.00935085534],
  [2.175,0.00353395192,0.00234143094,0.00490159016,0.00616721345,0.00230252026,0.00962389477],
  [2.225,0.00367732264,0.00243137155,0.0050444551,0.00644834531,0.0024069881,0.00990289815],
  [2.275,0.00382376813,0.00252324359,0.00519038699,0.00673545393,0.00251364633,0.0101878459],
  [2.325,0.0039732831,0.00261704371,0.00533938056,0.00702851952,0.00262248672,0.01047871833],
  [2.375,0.00412586224,0.00271276857,0.00549143054,0.00732752219,0.00273350104,0.01077549571],
  [2.425,0.00428150021,0.00281041479,0.00564653158,0.00763244201,0.00284668108,0.01107815822],
  [2.475,0.00444019164,0.00290997899,0.00580467833,0.00794325898,0.00296201862,0.01138668599],
  [2.525,0.0046019311,0.00301145778,0.0059658654,0.00825995301,0.00307950546,0.01170105909],
  [2.575,0.00476671316,0.00311484775,0.00613008736,0.00858250396,0.00319913339,0.0120212575],
  [2.625,0.00493453235,0.00322014548,0.00629733877,0.00891089164,0.00332089424,0.01234726115],
  [2.675,0.00510538315,0.00332734753,0.00646761413,0.00924509578,0.00344477981,0.01267904991],
  [2.725,0.00527926004,0.00343645045,0.00664090792,0.00958509604,0.00357078194,0.01301660358],
  [2.775,0.00545615744,0.00354745079,0.0068172146,0.00993087204,0.00369889246,0.01335990191],
  [2.825,0.00563606974,0.00366034506,0.00699652858,0.01028240331,0.00382910321,0.01370892457],
  [2.875,0.00581899133,0.00377512977,0.00717884425,0.01063966936,0.00396140604,0.01406365119],
  [2.925,0.00600491654,0.00389180144,0.00736415597,0.01100264961,0.00409579282,0.01442406133],
  [2.975,0.00619383967,0.00401035653,0.00755245806,0.01137132342,0.00423225542,0.01479013449]
];

export const labs = { 'coupler-atlas': pulseLab }
