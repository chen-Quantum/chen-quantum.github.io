(() => {
  const get = id => document.getElementById(id);
  const models = {'bert-tiny':'BERT-Tiny','bert-mini':'BERT-Mini','distilbert-base-uncased':'DistilBERT'};
  const data = {sst2:'SST-2',subj:'SUBJ',ag_news:'AG News'};
  const names = ['Reversal pairs','Williams','Random mirror','Howell','Spherical','Mixture'];
  const fmt = x => x.toFixed(3).replace('-','−');
  for (const [m,title] of Object.entries(models)) {
    const g = document.createElement('optgroup');
    g.label = title;
    for (const [t,task] of Object.entries(data)) {
      g.append(new Option(title+' / '+task,m+'/'+t));
    }
    get('taskset').append(g);
  }
  function redraw() {
    const item = window.transfer[get('memory').value][get('taskset').value];
    const limit = Math.ceil(Math.max(1.06,...item.bars.map(b=>b[2]))*4)/4;
    get('scale').textContent = limit.toFixed(2);
    const pct = x => (100*x/limit)+'%';
    const panel = get('measures');
    panel.style.setProperty('--unit',pct(1));
    panel.replaceChildren();
    for(const i of [0,1,2,3,4,5]){
      const [value,lo,hi] = item.bars[i];
      const row = document.createElement('div');
      row.className = 'point';
      row.setAttribute('role','img');
      row.setAttribute('aria-label',names[i]+' '+fmt(value)+', interval '+fmt(lo)+' to '+fmt(hi));
      row.title = names[i]+'   '+fmt(value)+'   ['+fmt(lo)+', '+fmt(hi)+']';
      row.innerHTML = '<span>'+names[i]+'</span><div><i style="left:'+pct(lo)+';width:'+pct(hi-lo)+'"></i><b style="left:'+pct(value)+'"></b></div><span>'+fmt(value)+'</span>';
      panel.append(row);
    }
  }
  get('taskset').addEventListener('change',redraw);
  get('memory').addEventListener('change',redraw);
  redraw();
})();
