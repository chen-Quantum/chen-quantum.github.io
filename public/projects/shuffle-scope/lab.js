'use strict';
const $=id=>document.getElementById(id);
const rev=s=>[...s].reverse().join('');
const rot=(s,i)=>s.slice(i)+s.slice(0,i);
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const perms=s=>s.length?[...s].flatMap(c=>perms(s.replace(c,'')).map(p=>c+p)):[''];
const orders=perms('ABCDEF'), rank=new Map(orders.map((s,i)=>[s,i]));
let seq='ABCDEF', pivot=null;
function shuffle(s){
  const a=[...s];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a.join('');
}
function show(){
  const d=runs[[$('ds').value,$('net').value,$('opt').value].join('-')];
  const f=s=>d.loss[rank.get(s)];
  const lo=Math.min(...d.loss), hi=Math.max(...d.loss);
  const at=x=>100*(x-lo)/(hi-lo);
  const fmt=x=>x.toFixed(hi-lo<.0002?8:6);
  const positions=[...seq].map((_,i)=>rot(seq,i));
  $('loss').textContent=fmt(f(seq)); $('back').textContent=fmt(f(rev(seq)));
  $('lo').textContent=fmt(lo); $('hi').textContent=fmt(hi);
  $('local').textContent=fmt(mean(positions.flatMap(p=>[f(p),f(rev(p))])));
  $('global').textContent=fmt(mean(d.loss));
  $('chips').innerHTML=[...seq].map((c,i)=>'<button data-i="'+i+'" aria-label="Batch '+c+', position '+(i+1)+'" aria-pressed="'+(i===pivot)+'">'+c+'</button>').join('');
  $('cuts').innerHTML=positions.map((p,i)=>{
    const a=at(f(p)),b=at(f(rev(p))),label=p+' '+fmt(f(p))+' / '+rev(p)+' '+fmt(f(rev(p)));
    return '<button data-i="'+i+'" title="'+label+'" aria-label="'+label+'"><span>'+p+'</span><span class="track"><i style="left:'+Math.min(a,b)+'%;width:'+Math.abs(b-a)+'%"></i><b style="left:'+a+'%"></b><b style="left:'+b+'%"></b></span><span>'+rev(p)+'</span></button>';
  }).join('');
  const names=['S− · cut, odd','C− · circle, odd','S+ · cut, even','C+ · circle, even'];
  const colors=['#80eaca','#7bb7ff','#ffb37b','#f691ba'];
  const pct=v=>v>0&&v<.0001?'&lt;0.01%':(100*v).toFixed(2)+'%';
  $('key').innerHTML=d.parts.map((v,i)=>'<span><i style="background:'+colors[i]+'"></i>'+names[i]+' '+pct(v)+'</span>').join('');
  $('bar').innerHTML=d.parts.map((v,i)=>'<span style="background:'+colors[i]+';width:'+(100*v)+'%"></span>').join('');
  $('miss').innerHTML=pct(d.miss);
}
function change(s){seq=s;pivot=null;show()}
$('chips').onclick=e=>{
  if(!e.target.matches('button'))return;
  const i=+e.target.dataset.i;
  if(pivot===null){pivot=i;show()}else{
    const a=[...seq];[a[pivot],a[i]]=[a[i],a[pivot]];change(a.join(''));
  }
  $('chips').children[i].focus({preventScroll:true});
};
$('cuts').onclick=e=>{const b=e.target.closest('button');if(b)change(rot(seq,+b.dataset.i))};
$('rotate').onclick=()=>change(rot(seq,1));
$('reverse').onclick=()=>change(rev(seq));
$('shuffle').onclick=()=>change(shuffle(seq));
$('reset').onclick=()=>{$('ds').value='digits';$('net').value='mlp';$('opt').value='sgd-0.8';change('ABCDEF')};
for(const key of ['ds','net','opt'])$(key).onchange=show;
show();

