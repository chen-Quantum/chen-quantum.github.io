"use strict";
const $ = id => document.getElementById(id);
const labels = "ABCDEFGHIJKL";
const edges = [[0,2,2],[0,5,2],[0,7,7],[0,8,3],[0,10,2],[0,11,9],[1,2,6],[1,7,1],[1,8,2],[1,9,4],[1,10,8],[2,5,1],[2,8,3],[3,4,3],[3,6,7],[3,9,5],[3,11,2],[4,6,7],[4,10,1],[5,6,8],[6,7,7],[6,11,8],[9,10,2]];
const initial = 839;
const bit = (x,i) => (x>>i)&1;
const cut = x => edges.reduce((s,[i,j,w])=>s + w*(bit(x,i)^bit(x,j)),0);
const ids = Array.from({length:12},(_,i)=>i);
const group = (x,g)=>ids.filter(i=>bit(x,i)===g);
const names = arr=>arr.map(i=>labels[i]).join(" ");
$("edges").textContent=edges.map(([i,j,w])=>labels[i]+labels[j]+" "+w).join(" · ");
for(const i of ids){
  const b=document.createElement("button");
  b.type="button";
  b.textContent=labels[i];
  b.setAttribute("aria-label","Flip job "+labels[i]);
  if (!bit(initial,i)) b.className="amber";
  b.onclick=()=>choose(i);
  $("jobs").append(b);
}
function choose(i){
  const y=initial^(1<<i), a=group(y,1), b=group(y,0);
  const choices=(a.length===7?a:b).map(j=>({j,v:cut(y^(1<<j))}));
  const best=Math.max(...choices.map(o=>o.v));
  for (let j of ids) $("jobs").children[j].setAttribute("aria-pressed",String(i===j));
  $("observed").innerHTML="<span>Shift 1 · "+names(a)+"</span><span>Shift 2 · "+names(b)+"</span>";
  $("options").innerHTML=choices.map(({j,v})=>'<div class="choice '+(i===j?"start ":"")+(v===best?"best":"")+'"><strong>'+labels[j]+'</strong><i style="width:'+100*v/82+'%"></i><strong>'+v+'</strong></div>').join("");
  const winners=choices.filter(o=>o.v===best).map(o=>labels[o.j]);
  $("verdict").textContent="Misread "+labels[i]+". Best move: "+winners.join(" or ")+" ("+best+" points). "+(best===74?"No other choice improves on the original.":("Gain of "+(best-74)+" points over restoring the original."))+(best===82?" This is a global optimum.":"");
}
$("reset").onclick=()=>choose(1);
choose(1);
$("copy").onclick=async()=>{
  try{
    await navigator.clipboard.writeText($("snippet").textContent);
    $("copy").textContent="Copied";
    setTimeout(()=>$("copy").textContent="Copy",1800);
  }catch{
    const range=document.createRange();
    range.selectNodeContents($("snippet"));window.getSelection().removeAllRanges();window.getSelection().addRange(range);
    $("copy").textContent="Selected";
  }
};

