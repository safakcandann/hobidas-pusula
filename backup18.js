/* Account backups. Keep the three V17 fields at the top level. */
window.HPBackup18=function(db){
 'use strict';
 const base=['hp4_gear',JOURNAL_STORAGE_KEY,'hp4_v94_av_results'];
 const active='hp10_sync_owner',owner='hp18_device_owner',scope='hp18_auto_scope',storage=id=>'hp999_sync_'+id;
 const get=k=>localStorage.getItem(k),set=(k,v)=>localStorage.setItem(k,v),del=k=>localStorage.removeItem(k);
 const tr=(a,b)=>document.documentElement.lang==='en'?b:a;
 const status=document.createElement('p');status.setAttribute('role','status');
 let pending=false,lock=false,timer,epoch=0,view,lastUser;
 const error=(a,b)=>{throw Error(tr(a,b))};
 const account=async()=>{
  const u=(await db?.auth.getSession())?.data?.session?.user;
  if(!u?.id)error('Önce Topluluk üzerinden giriş yap.','Sign in from Community first.');
  return u
 };
 const uid=async()=>(await account()).id;
 function pause(){
  clearTimeout(timer);epoch++;pending=false;del(active);del(scope)
 }
 window.hpPause18=pause;
 const own=id=>!(get(owner)||get(active))||(get(owner)||get(active))===id;
 const required=(id,stamp)=>{
  if(stamp!==epoch||!own(id))error('Oturum değişti veya bu cihazın yedeği başka hesaba bağlı.','Session changed or this device backs up to a different account.')
 };
 const query=async q=>{
  const result=await q;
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
 const label=()=>get(active)?tr('Otomatik yükleme açık','Automatic upload on')+' · '+(get(scope)==='more'?tr('Geniş','Extended'):tr('Temel','Basic')):tr('Otomatik yükleme kapalı','Automatic upload off');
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
 async function sync(mode,options={}){
  const auto=mode==='auto',stamp=epoch;
  if(lock){if(auto)pending=true;return}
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
   const details=describe(remote),header=name+'\n'+tr('Bulut · ','Cloud · ')+details+'\n';
   if(mode==='check'){
    status.textContent=header+(remote?(remote.rev===rev?tr('Bulut sürümü aynı. Yerel içerik farklı olabilir.','Same cloud revision. Local contents may differ.'):tr('Bulut sürümü farklı. Geri yüklemeden önce cihaz yedeğini indir.','Different cloud revision. Export your device data before restoring.')):'');return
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
   if(auto&&unchanged)return;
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
   const saved=await query((remote?table.update({payload,rev:next}).eq('owner',id).eq('rev',remote.rev):table.insert({owner:id,payload,rev:next})).select('rev').single());
   await guard();if(saved?.rev!==next)invalid();
   set(owner,id);set(storage(id),next);
   if(!auto){
    if(options.auto){set(scope,extended?'more':'basic');set(active,id)}else pause()
   }
   status.textContent=tr('Son yükleme · ','Last upload · ')+new Date().toLocaleString(tr('tr-TR','en-GB'))
  }catch(e){if(auto&&epoch===stamp)pause();status.textContent=e.message}
  finally{lock=false;display();if(pending){pending=false;window.hpSync999()}}
 }
 window.hpSync999=k=>{
  if(!get(active))return;
  if(k&&!['gear','v94_av_results'].includes(k)&&(get(scope)!=='more'||!hp68Backup.tracked(k)))return;
  clearTimeout(timer);timer=setTimeout(()=>sync('auto'),1500)
 };
 db?.auth.onAuthStateChange((event,session)=>{
  const id=session?.user?.id;
  if(event==='SIGNED_OUT'||(lastUser&&id!==lastUser)||(id&&get(active)&&get(active)!==id)){
   if(get(active)&&!get(owner))set(owner,get(active));
   pause();status.textContent=''
  }
  lastUser=id;display();if(view?.user)view.user.textContent=id?(own(id)?session.user.email||id:tr('Bu cihaz başka hesaba bağlı.','Backup tied to another account.')):''
 });
 window.addEventListener('storage',e=>{
  if([owner,active,scope].includes(e.key)){epoch++;clearTimeout(timer);display()}
 });
 function mount(root){
  const add=(tag,text,p=root)=>{const n=document.createElement(tag);n.textContent=text;p.append(n);return n};
  root.querySelector('summary').textContent=tr('Hesap yedeği','Account backup');
  view={mode:add('b',''),local:add('p','')};
  const user=view.user=add('p','');user.style.overflowWrap='anywhere';
  const labelUser=()=>account().then(u=>user.textContent=own(u.id)?u.email||u.id:tr('Bu tarayıcı başka hesaba bağlı. Kendi tarayıcı profilini kullan.','Device backup tied to another account. Use a separate browser profile.')).catch(e=>user.textContent=e.message);
  root.ontoggle=()=>{if(root.open){display();labelUser()}};
  add('p',tr('Cihazdaki kayıtlar çıkıştan sonra da görünür. Paylaşılan cihazlarda ayrı tarayıcı profili kullan.','Local data stays visible after sign-out. Use separate browser profiles on shared devices.'));
  add('p',tr('Temel yedek çantanı, av günlüğünü ve tür seanslarını içerir. Kaydedilmiş konumlar da aktarılabilir.','Basic backup covers gear, journal and species logs, including any saved locations.'));
  function option(id,title,on=false){
   const label=add('label','');label.className='check15';
   const input=add('input','',label);input.type='checkbox';input.id=id;input.checked=on;
   add('span',title,label);return input
  }
  const more=option('more18',tr('Geniş yedek · Kişisel meralar, koordinatlar, saha notları, favoriler, av geçmişi, takımlar ve fiyatlar','Extended · Private spots, coordinates, field notes, favourites, history, kits and prices'),!!get(active)&&get(scope)==='more');
  const photos=option('photos18',tr('Bu işlemde mera ve ekipman fotoğraf önizlemelerini dahil et','Include spot and gear thumbnails this time'));
  const auto=option('auto18',tr('Gönderince otomatik yüklemeyi aç · Fotoğraflar hariç','Enable automatic uploads after sending · Excludes photos'),!!get(active));
  add('small',tr('Seçimler gönderme ve geri yükleme için geçerli. Seçilmeyen eski ekler bulutta kalır. Fotoğraflarda yalnız eksik olanlar eklenir.','Choices apply to upload and restore. Earlier extras remain in the cloud. Only missing photos are added.'));
  const buttons=add('div','');buttons.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:8px;margin:12px 0';
  for(const [op,name] of [['check',tr('Karşılaştır','Compare')],['put',tr('Buluta gönder','Upload')],['get',tr('Buluttan al','Restore')],['off',tr('Otomatiği kapat','Turn off auto')],['remove',tr('Bulut yedeğini sil','Delete cloud backup')]]){
   const btn=add('button',name,buttons);btn.className='v4btn';btn.type='button';btn.id=op+'999';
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