const styles={circle:'Even rotations use three cuts of the same circle, plus their reversals. All six runs share their circular neighbors.',mirror:'Split the batches into two lists. Independently flip the two entries in each pair of mirror slots, then add all three reversals. This preserves balance while allowing different neighbors.',classic:'The Williams square balances every directed transition exactly once across the six rows. Its mirrored positions always contain the same pairs of batches.'};
let method='mirror',tracked='A',base='ABCDEF',rows=[];
function sample(){
  const k=3, sigma=shuffle('012');
  if(method==='classic'){
    rows=Array.from({length:6},(_,t)=>[0,1,5,2,4,3].map(j=>base[(j+t)%6]).join(''));
  }else{
    rows=[0,1,2].map(t=>{
      if(method==='circle')return rot(base,2*t);
      const a=[];
      for(let j=0;j<k;j++){
        const side=Math.random()<.5?j:5-j;
        a[side]=base[(t+j)%k];a[5-side]=base[k+(t+Number(sigma[j]))%k];
      }
      return a.join('');
    });
    rows.push(...rows.map(rev));
  }
  for(const b of $('methods').children)b.setAttribute('aria-pressed',b.dataset.method===method);
  $('matrix').innerHTML=[...rows.join('')].map(c=>'<button aria-label="Track batch '+c+'">'+c+'</button>').join('');
  $('methodInfo').textContent=styles[method]; track();
}
function track(){
  for(const b of $('matrix').children)b.classList.toggle('on',b.textContent===tracked);
  $('hint').textContent='Following '+tracked+' · Select any letter';
}
$('methods').onclick=e=>{if(e.target.dataset.method){method=e.target.dataset.method;sample()}};
$('matrix').onclick=e=>{if(e.target.matches('button')){tracked=e.target.textContent;track()}};
$('draw').onclick=()=>{base=shuffle(base);sample()};sample();

$('residuals').innerHTML=summary.residuals.map(([label,x])=>'<div><strong>'+label+'</strong><span><i style="width:'+x+'%"></i></span><b>'+x.toFixed(2)+'%</b></div>').join('');
$('comparison').innerHTML='<table><thead><tr><th>Design</th><th>6 batches</th><th>12 batches</th></tr></thead><tbody>'+summary.grid.map(([label,a,b])=>'<tr><td>'+label+'</td><td class="'+(a===summary.min[0]?'win':'')+'">'+a.toFixed(3)+'</td><td class="'+(b===summary.min[1]?'win':'')+'">'+b.toFixed(3)+'</td></tr>').join('')+'</tbody></table>';
$('interpret').textContent='Williams had the lowest average cost with six batches. With twelve, the randomized mirror design led on average, but it was worse than independent sampling in 16 of 144 conditions. On two additional tasks at 24 batches, the mirror design averaged 0.554 versus 0.760 for reversal. The paper reports the full breakdown.';

const canvas=$('path'), ctx=canvas.getContext('2d');
const px=i=>105+i*160;
const lower=Math.floor(Math.min(...paths.flat())*100)/100,upper=Math.ceil(Math.max(...paths.flat())*100)/100;
const py=v=>680-630*(v-lower)/(upper-lower);
const cache=document.createElement('canvas');
cache.width=canvas.width; cache.height=canvas.height;
const c=cache.getContext('2d');
c.font='24px monospace'; c.fillStyle='#b0cacc';c.textAlign='right';
for(let i=0;i<=4;i++){
  const val=lower+i*(upper-lower)/4, y=py(val);
  c.fillText(val.toFixed(3),92,y+7);
  c.strokeStyle='#34535b';c.beginPath();c.moveTo(105,y);c.lineTo(px(6),y);c.stroke();
}
c.textAlign='center';for(let i=0;i<7;i++)c.fillText(i?String(i):'Start',px(i),729);
function trace(g,a,color,w,end){
  g.strokeStyle=color;g.lineWidth=w;g.lineJoin='round';g.beginPath();
  let x=px(0), y=py(a[0]);g.moveTo(x,y);
  for(let step=1;step<7&&step-1<end;step++){
    const u=Math.min(1,end-step+1);x=px(step-1+u);y=py(a[step-1]*(1-u)+a[step]*u);g.lineTo(x,y);
  }
  g.stroke();
  if(w>2){g.fillStyle=color;g.beginPath();g.arc(x,y,9,0,2*Math.PI);g.fill()}
}
for(const p of paths)trace(c,p,'rgba(137,208,218,0.072)',1.7,6);
let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,elapsed=0,prev=0;
function paint(t){
  if(playing&&prev)elapsed+=Math.min(t-prev,80);prev=t;
  const k=Math.floor(elapsed/5000)%720,i=(k*199)%720;
  const end=playing?Math.min(6,elapsed%5000/550):6;
  ctx.clearRect(0,0,1140,760);ctx.drawImage(cache,0,0);
  $('seq').textContent=orders[i]; $('inv').textContent=rev(orders[i]);
  trace(ctx,paths[i],'#80eaca',6,end);trace(ctx,paths[rank.get(rev(orders[i]))],'#ffb37b',5,end);
  if(playing)requestAnimationFrame(paint);
}
function button(){ $('play').textContent=playing?'Pause':'▷ Play';$('play').setAttribute('aria-label',(playing?'Pause':'Play')+' trajectory animation') }
$('play').onclick=()=>{playing=!playing;prev=0;button();if(playing)requestAnimationFrame(paint)};
button();paint(0);
