(()=>{
'use strict';
const db=window.hpPushClient,keys=['hp4_gear',JOURNAL_STORAGE_KEY,'hp4_v94_av_results'];
const snapshot=()=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]));
const normalize=p=>hp68Backup.normalize(Object.fromEntries(keys.map(k=>[k,p[k]??null])));
const uid=async()=>{const u=(await db?.auth.getSession())?.data?.session?.user;if(!u)throw Error('Topluluk üzerinden giriş yap.');return u.id};
const query=async q=>{const {data,error}=await q;if(error)throw Error('İşlem yapılamadı. Bağlantıyı, veri boyutunu ve eşitleme sürümünü kontrol et.');return data};
const fetchRow=id=>query(db.from('hp_sync999').select('*').eq('owner',id).maybeSingle());
const activeKey='hp10_sync_owner';
const storage=id=>'hp999_sync_'+id;
let busy=false;
async function sync(mode,msg){
 if(busy){if(mode==='auto')window.hpSync999();return}
 busy=true;
 try{
 const id=await uid(),remote=await fetchRow(id),local=snapshot(),rev=localStorage.getItem(storage(id));
 if(mode==='auto'&&(!rev||localStorage.getItem(activeKey)!==id))return;if(await uid()!==id)throw Error('Oturum değişti.');
 if(mode==='remove'){
  if(!remote){msg.textContent='Hesabında bulut yedeği yok.';return}
  if(!confirm('Hesabındaki çanta, av günlüğü ve tür seansları yedeği kalıcı olarak silinecek. Bu cihazdaki kayıtlar korunacak. Devam edilsin mi?'))return;
  if(await uid()!==id)throw Error('Oturum değişti.');
  clearTimeout(timer);
  localStorage.removeItem(activeKey);
  localStorage.removeItem(storage(id));
  const removed=await query(db.from('hp_sync999').delete().eq('owner',id).eq('rev',remote.rev).select('rev'));
  if(await uid()!==id)return;
  msg.textContent=removed?.length===1?'Bulut yedeği silindi. Bu cihazdaki kayıtlar korundu.':'Yedek değişti veya artık yok. Otomatik yükleme kapalı. Tekrar kontrol et.';
  return
 }
 if(mode==='get'){
 if(!remote)throw Error('Henüz eşitlenen kayıt yok.');
 if(!keys.every(k=>Object.hasOwn(remote.payload,k)))throw Error('Eksik yedek geri yüklenemedi.');const incoming=normalize(remote.payload);
 if(!confirm('Cihazdaki çanta, av günlüğü ve tür seansları buluttaki sürümle değişecek. Önce yerel kopyan indirilecek. Devam edilsin mi?'))return;
 if(await uid()!==id)throw Error('Oturum değişti.');
 hp68Backup.exportFile();hp68Backup.apply(incoming);localStorage.removeItem(activeKey);if(rev)localStorage.setItem(storage(id),remote.rev);location.reload();return
 }
 if(mode==='auto'&&(!rev||remote?.rev!==rev)){msg.textContent='Bulut başka cihazda değişti. Ayarlar’dan hangi sürümü kullanacağını seç.';return}
 if(mode==='put'&&!confirm('Bu cihazdaki çanta, av kayıtları ve kayıtlı konumlar hesabına yüklenir. Varsa bulut kopyasının yerini alır. Bu cihazda değişiklikler otomatik gönderilsin mi?'))return;
 if(await uid()!==id)throw Error('Oturum değişti.');
 if(mode==='auto'&&localStorage.getItem(activeKey)!==id)return;
 normalize(local);
 const next=crypto.randomUUID(),table=db.from('hp_sync999');
 const saved=await query((remote?table.update({payload:local,rev:next}).eq('owner',id).eq('rev',remote.rev):table.insert({owner:id,payload:local,rev:next})).select('rev').single());
 if(await uid()!==id)return;
 if(mode==='put')localStorage.setItem(activeKey,id);
 localStorage.setItem(storage(id),saved.rev);msg.textContent='Bulut güncel · '+new Date().toLocaleTimeString('tr')
 }catch(e){msg.textContent=e.message}finally{busy=false}
}
const status=document.createElement('p');status.setAttribute('role','status');
let timer;window.hpSync999=()=>{clearTimeout(timer);timer=setTimeout(async()=>{try{if(localStorage.getItem(storage(await uid())))await sync('auto',status)}catch{}},1300)};
db?.auth.onAuthStateChange((ev,session)=>{if(ev==='SIGNED_OUT'||(session&&localStorage.getItem(activeKey)!==session.user.id)){localStorage.removeItem(activeKey);clearTimeout(timer);status.textContent=''}});
const systemTheme=window.matchMedia('(prefers-color-scheme: dark)');
function theme(){const mode=localStorage.getItem('hp999theme');document.documentElement.classList.toggle('night999',mode==='dark'||(mode==='system'&&systemTheme.matches))}
window.hpThemeV10=theme;
systemTheme.addEventListener?.('change',theme);
theme();
settingsSections.set('account',()=>{const root=document.createElement('section');root.className='v4card tools999';
 root.innerHTML='<h3>Görünüm ve kişisel veriler</h3><button class="v4btn" id="theme999"></button><details><summary>Tür koleksiyonu ve aylık rozetler</summary>'+hp999.book()+'</details><details><summary>Çanta ve av günlüğü eşitleme</summary><p>Bu cihazdaki kayıtlar ortak kullanılabilir. Yalnızca kendi verilerini gönder. Bir cihazdan diğerine geçerken önce bulut kopyasını al. Sürümler otomatik birleştirilmez. Çıkış yapmak veya buluttan almak otomatik yüklemeyi durdurur.</p><button class="v4btn" id="put999">Buluta gönder ve otomatik yükle</button> <button class="v4btn" id="get999">Buluttan al</button> <button class="v4btn" id="off999">Otomatik yüklemeyi kapat</button> <button type="button" class="v4btn" id="remove999">Bulut yedeğini sil</button></details><button id="copy999" class="v4btn">Yerel verilerimi indir</button><details><summary>Hesabı sil</summary><p>Hesap ve ona bağlı sunucu kayıtları kalıcı silinir. Cihazdaki yerel kayıtlar korunur. Yönetici hesabı korunur.</p><form><label>Mevcut şifre<input type="password" autocomplete="current-password" required></label><label>HESABIMI SİL yaz<input required autocomplete="off"></label><button class="v4btn">Hesabımı kalıcı sil</button></form></details>';
 mod.prepend(root);root.append(status);
 const b=root.querySelector('#theme999'),label=()=>b.textContent=document.documentElement.classList.contains('night999')?'Açık temaya geç':'Koyu temaya geç';label();
 b.onclick=()=>{localStorage.setItem('hp999theme',localStorage.getItem('hp999theme')==='dark'?'light':'dark');theme();label()};
 for(const k of ['get','put','remove'])root.querySelector('#'+k+'999').onclick=()=>sync(k,status);
 root.querySelector('#off999').onclick=async()=>{try{localStorage.removeItem(activeKey);localStorage.removeItem(storage(await uid()));status.textContent='Otomatik yükleme kapalı.'}catch(e){status.textContent=e.message}};
 root.querySelector('#copy999').onclick=backupAll;
 root.querySelector('form').onsubmit=async e=>{
 e.preventDefault();const f=e.target;
 if(f.elements[1].value!=='HESABIMI SİL'||!confirm('Sunucudaki hesabın kalıcı olarak silinsin mi?'))return;
 try{const id=await uid();const {data,error}=await db.functions.invoke('hp-close999',{body:{password:f.elements[0].value,confirm:f.elements[1].value}});
 if(error||!data?.ok)throw Error('Silme tamamlanamadı. Şifreni ve hesap yetkini kontrol et.');
 localStorage.removeItem(storage(id));await db.auth.signOut({scope:'local'});location.reload()
 }catch(err){status.textContent=err.message}finally{f.reset()}}
});
})();
