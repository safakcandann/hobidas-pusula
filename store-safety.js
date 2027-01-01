(()=>{
 'use strict';
 const terms='2027-01-01';
 function agreement(){
  const label=document.createElement('label');
  label.className='hp-store-agreement';
  const en=document.documentElement.lang==='en';
  const box=document.createElement('input');
  box.type='checkbox';box.name='ageTerms';box.required=true;
  const link=document.createElement('a');
  link.href='kosullar.html';link.target='_blank';link.rel='noopener';
  link.textContent=en?'Terms of Use':'Kullanım Koşulları';
  label.append(box,en?' I am at least 16 and accept the ':' 16 yaşımı doldurdum. ',link,en?'.':'’nı kabul ediyorum.');
  return label
 }
 function screen(payload){
  for(const row of Array.isArray(payload)?payload:[payload]){
   for(const field of ['name','title','area','body','description']){
    if(typeof row?.[field]!=='string')continue;
    const value=row[field].normalize('NFKC').toLocaleLowerCase('tr').replace(/[\u200b-\u200f\ufeff]/g,'');
    if(/(?:seni öldüreceğim|seni geberteceğim|çocuk pornosu|bahis bonusu|garantili kazanç|\bsiktir\b)/u.test(value)
      ||(value.match(/https?:\/\//gi)||[]).length>3
      ||/(.)\1{19}/u.test(value))throw Error('Tehdit, hakaret veya spam içeren metni düzenleyip tekrar dene.');
   }
  }
 }
 window.HPStore=Object.freeze({agreement,screen,terms,externalProductPhotos:false});
})();
(()=>{
 'use strict';
 const pattern=/^hp22route_[0-9]{1,16}$/;
 function validate(archive){
  if(archive?.type==='Feature'&&archive.geometry?.type==='LineString'){
   const id=archive.properties?.start,points=archive.geometry.coordinates;
   if(!Number.isSafeInteger(id)||id<=0||id>8640000000000000||
     !Array.isArray(points)||points.length<2||points.length>3000||
     points.some(p=>!Array.isArray(p)||p.length!==2))throw Error('Geçersiz Hobidaş GeoJSON dosyası.');
   // Beta exported positions only. Never invent timestamps or accuracy.
   archive={format:'hobidas-routes-v1',rows:[['hp22route_'+id,points]]};
  }
  if(archive?.format!=='hobidas-routes-v1'||!Array.isArray(archive.rows)||archive.rows.length>2000)throw Error('Geçersiz arşiv.');
  const seen=new Set();
  for(const pair of archive.rows){
   if(!Array.isArray(pair)||pair.length!==2)throw Error('Geçersiz kayıt.');
   const [key,points]=pair;
   if(typeof key!=='string'||!pattern.test(key)||Number(key.slice(10))>8640000000000000||seen.has(key)||!Array.isArray(points)||points.length>3000||
     points.some(p=>!Array.isArray(p)||![2,4].includes(p.length)||!p.every(Number.isFinite)||Math.abs(p[0])>180||Math.abs(p[1])>90||
     p[2]<0||p[2]>8640000000000000||p[3]<0||p[3]>50))throw Error('Geçersiz GPS kaydı.');
   seen.add(key);
  }
  return archive.rows;
 }
 function mount(root){
  const d=document.createElement('details');
  d.innerHTML='<summary>GPS rotalarını taşı</summary><p>Önce avı bitir. Kişisel yedeği ve fotoğraf arşivini ayrıca indir. Rota dosyası hassas konum içerir. Başkalarıyla paylaşma.</p><button class="v4btn" type="button">Rotaları indir</button><label>Rota arşivini veya eski Hobidaş GeoJSON dosyasını al<input type="file" accept=".geojson,.json,application/json,application/geo+json"></label><p role="status"></p>';
  root.append(d);
  const out=d.lastChild;
  function idle(){if(JSON.parse(localStorage.getItem('hp4_v5_live')||'null')?.start)throw Error('Önce açık avı bitir.')}
  d.querySelector('button').onclick=()=>{
   try{
    idle();
    const rows=Object.keys(localStorage).filter(k=>pattern.test(k)).map(k=>[k,JSON.parse(localStorage.getItem(k))]);
    if(!rows.length)throw Error('Kayıtlı rota yok.');
    const archive={format:'hobidas-routes-v1',rows};validate(archive);
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(archive)],{type:'application/json'}));
    a.download='hobidas-rotalar.json';a.textContent=rows.length+' rotayı kaydet';
    out.replaceChildren(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},120000);
   }catch(e){out.textContent=e.message}
  };
  d.querySelector('input').onchange=async e=>{
   const file=e.target.files[0];if(!file)return;
   let n=0;
   try{
    if(file.size>16e6)throw Error('Dosya 12 MB sınırını aşıyor.');
    const rows=validate(JSON.parse(await file.text()));idle();
    if(!confirm(rows.length+' rota kontrol edilecek. Mevcut rotalar korunacak. Devam edilsin mi?'))return;
    for(const [key,points] of rows){
     if(localStorage.getItem(key)!==null)continue;
     localStorage.setItem(key,JSON.stringify(points));n++;
    }
    out.textContent=n+' eklendi · '+(rows.length-n)+' mevcut rota korundu.';
   }catch(err){out.textContent=n+' eklendi. Aktarım durdu. '+err.message}
   finally{e.target.value=''}
  }
 }
 window.HPRoutes=Object.freeze({mount,validate});
})();
