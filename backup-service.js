/* One allow-listed backup format for local export and authenticated cloud backup. */
'use strict';
const hp68Backup=(()=>{
 const arrayKeys=['gear','reports','plans','v5_sessions','v5_favorites','v5_private','v5_checks','v62_kits','v62_marks','v62_shopping','check16','my_spots','v94_av_results'];
 const objectKeys=['profile','spots'];
 const allowed=()=>new Map([[JOURNAL_STORAGE_KEY,'array'],...arrayKeys.map(k=>['hp4_'+k,'array']),...objectKeys.map(k=>['hp4_'+k,'object']),['hp4_bearing','number'],['hp4_v5_live','nullable-object'],...SPOTS_DB.map(s=>['hp4_shore_'+s.id,'object']),...Object.keys(localStorage).filter(k=>/^hp4_shore_mine_[a-z0-9-]{8,80}$/.test(k)).map(k=>[k,'object']),['hp53_still','motion']]);
 const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 function validate(key,raw,type){
  if(raw===null)return;
  if(typeof raw!=='string'||raw.length>12000000)throw Error('Geçersiz kayıt: '+key);
  if(type==='motion'){if(!['0','1'].includes(raw))throw Error('Geçersiz hareket ayarı');return}
  const v=JSON.parse(raw);
  if(type==='water'&&(!plain(v)||!Number.isFinite(v.at)||!['auto','clear','murky'].includes(v.clarity)||v.depth!==null&&(!Number.isFinite(v.depth)||v.depth<0||v.depth>12000)||v.level!==null&&(!Number.isFinite(v.level)||Math.abs(v.level)>100000)))throw Error('Geçersiz su gözlemi');
  if(type==='gearlog'&&(!plain(v)||(v.due!==undefined&&(typeof v.due!=='string'||v.due!==''&&!/^\d{4}-\d{2}-\d{2}$/.test(v.due)))||(v.prices!==undefined&&(!Array.isArray(v.prices)||v.prices.length>50||!v.prices.every(row=>Number.isFinite(row?.at)&&Number.isFinite(row?.price)&&row.price>=0)))))throw Error('Geçersiz bakım veya fiyat kaydı');
  if(type==='ean'&&(typeof v!=='string'||v.length>4096))throw Error('Geçersiz barkod');
  if(type==='object'&&/^hp4_(notes11|review12|profile13|access17|trip17)_/.test(key)&&(!plain(v)||Object.values(v).some(a=>!['string','number','boolean'].includes(typeof a)&&a!==null)))throw Error('Geçersiz saha bilgisi');
  if(type==='array'&&!Array.isArray(v)||type==='object'&&!plain(v)||type==='number'&&!Number.isFinite(v)||type==='nullable-object'&&v!==null&&!plain(v))throw Error('Geçersiz kayıt türü: '+key);
  if(type==='array'&&v.length>50000)throw Error('Çok fazla kayıt: '+key);
  if(type==='array'&&[JOURNAL_STORAGE_KEY,'hp4_gear','hp4_reports','hp4_plans','hp4_v5_sessions','hp4_v5_private','hp4_v62_kits','hp4_v62_marks','hp4_my_spots','hp4_v94_av_results'].includes(key)&&!v.every(plain))throw Error('Geçersiz liste: '+key);
 }
 function extraType(k){
  if(/^hp4_water16_[a-zA-Z0-9_-]{1,120}$/.test(k))return 'water';
  if(k.startsWith('hp4_catch16_')&&k.length<=512)return 'number';
  if(k.startsWith('hp4_log16_[')&&k.length<=4096)return 'gearlog';
  if(/^hp4_(notes11|review12|profile13|access17|trip17|pack15)_[a-zA-Z0-9_-]{1,120}$/.test(k))return 'object';
  if(/^hp4_price14_\[/.test(k)&&k.length<=4096)return 'number';
  if(/^hp4_ean15_\d{8,14}$/.test(k))return 'ean';

 }
 function snapshot(local=false){
  const keys=[...allowed().keys()];
  if(local===true)for(const k of Object.keys(localStorage))if(extraType(k)&&localStorage.getItem(k)!=='null')keys.push(k);
  return Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]))
 }
 function normalize(snap,local=false){
  if(!plain(snap))throw Error('Yedek biçimi tanınmadı.');
  const accepted=new Map();let skipped=0;
  const schema=allowed();
  for(const [k,v] of Object.entries(snap)){const type=schema.get(k)||(local===true&&extraType(k))||(/^hp4_shore_mine_[a-z0-9-]{8,80}$/.test(k)?'object':null);if(!type){skipped++;continue}validate(k,v,type);accepted.set(k,v)}
  if(!accepted.size)throw Error('Yedekte geçerli kişisel kayıt bulunamadı.');
  return {accepted,skipped};
 }
 function decode(b){
  if(!plain(b))throw Error('Yedek dosyası geçersiz.');
  if(b.format==='hobidas-local'&&b.version===1)return normalize(b.snapshot,true);
  if(b.version===4){const names=['gear','reports','plans','profile','notes','journal'];if(!names.every(k=>Object.hasOwn(b,k)))throw Error('Eski V4 yedeği eksik.');return normalize(Object.fromEntries(names.map(k=>[k==='journal'?JOURNAL_STORAGE_KEY:'hp4_'+(k==='notes'?'spots':k),JSON.stringify(b[k])])))}
  throw Error('Desteklenmeyen yedek sürümü.');
 }
 function apply({accepted}){
  const previous=new Map([...accepted.keys()].map(k=>[k,localStorage.getItem(k)]));
  const writeMap=m=>{for(const k of m.keys())localStorage.removeItem(k);for(const [k,v] of m)if(v!==null)localStorage.setItem(k,v)};
  try{writeMap(accepted)}catch(e){try{writeMap(previous)}catch{throw Error('Depolama hatası. Önceki kayıtlar tamamen geri alınamadı; sakladığın JSON yedeğini kullan.')}throw Error('Depolama yetersiz veya erişim engelli. Önceki kayıtlar geri alındı.');}
 }
 function exportFile(){const snap=snapshot(true);normalize(snap,true);download('hobidas-yedek-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({format:'hobidas-local',version:1,appVersion:window.hpRelease?.version||'unknown',createdAt:new Date().toISOString(),snapshot:snap},null,2))}
 function tracked(k){
  const key='hp4_'+k;
  return arrayKeys.includes(k)||k==='spots'||k==='bearing'||k.startsWith('shore_')||!!extraType(key)
 }
 return {snapshot,normalize,decode,apply,exportFile,tracked};
})();
function backupAll(){try{hp68Backup.exportFile();showToast('Kişisel yedek hazırlandı')}catch(e){alert('Yedek alınamadı: '+e.message)}}
async function restoreAll(e){const input=e.target;try{const file=input.files?.[0];if(!file)return;if(file.size>20000000)throw Error('Yedek dosyası 20 MB sınırını aşıyor.');const decoded=hp68Backup.decode(JSON.parse(await file.text()));if(!confirm('Yedekteki '+decoded.accepted.size+' kayıt alanı bu cihazdaki karşılıklarının yerini alacak. Yedekte olmayan alanlar korunacak. Önce mevcut verilerin yedeğini alman önerilir. Devam edilsin mi?'))return;window.hpPause18?.();hp68Backup.apply(decoded);location.reload()}catch(e){alert('Yedek geri yüklenemedi: '+e.message)}finally{input.value=''}}
