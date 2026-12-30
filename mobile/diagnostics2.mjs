// Store only bounded, predefined counters. Never persist messages, stack traces, URLs or coordinates.
export function diagnostics(native,platform){
 const key='hp2_health',limits=['script','promise','gps','points','hidden','minutes','start','end'];
 let run;
 function read(){
  let data;
  try{data=JSON.parse(localStorage.getItem(key))}catch{}
  return Object.fromEntries(limits.map(k=>[k,Number.isSafeInteger(data?.[k])&&data[k]>=0?Math.min(data[k],999999):0]))
 }
 function update(change){
  try{const data=read();change(data);localStorage.setItem(key,JSON.stringify(data))}catch{}
 }
 const count=k=>update(d=>d[k]++);
 window.addEventListener('error',()=>count('script'));
 window.addEventListener('unhandledrejection',()=>count('promise'));
 function sample(k,session){
  native.snapshot().then(result=>{
   if(session===run&&result.charging===false&&result.battery>0&&result.battery<=100)update(d=>d[k]=result.battery)
  }).catch(()=>{})
 }
 function track(event){
  if(event==='start'){
   run={time:Date.now()};update(d=>{d.points=d.hidden=d.minutes=d.start=d.end=0});sample('start',run)
  }else if(event==='point'&&run&&!run.done){
   update(d=>{d.points++;if(document.hidden)d.hidden++;d.minutes=Math.floor((Date.now()-run.time)/60000)})
  }else if(event==='error')count('gps');
  else if(event==='stop'&&run&&!run.done){
   run.done=true;update(d=>d.minutes=Math.floor((Date.now()-run.time)/60000));sample('end',run)
  }
 }
 function panel(box){
  const en=document.documentElement.lang==='en';
  const details=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent=en?'Device diagnostics':'Cihaz tanılama';
  const out=document.createElement('p');out.style.whiteSpace='pre-line';
  const reset=document.createElement('button');reset.type='button';reset.textContent=en?'Clear local counters':'Yerel sayaçları temizle';
  details.append(summary,out,reset);box.append(details);
  details.ontoggle=async()=>{
   if(!details.open)return;
   const d=read(),os=await native.snapshot().catch(()=>({}));
   const battery=d.start&&d.end?d.start+'% → '+d.end+'%':'—';
   out.textContent=['Hobidaş Pusulam · 1.0.0 Beta 3 · '+platform,
    (en?'Crash / hang reports':'Çökme / donma raporları')+' · '+(os.crashes??'—')+' / '+(os.hangs??'—'),
    'JS / Promise / GPS · '+[d.script,d.promise,d.gps].join(' / '),
    (en?'Last GPS run · minutes / points / hidden':'Son GPS · dakika / nokta / arka planda')+' · '+[d.minutes,d.points,d.hidden].join(' / '),
    (en?'Device battery':'Cihaz pili')+' · '+battery,
    en?'Local only. OS reports may be delayed. Hidden does not prove screen lock.':'Yalnız cihazda. Sistem raporları gecikebilir. Arka plan sayısı ekran kilidini kanıtlamaz.'].join('\n')
  };
  reset.onclick=()=>{localStorage.removeItem(key);details.open=false}
 }
 return {track,panel}
}
