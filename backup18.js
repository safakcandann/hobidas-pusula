/* Account backups. Keep the three V17 fields at the top level. */
window.HPBackup18=function(db){
 'use strict';
 const base=['hp4_gear',JOURNAL_STORAGE_KEY,'hp4_v94_av_results'];
 const active='hp10_sync_owner',owner='hp18_device_owner',scope='hp18_auto_scope',storage=id=>'hp999_sync_'+id;
 const get=k=>localStorage.getItem(k),set=(k,v)=>localStorage.setItem(k,v),del=k=>localStorage.removeItem(k);
 const tr=(a,b)=>document.documentElement.lang==='en'?b:a;
 const status=document.createElement('p');status.setAttribute('role','status');
 const queue='hp20_pending_upload';
 const queued=()=>!!get(active)&&get(queue)?.startsWith(get(active)+':');
 function resume(){
  if(queued()&&navigator.onLine)window.hpSync999()
 }
 window.addEventListener('online',resume);
 window.addEventListener('hp-reconnect05',resume);
 window.addEventListener('hp-verified20',resume);
 window.addEventListener('pageshow',resume);
 window.addEventListener('hp-resume03',resume);
 let retry=0,retryTimer;
 function stopRetry(){clearTimeout(retryTimer);retry=0}
 function later(stamp){
  clearTimeout(retryTimer);
  if(!queued()||stamp!==epoch)return;
  const delay=Math.min(300000,5000*2**Math.min(retry++,6));
  retryTimer=setTimeout(()=>{if(stamp===epoch)resume()},delay)
 }
 let pending=false,lock=false,timer,epoch=0,view,lastUser;
 const error=(a,b)=>{throw Error(tr(a,b))};
 const account=async()=>{
  const u=(await db?.auth.getSession())?.data?.session?.user;
  if(!u?.id)error('Önce Topluluk üzerinden giriş yap.','Sign in from Community first.');
  return u
 };
 const uid=async()=>(await account()).id;
 function pause(){
  stopRetry();clearTimeout(timer);epoch++;pending=false;del(active);del(scope);del(queue)
 }
 window.hpPause18=pause;
 const own=id=>!(get(owner)||get(active))||(get(owner)||get(active))===id;
 const required=(id,stamp)=>{
  if(stamp!==epoch||!own(id))error('Oturum değişti veya bu cihazın yedeği başka hesaba bağlı.','Session changed or this device backs up to a different account.')
 };
 const query=async q=>{
  const result=await q;
  if(result.error&&[0,408,429,500,502,503,504].includes(result.status))throw Error('retry');
  if(result.error)error('Bulut işlemi doğrulanamadı. Bağlantıyı ve bulut sürümünü tekrar kontrol et.','Cloud operation could not be verified. Check connectivity and the cloud revision.');
  return result.data
 };
 const fetchRow=id=>query(db.from('hp_sync999').select('*').eq('owner',id).maybeSingle());
 const legacy=()=>Object.fromEntries(base.map(k=>[k,get(k)]));
 const extraKey=k=>k.startsWith('hp4_')&&!base.includes(k)&&hp68Backup.tracked(k.slice(4));
 function extra(){
  const raw=hp68Backup.snapshot(true);
  return Object.fromEntries(Object.entries(raw).filter(([k,v])=>v!==null&&extraKey(k)))
 }
 const invalid=()=>error('Yedek eksik veya desteklenmeyen biçimde.','Incomplete or unsupported backup.');
 function checked(p,id,more){
  if(!p||!base.every(k=>Object.hasOwn(p,k))||Object.keys(p).some(k=>!base.includes(k)&&k!=='backup18'))invalid();
  const meta=p.backup18;
  const data=Object.fromEntries(base.map(k=>[k,p[k]]));
  if(meta!==undefined){
   if(!meta||meta.version!==18||meta.owner!==id||!Number.isFinite(meta.at))invalid();
   if(meta.extra!==undefined){
    if(!meta.extra||typeof meta.extra!=='object'||Array.isArray(meta.extra)||!Object.keys(meta.extra).every(extraKey))invalid();
    if(more)Object.assign(data,meta.extra)
   }
   if(meta.images!==undefined&&(!Array.isArray(meta.images)||meta.images.length>4000))invalid()
  }
  const decoded=hp68Backup.normalize(data,true);
  if(decoded.skipped)invalid();
  return decoded
 }
 function empty(p){
  return base.every(k=>!JSON.parse(p[k]||'[]').length)&&!Object.values(p.backup18?.extra||{}).some(raw=>{
   const v=JSON.parse(raw);return v&&typeof v==='object'?Object.keys(v).length:!!v
  })
 }
 function summary(p){
  const n=k=>{const raw=p[k]??p.backup18?.extra?.[k];return raw?JSON.parse(raw)?.length||0:0};
  return [[base[0],tr('ekipman','gear')],[base[1],tr('av','trips')],[base[2],tr('tür seansı','species logs')],['hp4_my_spots',tr('mera','spots')],['hp4_v5_favorites',tr('favori','favourites')],['hp4_v62_kits',tr('takım','kits')]].map(([k,title])=>n(k)+' '+title).join(' · ')
 }
 const imageKey=k=>typeof k==='string'&&k.length<=4096&&/^(?:\[|spot15\/[\w-]{1,120}\/[a-z0-9-]+$)/.test(k);
 async function collectImages(previous){
  const rows=new Map(previous||[]);
  for(const [k,blob] of await HP15.photos()){
   if(!imageKey(k)||blob.type!=='image/jpeg')invalid();
   // Never transmit metadata from imported photo archives.
   if(!rows.has(k))rows.set(k,await HP15.encode(await window.hpThumbnail15(blob)))
  }
  return [...rows]
 }
 async function decodeImages(images){
  const result=new Map();
  for(const row of images){
   if(!Array.isArray(row)||row.length!==2)invalid();
   const [k,url]=row;
   if(!imageKey(k)||result.has(k)||typeof url!=='string'||!url.startsWith('data:image/jpeg;base64,'))invalid();
   const bytes=Uint8Array.from(atob(url.slice(23)),x=>x.charCodeAt(0));
   if(bytes[0]!==255||bytes[1]!==216)invalid();
   const blob=new Blob([bytes],{type:'image/jpeg'}),img=await createImageBitmap(blob);
   img.close();result.set(k,blob)
  }
  return result
 }
 async function restoreImages(images,id,stamp){
  if(!images.size)return;
  await HP15.images('readwrite',store=>{
   required(id,stamp);
   for(const [k,blob] of images){
    const req=store.getKey(k);
    req.onsuccess=()=>{
     if(stamp!==epoch||!own(id)){store.transaction.abort();return}
     if(req.result===undefined)store.add(blob,k)
    }
   }
  })
 }
 const label=()=>queued()?tr("Yükleme bekliyor","Upload pending"):get(active)?tr('Otomatik yükleme açık','Automatic upload on')+' · '+(get(scope)==='more'?tr('Geniş','Extended'):tr('Temel','Basic')):tr('Otomatik yükleme kapalı','Automatic upload off');
 function display(){
  if(!view)return;
  view.mode.textContent=label();
  try{view.local.textContent=tr('Cihaz · ','Device · ')+summary({...legacy(),backup18:{extra:extra()}})}
  catch{view.local.textContent=tr('Cihaz kaydı okunamadı.','Local data unreadable.')}
 }
 function describe(row){
  if(!row)return tr('Bulut yedeği yok.','No cloud backup.');
  const p=row.payload,m=p.backup18;
  return (m?new Date(m.at).toLocaleString(tr('tr-TR','en-GB')):tr('Eski yedek','Legacy backup'))+' · '+summary(p)+' · '+(m?.images?.length||0)+tr(' fotoğraf',' photos')
 }
 function archive(remote){
  const data=Object.fromEntries(checked(remote.payload,remote.owner,true).accepted);
  download('hobidas-onceki-'+Date.now()+'.json',JSON.stringify({format:'hobidas-local',version:1,snapshot:data}))
 }
 async function mergeTrips(remote,id,guard){
  const key='hp4_v5_sessions',old=remote?.payload,meta=old?.backup18;
  if(!meta?.extra||!Object.hasOwn(meta.extra,key))error('Önce av geçmişi içeren geniş bir bulut yedeği gerekli.','An extended cloud backup with trip history is required.');
  const before=get(key),local=JSON.parse(before||'[]'),cloud=JSON.parse(meta.extra[key]);
  const live=()=>get('hp4_v5_live')&&get('hp4_v5_live')!=='null';
  if(live())error('Önce avı bitir.','Finish your trip first.');
  const index=rows=>{
   if(!Array.isArray(rows))invalid();
   const map=new Map();
   for(const row of rows){
    if(!Number.isSafeInteger(row?.start)||!Number.isSafeInteger(row.end)||row.start<=0||row.end<row.start||map.has(row.start))invalid();
    map.set(row.start,row)
   }
   return map
  };
  const a=index(local),b=index(cloud);
  for(const [k,v] of a)if(b.has(k)&&JSON.stringify(b.get(k))!==JSON.stringify(v))
   error('Aynı başlangıçlı farklı avlar var. Birleştirme durdu.','Conflicting trips share a start time. Merge stopped.');
  const incoming=cloud.filter(v=>!a.has(v.start)),outgoing=local.filter(v=>!b.has(v.start));
  if(!incoming.length&&!outgoing.length){status.textContent=tr('Av geçmişi aynı.','Trip history matches.');return}
  const merged=JSON.stringify([...local,...incoming].sort((x,y)=>x.start-y.start));
  const payload={...old,backup18:{...meta,at:Date.now(),extra:{...meta.extra,[key]:merged}}};
  checked(payload,id,true);
  if(new Blob([JSON.stringify(payload)]).size>9400000)invalid();
  if(!confirm(id+'\n'+tr('Cihaza eklenecek av: ','Trips to device: ')+incoming.length+tr(' · Buluta: ',' · To cloud: ')+outgoing.length+'\n'+tr('Özel konumlar dahil olabilir. Silinen avlar geri gelebilir. Otomatik yükleme durur. Birleştirilsin mi?','May include private locations and restore deleted trips. Automatic uploads will pause. Merge?')))return;
  const fresh=await fetchRow(id);await guard();
  const changed=()=>error('Kayıtlar değişti. Tekrar karşılaştır.','Data changed. Compare again.');
  if(fresh?.rev!==remote.rev||before!==get(key)||live())changed();
  if(outgoing.length){
   const rev=crypto.randomUUID();
   const saved=await query(db.from('hp_sync999').update({payload,rev}).eq('owner',id).eq('rev',remote.rev).select('rev').single());
   if(saved?.rev!==rev)changed();
   await guard()
  }
  if(get(key)!==before||live())changed();
  // Other backup fields may still differ. Never mark the whole revision as synced.
  pause();set(owner,id);del(storage(id));
  if(view?.auto)view.auto.checked=false;
  if(incoming.length)set(key,merged);
  status.textContent=tr('Avlar birleştirildi. Otomatik yükleme kapalı. Diğer alanları ayrıca karşılaştır.','Trips merged. Automatic uploads off. Compare other fields separately.')
 }
 async function sync(mode,options={}){
  const auto=mode==='auto',stamp=epoch;
  if(lock){if(auto)pending=true;return}
  const ticket=get(queue);
  if(auto&&!navigator.onLine){display();return}
  lock=true;
  if(!auto)status.textContent=tr('Kontrol ediliyor…','Checking…');
  try{
   const user=await account(),id=user.id,rev=get(storage(id)),extended=auto?get(scope)==='more':options.more;
   if(auto&&(get(active)!==id||!rev))return;
   required(id,stamp);
   const guard=async()=>{
    if(await uid()!==id)error('Oturum değişti.','Session changed.');
    required(id,stamp)
   };
   if(user.factors?.some(f=>f.status==='verified')){
    const level=await db.auth.mfa.getAuthenticatorAssuranceLevel();
    if(level.error||level.data?.currentLevel!=='aal2'){
     status.textContent=tr('Hesap güvenliği bölümünde ikinci adımı doğrula.','Verify your second step in Account security.');return
    }
    await guard()
   }
   const remote=await fetchRow(id);
   await guard();
   if(remote&&(!remote.rev||remote.owner!==id))invalid();
   const name=user.email||id,old=remote?.payload;
   if(mode==='remove'){
    if(!remote)error('Bulut yedeği yok.','No cloud backup.');
    if(!confirm(name+'\n'+tr('Bu hesabın bulut yedeği ve yedekteki fotoğraflar kalıcı silinsin mi? Cihaz kayıtları kalır.','Permanently delete this account backup and its photos? Local data stays.')))return;
    await guard();pause();del(storage(id));
    const removed=await query(db.from('hp_sync999').delete().eq('owner',id).eq('rev',remote.rev).select('rev'));
    if(removed?.length!==1)error('Yedek değişti. Silme doğrulanamadı.','Backup changed. Deletion unconfirmed.');
    status.textContent=tr('Bulut yedeği silindi.','Cloud backup deleted.');return
   }
   if(remote)checked(old,id,true);
   if(mode==='merge'){await mergeTrips(remote,id,guard);return}
   if(mode==='download'){
    if(!remote)error('Bulut yedeği yok.','No cloud backup.');
    if(!confirm(name+'\n'+tr('Dosya kişisel konumlar içerebilir. Buluttaki kayıtlar indirilsin mi? Fotoğraflar ve mesajlar hariç.','File may contain private locations. Download cloud records without photos or messages?')))return;
    await guard();archive(remote);status.textContent=tr('İndirme başlatıldı.','Download started.');return
   }
   const details=describe(remote),header=name+'\n'+tr('Bulut · ','Cloud · ')+details+'\n';
   if(mode==='check'){
    status.textContent=header+comparison23(remote)+'\n'+(remote?(remote.rev===rev?tr('Bulut sürümü aynı. Yerel içerik farklı olabilir.','Same cloud revision. Local contents may differ.'):tr('Bulut sürümü farklı. Geri yüklemeden önce cihaz yedeğini indir.','Different cloud revision. Export your device data before restoring.')):'');return
   }
   if(mode==='fill'){
    if(!remote)error('Bulut yedeği yok.','No cloud backup.');
    if(get('hp4_v5_live')&&get('hp4_v5_live')!=='null')error('Önce devam eden avı bitir.','Finish your active trip first.');
    const cloud=checked(old,id,extended).accepted,accepted=new Map(),labels=[];
    const before=JSON.stringify(hp68Backup.snapshot(true));
    // Never replace a populated list, even when the cloud list is longer.
    for(const [key,label] of categories23()){
     const raw=cloud.get(key);
     if(!raw)continue;
     const incoming=JSON.parse(raw),current=JSON.parse(get(key)||'[]');
     if(!Array.isArray(incoming)||!Array.isArray(current))invalid();
     if(!incoming.length||current.length)continue;
     accepted.set(key,raw);labels.push(label+' · '+incoming.length)
    }
    if(!accepted.size){status.textContent=tr('Aktarılacak boş liste yok. Geniş yedek seçimini kontrol et.','No empty lists to fill. Check extended backup.');return}
    await guard();
    if(!confirm(header+labels.join('\n')+'\n'+tr('Yalnızca bu boş listeler doldurulacak. Fotoğraflar ve saha notları hariç. Otomatik yükleme duracak. Devam edilsin mi?','Only these empty lists will be filled. Excludes photos and field notes. Automatic uploads will pause. Continue?')))return;
    const fresh=await fetchRow(id);await guard();
    if(fresh?.owner!==id||fresh.rev!==remote.rev||before!==JSON.stringify(hp68Backup.snapshot(true)))error('Veriler değişti. Tekrar karşılaştır.','Data changed. Compare again.');
    pause();
    // A partial restore must not be treated as an exact revision match.
    del(storage(id));
    const prior=get(owner);set(owner,id);
    try{hp68Backup.apply({accepted})}catch(e){if(!prior)del(owner);throw e}
    location.reload();return
   }
   if(mode==='get'){
    if(!remote)error('Bulut yedeği yok.','No cloud backup.');
    const decoded=checked(old,id,extended);
    const images=options.photos?await decodeImages(old.backup18?.images||[]):new Map();
    if(get('hp4_v5_live')&&get('hp4_v5_live')!=='null')error('Önce devam eden avı bitir.','Finish your active trip first.');
    const before=JSON.stringify(hp68Backup.snapshot(true));
    await guard();
    if(!confirm(header+tr('Seçili alanlar değiştirilecek. Bulutta olmayan ek alanlar korunur. Önce cihaz yedeği indirilecek.','Selected fields will be replaced. Absent extra fields stay. Your device backup will download first.')+'\n'+decoded.accepted.size+tr(' alan · ',' fields · ')+images.size+tr(' fotoğraf',' photos')))return;
    const fresh=await fetchRow(id);await guard();
    if(fresh?.rev!==remote.rev||before!==JSON.stringify(hp68Backup.snapshot(true)))error('Kayıtlar değişti. Tekrar kontrol et.','Data changed. Review again.');
    hp68Backup.exportFile();
    await restoreImages(images,id,stamp);await guard();
    if(before!==JSON.stringify(hp68Backup.snapshot(true)))error('Cihaz kayıtları değişti. Tekrar dene.','Local data changed. Retry.');
    pause();hp68Backup.apply(decoded);set(owner,id);set(storage(id),remote.rev);
    location.reload();return
   }
   if(auto&&remote&&remote.rev!==rev&&ticket&&ticket===get(queue)&&get('hp2_write')===id+':'+remote.rev+':'+ticket){
    // The server committed the last write before its response was lost.
    set(storage(id),remote.rev);del('hp2_write');stopRetry();del(queue);
    if(base.some(k=>old[k]!==get(k))||(extended&&JSON.stringify(old.backup18?.extra)!==JSON.stringify(extra())))pending=true;
    return
   }
   if(auto&&remote?.rev!==rev){
    pause();error('Bulut sürümü değişti. Otomatik yükleme durdu. Önce yedekleri karşılaştır.','Cloud revision changed. Automatic upload paused. Compare backups first.')
   }
   const meta={...old?.backup18,version:18,owner:id,at:Date.now()};
   if(!auto&&options.photos)meta.images=await collectImages(meta.images);
   const local=legacy();if(extended)meta.extra=extra();
   const payload={...local,backup18:meta};checked(payload,id,true);
   if(new Blob([JSON.stringify(payload)]).size>9400000)error('Yedek çok büyük. Fotoğrafları ayrı arşivle.','Backup too large. Export photos separately.');
   if(remote&&!empty(old)&&empty(payload)){
    pause();error('Bu cihaz boş. Bulut yedeği korundu. Önce Buluttan al seçeneğini kullan.','This device is empty. Cloud backup protected. Restore first.')
   }
   if(remote&&!auto&&rev!==remote.rev&&base.some(k=>JSON.parse(old[k]||'[]').length&&!JSON.parse(local[k]||'[]').length)){
    error('Bulutta bu cihazda olmayan kayıtlar var. Önce karşılaştır ve bulut yedeğini al.','Cloud records are missing here. Compare and restore first.')
   }
   const unchanged=base.every(k=>old?.[k]===local[k])&&(!extended||JSON.stringify(old?.backup18?.extra)===JSON.stringify(meta.extra));
   if(auto&&unchanged){stopRetry();del('hp2_write');if(ticket===get(queue))del(queue);return}
   await guard();
   if(!auto){
    const warn=remote&&remote.rev!==rev?tr('Bulut başka bir sürümde. Üzerine yazılacak.','Cloud revision differs. It will be overwritten.'):'';
    const prompt=header+warn+'\n'+tr('Gönderilecek yedek · ','Resulting backup · ')+summary(payload)+' · '+(meta.images?.length||0)+tr(' fotoğraf',' photos')+'\n'+(extended?tr('Özel konumlar ve saha notları dahil.','Includes private locations and field notes.'):tr('Temel kayıtlar ve varsa eski ekler.','Basic records and any existing extras.'))+'\n'+tr('Kayıtlar bu hesaba ait mi? Bulut kopyası değişecek.','Do these records belong to this account? The cloud copy will change.');
    if(!confirm(prompt))return;
    if(remote&&!unchanged)archive(remote);
    await guard()
   }
   if(auto&&(get(active)!==id||get(storage(id))!==rev))return;
   if(!auto&&(base.some(k=>get(k)!==local[k])||extended&&JSON.stringify(meta.extra)!==JSON.stringify(extra())))error('Yerel kayıtlar değişti. Yeniden dene.','Local data changed. Please retry.');
   const next=crypto.randomUUID(),table=db.from('hp_sync999');
   if(auto)set('hp2_write',id+':'+next+':'+ticket);
   const saved=await query((remote?table.update({payload,rev:next}).eq('owner',id).eq('rev',remote.rev):table.insert({owner:id,payload,rev:next})).select('rev').single());
   await guard();if(saved?.rev!==next)invalid();
   stopRetry();del('hp2_write');set(owner,id);set(storage(id),next);if(ticket===get(queue))del(queue);
   if(!auto){
    if(options.auto){set(scope,extended?'more':'basic');set(active,id)}else pause()
   }
   status.textContent=tr('Son yükleme · ','Last upload · ')+new Date().toLocaleString(tr('tr-TR','en-GB'))
  }catch(e){if(epoch!==stamp&&get(active))return;
   if(epoch!==stamp)return;
   if(auto&&(!navigator.onLine||e.message==='retry'||e.name==='AbortError'||e.name==='TimeoutError'||e.name==='TypeError'&&/network|fetch|load failed/i.test(e.message))){
    if(navigator.onLine)later(stamp);
    status.textContent=tr('Bağlantı gelince tekrar denenecek.','Will retry when online.');return}
   if(auto&&epoch===stamp)pause();status.textContent=e.message==='retry'?tr('Bağlantı kesildi. Tekrar dene.','Connection interrupted. Retry.'):e.message}
  finally{lock=false;display();if(pending){pending=false;window.hpSync999()}}
 }
 window.hpSync999=k=>{
  if(!get(active))return;
  if(k&&k!==JOURNAL_STORAGE_KEY&&'hp4_'+k!==JOURNAL_STORAGE_KEY&&!['gear','v94_av_results'].includes(k)&&(get(scope)!=='more'||!hp68Backup.tracked(k)))return;
  if(!k&&queued()){clearTimeout(timer);timer=setTimeout(()=>sync('auto'),250);return}
  try{set(queue,get(active)+':'+crypto.randomUUID())}
  catch{pause();status.textContent=tr('Yerel kayıt korundu. Yükleme kuyruğu için alan yok.','Local data kept. No space for upload queue.');display();return}
  display();
  clearTimeout(timer);timer=setTimeout(()=>sync('auto'),1500)
 };
 db?.auth.onAuthStateChange((event,session)=>{
  const id=session?.user?.id;
  if(event==='SIGNED_OUT'||(lastUser&&id!==lastUser)||(id&&get(active)&&get(active)!==id)){
   if(get(active)&&!get(owner))set(owner,get(active));
   pause();status.textContent=''
  }
  if(id&&id===get(active)&&['INITIAL_SESSION','SIGNED_IN'].includes(event))resume();
  if(id&&id!==lastUser&&window.hpOAuth02&&own(id)&&!get(storage(id))){
   const stamp=epoch;
   setTimeout(async()=>{
    try{
     if(stamp!==epoch||!navigator.onLine||!own(id)||get(storage(id))||await uid()!==id)return;
     const remote=await fetchRow(id);
     if(!remote||remote.owner!==id||await uid()!==id||stamp!==epoch||!own(id)||get(storage(id)))return;
     const cloud=checked(remote.payload,id,true).accepted;
     const missing=categories23().filter(([k])=>!JSON.parse(get(k)||'[]').length&&JSON.parse(cloud.get(k)||'[]').length);
     if(!missing.length)return;
     const msg=tr('Bulutta bu cihazda olmayan listeler var. Ayarlar → Hesap yedeği → Yalnız boş listeleri al.','Cloud lists available. Settings → Account backup → Fill empty lists only.');
     status.textContent=msg;window.showToast?.(msg)
    }catch{/* Never change the local account or backup on discovery failure. */}
   },800)
  }
  lastUser=id;display();if(view?.user)view.user.textContent=id?(own(id)?session.user.email||id:tr('Bu cihaz başka hesaba bağlı.','Backup tied to another account.')):''
 });
 window.addEventListener('storage',e=>{
  if([owner,active,scope].includes(e.key)){epoch++;clearTimeout(timer);display()}
 });
 function categories23(){
  return [
   [base[0],tr('Çanta','Gear')],[base[1],tr('Günlük','Journal')],[base[2],tr('Tür kayıtları','Species logs')],
   ['hp4_v5_sessions',tr('Avlar','Trips')],['hp4_my_spots',tr('Özel meralar','Private spots')],
   ['hp4_v5_favorites',tr('Favoriler','Favourites')],['hp4_v62_kits',tr('Takımlar','Kits')]
  ];
 }
 function comparison23(remote){
  const cloud=remote?checked(remote.payload,remote.owner,true).accepted:new Map();
  const labels=categories23();
  const lines=[tr('Cihaz / bulut · Karşılaştırma anı','Device / cloud · At time of comparison')];
  for(const [k,name] of labels){
   const a=JSON.parse(get(k)||'[]'),b=JSON.parse(cloud.get(k)||'[]');
   if(!Array.isArray(a)||!Array.isArray(b))invalid();
   const same=JSON.stringify(a)===JSON.stringify(b);
   lines.push(name+'  '+a.length+' / '+(cloud.has(k)?b.length:'—')+'  '+(!cloud.has(k)?tr('Yedekte yok','Not backed up'):same?tr('Aynı','Match'):tr('Farklı','Different')))
  }
  return lines.join('\n')
 }
 function mount(root){
  const add=(tag,text,p=root)=>{const n=document.createElement(tag);n.textContent=text;p.append(n);return n};
  root.querySelector('summary').textContent=tr('Hesap yedeği','Account backup');
  view={mode:add('b',''),local:add('p','')};
  const user=view.user=add('p','');user.style.overflowWrap='anywhere';
  const labelUser=()=>account().then(u=>user.textContent=own(u.id)?u.email||u.id:tr('Bu tarayıcı başka hesaba bağlı. Kendi tarayıcı profilini kullan.','Device backup tied to another account. Use a separate browser profile.')).catch(e=>user.textContent=e.message);
  root.ontoggle=()=>{if(root.open){display();labelUser()}};
  add('p',tr('Cihazdaki kayıtlar çıkıştan sonra da görünür. Paylaşılan cihazlarda ayrı tarayıcı profili kullan.','Local data stays visible after sign-out. Use separate browser profiles on shared devices.'));
  add('p',tr('Temel yedek çantanı, av günlüğünü ve tür seanslarını içerir. Kaydedilmiş konumlar da aktarılabilir.','Basic backup covers gear, journal and species logs, including any saved locations.'));
  const transfer=add('section','');transfer.id='transfer23';
  const heading=add('strong',tr('Mobil uygulamaya geçiş','Move to the app'),transfer);
  const totals=add('div','',transfer),info=add('small','',transfer);
  const actions=add('div','',transfer);
  function inspect(){
   totals.replaceChildren();
   try{
    const local=hp68Backup.snapshot(true);hp68Backup.normalize(local,true);
    for(const [key,label] of [[base[0],tr('Ekipman','Gear')],[base[1],tr('Günlük','Journal')],['hp4_v5_sessions',tr('Av','Trips')],['hp4_my_spots',tr('Özel mera','Private spots')]]){
     const cell=add('div','',totals);add('b',String(JSON.parse(local[key]||'[]').length),cell);add('small',label,cell)
    }
    const tracks=Object.keys(localStorage).filter(k=>/^hp22route_\d+$/.test(k)).length;
    info.textContent=tr('Bu cihaz · ','This device · ')+tracks+tr(' GPS rotası. Rotalar, kapaklar ve fotoğraflar yerel JSON dosyasında yok.',' GPS tracks. Local JSON excludes tracks, covers and photos.');
    if(get('hp4_v5_live')&&get('hp4_v5_live')!=='null')info.textContent+=tr(' Önce açık avı bitir.',' Finish the active trip first.')
   }catch{info.textContent=tr('Yerel kayıtlar okunamadı. Bu cihazı sıfırlama.','Cannot read local data. Do not reset this device.')}
  }
  transfer.addEventListener('click',inspect);
  root.addEventListener('toggle',()=>{if(root.open)inspect()});inspect();
  add('p',tr('1. Kişisel yedeğini indir. Dosya özel konum içerebilir.\n2. Hesabı ve kayıtları karşılaştır. Özel meralar için geniş yedeği ayrıca seç.\n3. Uygulamada aynı hesapla gir. Geri almadan önce tekrar karşılaştır.','1. Export your personal backup. It may include private locations.\n2. Compare accounts and records. Select extended backup for private spots.\n3. Sign in with the same account in the app. Compare before restoring.'),transfer);
  const shortcut=(label,go)=>{const b=add('button',label,actions);b.type='button';b.className='chip17';b.onclick=go};
  shortcut(tr('Yedeği indir','Export backup'),()=>{if(confirm(tr('Bu dosya özel konumlar içerebilir. Güvenli bir yere indirilsin mi?','This file may contain private locations. Save it somewhere safe?')))backupAll()});
  shortcut(tr('Hesabı karşılaştır','Compare account'),()=>{root.querySelector('#compare20').click();status.scrollIntoView({block:'center'})});
  function option(id,title,on=false){
   const label=add('label','');label.className='check15';
   const input=add('input','',label);input.type='checkbox';input.id=id;input.checked=on;
   add('span',title,label);return input
  }
  const more=option('more18',tr('Geniş yedek · Kişisel meralar, koordinatlar, saha notları, favoriler, av geçmişi, takımlar ve fiyatlar','Extended · Private spots, coordinates, field notes, favourites, history, kits and prices'),!!get(active)&&get(scope)==='more');
  const photos=option('photos18',tr('Bu işlemde mera ve ekipman fotoğraf önizlemelerini dahil et','Include spot and gear thumbnails this time'));
  const auto=view.auto=option('auto18',tr('Gönderince otomatik yüklemeyi aç · Fotoğraflar hariç','Enable automatic uploads after sending · Excludes photos'),!!get(active));
  add('small',tr('Seçimler gönderme ve geri yükleme için geçerli. Seçilmeyen eski ekler bulutta kalır. Fotoğraflarda yalnız eksik olanlar eklenir.','Choices apply to upload and restore. Earlier extras remain in the cloud. Only missing photos are added.'));
  const buttons=add('div','');buttons.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:8px;margin:12px 0';
  for(const [op,name] of [['check',tr('Karşılaştır','Compare')],['put',tr('Buluta gönder','Upload')],['fill',tr('Yalnız boş listeleri al','Fill empty lists only')],['get',tr('Buluttan al','Restore')],['merge',tr('Av geçmişlerini birleştir','Merge trip histories')],['download',tr('Bulut verilerini indir','Download cloud data')],['off',tr('Otomatiği kapat','Turn off auto')],['remove',tr('Bulut yedeğini sil','Delete cloud backup')]]){
   const btn=add('button',name,buttons);btn.className='v4btn';btn.type='button';btn.id=op==='check'?'compare20':op+'999';
   btn.onclick=async()=>{
    if(op==='off'){pause();auto.checked=false;display();status.textContent=label();return}
    if(lock)return;
    btn.disabled=true;
    try{await sync(op,{more:more.checked,photos:photos.checked,auto:auto.checked})}finally{btn.disabled=false}
   }
  }
  status.style.cssText='overflow-wrap:anywhere;white-space:pre-line';root.append(status);display()
 }
 return {mount,uid,status,storage}
};