// Conditional Hamming shells from benchmark.py. Complementing every bit
// preserves the objective and the repair rule, so use shell min(k,12-k).
const coeff=[1,12,66,220,495,792,924,792,495,220,66,12,1];
const c6=[1,6,15,20,15,6,1];
const hit=(p,b)=>1-Math.pow(1-Math.min(1,Math.max(0,p)),b);
function score(rows,r,b){
  const f=coeff.map((_,k)=>r**k*(1-r)**(12-k));
  // A balanced outcome flips j zeros and j ones. An off-by-one
  // outcome flips j of one kind and j+1 of the other.
  const one=c6.reduce((s,c,j)=>s+c*c*f[2*j],0);
  const seven=c6.slice(0,6).reduce((s,c,j)=>s+2*c*c6[j+1]*f[2*j+1],0);
  const shells=f.map((x,k)=>x*coeff[k]);
  const integral=q=>shells.reduce((v,w,k)=>v+w*q[Math.min(k,12-k)],0);
  const probs=[0,0,0,0];
  for(const row of rows){
    probs[0]+=hit(integral(row.q),b);
    probs[1]+=hit(one*row.q[0]+seven*row.q[1],b);
    probs[2]+=hit(row.q[0],b);
    probs[3]+=hit(integral(row.post),b);
  }
  return {p:probs.map(x=>x/rows.length),calls:b*(one+7*seven),retained:b*one};
}
const lines=[["Repair","#047460",""],["Matched clean","#b5510b","8 4"],["Clean","#62608c","4 4"],["Keep only","#587387","2 4"]];
const pct=x=>(100*x).toFixed(2)+"%";
function mount(curves){
  $("fallback").hidden=true;$("explorer").hidden=false;
  const plot=$("plot"),left=40,right=15,top=18,bottom=29;
  function draw(){
    const size=$("sample").value;
    const set=curves.filter(({id})=>size==="all"||size==="sparse"&&id%2===0||size==="dense"&&id%2===1||id===+size);
    const B=+$("shots").value,r=+$("rate").value/100, value=score(set,r,B);
    const width=plot.clientWidth,height=plot.clientHeight;
    const path=Array.from({length:101},(_,i)=>score(set,i/400,B).p);
    const ceiling=Math.max(.05,Math.ceil(Math.max(...path.flat())*20)/20);
    const X=t=>left+(width-left-right)*t/.25, Y=p=>top+(height-top-bottom)*(1-p/ceiling);
    $("rtext").value=+$("rate").value+"%";
    plot.setAttribute("viewBox","0 0 "+width+" "+height);
    let markup='<g font-family="Inter,sans-serif" font-size="11" fill="#526762">';
    for(let i=0;i<=5;i++){
      const y=Y(i*ceiling/5),x=X(i*.05);
      markup+='<path stroke="#d8e4db" d="M'+left+' '+y+'H'+(width-right)+'"/><text x="'+(left-7)+'" y="'+(y+4)+'" text-anchor="end">'+Math.round(20*i*ceiling)+'%</text><text x="'+x+'" y="'+(height-7)+'" text-anchor="middle">'+5*i+'%</text>';
    }
    markup+='</g><path stroke="#879c8f" d="M'+X(r)+' '+top+'V'+Y(0)+'"/>';
    for(const i of [3,2,0,1]){
      const [,color,dash]=lines[i];
      const d=path.map((v,k)=>(k?"L":"M")+X(k/400).toFixed(2)+" "+Y(v[i]).toFixed(2)).join(" ");
      markup+='<path stroke="'+color+'" d="'+d+'" stroke-width="'+(i===0?3.3:2.3)+'" stroke-dasharray="'+(dash||"none")+'" fill="none"/><circle cx="'+X(r)+'" cy="'+Y(value.p[i])+'" r="4.5" fill="'+color+'" stroke="white" stroke-width="1.5"/>';
    }
    plot.innerHTML=markup;
    $("legend").innerHTML=lines.map(([name,color,dash],i)=>'<div><i style="border-color:'+color+';border-top-style:'+(dash?"dashed":"solid")+'"></i>'+name+'<b>'+pct(value.p[i])+'</b></div>').join("");
    $("bill").textContent="Expected score calls per batch: "+value.calls.toFixed(2)+" for repair and matched clean, "+B+" for clean, "+value.retained.toFixed(2)+" for keep only.";
    const diff=100*(value.p[0]-value.p[1]);
    $("curveDesc").textContent="At "+$("rtext").value+" error and "+B+(B===1?" shot":" shots")+", repair "+(Math.abs(diff)<.005?"is within 0.005 percentage points of matched clean.":("is "+Math.abs(diff).toFixed(2)+" percentage points "+(diff>0?"above":"below")+" matched clean."))+" Based on "+set.length+(set.length===1?" graph.":" graphs.")+" Click the chart or use the slider to change the error rate.";
  }
  for(const row of curves) $("sample").add(new Option("Graph "+row.id,row.id));
  for(const name of ["rate","shots","sample"]) $(name).addEventListener("input",draw);
  $("default").onclick=()=>{$("sample").value="all";$("shots").value=32;$("rate").value=5;draw()};
  plot.onclick=e=>{$("rate").value=25*(e.clientX-plot.getBoundingClientRect().left-left)/(plot.clientWidth-left-right);draw()};
  window.addEventListener("resize",draw);
  draw();
}
fetch("curves.json").then(res=>res.json()).then(data=>mount(data.curves)).catch(()=>{
  $("fallback").hidden=false;$("explorer").hidden=true;
});
