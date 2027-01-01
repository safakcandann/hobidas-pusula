(()=>{'use strict';
const db=window.hpPushClient;if(!db)return;
const $=id=>document.getElementById(id),E=x=>escapeHtml(String(x??'')),P='hp_public_',photoOk=x=>typeof x==='string'&&x.length<=350000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x),money=x=>new Intl.NumberFormat('tr-TR',{style:'currency',currency:'TRY'}).format(x),conditions={new:'Sıfır',like_new:'Sıfır ayarında',good:'İyi',used:'Kullanılmış'};
let friendsOnly=false,user=null,me=null,legacy=false,accountReady=false,tab='posts',epoch=0,req=0,viewLegacy=false,people=new Map(),oldPeople=new Map(),feedLimit=50;
const query=async q=>{
 if(q?.method==='POST'||q?.method==='PATCH')window.HPStore.screen(q.body);
 const {data,error}=await q;if(error)throw error;return data};
const table=n=>db.from(P+n),valid=()=>!!user&&!!me,auth=()=>user?.id;
const legacyTable=k=>db.from(k==='posts'?'hp_posts':'hp_market_listings');
const merge=(old,latest)=>[...old.map(x=>({...x,owner:x.owner||x.author,legacy:true})),...latest].sort((a,b)=>(Date.parse(b.created_at)||0)-(Date.parse(a.created_at)||0)||String(a.id).localeCompare(String(b.id)));
async function legacyProfiles(){if(!legacy)return;const stamp=epoch;const [m,a]=await Promise.all([query(db.from('hp_members').select('id,name')),query(db.from('hp_member_avatars').select('owner,photo'))]);if(stamp!==epoch)return;oldPeople=new Map(m.map(x=>[x.id,{owner:x.id,name:x.name,photo:a.find(v=>v.owner===x.id)?.photo||null,bag:[]}]))}
async function oldRows(k,id,ids){if(!legacy)return [];let q=legacyTable(k).select('*').order('created_at',{ascending:false}).limit(id?50:feedLimit);if(ids)q=q.in("author",ids);if(id)q=q.eq(k==='posts'?'author':'owner',id);return query(q)}
const button=(label,fn,cls='pub-btn')=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.onclick=fn;return b};
function avatar(p){return `<span class="pub-avatar">${photoOk(p?.photo)?`<img alt="" src="${p.photo}">`:E((p?.name||'H').slice(0,1).toLocaleUpperCase('tr'))}</span>`}
function person(id){const p=people.get(id)||oldPeople.get(id);const b=button('',()=>profile(id),'pub-person');b.innerHTML=avatar(p)+`<b>${E(p?.name||'Hobidaş')}</b>`;return b}
const d=document.createElement('dialog');d.className='pub-dialog';d.setAttribute('aria-labelledby','hpPubDialogTitle');d.innerHTML='<div class="pub-head"><h2 id="hpPubDialogTitle"></h2><button type="button" class="pub-close" aria-label="Kapat" autofocus>×</button></div><div class="pub-body"></div><p class="pub-status" role="status"></p>';document.body.append(d);d.querySelector('.pub-head button').onclick=()=>d.close();const body=d.querySelector('.pub-body');let dialogSeq=0;function modal(title){endView();++dialogSeq;d.querySelector('h2').textContent=title;body.replaceChildren();body.scrollTop=0;status('');if(!d.open)d.showModal();d.querySelector('.pub-close').focus({preventScroll:true});return body}function status(v){d.querySelector('.pub-status').textContent=v||''}function error(e){status(e?.message||'İşlem tamamlanamadı. Tekrar dene.')}
function gate(){if(!user){account();return false}if(!accountReady){alert('Hesap bilgileri yükleniyor. Tekrar dene.');return false}if(!me){setupProfile();return false}return true}
// Legacy accounts retain their existing private profile. Create the public identity only
// when the user explicitly elects to participate in the public community.
const publicIdentityNotice='İlk açık işleminde mevcut profil adın ve fotoğrafın tüm kayıtlı hobidaşlara görünür. Çantandaki ürünlerden yalnızca seçtiklerin paylaşılır.';
async function ensurePublicProfile(){if(!user)return false;if(!me){setupProfile();return false}return true}
async function action(b,fn){const stamp=epoch;b.disabled=true;try{await fn()}catch(e){if(stamp===epoch)error(e)}finally{b.disabled=false}}
async function compress(file,small=false){if(!file?.size)return null;if(file.size>20e6)throw Error('Fotoğraf 20 MB altında olmalı.');const url=URL.createObjectURL(file);try{const im=new Image();im.src=url;await im.decode();const c=document.createElement('canvas'),s=Math.min(1,(small?256:900)/Math.max(im.naturalWidth,im.naturalHeight));c.width=Math.max(1,Math.round(im.naturalWidth*s));c.height=Math.max(1,Math.round(im.naturalHeight*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);for(let q=small?.72:.81;q>=.15;q-=.1){const x=c.toDataURL('image/jpeg',q);if(x.length<=(small?100000:350000))return x}throw Error('Fotoğraf sıkıştırılamadı.')}finally{URL.revokeObjectURL(url)}}
function account(register=false,welcome=false,email=''){const r=modal(welcome?'Hobidaş Pusulam':register?'Kayıt ol':'Giriş yap');r.innerHTML=`<p>Hobidaş Pusulam herkese açık. Gönderi, yorum ve ilan için hesabına giriş yap.</p><form><label>E-posta<input name="email" type="email" required autocomplete="email"></label><label>Parola<input name="password" type="password" minlength="${register?10:1}" required autocomplete="${register?'new-password':'current-password'}"></label>${register?'<p class="hp-legal-note">Hesap oluşturmadan önce <a href="gizlilik.html" target="_blank" rel="noopener">Gizlilik ve KVKK aydınlatma metnini</a> okuyabilirsin.</p>':''}<button type="submit" class="pub-primary">${register?'Hesap oluştur':'Giriş yap'}</button></form>`;accountHeader(r,register,welcome,email);if(!register){r.append(button('Parolamı unuttum',()=>resetPassword()));window.HP19?.login(r,db)}const f=r.querySelector('form');
 if(register)f.querySelector('button').before(window.HPStore.agreement());
 f.onsubmit=e=>{e.preventDefault();if(!f.reportValidity())return;const v=new FormData(f),b=f.querySelector('button');action(b,async()=>{const email=String(v.get('email')).trim(),password=String(v.get('password'));if(register){const data=await query(db.auth.signUp({email,password,options:{data:{terms_version:window.HPStore.terms,age_16_confirmed:true},emailRedirectTo:'https://safakcandann.github.io/hobidas-pusula/'}}));if(!data?.session)status('Doğrulama e-postası gönderildiyse bağlantıyı açıp giriş yap.');}else await query(db.auth.signInWithPassword({email,password}));})}}
function resetPassword(){const r=modal('Parola sıfırla');r.innerHTML='<form><label>E-posta<input name="email" type="email" required></label><button class="pub-primary">Bağlantı iste</button></form>';r.querySelector('form').onsubmit=e=>{e.preventDefault();const f=e.target;action(f.querySelector('button'),async()=>{await query(db.auth.resetPasswordForEmail(new FormData(f).get('email'),{redirectTo:'https://safakcandann.github.io/hobidas-pusula/'}));status('Hesap varsa sıfırlama bağlantısı gönderilir.')})}}
function recovery(){const r=modal('Yeni parola');r.innerHTML='<form><label>Yeni parola<input name="password" type="password" minlength="10" required autocomplete="new-password"></label><button class="pub-primary">Kaydet</button></form>';r.querySelector('form').onsubmit=e=>{e.preventDefault();const f=e.target;action(f.querySelector('button'),async()=>{await query(db.auth.updateUser({password:new FormData(f).get('password')}));d.close()})}}
function setupProfile(){if(!user)return account();const uid=auth(),r=modal(me?'Profili düzenle':'Hobidaş profilini oluştur');r.innerHTML=`<p>Adın, seçtiğin fotoğrafın ve açıkça paylaştığın içerikler kayıtlı tüm kullanıcılara görünür. Herkese açık gönderiler tüm üyelere, arkadaş gönderileri yalnızca arkadaşlarına görünür. Kaydettiğinde mevcut profil adın ve seçtiğin fotoğraf genel profilinde kullanılır.</p><form><label>Görünen ad<input name="name" required minlength="2" maxlength="60" value="${E(me?.name||oldPeople.get(uid)?.name||'')}"></label><label>Profil fotoğrafı (isteğe bağlı)<input name="photo" type="file" accept="image/*"></label><label class="pub-check"><input name="remove" type="checkbox"> Mevcut fotoğrafı kaldır</label><label class="pub-check"><input type="checkbox" required> Profilimin tüm kayıtlı kullanıcılara görünmesini kabul ediyorum.</label><button class="pub-primary">Kaydet</button></form>`;r.querySelector('form').onsubmit=e=>{e.preventDefault();const f=e.target,v=new FormData(f);action(f.querySelector('button'),async()=>{let photo=v.get('remove')?null:(me?.photo??oldPeople.get(uid)?.photo??null);if(v.get('photo')?.size)photo=await compress(v.get('photo'),true);if(auth()!==uid)return;me=await query(table('profiles').upsert({owner:uid,name:String(v.get('name')).trim(),photo}).select('owner,name,photo,bag').single());people.set(uid,me);oldPeople.set(uid,me);paintHeader();d.close();renderPublic()})}}
function paintHeader(){
 const slot=$('hp54profileSlot');if(!slot)return;
 let b=$('hpPubLaunch');if(!b){b=button('',()=>user?profile(auth()):account(),'pub-launch');b.id='hpPubLaunch';slot.append(b)}
 const hello=$('greet95'),first=(me?.name||'').trim().split(/\s+/)[0];
 if(hello){hello.dataset.first=first;hello.closest('.coast95')?.querySelector('small')?.replaceChildren(first?('HOBİDAŞ  /  '+first):'HOBİDAŞ  /  KIYI DEFTERİ')}
 b.innerHTML=(me||oldPeople.get(auth()))?avatar(me||oldPeople.get(auth())):'<svg class="glyph11" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21Q4 14 12 14T20 21"/></svg>';
 b.setAttribute('aria-label',user?'Profilim':'Giriş yap veya hesap oluştur');
 delete b.dataset.unread;
 for(const [id,title,icon,fn] of [['alert96','Bildirimler','fa-bell',alerts96],['mail96','Mesajlar','fa-comment-dots',inbox96]]){
   let shortcut=$(id);
   if(!shortcut){shortcut=button('',fn,'nav11-shortcut');shortcut.id=id;shortcut.innerHTML=glyph12(id==='mail96'?'chat':'bell');shortcut.title=title;slot.insertBefore(shortcut,b)}
   shortcut.hidden=!user;
   if(!me){delete shortcut.dataset.unread;shortcut.setAttribute('aria-label',title)}
   else if(!shortcut.hasAttribute('aria-label'))shortcut.setAttribute('aria-label',title);
 }
}
async function profile(id){if(!user)return account();const r=modal('Hobidaş profili'),s=dialogSeq;r.textContent='Profil yükleniyor…';try{let [p,posts,sales,oldPosts,oldSales,oldBag]=await Promise.all([query(table('profiles').select('owner,name,photo,bag').eq('owner',id).maybeSingle()),query(table('posts').select('*').eq('owner',id).order('created_at',{ascending:false}).limit(50)),query(table('listings').select('*').eq('owner',id).order('created_at',{ascending:false}).limit(50)),oldRows('posts',id),oldRows('listings',id),legacy?query(db.from('hp_shared_bags').select('items').eq('owner',id).maybeSingle()):null]);if(s!==dialogSeq||!d.open)return;const publicProfile=!!p;p=p||oldPeople.get(id);if(!p){if(id===auth())return setupProfile();throw Error('Profil bulunamadı.')}posts=merge(oldPosts,posts);sales=merge(oldSales,sales);const privateBag=oldBag?.items||[];if(publicProfile)people.set(id,p);r.innerHTML=`<div class="pub-profile">${avatar(p)}<h3>${E(p.name)}</h3><small>${posts.length} gönderi · ${p.bag.length+privateBag.length} ekipman · ${sales.length} ilan</small></div>`;if(id===auth()){
 window.HP221?.profile(r,id);window.HP19?.linked(r,db,id);window.HP17?.cover(r,id);const own=window.HP15?.monthly(state.journalEntries,localNow().slice(0,7));
 if(own?.rows.length){const local=el96('details','fold15',r);line(local,'Bu ay · Yalnızca cihazımda','summary');line(local,own.rows.length+' av · '+own.n+' balık · '+own.lure,'p')}
 const medals=button('Av rozetlerim',()=>{let pane=r.querySelector('.medals16');if(pane)return pane.remove();pane=el96('section','medals16',r);pane.innerHTML=window.hp999.book();medals.after(pane)});r.append(medals);const controls=document.createElement('div');controls.className='pub-tools pub-profile-controls';controls.append(button(publicProfile?'Profili düzenle':'Profil oluştur',setupProfile));controls.append(button('Çantamı paylaş',()=>{if(gate())bagEdit(p)}),button('Yenile',()=>profile(id)),button('Çıkış',async()=>{if(confirm('Çıkış yapılsın mı?')){await window.hpPushBeforeLogout?.();await db.auth.signOut();d.close()}}));if(legacy)controls.append(button('Mevcut profil ve hesap ayarları',()=>{d.close();document.querySelector('.hp-profile-launch:not(.pub-launch)')?.click()}));if(publicProfile)controls.append(button('Genel profilimi kaldır',async()=>{if(!confirm('Genel profilin, açık gönderilerin, ilanların ve yorumların silinir. Önceki kayıtlar ve giriş hesabın kalır. Emin misin?'))return;try{await query(table('profiles').delete().eq('owner',id));me=null;people.delete(id);d.close();paintHeader();renderPublic()}catch(e){error(e)}}));r.append(controls)}const nav=document.createElement('div');nav.className='pub-profile-tabs';nav.setAttribute('aria-label','Profil bölümleri');const pane=document.createElement('div');pane.className='pub-profile-pane';function switchPane(k){for(const b of nav.children){const on=b.dataset.pane===k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))}pane.replaceChildren();if(k==='bag'){for(const g of [...p.bag,...privateBag.map(x=>({...x,private:true}))]){const row=document.createElement('p');row.className='pub-bag-row';row.textContent=`${String(g.name||'Ekipman').slice(0,150)} · ${Number(g.qty)||1} adet${g.private?' · Paylaşılan ekipman':''}`;pane.append(row)}if(!p.bag.length&&!privateBag.length)pane.textContent='Henüz çanta paylaşılmamış.'}else{const rows=k==='posts'?posts:sales;for(const x of rows)pane.append(card(x,k));if(!rows.length)pane.textContent='Henüz kayıt yok.'}}for(const [k,t] of [['posts','Gönderiler'],['bag','Çanta'],['listings','İlanlar']]){const b=button(t,()=>switchPane(k));b.dataset.pane=k;nav.append(b)}r.append(nav,pane);switchPane('posts');if(publicProfile)relationships(id,r,s).catch(e=>{if(s===dialogSeq)error(e)})}catch(e){if(s===dialogSeq)error(e)}}
function bagEdit(p){const r=modal('Çantamı paylaş'),uid=auth();let rows=[];try{rows=read('gear',[]).map(g=>({name:String(g.name||'').trim().slice(0,150),category:String(g.category||g.type||'other').slice(0,32),qty:Math.max(1,Math.min(9999,Math.floor(Number(g.qty)||1)))})).filter(g=>g.name).slice(0,200)}catch{}r.innerHTML=`<p>Sadece seçtiğin ekipmanların adları, kategorileri ve adetleri herkese görünür. Kişisel not ve mera paylaşılmaz.</p><form>${rows.map((g,i)=>`<label class="pub-check"><input name="item" value="${i}" type="checkbox">${E(g.name)} · ${g.qty} adet</label>`).join('')}<button class="pub-primary">Seçilenleri paylaş</button></form>`;const f=r.querySelector('form');f.onsubmit=e=>{e.preventDefault();const chosen=new FormData(f).getAll('item').map(i=>rows[Number(i)]).filter(Boolean);action(f.querySelector('button'),async()=>{if(!confirm('Seçilen ekipmanlar tüm kayıtlı kullanıcılara gösterilsin mi?'+(!me&&legacy?' '+publicIdentityNotice:''))||auth()!==uid)return;if(!await ensurePublicProfile(true))return;await query(table('profiles').update({bag:chosen}).eq('owner',uid));await profile(uid)})};r.append(button('Çanta paylaşımını kaldır',async()=>{if(auth()===uid&&confirm('Paylaşım kaldırılsın mı?'))try{if(!me){await profile(uid);return}await query(table('profiles').update({bag:[]}).eq('owner',uid));await profile(uid)}catch(e){error(e)}}))}
async function search(dm=false){if(!user)return account();const r=modal(dm===true?'Yeni mesaj':'Hobidaş ara');r.innerHTML='<label>İsim<input type="search" placeholder="Hobidaş adı" maxlength="60"></label><div class="pub-results"></div>';const input=r.querySelector('input'),out=r.querySelector('.pub-results');
 if(dm!==true){const quick=document.createElement('div');quick.className='quick10 nav11-people';quick.append(button('Arkadaş istekleri',friendsPanel),button('Arkadaş akışı',()=>{d.close();document.querySelector('[data-hpnav="COMMUNITY"]')?.click();friendsOnly=true;tab='posts';feedLimit=50;renderPublic()}));r.prepend(quick)}
 let seq=0;async function find(){const s=++seq,ds=dialogSeq,q=input.value.trim().replace(/[%_\\]/g,'');try{let a=table('profiles').select('owner,name,photo').order('name').limit(50);if(q)a=a.ilike('name','%'+q+'%');const fresh=await query(a);const rows=[...new Map([...Array.from(oldPeople.values()).filter(p=>!q||p.name.toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr'))),...fresh].map(p=>[p.owner,p])).values()];if(s!==seq||ds!==dialogSeq)return;out.replaceChildren();for(const p of rows){if(fresh.some(x=>x.owner===p.owner))people.set(p.owner,p);if(p.owner===auth()||!fresh.some(x=>x.owner===p.owner))continue;out.append(mini96(p.owner,dm===true?'Mesaj gönder':'Profili aç',()=>dm===true?chat96(p.owner):profile(p.owner)))}if(!out.childElementCount)out.textContent='Hobidaş bulunamadı.'}catch(e){if(s===seq)error(e)}}let timer;input.oninput=()=>{clearTimeout(timer);timer=setTimeout(find,250)};await find();input.focus()}
async function peopleFor(ids){
 const stamp=epoch,unknown=[...new Set(ids)].filter(id=>!people.has(id));
 for(let i=0;i<unknown.length && stamp===epoch;i+=75){
  const found=await query(table('profiles').select('owner,name,photo').in('owner',unknown.slice(i,i+75)));
  if(stamp===epoch)for(const p of found)people.set(p.owner,p)
 }
}
function savedKey(){return 'saved99_'+auth()}
function saved99(){const v=read(savedKey(),[]);return Array.isArray(v)?v:[]}
function saveButton99(x){
 const key=(x.legacy?'old:':'new:')+x.id;
 const b=button('',()=>{const items=saved99(),on=items.includes(key);if(write(savedKey(),on?items.filter(i=>i!==key):[key,...items]))paint()},'pub-btn save99');
 function paint(){const on=saved99().includes(key);b.textContent=on?'Kaydedildi':'Kaydet';b.setAttribute('aria-pressed',String(on))}
 paint();return b
}
async function openSaved99(){
 const root=modal('Kaydedilenler'),s=dialogSeq,items=saved99();line(root,'Bu cihazda kaydettiğin, hâlâ erişebildiğin gönderiler.','small');
 try{
 const fetchRows=async(old)=>{const ids=items.filter(k=>k.startsWith(old?'old:':'new:')).map(k=>k.slice(4));let out=[];
 for(let i=0;i<ids.length;i+=25)out.push(...await query((old?legacyTable('posts'):table('posts')).select('*').in('id',ids.slice(i,i+25))));return out};
 const rows=merge(...await Promise.all([fetchRows(true),fetchRows(false)]));await peopleFor(rows.map(x=>x.owner));if(!active96(s))return;
 if(!rows.length)line(root,'Akışta Kaydet seçeneğine dokun.');for(const x of rows)root.append(card(x,'posts'))
 }catch(e){if(active96(s))error(e)}
}
window.hpRoom99=id=>{
 if(!gate())return;
 const r=modal('Etkinlik sohbeti'),s=dialogSeq;
 line(r,'Etkinliği görebilen tüm üyeler okuyabilir. Son 50 mesaj gösterilir.','small');
 const form=el96('form','',r);
 form.innerHTML='<input aria-label="Etkinlik mesajı" required maxlength="500" placeholder="Buluşma hakkında yaz"><button class="pub-primary">Gönder</button>';
 const list=el96('section','',r);let version=0;
 async function refresh(){
 const v=++version;
 const rows=await query(table('eventchat').select('*').eq('event',id).order('created_at',{ascending:false}).limit(50));await peopleFor(rows.map(x=>x.owner));
 if(!active96(s)||v!==version)return;list.replaceChildren();
 if(!rows.length)line(list,'Henüz mesaj yok.');
 for(const m of rows){const item=el96('article','choice971',list);item.append(person(m.owner));line(item,m.body);line(item,hp61Date(m.created_at),'small');if(m.owner===auth())item.append(task('Sil',async()=>{if(confirm('Kendi mesajını silmek istiyor musun?')){await query(table('eventchat').delete().eq('id',m.id));await refresh()}}))}
 }
 form.onsubmit=e=>{e.preventDefault();const val=form.elements[0].value.trim();if(!val||form.elements[1].disabled)return;action(form.elements[1],async()=>{if(!await ensurePublicProfile()||!active96(s))return;await query(table('eventchat').insert({event:id,body:val}));form.reset();await refresh()})};
 r.insertBefore(task('Mesajları yenile',refresh),list);refresh().catch(e=>{if(active96(s))error(e)})
};

function viewer14(src,done){
 const pop=el96('dialog','zoom14',document.body);pop.setAttribute('aria-label','Tam ekran fotoğraf');
 const frame=el96('div','frame14',pop),im=el96('img','',frame);im.src=src;im.alt='Fotoğraf';
 const zoom=button('2×',()=>{const on=frame.classList.toggle('large14');zoom.textContent=on?'1×':'2×';frame.scrollTo((frame.scrollWidth-frame.clientWidth)/2,(frame.scrollHeight-frame.clientHeight)/2)});
 const close=button('Kapat',()=>pop.close());
 pop.append(zoom,close);im.ondblclick=()=>zoom.click();pop.onclick=e=>{if(e.target===frame)pop.close()};
 pop.onclose=()=>{pop.remove();done?.()};pop.showModal();close.focus()
}
function expand14(im){
 im.tabIndex=0;im.setAttribute('role','button');im.setAttribute('aria-label','Fotoğrafı tam ekran aç');im.style.cursor='zoom-in';
 let timer;im.onclick=()=>{if(!im.closest('.pub-card'))return viewer14(im.src);clearTimeout(timer);timer=setTimeout(()=>viewer14(im.src),310)};im.addEventListener('dblclick',()=>clearTimeout(timer));im.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();im.click()}}
}
function places14(){return SPOTS_DB.filter(p=>p.id&&!p.personal&&!p.custom&&p.name&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&p.lat>=35&&p.lat<=43&&p.lon>=25&&p.lon<=46)}
function choose14(choose){
 const pop=el96('dialog','picker14',document.body);pop.setAttribute('aria-label','Mera konumu seç');
 const head=el96('div','head14',pop);line(head,'Mera konumu','strong');head.append(button('Kapat',()=>pop.close()));
 line(pop,'Yalnızca listedeki nokta paylaşılır. Telefonunun konumu eklenmez.','small');
 const search=el96('input','',pop);search.type='search';search.placeholder='İl veya mera ara';search.setAttribute('aria-label',search.placeholder);
 const list=el96('div','list14',pop),all=places14(),current=spot();
 if(current)all.sort((a,b)=>Number(b.id===current.id)-Number(a.id===current.id));
 const norm=v=>String(v).toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/\p{M}/gu,'');
 function draw(){
 const q=norm(search.value.trim()),rows=all.filter(p=>norm([p.name,p.city,p.province,p.region,p.zone95].join(' ')).includes(q));
 list.replaceChildren();list.scrollTop=0;let i=0;
 function more(){const end=Math.min(i+36,rows.length);
 for(;i<end;i++){const p=rows[i],b=button(p.name,()=>{pop.close();pop.remove();choose(p)});
 line(b,(p.id===current?.id?'Seçili mera · ':'')+p.lat.toFixed(5)+', '+p.lon.toFixed(5),'small');list.append(b)}
 if(i<rows.length){const next=button('Daha fazla göster',()=>{next.remove();more()});list.append(next)}}
 more();if(!rows.length)line(list,'Eşleşen mera yok.')
 }
 search.oninput=draw;pop.onclose=()=>pop.remove();draw();pop.showModal();search.focus()
}
const url14=p=>'https://www.google.com/maps?q='+p.lat.toFixed(5)+','+p.lon.toFixed(5);
const tag14=p=>'Mera · '+p.name+'\n'+url14(p);
function split14(body){
 const raw=String(body||'');if(!raw.includes('https://www.google.com/maps?q='))return [raw,null];
 const p=places14().find(p=>raw===tag14(p)||raw.endsWith('\n'+tag14(p)));
 return p?[raw.slice(0,-tag14(p).length).trimEnd(),p]:[raw,null]
}
function place14(parent,p,remove){
 const panel=el96('div','place14',parent);
 const desc=el96('div','',panel);line(desc,p.name,'strong');line(desc,p.lat.toFixed(5)+', '+p.lon.toFixed(5),'small');
 if(remove)panel.append(button('Kaldır',remove));
 else{
 panel.append(button('Merayı aç',()=>{if(d.open)d.close();showPage('PUSULA');selectSpotById(p.id)}));
 const a=el96('a','',panel);a.href=url14(p);a.target='_blank';a.rel='noopener noreferrer';a.textContent='Harita ↗'
 }
}
function content14(parent,text){const [body,p]=split14(text);if(body)HP222.links(line(parent,''),body,profile);if(p)place14(parent,p)}
function post14(f,area,body,initial=null){
 HP222.mentions(body,pick222);const wrap=document.createElement('div');wrap.className='post14';area.parentElement.after(wrap);
 const card=el96('div','',wrap);
 function set(p){card.replaceChildren();f.pin14=p;body.required=!p;body.maxLength=4000-(p?tag14(p).length+1:0);
 if(p){area.value=p.name;place14(card,p,()=>{if(area.value===p.name)area.value='';set(null)})}}
 area.addEventListener('input',()=>{if(f.pin14)set(null)});
 wrap.prepend(button('Mera konumu ekle',()=>choose14(set)));set(initial)
}
function with14(f,body,max){if(f.encode222)body=f.encode222(body);const v=[body.trim(),f.pin14?tag14(f.pin14):''].filter(Boolean).join('\n');
 if(v.length>max)throw Error('Konuma yer açmak için metni kısalt.');return v}

function pick222(done,initial=''){
 const stamp=epoch,dlg=el96('dialog','picker14 pick222',document.body);
 const tr=(a,b)=>document.documentElement.lang==='en'?b:a;
 dlg.setAttribute('aria-label',tr('Kişi etiketle','Tag someone'));
 const head=el96('div','head14',dlg);line(head,tr('Kişi etiketle','Tag someone'),'strong');
 head.append(button(tr('Kapat','Close'),()=>dlg.close()));
 const input=el96('input','',dlg);input.type='search';input.placeholder=tr('İsim ara','Search by name');input.maxLength=50;input.value=initial;
 input.setAttribute('aria-label',input.placeholder);
 const list=el96('div','list14',dlg);let ticket=0,timer;
 function show(rows){
  list.replaceChildren();
  for(const p of rows){
   const name=String(p.name||'').replace(/[^\p{L}\p{M}\p{N}_ -]/gu,'').trim().slice(0,60);
   if(!name||!p.owner||p.owner===auth())continue;
   const b=button('',()=>{if(stamp!==epoch)return;dlg.close();done(name,p.owner)},'pub-person');
   b.innerHTML=avatar(p);line(b,name,'b');line(b,'· '+p.owner.slice(-5),'small');list.append(b)
  }
  if(!list.childElementCount)line(list,tr('Sonuç yok','No results'))
 }
 async function find(){
  const id=++ticket,q=input.value.trim().replace(/[%_\\]/g,'');
  const cached=[...people.values()].filter(p=>p.name?.toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr'))).slice(0,12);
  show(cached);
  try{
   let a=table('profiles').select('owner,name,photo').order('name').limit(12);
   if(q)a=a.ilike('name','%'+q+'%');
   const rows=await query(a);if(id!==ticket||stamp!==epoch||!dlg.open)return;
   show([...new Map([...cached,...rows].map(p=>[p.owner,p])).values()])
  }catch{if(dlg.open&&id===ticket)line(list,tr('Arama çevrimdışı','Search offline'),'small')}
 }
 input.oninput=()=>{ticket++;clearTimeout(timer);timer=setTimeout(find,250)};
 dlg.onclose=()=>{clearTimeout(timer);dlg.remove()};dlg.showModal();input.focus();find()
}
function gallery99(a,x,im){
 const photos=[x.photo,...(x.gallery||[]).filter(photoOk)];if(photos.length<2)return;
 const controls=el96('div','pub-tools',a);
 photos.forEach((src,i)=>controls.append(button('Fotoğraf '+(i+1),()=>{im.src=src;im.alt='Gönderi fotoğrafı '+(i+1)})))
}
function edit99(x){
 const r=modal('Gönderiyi düzenle'),s=dialogSeq;
 const f=el96('form','',r);f.innerHTML='<label>Metin<textarea maxlength="4000" required></textarea></label><label>Mera<input maxlength="160"></label><button class="pub-primary">Kaydet</button>';
 const [message,pin]=split14(x.body),areaField=f.elements[1],bodyField=f.elements[0];bodyField.value=message;areaField.value=x.area||'';post14(f,areaField,bodyField,pin);
 f.onsubmit=e=>{e.preventDefault();const area=areaField.value.trim();
 action(f.querySelector('.pub-primary'),async()=>{const body=x.body.startsWith('[Video] ')?'[Video] '+with14(f,bodyField.value.replace(/^\[Video\]\s*/,''),3992):with14(f,bodyField.value,4000);if(!body)return;await query(table('posts').update({body,area}).eq('id',x.id).eq('owner',auth()).select('id').single());if(active96(s)){d.close();renderPublic()}})}
}
function inline9910(x,m,box,observers){
 const slot=el96('div','slot10',x);
 const load=async()=>{
  if(!x.isConnected)return;
  slot.textContent='Yükleniyor…';
  try{
   const story=!!m.story_origin;
   const row=await query(story?table('stories').select('photo,created_at').eq('id',m.story_origin).maybeSingle():table('dm').select('attachment').eq('id',m.id).single());
   if(!x.isConnected||!d.open)return;
   const v=story?row?.photo:row.attachment;
   slot.replaceChildren();
   if(story&&(!photoOk(v)||Date.parse(row.created_at)+86400000<=Date.now())){slot.textContent='Hikâye sona erdi veya erişilemiyor';return}
   if(photoOk(v)){
    const b=button('',()=>{if(story)return viewStory(m.story_origin);viewer14(v)},'photo10'+(story?' mini10':''));
    const img=el96('img','',b);img.alt=story?'Hikâyeyi aç':'Fotoğrafı tam ekran aç';img.onload=pin;img.src=v;slot.append(b);
    if(story){const timeout=setTimeout(()=>slot.textContent='Hikâye sona erdi',Math.max(0,Date.parse(row.created_at)+86400000-Date.now()));observers.push(()=>clearTimeout(timeout))}
   }else if(!story&&/^data:audio\/(mp4|ogg|webm);base64,[A-Za-z0-9+/=]+$/.test(v)){
    const audio=el96('audio','',slot);audio.controls=true;audio.preload='metadata';audio.src=v;
    const duration=el96('small','',slot);
    audio.onloadedmetadata=()=>{if(Number.isFinite(audio.duration))duration.textContent=Math.ceil(audio.duration)+' sn'};
    audio.onerror=()=>{duration.textContent='Bu ses biçimi tarayıcıda oynatılamadı.'};
    waveform10(v,slot,audio);
   }else throw Error();
   pin()
  }catch{slot.replaceChildren(button('Yeniden yükle',load))}
 };
 function pin(){if(box.lastElementChild===x&&box.scrollHeight-box.scrollTop-box.clientHeight<slot.offsetHeight+70)box.scrollTop=box.scrollHeight}
 if(!window.IntersectionObserver)return load();
 const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){io.disconnect();load()}},{root:box,rootMargin:'120px'});
 observers.push(()=>io.disconnect());io.observe(x)
}
async function waveform10(v,slot,audio){
 try{
 const bin=atob(v.split(',')[1]),ctx=new OfflineAudioContext(1,1,8000);
 const decoded=await ctx.decodeAudioData(Uint8Array.from(bin,c=>c.charCodeAt(0)).buffer);
 if(!slot.isConnected||!d.open)return;
 const samples=decoded.getChannelData(0),cv=document.createElement('canvas');cv.width=320;cv.height=50;cv.setAttribute('aria-hidden','true');
 const peaks=Array.from({length:64},(_,i)=>{let p=0;for(let j=Math.floor(i*samples.length/64);j<(i+1)*samples.length/64;j++)p=Math.max(p,Math.abs(samples[j]));return p});
 const c=cv.getContext('2d'),max=Math.max(.01,...peaks);
 function paint(){c.clearRect(0,0,320,50);peaks.forEach((p,i)=>{const h=3+45*p/max;c.fillStyle=i<64*audio.currentTime/decoded.duration?'#a56523':'#235446';c.fillRect(i*5,(50-h)/2,3,h)})}
 slot.prepend(cv);audio.ontimeupdate=paint;paint()
 }catch{/* Native controls remain available. */}
}
const emojis13=['👍','❤️','😂','😮','😢','🔥','🎣','👏'];
let refreshInbox13,activeChat13,channel13,beat13,liveSeq13=0,connected13=false;
async function pulse13(visible=!document.hidden){
 const seq=++liveSeq13,c=activeChat13;
 if(!me||!auth()||!db.rpc)return;
 try{
 const {data}=await db.rpc('hp_live13',{peer_id:c?.id||null,visible_now:visible});
 if(seq===liveSeq13&&c&&c===activeChat13)c.badge.textContent=data===true?'Çevrim içi':''
 }catch{if(c&&seq===liveSeq13)c.badge.textContent=''}
}
function start13(uid){
 clearInterval(beat13);connected13=false;
 if(channel13)db.removeChannel(channel13);channel13=null;
 if(!uid||!db.channel)return;
 pulse13();beat13=setInterval(()=>{if(!document.hidden)pulse13()},14000);
 const changed=({new:m})=>{
 if(auth()!==uid||document.hidden||!m)return;
 if(activeChat13&&[m.sender,m.recipient].includes(activeChat13.id))activeChat13.sync();
 else {refreshInbox13?.();if(m.recipient===uid)badges96()}
 };
 const ch=db.channel('hp-dm-'+uid);channel13=ch;
 for(const key of ['sender','recipient'])ch.on('postgres_changes',{event:'*',schema:'public',table:'hp_public_dm',filter:key+'=eq.'+uid},changed);
 ch.subscribe(state=>{if(ch!==channel13)return;connected13=state==='SUBSCRIBED';if(connected13){activeChat13?.sync();refreshInbox13?.();badges96()}})
}
document.addEventListener('visibilitychange',()=>{pulse13();if(!document.hidden){activeChat13?.sync();refreshInbox13?.()}});
window.addEventListener('pagehide',()=>pulse13(false));
function resume25(){
 if(document.hidden||!me)return;
 pulse13();activeChat13?.sync();refreshInbox13?.();badges96()
}
window.addEventListener('online',resume25);
window.addEventListener('pageshow',e=>{if(e.persisted)resume25()});
function swipe13(x,reply){
 let start;
 x.addEventListener('touchstart',e=>{start=e.touches.length===1&&!e.target.closest('button,details,audio,input,a')?e.touches[0]:null},{passive:true});
 const reset=()=>{start=null;x.style.transform=''};
 x.addEventListener('touchmove',e=>{if(!start)return;const t=e.touches[0],dx=t.clientX-start.clientX;
 if(e.touches.length!==1||Math.abs(t.clientY-start.clientY)>24||dx< -6)return reset();
 x.style.transform='translateX('+Math.min(48,Math.max(0,dx)*.65)+'px)'},{passive:true});
 x.addEventListener('touchcancel',reset);
 x.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(start&&t.clientX-start.clientX>55&&Math.abs(t.clientY-start.clientY)<24)reply();reset()})
}
function quote13(m){return (m.sender===auth()?'Sen':memberName(m.sender))+' · '+m.body.slice(0,90)}
function decorate13(x,m,form,rows,nodes,hidden){
 let bar=x.querySelector('.rx13');if(!bar)bar=el96('div','rx13',x);
 const values=[m.sr13,m.rr13],mine=m.sender===auth()?0:1;
 if(bar.dataset.key!==values.join('|')){
 bar.dataset.key=values.join('|');bar.replaceChildren();
 values.forEach((v,i)=>{if(v){const b=button(v,()=>form.react(m,v));b.title=i===mine?'Tepkini kaldır':'Aynı tepkiyi ver';b.setAttribute('aria-label',(i===mine?'Sen':memberName(other(m)))+' '+v);bar.append(b)}})}
 if(!m.reply13)return;
 let q=x.querySelector('.quoted13');
 if(!q){q=button('',()=>{const n=nodes.get(m.reply13);if(n?.isConnected){n.scrollIntoView({block:'center'});n.animate?.([{opacity:.45},{opacity:1}],500)}},'quoted13');x.querySelector('.actions10').after(q)}
 const target=rows.find(y=>y.id===m.reply13);q.disabled=!target||hidden.has(m.reply13);
 q.textContent=hidden.has(m.reply13)?'Gizlenen mesaj':target?quote13(target):'Önceki mesaj · Eski mesajları yükle'
}
function safety06(parent,target,kind,id){
 const owner=auth(),stamp=epoch,seq=dialogSeq;
 if(!owner||!target||target===owner||!id)return;
 const valid=()=>stamp===epoch&&owner===auth()&&active96(seq)&&parent.isConnected;
 const en=document.documentElement.lang==='en';
 parent.append(task(en?'Report':'Bildir',async()=>{
  const reason=prompt(en?'What happened? Do not include private information.':'Ne oldu? Özel bilgi yazma.')?.trim();
  if(!reason||!valid()||!await ensurePublicProfile()||!valid())return;
  await query(table('flags').insert({target,reason:(kind+' #'+id+' · '+reason).slice(0,500)}));
  if(valid())status(en?'Report received.':'Bildirim alındı.')
 }),task(en?'Block':'Engelle',async()=>{
  if(!valid()||!confirm(en?'End friendship and block messages and public posts?':'Arkadaşlık sona erecek. Özel mesajlar ve gönderiler engellensin mi?'))return;
  if(!await ensurePublicProfile()||!valid())return;
  await query(table('blocks').insert({target}));
  if(valid()){d.close();renderPublic()}
 }))
}
function actions10(x,m,form,key,hidden){
 const menu=el96('details','actions10',x),summary=el96('summary','',menu);summary.textContent='•••';summary.setAttribute('aria-label','Mesaj seçenekleri');
 const close=()=>menu.open=false;
 if(m.sender===auth()&&!m.removed16){
 async function change(remove_msg){close();const msg=remove_msg?'':prompt('Mesajı düzenle',m.body)?.trim();
 if(remove_msg?!confirm('Mesaj ikinizden de silinsin mi?'):!msg||msg===m.body)return;
 try{await query(db.rpc('hp_change16',{mid:m.id,msg,remove_msg}));form.sync16()}catch(e){alert(e.message)}}
 if(!m.has_media&&!m.story_origin)menu.append(button('Düzenle',()=>change(false)));
 menu.append(button('Herkesten sil',()=>change(true)))}
 if(!m.removed16)safety06(menu,m.sender,'Mesaj',m.id);
 const reply=()=>{close();form.reply(m)};
 swipe13(x,reply);
 const reacts=el96('div','react13',menu);
 for(const v of emojis13)reacts.append(button(v,()=>{close();form.react(m,v)}));
 menu.append(button('Yanıtla',reply),
 button('Kopyala',async()=>{close();try{await navigator.clipboard.writeText(m.body);status('Kopyalandı')}catch{status('Kopyalama izni yok')}}),
 button('Benden sil',()=>{if(!confirm('Yalnızca bu cihazda gizlensin mi?'))return;
 try{const ids=[...hidden,m.id];localStorage.setItem(key,JSON.stringify(ids));hidden.add(m.id);x.remove()}catch{status('Silinemedi')}}));
 let timer;const clear=()=>clearTimeout(timer);
 x.addEventListener('pointerdown',e=>{clear();if(!e.target.closest('button,details,audio'))timer=setTimeout(()=>menu.open=true,520)});
 for(const k of ['pointermove','pointerup','pointercancel','pointerleave'])x.addEventListener(k,clear);
 x.oncontextmenu=e=>{if(!e.target.closest('audio,button')){e.preventDefault();menu.open=true}};
}







// V9.9.12 — keep the existing message schema. Media always requires a separate send action.
function glyph12(k){
 const paths={
  bell:'M6 10a6 6 0 0 1 12 0c0 5 2.5 5.5 2.5 7H3.5C3.5 15.5 6 15 6 10ZM10 20q2 2.5 4 0M12 2v2',
  chat:'M21 11.2a9 8.2 0 0 1-9 8.2 10 10 0 0 1-4-.85L3 21l1.4-5.3A8 8 0 0 1 3 11.2 9 8.2 0 0 1 21 11.2ZM8 10h8M8 14h5',
  clip:'M20 11 11 20a5.5 5.5 0 0 1-7.8-7.8l9.5-9.5a4 4 0 0 1 5.7 5.7l-9 9a2.3 2.3 0 0 1-3.25-3.25l8.2-8.2',
  camera:'M4 6.5h3L9 4h6l2 2.5h3a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6',
  send:'m3 3 19 9-19 9 3-9ZM6 12h15',stop:'M6 6h12v12H6Z',cancel:'m6 6 12 12M6 18 18 6',back:'M20 12H4m7-7-7 7 7 7'
 };
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='stop'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
}
function icon12(k,label,fn){
 const b=button('',fn,'control12 '+k+'12');b.title=label;b.setAttribute('aria-label',label);b.innerHTML=glyph12(k);return b
}
function composer12(form,id,s,sync,box){
 const input=form.querySelector('input'),send=form.querySelector('button');
 send.className='control12 send12';send.setAttribute('aria-label','Gönder');send.innerHTML=glyph12('send');
 const preview=document.createElement('section');preview.className='preview12';form.before(preview);
 const opts=document.createElement('div');opts.className='opts14';opts.hidden=true;form.before(opts);
 const clip=icon12('clip','Fotoğraf, ses veya mera ekle',()=>{opts.hidden=!opts.hidden;tray.hidden=true});
 opts.append(button('Fotoğraf veya ses',()=>{opts.hidden=true;file.click()}),button('Mera konumu',()=>{opts.hidden=true;choose14(p=>{
 if(!active96(s)||mode!=='idle')return;mode='ready';label=tag14(p);attachment='';preview.replaceChildren();place14(preview,p,clear);line(preview,memberName(id)+' ile paylaşılacak','small');paint()
 })}));
 opts.append(button(document.documentElement.lang==='en'?'Shared fishing history':'Ortak av geçmişi',()=>{
  opts.hidden=true;if(active96(s))history11(form,auth(),id)
 }));
 const myPlaces=SPOTS_DB.filter(p=>p.personal);
 if(myPlaces.length)opts.append(button(document.documentElement.lang==='en'?'My private spots':'Kişisel meralarım',()=>{
  if(!active96(s)||mode!=='idle')return;
  const picker=el96('dialog','panel16',form.parentElement);
  const en=document.documentElement.lang==='en';
  line(picker,memberName(id),'h2');
  line(picker,en?'Exact coordinates will be added to the draft. The recipient can forward them.':'Tam koordinatlar taslağa eklenir. Alıcı bilgileri başkasına iletebilir.');
  picker.append(button(en?'Cancel':'Vazgeç',()=>picker.close()));
  for(const p of myPlaces)picker.append(button(p.name,()=>{
   if(!active96(s)||mode!=='idle')return;
   const draft=[input.value,tag14(p)].filter(Boolean).join('\n');
   if(draft.length>input.maxLength)return alert(en?'Shorten your message.':'Mesajı kısalt.');
   input.value=draft;picker.close();opts.hidden=true;paint();input.focus()
  }));
  picker.onclose=()=>picker.remove();picker.showModal()
 }));
 opts.append(button('Ava davet et',()=>{opts.hidden=true;choose14(p=>{if(!active96(s)||mode!=='idle')return;
 window.hpInvite17(p,when=>{
 if(!active96(s)||mode!=='idle')return;
 input.value=('Birlikte ava çıkalım mı? '+when+' · '+tag14(p).replace('\n',' '));paint();input.focus()})})}));
 const camera=icon12('camera','Fotoğraf çek',()=>capture.click());
 const mic=icon12('mic','Ses kaydet',record);
 const cancel=icon12('cancel','Eki iptal et',clear);
 const stop=icon12('stop','Kaydı durdur',finish);
 const mime=window.MediaRecorder&&navigator.mediaDevices?.getUserMedia&&['audio/mp4','audio/webm','audio/ogg'].find(t=>MediaRecorder.isTypeSupported(t));
 let mode='idle',attachment='',label='',stream,recorder,clock,token=0;
 function picker(cameraOnly){
  const f=document.createElement('input');f.type='file';f.hidden=true;
  f.accept=cameraOnly?'image/*':'image/*,audio/mp4,audio/ogg,audio/webm,audio/x-m4a';
  if(cameraOnly)f.setAttribute('capture','environment');
  f.onchange=()=>{const a=f.files[0];f.value='';if(a&&mode==='idle')prepare(a,false)};
  return f
 }
 const file=picker(false),capture=picker(true);
 form.append(clip,camera,mic,stop,cancel,file,capture);
 const quote=document.createElement('div');quote.className='reply13';preview.before(quote);
 form.reply=m=>{form.target13=m;quote.replaceChildren();if(m){line(quote,quote13(m),'span');quote.append(icon12('cancel','Yanıtı iptal et',()=>form.reply(null)));if(!input.hidden)input.focus()}};
 form.react=async(m,v)=>{try{await query(db.rpc('hp_react13',{mid:m.id,emoji:v}));if(active96(s))sync()}catch(e){if(active96(s))error(e)}};
 const tray=document.createElement('div');tray.className='tray13';tray.hidden=true;form.before(tray);
 const smile=button('',()=>{opts.hidden=true;tray.hidden=!tray.hidden;smile.setAttribute('aria-expanded',String(!tray.hidden))},'control12 smile13');
 smile.setAttribute('aria-label','Emoji ekle');smile.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 14q4 5 8 0M9 9v1m6-1v1"/></svg>';
 form.append(smile);
 for(const v of [...emojis13,'😊','😍','🐟','🌊','💪','🤝','🙏','😎'])tray.append(button(v,()=>{if(input.value.length+v.length<=2000)input.setRangeText(v,input.selectionStart,input.selectionEnd,'end');tray.hidden=true;smile.setAttribute('aria-expanded','false');paint();input.focus()}));

 function paint(){
  const idle=mode==='idle',ready=mode==='ready',text=!!input.value.trim();
  smile.hidden=!idle;if(!idle||text)opts.hidden=true;if(!idle){tray.hidden=true;smile.setAttribute('aria-expanded','false')}input.hidden=!idle;input.required=idle;clip.hidden=!idle;camera.hidden=!idle||text;
  mic.hidden=!idle||text||!mime;stop.hidden=mode!=='record';cancel.hidden=idle||mode==='sending';
  send.hidden=!(ready||idle&&(text||!mime));preview.hidden=idle;
  form.classList.toggle('media12',!idle)
 }
 function release(){clearInterval(clock);stream?.getTracks().forEach(t=>t.stop());stream=null}
 function clear(){
  ++token;if(recorder?.state==='recording')recorder.stop();release();
  preview.querySelector('audio')?.pause();preview.replaceChildren();attachment='';mode='idle';paint()
 }
 function finish(){if(mode!=='record')return;mode='loading';paint();recorder.stop();release()}
 async function record(){
  if(mode!=='idle'||!mime)return;
  const t=++token;mode='request';status('');preview.textContent='Mikrofon bekleniyor…';paint();
  try{
   const live=await navigator.mediaDevices.getUserMedia({audio:true});
   if(t!==token||!active96(s)||document.hidden){live.getTracks().forEach(x=>x.stop());return}
   stream=live;const chunks=[],r=recorder=new MediaRecorder(stream,{mimeType:mime,audioBitsPerSecond:48000});
   r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   r.onerror=()=>{if(t===token&&active96(s)){clear();status('Ses kaydı alınamadı.')}};
   r.onstop=()=>{if(t!==token||!active96(s))return;release();prepare(new Blob(chunks,{type:mime}),true)};
   r.start();mode='record';paint();const start=Date.now();
   const tick=()=>{const n=Math.floor((Date.now()-start)/1000);preview.textContent='Kayıt 0:'+String(n).padStart(2,'0')+' / 0:20 · Kareye dokunup dinle';if(n>=20)finish()};
   tick();clock=setInterval(tick,200)
  }catch{if(t===token&&active96(s)){clear();status('Mikrofon açılamadı. Tarayıcı iznini kontrol et.')}}
 }
 async function prepare(a,voice){
  const t=++token;mode='loading';preview.textContent='Ek hazırlanıyor…';status('');paint();
  try{
   const photo=a.type.startsWith('image/');let value;
   if(!a.size)throw Error('Boş dosya. Tekrar dene.');
   if(photo)value=await compress(a);
   else{
    const type=a.type.replace('audio/x-m4a','audio/mp4');
    if(!/^audio\/(mp4|ogg|webm)$/.test(type)||a.size>480000)throw Error('En fazla 480 KB M4A, OGG veya WebM seç.');
    const data=await new Promise((ok,fail)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>fail(Error('Dosya okunamadı.'));r.readAsDataURL(a)});
    value='data:'+type+';base64,'+data.split(',')[1]
   }
   if(t!==token||!active96(s))return;
   attachment=value;label=photo?'Fotoğraf':voice?'Sesli mesaj':'Ses dosyası';mode='ready';
   preview.replaceChildren();const media=el96(photo?'img':'audio','',preview);
   if(photo)media.alt='Gönderilecek fotoğraf';else media.controls=true;
   media.src=value;line(preview,memberName(id)+' · '+label,'small');paint();
   box.scrollTop=box.scrollHeight
  }catch(e){if(t===token&&active96(s)){clear();error(e)}}
 }
 form.albumPick16=()=>{if(active96(s)&&mode==='idle')file.click()};
 input.oninput=()=>{paint();form.typing16?.(!!input.value.trim())};paint();
 form.onsubmit=async e=>{
  e.preventDefault();const media=mode==='ready',text=input.value.trim();
  if(!active96(s)||send.disabled||(!media&&(mode!=='idle'||!text)))return;
  const payload=media?{recipient:id,body:label,...(attachment?{attachment}:{})}:{recipient:id,body:text};
  const reply=form.target13;if(reply)payload.reply13=reply.id;send.disabled=true;status('');
  if(media){mode='sending';preview.querySelector('audio')?.pause();paint();status('Gönderiliyor…')}
  try{
   await query(table('dm').insert(payload));if(!active96(s))return;
   if(form.target13===reply)form.reply(null);if(media)clear();else if(input.value.trim()===text)input.value='';
   status('');paint();await sync(true)
  }catch(e){if(active96(s)){if(media)mode='ready';paint();error(e)}}finally{send.disabled=false}
 };
 const hide=()=>{if(document.hidden&&['record','request'].includes(mode))clear()};
 const resize=()=>{if(active96(s)&&document.activeElement===input)box.scrollTop=box.scrollHeight};
 document.addEventListener('visibilitychange',hide);window.visualViewport?.addEventListener('resize',resize);
 return ()=>{clear();document.removeEventListener('visibilitychange',hide);window.visualViewport?.removeEventListener('resize',resize)}
}




















































function card(x,k){const isOld=!!x.legacy,authorKey=isOld?'author':'owner',lk=()=>isOld?db.from('hp_likes'):table('likes'), target=()=>isOld?legacyTable(k):table(k);const a=document.createElement('article');a.className='pub-card';const top=document.createElement('div');top.className='pub-card-head';top.append(person(x.owner));const time=document.createElement('small');time.textContent=hp61Date(x.created_at);top.append(time);a.append(top);if(x.buddy999)line(a,'Av arkadaşı arıyor','strong');if(x.area&&k==='posts')a.append(task('Mera · '+x.area,()=>buddies999(x.area)));if(x.gear999)a.append(button('Ekipman · '+x.gear999,()=>product999(x.gear999)));if(x.friends_only)line(a,'Arkadaşlara özel','small');if(photoOk(x.photo)){const im=document.createElement('img');im.src=x.photo;im.alt=k==='posts'?'Gönderi fotoğrafı':'Ürün fotoğrafı';im.className='pub-photo';im.loading='lazy';im.decoding='async';expand14(im);a.append(im);if(k==='posts')gallery99(a,x,im)}const text=document.createElement('div');text.className='pub-caption';text.innerHTML=k==='posts'?'':`<strong>${E(money(x.price))}${x.sold?' · Satıldı':''}</strong><h3>${E(x.title)}</h3><small>${E(conditions[x.condition]||'')} · ${E(x.area)}</small><p>${E(x.description)}</p>`;if(k==='posts')content14(text,x.body);a.append(text);
 if(k==='posts'&&!isOld&&x.body.startsWith('[Video] ')){
 const play=button('Videoyu aç',async()=>{play.disabled=true;try{
 const {media}=await query(db.from('hp_clips16').select('media').eq('post_id',x.id).single());
 if(!/^data:video\/(mp4|webm);base64,/.test(media))throw Error();
 const vid=document.createElement('video');vid.controls=vid.playsInline=true;vid.style.width='100%';vid.src=media;play.replaceWith(vid)
 }catch{play.disabled=false;play.textContent='Video açılamadı · Tekrar dene'}});a.append(play)}
 const tools=document.createElement('div');tools.className='pub-tools';if(k==='posts'){const like=button('♡ Beğen',async()=>{if(isOld?!user:!gate())return;like.disabled=true;try{const found=await query(lk().select(authorKey).eq('post_id',x.id).eq(authorKey,auth()).maybeSingle());if(found)await query(lk().delete().eq('post_id',x.id).eq(authorKey,auth()));else{if(!isOld&&!await ensurePublicProfile())return;await query(lk().insert({post_id:x.id}));}await paintLike()}catch(e){alert(e.message||'Beğeni kaydedilemedi.')}finally{like.disabled=false}});a.addEventListener('dblclick',e=>{if(e.target.closest('.pub-caption,.pub-photo')&&!e.target.closest('button,a')&&like.getAttribute('aria-pressed')==='false')like.click()});const count=button('Beğenenler',()=>likes(x.id,isOld),'pub-link');const names=document.createElement('p');names.className='hp95likes';names.hidden=true;text.append(names);let seq=0;async function paintLike(){const stamp=++seq,session=epoch;const [n,own]=await Promise.all([lk().select(authorKey,{count:'exact'}).eq('post_id',x.id).limit(3),query(lk().select(authorKey).eq('post_id',x.id).eq(authorKey,auth()).maybeSingle())]);if(stamp!==seq||session!==epoch)return;if(n.error)throw n.error;like.textContent=own?'♥ Beğenildi':'♡ Beğen';count.textContent=`${n.count??0} beğeni`;like.setAttribute('aria-pressed',String(!!own));names.hidden=true;
 const ids=(n.data||[]).map(v=>v[authorKey]);if(!ids.length)return;
 await peopleFor(ids).catch(()=>{});if(stamp!==seq||session!==epoch)return;
 const who=ids.map(id=>(people.get(id)||oldPeople.get(id))?.name||'Bir üye');const more=n.count-who.length;
 names.textContent=(more>0?who.join(', ')+' ve '+more+' kişi':new Intl.ListFormat('tr').format(who))+' beğendi';names.hidden=false}paintLike().catch(()=>{});tools.append(like,count)}tools.append(commentButton981(x,k));if(k==='posts'){tools.append(saveButton99(x));if(!isOld&&auth()===x.owner)tools.append(button('Düzenle',()=>edit99(x)))}if(x.owner===auth()){if(k==='listings')tools.append(button('Düzenle',()=>compose(k,x)),button(x.sold?'Yeniden satışta':'Satıldı',async()=>{try{await query(target().update({sold:!x.sold}).eq('id',x.id).eq('owner',auth()));d.close();renderPublic()}catch(e){alert(e.message)}}));tools.append(button('Sil',async()=>{if(confirm('Bu kayıt silinsin mi?'))try{await query(target().delete().eq('id',x.id).eq(isOld&&k==='posts'?'author':'owner',auth()));a.remove()}catch(e){alert(e.message)}}))}else if(!isOld)tools.append(button('Bildir',()=>report(x,k)));a.append(tools);return a}
async function likes(id,isOld=false){if(!user)return account();const r=modal('Beğenen hobidaşlar'),s=dialogSeq;r.textContent='Yükleniyor…';try{const rows=(await query((isOld?db.from('hp_likes'):table('likes')).select(isOld?'author':'owner').eq('post_id',id).limit(200))).map(x=>({...x,owner:x.owner||x.author}));await peopleFor(rows.map(x=>x.owner));if(s!==dialogSeq)return;r.replaceChildren();for(const x of rows)r.append(person(x.owner));if(!rows.length)r.textContent='Henüz beğeni yok.'}catch(e){if(s===dialogSeq)error(e)}}
function commentButton981(x,k){
 const field=k==='posts'?'post_id':'listing_id';
 const source=()=>x.legacy?db.from(k==='posts'?'hp_comments':'hp_market_comments'):table('comments');
 let seq=0;
 const b=button('Yorumlar',()=>comments(x,k,refresh));
 async function refresh(){
  const ticket=++seq;
  try{
   const {count,error}=await source().select('id',{count:'exact',head:true}).eq(field,x.id);
   if(ticket===seq&&!error&&Number.isInteger(count))b.textContent='Yorumlar ('+count+')';
  }catch{}
 }
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){observer.disconnect();refresh()}
  },{rootMargin:'200px'});
  observer.observe(b);
 }else refresh();
 return b;
}
function comments(x,k,refresh){if(x.legacy?!user:!gate())return;const ct=()=>x.legacy?db.from(k==='posts'?'hp_comments':'hp_market_comments'):table('comments'),col=x.legacy?'author':'owner';const uid=auth(),r=modal(k==='posts'?'Gönderi yorumları':'İlan yorumları'),s=dialogSeq,field=k==='posts'?'post_id':'listing_id';r.innerHTML='<div class="pub-comments"></div><form class="pub-comment-form"><label>Yorum<input name="body" required maxlength="500" placeholder="Yorum yaz veya soru sor"></label><button class="pub-primary">Gönder</button></form>';const out=r.firstElementChild,f=r.querySelector('form');HP222.mentions(f.elements.namedItem('body'),pick222);async function reload(){refresh();try{const rows=(await query(ct().select('*').eq(field,x.id).order('created_at',{ascending:true}).limit(100))).map(v=>({...v,owner:v.owner||v.author}));await peopleFor(rows.map(v=>v.owner));if(s!==dialogSeq||auth()!==uid)return;out.replaceChildren();for(const v of rows){const a=document.createElement('article');a.append(person(v.owner));const p=document.createElement('p');HP222.links(p,v.body,profile);a.append(p);if(v.owner===uid)a.append(button('Sil',async()=>{if(confirm('Yorum silinsin mi?'))try{await query(ct().delete().eq('id',v.id).eq(col,uid));await reload()}catch(e){error(e)}}));else if(!x.legacy)a.append(button('Bildir',()=>report(v,'comments')));out.append(a)}if(!rows.length)out.textContent='Henüz yorum yok.'}catch(e){if(s===dialogSeq)error(e)}}f.onsubmit=e=>{e.preventDefault();const val=f.encode222(String(new FormData(f).get('body')).trim());if(!val||auth()!==uid)return;if(val.length>500)return alert('Etiketlerle birlikte en fazla 500 karakter.');action(f.querySelector('.pub-primary'),async()=>{if(!x.legacy&&!await ensurePublicProfile())return;if(auth()!==uid)return;await query(ct().insert({[field]:x.id,body:val}));f.reset();await reload()})};reload()}
function report(x,k){if(!gate())return;const r=modal('İçeriği bildir');r.innerHTML='<form><label>Bildirme nedeni<textarea name="reason" required maxlength="500" placeholder="Örn. spam, uygunsuz içerik, şüpheli ilan"></textarea></label><button class="pub-primary">Bildir</button></form>';const f=r.querySelector('form'),field={posts:'post_id',listings:'listing_id',comments:'comment_id'}[k];f.onsubmit=e=>{e.preventDefault();action(f.querySelector('button'),async()=>{if(!await ensurePublicProfile())return;await query(table('reports').insert({[field]:x.id,reason:String(new FormData(f).get('reason')).trim()}));f.reset();status('Bildirim kaydedildi.')})}}
window.hpReadReports13=async area=>{
 if(!valid())throw Error('auth');
 const stamp=epoch;
 let q=table('posts').select('id,area,owner,body,created_at').or('body.like.#PusulaAv|*,body.like.#PusulaPuan|*');
 if(area)q=q.eq('area',area);
 const rows=await query(q.order('created_at',{ascending:false}).limit(200));
 if(stamp!==epoch||!valid())throw Error('auth');
 return window.Shore13.aggregate(rows,SPOTS_DB,HP94.RULES,Date.now())
};
window.hpReviewDraft12=(area,body)=>compose('posts',null,false,area,body);
function compose(k,existing=null,buddy=false,area999=null,draft12=''){if(existing?.legacy?!user:!gate())return;const uid=auth(),r=modal(k==='posts'?'Yeni gönderi':existing?'İlanı düzenle':'Yeni ilan');r.innerHTML=`<form>${k==='posts'?'<label>Görünürlük<select name="audience"><option value="all">Tüm üyeler</option><option value="friends">Yalnızca arkadaşlarım</option></select></label><label>Gönderi<textarea name="body" required maxlength="4000" placeholder="Bugün kıyıda neler oldu?"></textarea></label><label>Mera / bölge (isteğe bağlı)<input name="area" maxlength="160"></label>':`<label>Ürün adı<input name="title" required maxlength="120" value="${E(existing?.title)}"></label><label>Açıklama<textarea name="description" required maxlength="2000">${E(existing?.description)}</textarea></label><label>Durum<select name="condition">${Object.entries(conditions).map(([a,b])=>`<option value="${a}" ${existing?.condition===a?'selected':''}>${b}</option>`).join('')}</select></label><label>Fiyat (TL)<input name="price" required type="number" min="0.01" max="10000000" step="0.01" value="${E(existing?.price)}"></label><label>Buluşma bölgesi (ev adresi yazma)<input name="area" required maxlength="160" value="${E(existing?.area)}"></label>`}<label>${k==='posts'?'Fotoğraf · en fazla 4':'Fotoğraf'}<input name="photo"  type="file" accept="image/*" ${k==='posts'?'multiple':''} ${k==='listings'&&!existing?'required':''}></label><label class="pub-check"><input type="checkbox" required> ${existing?.legacy?'İlan tüm üyelere görünür.':'Seçtiğim kitleyle paylaşmayı kabul ediyorum. İlanlar ve profil tüm üyelere açıktır.'+(!me&&legacy?' '+publicIdentityNotice:'')}</label><button class="pub-primary pub-submit">${existing?'Kaydet':'Paylaş'}</button></form>`;const f=r.querySelector('form');
 if(k==='posts'){
 const area=f.elements.namedItem('area');area.setAttribute('list','areas999');area.value=area999||'';if(draft12){f.elements.namedItem('body').value=draft12;f.elements.namedItem('audience').value='friends'}
 if(!draft12&&!existing){
  const trips=state.journalEntries.filter(x=>x.count>0&&x.lure).slice(0,30);
  if(trips.length){
   const label=el96('label','',f);label.textContent='Günlükten tür ve yem ekle';
   const select=el96('select','',label);select.add(new Option('Konum ve fotoğraf eklenmez',''));
   trips.forEach((x,i)=>select.add(new Option(x.dateTime.slice(0,10)+' · '+x.species+' · '+x.lure,i)));
   select.onchange=()=>{if(select.value==='')return;const x=trips[+select.value],field=f.elements.namedItem('body');
    const added=[field.value,x.species+' × '+x.count+' · Yem: '+x.lure].filter(Boolean).join('\n');
    if(added.length<=field.maxLength||field.maxLength<0)field.value=added;else alert('Gönderi metnini kısalt.');select.value=''}
  }
 }
 const dl=el96('datalist','',f);dl.id='areas999';for(const p of SPOTS_DB.filter(x=>!x.personal))dl.append(new Option(p.name,p.name));
 const lab=document.createElement('label');lab.textContent='Çantamdan ekipman';const sel=el96('select','',lab);sel.name='gear999';sel.add(new Option('Etiketleme',''));for(const g of gear)if(g.name)sel.add(new Option(g.name,String(g.name).slice(0,160)));
 const flag=document.createElement('label');const cb=el96('input','',flag);cb.type='checkbox';cb.name='buddy999';cb.checked=buddy;flag.append(' Av arkadaşı arıyorum');area.parentElement.after(lab,flag);post14(f,area,f.elements.namedItem('body'));
 const video=el96('label','',f);video.textContent='Fotoğraf yerine video · MP4 veya WebM, en fazla 4 MB, hesap başına 10 video';
 const file16=el96('input','',video);file16.type='file';file16.name='clip16';file16.accept='video/mp4,video/webm';file16.onchange=()=>f.elements.namedItem('body').required=!file16.files.length;f.querySelector('.pub-submit').before(video)
 }
 f.onsubmit=e=>{e.preventDefault();const v=new FormData(f);action(f.querySelector('.pub-submit'),async()=>{const photo=v.get('photo')?.size?await compress(v.get('photo')):existing?.photo??null;if(auth()!==uid)return;const area=String(v.get('area')).trim();const row=k==='posts'?{friends_only:v.get('audience')==='friends',body:with14(f,String(v.get('body')),4000),area,photo}:{title:String(v.get('title')).trim(),description:String(v.get('description')).trim(),area,photo,condition:v.get('condition'),price:Number(v.get('price'))};if(k==='posts'){row.gear999=v.get('gear999')||null;row.buddy999=v.has('buddy999');const files=v.getAll('photo').filter(x=>x.size);if(files.length>4)throw Error('En çok 4 fotoğraf seç.');if(files.length>1){row.gallery=[];for(const f of files.slice(1))row.gallery.push(await compress(f));if(row.gallery.join('').length>850000)throw Error('Daha az veya daha küçük görsel seç.')}}if(!existing?.legacy&&!await ensurePublicProfile(true))return;if(auth()!==uid)return;if(existing)await query((existing.legacy?legacyTable(k):table(k)).update(row).eq('id',existing.id).eq('owner',uid));else if(k==='posts'&&v.get('clip16')?.size){
 const file=v.get('clip16');if(photo||file.size>4000000||!['video/mp4','video/webm'].includes(file.type)||row.body.length>3992)throw Error('Tek bir MP4 veya WebM seç. En fazla 4 MB ve 3992 karakter.');
 const clip=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=()=>no(reader.error);reader.readAsDataURL(file)});
 if(auth()!==uid)return;await query(db.rpc('hp_publish16',{entry:row,clip}))
 }else await query(table(k).insert(row));d.close();tab=k;friendsOnly=false;renderPublic()})}}

let future98=[],fetch98=0;
function paint98(){
 const rows=window.hp98Events.upcoming(future98);
 for(const b of document.querySelectorAll('.events98')){
   b.textContent='Etkinlikler';
   if(rows.length)line(b,String(rows.length),'b');
 }
 const next=$('next98');
 if(next){
   next.hidden=!rows.length;
   const nearby16=document.getElementById('nearby16');
   if(nearby16)nearby16.remove();
   if(state.locationSource!=='demo'&&rows.length){
    const areas=new Map(getSpotsSortedByDistance().filter(p=>!p.personal).map(p=>[p.name,p.distanceKm]));
    const local=rows.filter(r=>areas.get(r.payload.area)<=50);
    if(local.length){
     const b=button((document.documentElement.lang==='en'?'Nearby events':'Yakın etkinlikler')+' · '+local.length,()=>{window.hpNear16=true;events98()},'next98');
     b.id='nearby16';next.after(b)
    }
   }
   next.textContent=rows.length?'Sıradaki · '+window.hp98Events.eventDate(rows[0])+' · '+rows[0].payload.area:'';
 }
}
async function refresh98(){
 const ticket=++fetch98;
 if(!user||!accountReady){future98=[];paint98();return}
 try{
   const items=await query(db.from('hp5_items').select('id,kind,payload').eq('kind','event').order('created_at',{ascending:false}).limit(500));
   if(ticket===fetch98){future98=items;paint98()}
 }catch{if(ticket===fetch98){future98=[];paint98()}}
}
function events98(){
 if(!user){waiting96='event';return account()}
 document.querySelector('[data-hpnav=COMMUNITY]')?.click();
 tools96('event');window.hp61Navigate?.();
}
function record98(){
 document.querySelector('.hp54-sheet [data-go="JOURNAL"]')?.click();
 resetJournalForm();toggleJournalForm(true);
 $('entrySpot').value=spot()?.name||'';
 requestAnimationFrame(()=>$('entryDateTime')?.scrollIntoView({block:'center'}));
}
function home98(){
 const near=document.querySelector('#hp53home .hp55-nearest');
 if(!near||$('quick98'))return;
 const bar=document.createElement('section');bar.id='quick98';
 const next=button('',events98,'next98');next.id='next98';
 bar.append(button('Ava başla',()=>$('hp62Start')?.click(),'start98'),button('Av kaydet',record98),button('Etkinlikler',events98,'events98'),next);
 near.after(bar);paint98();
}
function share98(){
 const r=modal('Ne paylaşmak istersin?');
 for(const [label,action] of [['Gönderi paylaş',()=>compose('posts')],['Hikâye ekle',addStory],['Etkinlik oluştur',()=>{tools96('event');window.hp61Navigate?.();window.dispatchEvent(new Event('hp98-create'))}],['İlan ver',()=>compose('listings')],['Av kaydet',record98]]){
  r.append(button(label,()=>{d.close();action()},'choice971'));
 }
}
window.addEventListener('hp98-update',refresh98);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh98()});
setInterval(()=>{if(!document.hidden)refresh98()},60000);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',home98);else home98();
window.addEventListener('load',home98);
function renderPublic(){const root=$('hpPubCommunity');if(!root)return;const n=++req;root.replaceChildren();
 if(user)query(db.from('hp_notice994').select('body').maybeSingle()).then(row=>{if(n===req&&row?.body&&root.isConnected){const card=document.createElement('aside');card.className='item994';line(card,'Topluluk duyurusu','strong');line(card,row.body);root.prepend(card)}}).catch(()=>{});
 const head=document.createElement('div');head.className='pub-title';head.innerHTML='<div><h2>Topluluk</h2></div>';const share=button('',()=>tab==='posts'?share98():compose(tab),'share981');
const label=tab==='posts'?'Paylaş':'İlan ver';
share.setAttribute('aria-label',label);
share.title=label;
share.textContent='＋ '+label;
const nav=el96('nav','nav10',root);nav.setAttribute('aria-label','Topluluk bölümleri');
root.prepend(head);
if(user){
 const feed=button('Akış',()=>{friendsOnly=false;tab='posts';feedLimit=50;renderPublic()});
 if(tab==='posts'&&!friendsOnly)feed.classList.add('chosen10');
 else line(root,friendsOnly?'Arkadaş paylaşımları':'İkinci el','h3');
 const market=button('İkinci el',()=>{friendsOnly=false;tab='listings';feedLimit=50;renderPublic()});
 const buddies=button('Hobidaşlar',()=>search());
 market.classList.toggle('chosen10',tab==='listings'&&!friendsOnly);
 buddies.classList.toggle('chosen10',friendsOnly);
 feed.setAttribute('aria-pressed',String(tab==='posts'&&!friendsOnly));
 market.setAttribute('aria-pressed',String(tab==='listings'&&!friendsOnly));
 buddies.setAttribute('aria-haspopup','dialog');
 nav.append(feed,button('Etkinlikler',events98,'events98'),market,buddies);
 head.append(button('Menü',communityMenu),share);badges96();paint98()
}else nav.replaceWith(button('Hobidaş ara',()=>search()));






if(!user){const p=document.createElement('p');p.textContent='Hesabın varsa aynı e-posta ve şifrenle giriş yap. Yeni hobidaşlar hemen üye olabilir.';const actions=document.createElement('div');actions.className='pub-entry';actions.append(button('Giriş yap',()=>account(false),'pub-primary'),button('Üye ol',()=>account(true)));root.append(actions);return}if(accountReady&&!me){const p=document.createElement('p');p.textContent='Yeni paylaşım yapmak için profilini oluştur.';root.append(p,button('Profil oluştur',setupProfile))}if(tab==='posts'&&!friendsOnly&&me)stories(root,n).catch(()=>{if(req===n)line(root,'Hikâyeler yüklenemedi.','small')});const list=document.createElement('div');list.className='pub-feed';list.textContent='Yükleniyor…';root.append(list);const k=tab,f=friendsOnly;Promise.resolve().then(async()=>{const ids=f?(await pairs()).filter(x=>x.accepted).map(other):null;if(n!==req)return;if(f&&!ids.length){list.textContent='Arkadaşlarını eklediğinde paylaşımları burada görünecek.';return}const q=table(k).select('*').order('created_at',{ascending:false}).limit(feedLimit);const [old,latest]=await Promise.all([oldRows(k,null,ids),query(f?q.in('owner',ids):q)]);const rows=merge(old,latest);await peopleFor(rows.map(x=>x.owner));if(n!==req||!list.isConnected)return;list.replaceChildren();const fragment=document.createDocumentFragment();
if(rows.length){
 const searchBox=document.createElement('input');searchBox.type='search';searchBox.placeholder=k==='posts'?'Akışta kişi, balık veya mera ara':'İlanlarda ara';searchBox.setAttribute('aria-label',searchBox.placeholder);
 const hint=document.createElement('small');hint.textContent='Yüklenen içeriklerde ara';fragment.append(searchBox,hint);
 const normalize=t=>String(t).toLocaleLowerCase('tr').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/ı/g,'i');
 if(k==='posts'&&window.Shore13){
  const now=Date.now(),since=Date.parse(Shore13.date(now)+'T00:00:00+03:00')-6*86400000;
  const best=Shore13.aggregate(rows,SPOTS_DB,HP94.RULES,now).rows.filter(r=>r.at>=since&&r.count>0).sort((a,b)=>b.count-a.count||b.at-a.at)[0];
  if(best){
   const focus=button((document.documentElement.lang==='en'?'Catch of the week':'Haftanın avı')+' · '+best.count+' · '+(HP6_FISH.find(f=>f[0]===best.species)?.[1]||best.species),()=>{
    searchBox.value='';searchBox.oninput();cards[rows.findIndex(r=>String(r.id)===best.id)]?.[0].scrollIntoView({block:'center'})
   },'primary16');
   focus.title='Son 7 gün · Yüklenen etiketli kullanıcı beyanlarında en yüksek adet';fragment.append(focus);
   line(fragment,document.documentElement.lang==='en'?'Highest count in loaded tagged reports over 7 days.':'Son 7 gün · Yüklenen etiketli beyanlarda en yüksek adet.','small')
  }
 }
 const cards=rows.map(x=>{const elem=card(x,k);fragment.append(elem);return [elem,normalize([memberName(x.owner),x.body,x.area,x.title,x.description].join(' '))]});
 searchBox.oninput=()=>{let count=0;const q=normalize(searchBox.value.trim());for(const [elem,t] of cards){const show=t.includes(q);elem.style.setProperty('display',show?'':'none','important');if(show)count++}hint.textContent=count+' / '+rows.length+' içerik'};
}
list.append(fragment);if((old.length===feedLimit||latest.length===feedLimit)&&feedLimit<1000)list.append(button('Daha eski kayıtları göster',()=>{feedLimit=Math.min(1000,feedLimit+50);renderPublic()}));if(!rows.length)list.textContent=f?'Arkadaşların henüz paylaşım yapmadı.':k==='posts'?'Henüz gönderi yok. İlk paylaşımı yap.':'Henüz genel ilan yok.'}).catch(e=>{if(n===req)list.textContent=e.message||'Akış alınamadı.'})}
hpViews.add('community','public',0,()=>{viewLegacy=false;mod.replaceChildren();const root=document.createElement('section');root.id='hpPubCommunity';mod.append(root);renderPublic()});
window.hp62Club=section=>tools96(section);
window.hp62OpenCompose=()=>compose('posts');
async function change(event,session){const uid=session?.user?.id||null;if(uid===auth()&&event!=='PASSWORD_RECOVERY')return;const t=++epoch;++req;++dialogSeq;window.dispatchEvent(new Event('hp-session13'));start13(null);user=session?.user||null;me=null;legacy=false;accountReady=false;refresh98();friendsOnly=false;feedLimit=50;people.clear();oldPeople.clear();if(d.open)d.close();paintHeader();renderPublic();if(event==='PASSWORD_RECOVERY'){recovery();return}window.hp96Session=null;if(viewLegacy)renderCommunity();if(!user){if(waiting96)document.querySelector('[data-hpnav=COMMUNITY]')?.click();return}try{await query(db.rpc('hp96_join'));if(t!==epoch)return;const [p,l]=await Promise.all([query(table('profiles').select('owner,name,photo,bag').eq('owner',uid).maybeSingle()),query(db.from('hp_members').select('id').eq('id',uid).maybeSingle())]);if(t!==epoch)return;me=p;legacy=!!l;if(p)people.set(uid,p);if(legacy)await legacyProfiles();if(t!==epoch)return;accountReady=true;refresh98();paintHeader();renderPublic();start13(uid);badges96();destination96();
 if(!p&&!d.open&&!document.querySelector('dialog[open]'))openDetails24()
 }catch(e){if(t===epoch){modal('Bağlantı hatası');error(e)}}}
function openDetails24(){
 const uid=auth(),stamp=epoch;
 if(!uid)return account();
 if(!accountReady)return;
 const active=()=>auth()===uid&&epoch===stamp;
 window.HPIntro24.profile({db,uid,active,create:!me,priorName:oldPeople.get(uid)?.name,
  complete:async name=>{
   if(!active())return;
   const saved=await query(table('profiles').insert({owner:uid,name}).select('owner,name,photo,bag').single());
   if(!active())return;
   me=saved;people.set(uid,me);oldPeople.set(uid,me);paintHeader();renderPublic()
  }})
}
window.hpPrivate24=openDetails24;
const welcomeKey='hp.welcome.v1';
function rememberWelcome(){
 try{localStorage.setItem(welcomeKey,'1')}catch{}
}
function prepareWelcome(){
 if(user||location.search.match(/[?&](code|error|token_hash|type)=/)||/access_token=|type=recovery/.test(location.hash))return;
 try{if(localStorage.getItem(welcomeKey))return}catch{}
 function show(){
  if(user||d.open||document.querySelector('dialog[open]'))return;
  try{if(localStorage.getItem(welcomeKey))return}catch{}
  window.HPIntro24.tour(()=>{if(!user&&!d.open)account(false,true)})
 }
 const splash=$('hp53splash');
 if(!splash||splash.hidden){show();return}
 const observer=new MutationObserver(()=>{
  if(!splash.hidden)return;
  observer.disconnect();show()
 });
 observer.observe(splash,{attributes:true,attributeFilter:['hidden']})
}
function accountHeader(root,register,welcome,email){
 d.classList.add('account24');
 const en=localStorage.getItem('hp10_locale')==='en',t=(a,b)=>en?b:a;
 const form=root.querySelector('form');
 form.elements.email.value=email;
 const tabs=document.createElement('div');
 tabs.className='authModes24';tabs.setAttribute('role','group');
 tabs.setAttribute('aria-label',t('Hesap işlemi','Account action'));
 for(const [mode,label] of [[false,t('Giriş yap','Sign in')],[true,t('Kayıt ol','Register')]]){
  const pick=button(label,()=>{
   if(mode===register)return;
   account(mode,welcome,form.elements.email.value);
   body.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  });
  pick.setAttribute('aria-pressed',String(mode===register));tabs.append(pick)
 }
 const intro=root.querySelector('p');
 intro.textContent=register?t('Avlarını yedeklemek ve topluluğa katılmak için hesabını oluştur.','Create an account to back up catches and join the community.'):t('Av kayıtlarına ve arkadaşlarına ulaşmak için giriş yap.','Sign in to access your catches and friends.');
 intro.after(tabs);
 if(register){
  const hint=document.createElement('small');hint.id='passwordHint24';
  hint.textContent=t('En az 10 karakter','At least 10 characters');
  form.elements.password.setAttribute('aria-describedby',hint.id);
  form.elements.password.after(hint)
 }
 if(welcome){
  d.classList.add('welcome24');
  root.append(button(t('Misafir olarak devam et','Continue as guest'),()=>d.close(),'guest24'));
  rememberWelcome()
 }
}
let sessionChanged24=false;
paintHeader();
db.auth.onAuthStateChange((event,s)=>{
 if(event==='INITIAL_SESSION')return;
 sessionChanged24=true;
 if(s?.user)rememberWelcome();
 setTimeout(()=>change(event,s),0)
});
db.auth.getSession().then(async({data,error})=>{
 if(error||sessionChanged24)return;
 const session=data?.session;
 if(session?.user)rememberWelcome();
 await change('INITIAL_SESSION',session);
 if(!session?.user&&!sessionChanged24)prepareWelcome()
}).catch(()=>{});


const other=x=>x.sender===auth()?x.recipient:x.sender;
const pairs=()=>query(table('friends').select('*'));
function task(label,fn,cls){return button(label,async e=>{const b=e.currentTarget,stamp=epoch;b.disabled=true;try{await fn()}catch(ex){if(stamp===epoch){if(d.open)error(ex);else alert(ex.message||'Bağlantıyı kontrol et.')}}finally{b.disabled=false}},cls)}
function line(parent,str,tag='p'){const p=document.createElement(tag);p.textContent=str;parent.append(p);return p}
async function relationships(id,root,s){
 const rows=await pairs();if(s!==dialogSeq)return;
 const x=rows.find(t=>other(t)===id),actions=document.createElement('div');actions.className='pub-tools';root.querySelector('.pub-profile').after(actions);
 const refresh=()=>{renderPublic();profile(id)};
 if(id===auth()){actions.append(button('Arkadaşlarım · '+rows.filter(t=>t.accepted).length,friendsPanel));return}
 if(!x)actions.append(task('Arkadaş ekle',async()=>{if(!await ensurePublicProfile())return;await query(table('friends').insert({recipient:id}));refresh()},'pub-primary'));
 else{
 if(!x.accepted&&x.recipient===auth())actions.append(task('İsteği kabul et',async()=>{await query(table('friends').update({accepted:true}).eq('sender',id).eq('recipient',auth()));refresh()},'pub-primary'));
 actions.append(task(x.accepted?'Arkadaşlıktan çıkar':x.sender===auth()?'İsteği geri çek':'Reddet',async()=>{if(x.accepted&&!confirm('Arkadaşlıktan çıkarılsın mı?'))return;await query(table('friends').delete().eq('sender',x.sender).eq('recipient',x.recipient));refresh()}))}
 actions.prepend(button('Mesaj gönder',()=>chat96(id),'pub-primary'));actions.append(task('Bildir',async()=>{if(!await ensurePublicProfile())return;const reason=prompt('Bildirim nedeni (500 karakter)')?.trim();if(reason){await query(table('flags').insert({target:id,reason:reason.slice(0,500)}));status('Bildirim alındı.')}}),task('Engelle',async()=>{if(!await ensurePublicProfile()||!confirm('Genel toplulukta birbirinizin profilini ve gönderilerini göremezsiniz. Arkadaşlık sona erer. Özel mesajlar kapanır.'))return;await query(table('blocks').insert({target:id}));d.close();renderPublic()}))
}
async function friendsPanel(){
 const r=modal('Arkadaşlarım'),s=dialogSeq;
 try{const [rows,blocks]=await Promise.all([pairs(),query(table('blocks').select('target'))]);await peopleFor(rows.map(other));if(s!==dialogSeq)return;
 r.append(button('Hobidaş ara',search));for(const [title,set] of [['Gelen istekler',rows.filter(x=>!x.accepted&&x.recipient===auth())],['Arkadaşlar',rows.filter(x=>x.accepted)],['Gönderilen istekler',rows.filter(x=>!x.accepted&&x.sender===auth())]]){if(set.length){line(r,title,'h3');for(const x of set)r.append(person(other(x)))}}
 if(!rows.length)line(r,'Bir profili açıp Arkadaş ekle seçeneğine dokunabilirsin.');
 if(blocks.length)line(r,'Engellenen profiller','h3');
 for(const x of blocks)r.append(task('Engeli kaldır · '+x.target.slice(0,6),async()=>{await query(table('blocks').delete().eq('target',x.target));renderPublic();friendsPanel()}))
 }catch(e){if(s===dialogSeq)error(e)}
}
function addStory(){
 if(!gate())return;
 const en23=document.documentElement.lang==='en';
 const r=modal(en23?'Create story':'Hikâye ekle');r.innerHTML='<form><label>Fotoğraf<input required type="file" accept="image/*"></label><label>Bölge (isteğe bağlı)<input type="text" maxlength="100"></label><label>Kimler görebilir?<select><option value="friends">Arkadaşlarım</option><option value="all">Tüm üyeler</option></select></label><p>24 saat görünür. Görüntüleyenler ve yanıtlar yalnızca sana gösterilir.</p><button class="pub-primary">Paylaş</button></form>';
 const f=r.firstChild,s=dialogSeq;
 if(en23){
  const labels=f.querySelectorAll('label');labels[1].firstChild.nodeValue='Area (optional)';labels[2].firstChild.nodeValue='Audience';
  const select=f.querySelector('select');select.options[0].text='Friends';select.options[1].text='All members';
  f.querySelector('p').textContent='Visible for 24 hours. Only you see viewers and replies.';f.querySelector('button').textContent='Share'
 }
 const x=data?.spotKey?.startsWith(spot().lat+','+spot().lon+',')?hourData(data,currentIndex(data)):null;
 const last=read('v94_av_results',[]).filter(HP94.validResult).sort((a,b)=>b.at-a.at)[0];
 const choice=el96('select','',f);choice.setAttribute('aria-label',en23?'Story info card':'Hikâye bilgi kartı');choice.add(new Option(en23?'No card':'Kart ekleme',''));
 if(x&&Math.abs(Date.now()-HP94.parseTime(x.time))<3600000&&Number.isFinite(x.temp)&&Number.isFinite(x.wind)){const label=(en23?'Forecast · ':'Hava · ')+x.time.replace('T',' ')+' · '+x.temp+' °C · '+x.wind+(en23?' km/h':' km/sa');choice.add(new Option(label,label))}
 if(last){const label=(en23?'Latest trip · ':'Son av · ')+(HP6_FISH.find(t=>t[0]===last.species)?.[1]||last.species)+' · '+last.count+(en23?' fish · ':' adet · ')+last.minutes+(en23?' min':' dk');choice.add(new Option(label,label))}
 const submit=f.querySelector('button'),area=f.elements[1],audience=f.elements[2];submit.before(choice);const render14=HP222.editor(f,x,{choose:choose14,pick:pick222,compress,photoOk,place:spot().personal||spot().custom?'':spot().name,catchText:last?'🎣 '+(HP6_FISH.find(t=>t[0]===last.species)?.[1]||last.species)+' × '+last.count+' · '+last.minutes+(en23?' min':' dk'):''});
 f.onsubmit=e=>{e.preventDefault();action(submit,async()=>{const photo=render14();if(s!==dialogSeq||!await ensurePublicProfile())return;await query(table('stories').insert({photo,card999:choice.value||null,area:area.value.trim(),friends_only:audience.value==='friends'}));d.close();renderPublic()})}
}
let cleanup96=()=>{},waiting96=new URLSearchParams(location.search).get('hpnotify');
function endView(){refreshInbox13=null;cleanup96();cleanup96=()=>{};d.classList.remove('chat96','story96','compose223','account24','welcome24')}
d.addEventListener('close',()=>{if(!d.open){++dialogSeq;endView()}});
const el96=(tag,cls,parent)=>{const e=document.createElement(tag);e.className=cls;parent.append(e);return e};
const memberName=id=>people.get(id)?.name||oldPeople.get(id)?.name||'Hobidaş';
const active96=s=>s===dialogSeq&&d.open;
function mini96(id,caption,cb){
 const b=button('',cb,'mini96');b.innerHTML=avatar(people.get(id)||oldPeople.get(id));const x=el96('span','',b);
 line(x,memberName(id),'b');line(x,caption,'small');return b
}
function icon96(icon,title,fn){const b=button('',fn,'icon96');b.setAttribute('aria-label',title);b.title=title;b.innerHTML='<i class="fa-solid fa-'+icon+'" aria-hidden="true"></i><span>'+title+'</span>';return b}
let badgeSeq25=0;
async function badges96(){
 if(!me||document.hidden)return;const stamp=epoch,uid=auth(),request25=++badgeSeq25;
 try{const [a,b]=await Promise.all([table('alerts').select('id',{head:true,count:'exact'}).eq('seen',false).neq('kind','dm'),table('dm').select('id',{head:true,count:'exact'}).eq('recipient',uid).eq('seen',false)]);
 if(request25!==badgeSeq25||stamp!==epoch||a.error||b.error)return;
 for(const [id,count,title] of [['alert96',a.count,'Bildirimler'],['mail96',b.count,'Mesajlar']]){const e=$(id);if(e){if(count)e.dataset.unread=count>99?'99+':String(count);else delete e.dataset.unread;e.setAttribute('aria-label',title+(count?' · '+count+' okunmamış':''))}}
 }catch{}
}
setInterval(badges96,30000);document.addEventListener('visibilitychange',badges96);
async function inbox96(){
 if(!gate())return;const root=modal('Mesajlar'),s=dialogSeq;
 root.append(button('Yeni mesaj',()=>search(true),'pub-primary'));
 try{const rows=await query(db.rpc('hp96_inbox'));await peopleFor(rows.map(x=>x.peer));if(!active96(s))return;
 if(!rows.length)line(root,'Henüz mesaj yok. Bir profil seçerek sohbet başlat.');
 if(!rows.length){refreshInbox13=()=>{if(active96(s))inbox96()};return}
 const input=el96('input','',root);input.type='search';input.placeholder='Sohbetlerde kişi ara';input.setAttribute('aria-label',input.placeholder);
 const unread=button('Okunmamış ('+rows.filter(m=>Number(m.unread)>0).length+')',()=>{only=!only;render()},'pub-link');
 root.append(unread);
 const list=el96('div','',root);
 let only=false;
 const normalize=x=>x.toLocaleLowerCase('tr').replace(/ı/g,'i');
 rows.sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
 function render(){
  unread.setAttribute('aria-pressed',String(only));
  unread.textContent=only?'Tüm sohbetleri göster':'Okunmamış ('+rows.filter(m=>Number(m.unread)>0).length+')';
  list.replaceChildren();
  for(const m of rows){
   const count=Number(m.unread);
   if((only&&!count)||!normalize(memberName(m.peer)).includes(normalize(input.value.trim())))continue;
   const b=mini96(m.peer,m.body.slice(0,95),()=>chat96(m.peer));list.append(b);
   line(b,count?count+' yeni':hp61Date(m.created_at),'small');if(count)b.classList.add('new96')
  }
  if(!list.children.length)line(list,input.value.trim()?'Eşleşen sohbet yok.':'Okunmamış mesajın yok.')
 }
 input.oninput=render;render();
 let serial=0;
 refreshInbox13=async()=>{const n=++serial;try{const next=await query(db.rpc('hp96_inbox'));if(n!==serial||!active96(s))return;
 await peopleFor(next.map(x=>x.peer));if(n!==serial||!active96(s))return;
 rows.splice(0,rows.length,...next.sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)));render()
 }catch(e){if(active96(s))error(e)}};
 }catch(e){if(active96(s))error(e)}
}
function invite18(raw){
 const match=/^Birlikte ava çıkalım mı\? (.+? TSİ) · Mera · (.+?)\s*https:\/\/www\.google\.com\/maps\?q=(\d{2}\.\d{5}),(\d{2}\.\d{5})$/u.exec(raw);
 if(!match)return;
 const [,when,name,lat,lon]=match;
 const p=places14().find(v=>v.name===name.trim()&&v.lat.toFixed(5)===lat&&v.lon.toFixed(5)===lon);
 if(!p)return;
 const date=/^(\d{1,2}) (\S+) (\d{4})(?: \S+)? (\d\d:\d\d) TSİ$/.exec(when);
 const month=date&&'Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(' ').indexOf(date[2])+1;
 const start=month?Date.parse(date[3]+'-'+String(month).padStart(2,'0')+'-'+date[1].padStart(2,'0')+'T'+date[4]+'+03:00'):NaN;
 return Number.isFinite(start)?{when,p,start}:null
}
function accepted11(rows,hidden,now){
 const visible=rows.filter(m=>!m.removed16&&!hidden.has(m.id));
 const replies=new Map(visible.filter(r=>r.reply13&&r.body==='Katılıyorum').map(r=>[r.reply13,r]));
 const trips=[];
 for(const m of visible){
  const r=replies.get(m.id);
  if(!r||r.sender!==m.recipient||r.recipient!==m.sender||m.edited16||r.edited16)continue;
  const info=invite18(m.body);
  if(info&&info.start<=now&&Date.parse(r.created_at)<=info.start)trips.push({...info,id:m.id});
 }
 return trips.sort((a,b)=>b.start-a.start)
}
function history11(form,uid,peer){
 const t=(a,b)=>document.documentElement.lang==='en'?b:a;
 const panel=el96('dialog','',form.parentElement);
 panel.style.cssText='width:min(92vw,400px);max-height:70dvh;overflow:auto;border:0;border-radius:16px;padding:16px;color:inherit;background:Canvas;color:CanvasText';
 panel.append(button(t('Kapat','Close'),()=>panel.close()));
 line(panel,t('Ortak av geçmişi','Shared fishing history'),'h3');
 line(panel,t('Yüklenen mesajlardaki kabul edilmiş geçmiş davetler. Gerçekleşen avları yalnız bu cihazda işaretle.','Past accepted invites in loaded messages. Mark completed trips on this device only.'));
 const list=el96('div','',panel);
 panel.onclose=()=>panel.remove();
 form.renderTrips11=()=>{
  if(!panel.isConnected||auth()!==uid)return;
  list.replaceChildren();
  const trips=form.trips11?.()||[];
  if(!trips.length)line(list,t('Kayıt yok. Daha eski mesajları yüklemeyi dene.','No trips found. Try loading older messages.'));
  for(const trip of trips){
   const item=el96('article','',list);
   line(item,trip.p.name,'strong');
   line(item,new Date(trip.start).toLocaleString(t('tr-TR','en-GB'),{timeZone:'Europe/Istanbul',dateStyle:'medium',timeStyle:'short'})+' UTC+3');
   const label=el96('label','',item),input=el96('input','',label);
   input.type='checkbox';input.style.width='auto';
   const photos=el96('details','fold15',item);line(photos,t('Ortak av albümü','Shared trip album'),'summary');
   line(photos,t('Bu davete yanıt olarak gönderilmiş, yüklenen sohbet fotoğrafları.','Loaded chat photos sent as replies to this invitation.'),'small');
   const grid=el96('div','album15',photos);
   const attach=button(t('Daveti yanıtla ve fotoğraf seç','Reply with a photo'),()=>{
    const m=form.invitation16?.(trip);if(!m||uid!==auth())return;
    panel.close();form.reply(m);form.albumPick16?.()
   });
   photos.append(attach);
   photos.ontoggle=async()=>{
    grid.replaceChildren();if(!photos.open)return;
    const ids=form.album16?.(trip).filter(m=>m.body==='Fotoğraf').slice(0,24).map(m=>m.id)||[];
    if(!ids.length)return line(grid,t('Henüz fotoğraf yok.','No photos yet.'),'small');
    try{
     for(let i=0;i<ids.length&&photos.open&&grid.isConnected;i+=4){
      const items=await query(table('dm').select('id,attachment').in('id',ids.slice(i,i+4)).eq('reply13',trip.id).eq('removed16',false));
      if(!grid.isConnected||!photos.open||uid!==auth())return;
      for(const m of items)if(photoOk(m.attachment)&&form.album16(trip).some(x=>x.id===m.id)){
       const img=el96('img','',grid);img.alt=t('Av fotoğrafı','Trip photo');img.src=m.attachment;expand14(img)
      }
     }
    }catch{if(grid.isConnected)line(grid,t('Fotoğraflar alınamadı.','Could not load photos.'))}
   };
   const key=['hp11_trip',uid,peer,trip.id].join(':');
   HP222.trip(item,report=>{
    const msg=form.querySelector('input[aria-label="Özel mesaj"]')||form.querySelector('input:not([type=file])'),m=form.invitation16?.(trip);
    if(!m||uid!==auth()||!msg)return;
    if(msg.value.trim()&&!confirm(t('Mevcut taslak değiştirilsin mi?','Replace current draft?')))return;
    panel.close();form.reply(m);msg.value=report;msg.dispatchEvent(new Event('input',{bubbles:true}));msg.focus()
   });
   label.append(t(' Birlikte avlandık',' We fished together'));
   try{input.checked=localStorage.getItem(key)==='1'}catch{input.disabled=true}
   input.onchange=()=>{
    if(auth()!==uid){panel.close();return}
    try{if(input.checked)localStorage.setItem(key,'1');else localStorage.removeItem(key)}
    catch{input.checked=!input.checked;line(item,t('Kaydedilemedi','Could not save'))}
   }
  }
 };
 form.renderTrips11();panel.showModal()
}
function card18(x,m,form,rows){
 let card=x.querySelector('.invite18');
 if(!card&&!m.body?.startsWith('Birlikte ava çıkalım mı? '))return false;
 const info=card?.info18||invite18(m.body);
 if(!info)return false;
 const {when,p,start}=info,mine=m.sender===auth();
 if(!card){
  card=el96('div','invite18',x);card.info18=info;
  line(card,'Birlikte ava çıkalım mı?','strong');line(card,when);
  const a=el96('a','',card);a.href=url14(p);a.target='_blank';a.rel='noopener noreferrer';a.textContent=p.name+' · Haritada aç ↗';
  const calendar=button('Takvime ekle',()=>{
   const fmt=t=>new Date(t).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
   const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Hobidas//Pusula 10//TR','BEGIN:VEVENT',
    'UID:'+m.id+'@hobidas','DTSTAMP:'+fmt(Date.now()),'DTSTART:'+fmt(start),'SUMMARY:Av daveti',
    'GEO:'+p.lat+';'+p.lon,'URL:'+url14(p),...(window.HP22?.alarm()||[]),'END:VEVENT','END:VCALENDAR',''];
   const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}));
   link.download='Hobidas-Av.ics';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  });card.append(calendar);
  card.append(button('Merayı aç',()=>{if(d.open)d.close();showPage('PUSULA');selectSpotById(p.id)}));
  const join=button('Katıl',async()=>{
   if(join.disabled||auth()!==m.recipient||!x.isConnected)return;
   if(start<=Date.now()){join.disabled=true;join.textContent='Süresi geçti';return}
   join.disabled=true;join.textContent='Gönderiliyor…';
   try{
    const prev=await query(table('dm').select('id,removed16').eq('sender',m.recipient).eq('recipient',m.sender).eq('reply13',m.id).eq('body','Katılıyorum'));
    if(!x.isConnected||auth()!==m.recipient)return;
    if(start<=Date.now()){join.textContent='Süresi geçti';return}
    if(!prev.some(r=>!r.removed16))await query(table('dm').insert({recipient:m.sender,body:'Katılıyorum',reply13:m.id}));
    join.textContent='Katıldın';form.sync16(true)
   }catch(e){join.disabled=false;join.textContent='Katıl';alert('Katılım doğrulanamadı. Tekrar dene.')}
  },'pub-primary');
  card.join18=join;card.append(join)
 }
 const joined=rows.some(r=>r.reply13===m.id&&r.sender===m.recipient&&!r.removed16&&r.body==='Katılıyorum');
 const b=card.join18,expired=start<=Date.now();
 if(b.textContent!=='Gönderiliyor…'||joined){
  b.hidden=mine&&!joined;b.disabled=mine||joined||expired;
  b.textContent=joined?(mine?'Katılıyor':'Katıldın'):expired?'Süresi geçti':'Katıl'
 }
 return true
}
function chat96(id){
 if(!gate()||!id||id===auth())return;
 const uid=auth(),root=modal('Mesajlar'),s=dialogSeq;d.classList.add('chat96');
 const top=el96('div','chatTop96',root);top.append(icon12('back','Gelen kutusuna dön',inbox96),person(id));
 const box=el96('div','chatLog96',root),form=el96('form','write96',root);
 box.setAttribute('aria-live','polite');form.innerHTML='<input aria-label="Özel mesaj" placeholder="Mesaj yaz…" autocomplete="off" maxlength="2000" required><button class="pub-primary">Gönder</button>';
 let busy=false,again=false,last='',limit=60;
 const jump=button('↓',()=>{box.scrollTo({top:box.scrollHeight,behavior:window.HP221?.reduced()?'instant':'smooth'});jump.hidden=true},'jumpChat15');
 jump.setAttribute('aria-label','Son mesaja git');jump.hidden=true;box.after(jump);
 box.addEventListener('scroll',()=>jump.hidden=box.scrollHeight-box.clientHeight-box.scrollTop<160,{passive:true});
 const key10='hp_hide10_'+uid+'_'+id,hidden=new Set(JSON.parse(localStorage.getItem(key10)||'[]')),observers=[],nodes=new Map();
 async function sync(force=false){
 if(document.hidden||!active96(s))return;if(busy){again=true;return}busy=true;
 try{
 const rows=await query(table('dm').select('id,sender,recipient,body,created_at,seen,has_media,story_origin,sr13,rr13,reply13,edited16,removed16').or('and(sender.eq.'+uid+',recipient.eq.'+id+'),and(sender.eq.'+id+',recipient.eq.'+uid+')').order('created_at',{ascending:false}).limit(limit));
 if(!active96(s))return;
 form.trips11=()=>accepted11(rows,hidden,Date.now());
 form.album16=trip=>{
  if(!active96(s)||!form.trips11().some(t=>t.id===trip.id))return [];
  return rows.filter(m=>m.reply13===trip.id&&m.has_media&&!m.story_origin&&!m.removed16&&!hidden.has(m.id))
 };
 form.invitation16=trip=>active96(s)&&form.trips11().some(t=>t.id===trip.id)&&rows.find(m=>m.id===trip.id);
 const key=JSON.stringify(rows.map(x=>[x.id,x.seen,x.sr13,x.rr13,x.edited16,x.removed16]));
 if(key===last){
 for(const card of box.querySelectorAll('.invite18')){
  const b=card.join18;
  if(b&&!b.disabled&&card.info18.start<=Date.now()){b.disabled=true;b.textContent='Süresi geçti'}
 }
}
 if(key!==last||!box.childNodes.length){
 form.renderTrips11?.();
 const pinned=force||!last||box.scrollHeight-box.scrollTop-box.clientHeight<75,dist=box.scrollHeight-box.scrollTop,anchor=pinned?null:[...box.querySelectorAll('.bubble96')].find(n=>n.getBoundingClientRect().bottom>box.getBoundingClientRect().top),before=anchor?.getBoundingClientRect().top;last=key;const previous=box.firstChild;if(previous&&!previous.classList?.contains('bubble96'))previous.remove();
 for(const [k,n] of nodes)if(!rows.some(m=>m.id===k)){n.remove();nodes.delete(k)}
 if(rows.length===limit)box.prepend(button('Daha eski mesajlar',()=>{limit+=60;sync()},'pub-link'));
 if(!rows.length)line(box,'Sohbeti başlat. Mesajları yalnızca ikiniz görebilirsiniz.','small');
 for(const m of rows.slice().reverse()){
 if(hidden.has(m.id))continue;let existing=nodes.get(m.id);if(existing&&existing.dataset.edited!==JSON.stringify([m.edited16,m.removed16])){existing.remove();nodes.delete(m.id);existing=null}
 if(existing){if(m.removed16)continue;card18(existing,m,form,rows);decorate13(existing,m,form,rows,nodes,hidden);if(existing.dataset.seen!==String(m.seen)){existing.dataset.seen=String(m.seen);if(m.sender===uid)existing.querySelector('.stamp10').textContent=hp61Date(m.created_at)+(m.seen?' · Görüldü':' · Gönderildi')}continue}
 const mine=m.sender===uid,x=el96('div',mine?'bubble96 mine96':'bubble96',box);
 nodes.set(m.id,x);x.dataset.edited=JSON.stringify([m.edited16,m.removed16]);x.dataset.seen=String(m.seen);{const next=rows.slice(0,rows.indexOf(m)).reverse().find(y=>nodes.has(y.id));if(next)box.insertBefore(x,nodes.get(next.id))}
 if(m.removed16){line(x,'Mesaj silindi','small');continue}if(m.edited16)line(x,'Düzenlendi','small');actions10(x,m,form,key10,hidden);if(!card18(x,m,form,rows))content14(x,m.body);if(m.has_media||m.story_origin)inline9910(x,m,box,observers);line(x,hp61Date(m.created_at)+(mine?(m.seen?' · Görüldü':' · Gönderildi'):''),'small').classList.add('stamp10');decorate13(x,m,form,rows,nodes,hidden)}
 if(anchor?.isConnected)box.scrollTop+=anchor.getBoundingClientRect().top-before;else box.scrollTop=pinned?box.scrollHeight:box.scrollHeight-dist;
 }
 if(rows.some(x=>x.recipient===uid&&!x.seen)&&!document.hidden&&active96(s)){
 const visible=rows.filter(x=>x.recipient===uid&&!x.seen).map(x=>x.id);
 for(let i=0;i<visible.length;i+=60){await query(table('dm').update({seen:true}).in('id',visible.slice(i,i+60)).eq('recipient',uid))}
 badges96()}
 }catch(e){if(active96(s))error(e)}finally{busy=false;if(again&&active96(s)){again=false;sync(true)}}
 }
 form.sync16=sync;
 const typing=el96('small','typing16',top);let last16=0;
 form.typing16=async writing=>{if(document.hidden&&writing!==false)return;if(writing&&Date.now()-last16<2200)return;if(writing!==null)last16=writing?Date.now():0;
 try{const yes=await query(db.rpc('hp_typing16',{peer_id:id,writing}));typing.textContent=yes?'Yazıyor…':''}catch{typing.textContent=''}};
 const timer16=setInterval(()=>form.typing16(null),3000);form.addEventListener('submit',()=>form.typing16(false));
 const cleanupVoice=composer12(form,id,s,sync,box);activeChat13={id,sync,badge:el96('span','online13',top)};pulse13();
 const resume=()=>{if(!document.hidden&&navigator.onLine)sync(true)};
 document.addEventListener('visibilitychange',resume);
 let cycles=0;const tick=setInterval(()=>{if(!document.hidden&&navigator.onLine&&(!connected13||++cycles%5===0))sync()},4500);cleanup96=()=>{document.removeEventListener('visibilitychange',resume);clearInterval(timer16);form.typing16(false);activeChat13=null;pulse13();clearInterval(tick);cleanupVoice();observers.forEach(stop=>stop());box.querySelectorAll("audio").forEach(a=>a.pause())};sync(true);


}
const labels96={request:'Arkadaşlık isteği gönderdi',accept:'Arkadaşlık isteğini kabul etti',like:'Gönderini beğendi',reply:'Gönderine yorum yaptı',oldlike:'Gönderini beğendi',oldreply:'Gönderine yorum yaptı',oldlisting:'İlanına yorum yaptı',listing:'İlanına yorum yaptı',story:'Hikâye paylaştı',storyreply:'Hikâyeni yanıtladı',feed:'Yeni gönderi paylaştı'};
async function alerts96(){
 if(!gate())return;const root=modal('Bildirimler'),s=dialogSeq;
 const head=el96('div','pub-tools',root);head.append(button('Arkadaşlık istekleri',friendsPanel),button('Telefon ayarları',()=>{d.close();showPage('SETTINGS')}));
 try{const rows=await query(table('alerts').select('*').neq('kind','dm').order('created_at',{ascending:false}).limit(80));await peopleFor(rows.map(x=>x.actor));if(!active96(s))return;
 if(!rows.length)line(root,'Yeni bildirim yok.');
 for(const x of rows){const b=mini96(x.actor,(labels96[x.kind]||'Yeni etkinlik')+' · '+hp61Date(x.created_at),()=>openAlert96(x));if(!x.seen)b.classList.add('new96');root.append(b)}
 const ids=rows.filter(x=>!x.seen).map(x=>x.id);if(ids.length)await query(table('alerts').update({seen:true}).in('id',ids));badges96()
 }catch(e){if(active96(s))error(e)}
}
async function openAlert96(x){
 if(x.kind.startsWith('story'))return viewStory(x.item);
 if(!x.item)return profile(x.actor);
 const k=x.kind.includes('listing')?'listings':'posts',old=x.kind.startsWith('old'),r=modal(k==='posts'?'Gönderi':'İlan'),s=dialogSeq;
 try{const row=await query((old?legacyTable(k):table(k)).select('*').eq('id',x.item).maybeSingle());if(!active96(s))return;
 if(!row)return line(r,'Bu içeriğe artık ulaşılamıyor.');r.append(card({...row,owner:row.owner||row.author,legacy:old},k))}catch(e){if(active96(s))error(e)}
}
function product999(name){
 const r=modal('Ekipman kataloğu'),key=name.toLocaleLowerCase('tr');
 line(r,name,'h3');
 const found=hp56list.filter(p=>[p.listedName,[p.brand,p.model,p.variant].filter(Boolean).join(' ')].some(t=>t&&(t.toLocaleLowerCase('tr').includes(key)||key.includes(t.toLocaleLowerCase('tr')))));
 for(const p of found.slice(0,12)){const box=el96('article','item994',r);line(box,p.listedName||[p.brand,p.model,p.variant].join(' '),'strong');line(box,p.spec||'Teknik bilgi girilmemiş');if(/^https:\/\//.test(p.source||'')){const a=line(box,'Ürün kaynağı','a');a.href=p.source;a.rel='noopener noreferrer';a.target='_blank'}}
 if(!found.length)line(r,'Bu kişisel ekipman katalogda bulunamadı.');
}
async function geo999(){
 const r=modal('Konum bildirimleri'),seq=dialogSeq;
 const rows=await query(db.from('hp_geo999').select('*').eq('done',false).order('stamp').limit(100));
 if(seq!==dialogSeq)return;
 const places=SPOTS_DB.filter(p=>!p.personal),pick=el96('select','',r);
 for(const p of places)pick.add(new Option(p.name,p.id));
 pick.value=spot().id;
 const note=el96('textarea','',r);note.placeholder='İnceleme notu ve kaynak · tüm ziyaretçilere görünür';note.maxLength=300;
 async function save(checked){
 if(!pick.value||note.value.trim().length<3)throw Error('Bir mera seç ve inceleme notu ekle.');
 if(!confirm('Konum durumu ve not yayımlansın mı?'))return;
 await query(db.from('hp_sites999').upsert({spot:pick.value,note:note.value.trim(),checked,stamp:new Date().toISOString()}));status('Kaydedildi.')
 }
 r.append(task('Konumu doğrula',()=>save(true)),task('İncelemeye al',()=>save(false)));
 line(r,'Bekleyen bildirimler · '+rows.length,'h3');
 for(const x of rows){const b=el96('article','item994',r);line(b,places.find(p=>p.id===x.spot)?.name||x.spot,'strong');line(b,x.reason);b.append(button('Seç',()=>{pick.value=x.spot;pick.scrollIntoView()}),task('İşlendi',async()=>{await query(db.from('hp_geo999').update({done:true}).eq('id',x.id));b.remove()}))}
}
async function buddies999(area){
 if(!user)return account();
 const r=modal(area?'Mera paylaşımları':'Av arkadaşı ilanları'),seq=dialogSeq;
 r.append(button(area?'Bu meradan paylaş':'İlan oluştur',()=>compose('posts',null,!area,area)));
 let q=table('posts').select('*').order('created_at',{ascending:false}).limit(30);
 const rows=await query(area?q.eq('area',area):q.eq('buddy999',true));
 await peopleFor(rows.map(x=>x.owner));if(seq!==dialogSeq)return;
 if(!rows.length)line(r,'Henüz paylaşım yok.');
 for(const x of rows){const b=el96('article','item994',r);b.append(person(x.owner));line(b,x.area||'');content14(b,x.body);if(photoOk(x.photo)){const im=el96('img','',b);im.src=x.photo;expand14(im);im.style.width='100%'}if(x.gear999)b.append(button(x.gear999,()=>product999(x.gear999)));if(x.owner!==auth())b.append(button('Profili aç',()=>profile(x.owner)))}
}
window.hpPosts999=area=>buddies999(area).catch(error);
function communityMenu(){
 if(!user)return account();
 const root=modal('Topluluk menüsü'),seq=dialogSeq;
 const show=k=>{d.close();friendsOnly=k==='friends';tab=friendsOnly?'posts':k;feedLimit=50;renderPublic()};
 const group17=title=>{const group=el96('details','fold17',root);line(group,title,'summary');return el96('div','quick10',group)};
 const quick=el96('div','quick10',root);
 quick.append(button('Hobidaş ara',()=>search()),button('Arkadaş istekleri',friendsPanel),button('Arkadaş akışı',()=>show('friends')),button('Kaydedilenler',openSaved99));
 group17('Paylaşımlar ve ilanlar').append(button('İkinci el',()=>show('listings')),task('Av arkadaşı ilanları',()=>buddies999()),task('Bu meradaki paylaşımlar',()=>buddies999(spot().name)),button('Türlerim ve rozetlerim',()=>{modal('Av defterim').innerHTML=window.hp999.book()}));
 const options=[
 ['Birlikte ava çık',[['event','Etkinlikler','Av planla veya bir buluşmaya katıl.'],['chat','Genel sohbet','Tüm üyelerle yazış.'],['expense','Ortak masraflar','Yol ve malzeme giderlerini kaydet.']]],
 ['Avını yönet',[['live','Canlı av','Kıyıda süreyi başlat ve avını kaydet.'],['assistant','Takım önerisi','Seçili mera ve çantandaki yemleri incele.'],['rank','Lig ve rozetler','Aylık sıralamayı incele.']]],
 ['Kişisel alan',[['personal','Kayıtlarım','Favoriler ve özel meralarına ulaş.'],['backup','Bulut yedeği','Yedek oluştur veya kayıtlarını geri yükle.']]]
 ];
 for(const [title,items] of options){
   const group=group17(title);
   for(const [key,name,description] of items){
     const b=button('',()=>{d.close();tools96(key)},'choice971');
     line(b,name,'strong');b.title=description;group.append(b);
   }
 }
 const uid=auth();
 query(db.from('hp_admin_roles').select('role').eq('owner',uid).maybeSingle()).then(row=>{
   if(row?.role!=='super_admin'||auth()!==uid||seq!==dialogSeq||!d.open)return;
   const b=button('',()=>admin994(),'choice971');
   line(b,'Süper yönetici','strong');line(b,'Üyeler, içerikler, şikâyetler, duyuru ve işlem geçmişi.','small');root.prepend(b);
 }).catch(()=>{});
}
async function admin994(k='summary',skipn=0,note=''){
 const names={profiles:'Üyeler',posts:'Gönderiler',listings:'İlanlar',comments:'Yorumlar',stories:'Aktif hikâyeler',audit:'İşlem geçmişi'};
 const root=modal(names[k]||'Süper yönetici'),seq=dialogSeq;
 const rpc=args=>query(db.rpc('hp_admin994',{k,...args}));
 root.append(button(k==='summary'?'‹ Topluluk menüsü':'‹ Yönetim',()=>k==='summary'?communityMenu():admin994(),'pub-link'));
 status('Yükleniyor…');
 try{
 const data=await rpc({skipn,note});if(seq!==dialogSeq)return;status('');
 if(k==='summary'){
 const grid=el96('div','grid994',root);window.HPV10?.admin(root);
 for(const [key,v] of Object.entries(data))line(grid,key+' · '+v,'strong');
 root.append(button('Şikâyetleri incele',reportInbox,'pub-primary'),task('Mera doğrulama ve bildirimler',geo999));
 const menus=el96('div','grid994',root);
 for(const [key,title] of Object.entries(names))menus.append(button(title,()=>admin994(key)));
 line(root,'Üye kısıtlaması yeni gönderi, ilan, hikâye, yorum ve etkinlik sohbeti yazmayı durdurur. Gizlenen içerik yöneticiye görünür. Özel mesajlar ve eski ekip kayıtları kapsam dışıdır.','small');
 line(root,'Topluluk duyurusu','h3');
 const field=el96('textarea','',root);field.maxLength=500;field.placeholder='Tüm üyelerin göreceği metin';field.style.width='100%';
 const old=await query(db.from('hp_notice994').select('body').maybeSingle());if(seq!==dialogSeq)return;
 field.value=old?.body||'';
 root.append(task('Duyuruyu güncelle',async()=>{
 const body=field.value.trim();if(!confirm(body?'Bu duyuru tüm üyelere gösterilsin mi?':'Duyuru kaldırılsın mı?'))return;
 await rpc({k:'notice',note:body});status('Duyuru kaydedildi.');renderPublic()
 },'pub-primary'));return
 }
 if(k!=='audit'){
 const search=el96('input','',root);search.type='search';search.placeholder='Üye adı, içerik veya kayıt numarası';search.value=note;search.style.width='100%';
 root.append(button('Ara',()=>admin994(k,0,search.value.trim())));
 search.onkeydown=e=>{if(e.key==='Enter')admin994(k,0,search.value.trim())}
 }
 if(!data?.length)line(root,'Kayıt bulunamadı.');
 for(const x of data||[]){
 const box=el96('article','item994',root);
 if(k==='audit'){
 line(box,(names[x.kind]||'Duyuru')+' · '+(x.kind==='notice'?'Güncelleme':x.active?'Kısıtlama':'Geri alma'),'strong');
 line(box,new Date(x.stamp).toLocaleString('tr')+' · '+x.target,'small');line(box,x.reason);continue
 }
 line(box,(x.name||'Üye')+(x.blocked?' · Kısıtlı':''),'strong');
 line(box,new Date(x.created_at).toLocaleDateString('tr')+' · '+x.id,'small');
 if(k!=='profiles')line(box,x.txt||'Görsel içerik');
 if(['posts','stories','listings'].includes(k))box.append(task('Görseli incele',async()=>{
 const r=await query(db.from('hp_public_'+k).select(k==='posts'?'photo,gallery':'photo').eq('id',x.id).maybeSingle());
 if(seq!==dialogSeq)return;
 box.querySelectorAll('img').forEach(img=>img.remove());
 const photos=[r?.photo,...(r?.gallery||[])].filter(photoOk);
 if(!photos.length)status('Görüntülenecek fotoğraf yok.');
 for(const src of photos){const img=el96('img','',box);img.alt='İçerik önizlemesi';img.src=src;img.style.width='100%'}
 }));
 const label=x.blocked?'Kısıtlamayı kaldır':k==='profiles'?'Yazmayı kısıtla':'İçeriği gizle';
 box.append(task(label,async()=>{
 const reason=prompt(label+' · Gerekçe (3–160 karakter)');if(!reason)return;
 if(reason.trim().length<3||reason.length>160)throw Error('Gerekçe 3–160 karakter olmalı.');
 if(!confirm((x.name||'Üye')+' · '+label+'?'))return;
 await rpc({t:x.id,onoff:!x.blocked,note:reason});if(dialogSeq===seq){renderPublic();admin994(k,skipn,note)}
 }))
 }
 if(skipn)root.append(button('Önceki',()=>admin994(k,skipn-30,note)));
 if(data?.length===30)root.append(button('Sonraki',()=>admin994(k,skipn+30,note)));
 }catch(e){if(dialogSeq===seq)error(e)}
}
async function reportInbox(){
 const root=modal('Şikâyetler'),seq=dialogSeq,uid=auth();
 const stats=line(root,'','small');let onlyOpen=false;
 function filterReports(){
 const entries=[...root.querySelectorAll('[data-reviewed]')];const total=entries.filter(x=>x.dataset.reviewed==='false').length;
 stats.textContent='Yüklenen '+entries.length+' şikâyet · '+total+' bekliyor';
 for(const x of entries)x.style.display=onlyOpen&&x.dataset.reviewed==='true'?'none':'';
 }
 const filterButton=button('Sadece bekleyenler',()=>{onlyOpen=!onlyOpen;filterButton.textContent=onlyOpen?'Tümünü göster':'Sadece bekleyenler';filterReports()});root.append(filterButton);

 const back=button('‹ Topluluk menüsü',communityMenu,'pub-link');
 root.append(back);
 // V10.1.4 · Profil bildirimleri ("Bildir" ile gelen, hp_public_flags). Okuma yetkisi yoksa hata mesajı gösterilir.
 const flagBox=el96('div','',root);
 const flagButton=task('Profil bildirimlerini göster',async()=>{
   const rows=await query(table('flags').select('*').limit(50));
   if(seq!==dialogSeq)return;
   flagButton.remove();flagBox.replaceChildren();line(flagBox,'Profil bildirimleri','h3');
   const list=(rows||[]).slice().sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
   if(!list.length)line(flagBox,'Henüz profil bildirimi yok.');
   for(const f of list){
     const card=el96('article','choice971',flagBox);
     line(card,'Profil'+(f.created_at?' · '+hp61Date(f.created_at):''),'strong');
     line(card,f.reason||'');
     card.append(task('Profili aç',()=>admin994('profiles',0,f.target)));
     card.append(task('Yazmayı kısıtla',async()=>{
       const reason=prompt('Kısıtlama gerekçesi (3–160 karakter)',('Bildirim: '+String(f.reason||'')).slice(0,160));if(!reason)return;
       if(reason.trim().length<3||reason.length>160)throw Error('Gerekçe 3–160 karakter olmalı.');
       if(!confirm('Bu üyenin yeni gönderi, yorum, ilan ve sohbet yazması durdurulsun mu?'))return;
       await query(db.rpc('hp_admin994',{k:'profiles',t:f.target,onoff:true,note:reason.trim()}));status('Üye kısıtlandı.')
     }));
     line(card,'Üye numarası · '+f.target,'small');
   }
 });
 root.append(flagButton);
 let offset=0;
 const more=button('Daha eski şikâyetler',loadReports);
 async function loadReports(){
   if(more.disabled)return;
   more.disabled=true;status('Şikâyetler yükleniyor…');
   try{
     const role=await query(db.from('hp_admin_roles').select('role').eq('owner',uid).maybeSingle());
     if(seq!==dialogSeq||uid!==auth())return;
     if(role?.role!=='super_admin')throw Error('Yönetici yetkisi gerekli.');
     const rows=await query(table('reports').select('id,created_at,reason,post_id,listing_id,comment_id').order('created_at',{ascending:false}).order('id').range(offset,offset+24));
     if(seq!==dialogSeq||uid!==auth())return;
     const done=new Set(rows.length?(await query(table('reviewed').select('report').in('report',rows.map(x=>x.id)))).map(x=>x.report):[]);
     if(seq!==dialogSeq||uid!==auth())return;
     status('');more.remove();
     if(!offset&&!rows.length)line(root,'Henüz şikâyet yok. Gönderi, yorum ve ilan bildirimleri burada listelenir.');
     for(const item of rows){
       const kind=item.post_id?'Gönderi':item.listing_id?'İlan':'Yorum';
       const card=el96('article','choice971',root);
       line(card,kind+' · '+hp61Date(item.created_at),'strong');
       line(card,item.reason);
       let reviewed=done.has(item.id);
       const mark=task(reviewed?'İncelendi · geri al':'İncelendi işaretle',async()=>{await query(reviewed?table('reviewed').delete().eq('report',item.id):table('reviewed').insert({report:item.id}));reviewed=!reviewed;card.dataset.reviewed=String(reviewed);filterReports();mark.textContent=reviewed?'İncelendi · geri al':'İncelendi işaretle'});
       card.dataset.reviewed=String(reviewed);card.append(mark);
       // V10.1.4 · Şikâyetten doğrudan içeriğe: aç ve gerekçeyle gizle (hp_admin994, işlem kaydı tutulur).
       const kindKey=item.post_id?'posts':item.listing_id?'listings':'comments',target=item.post_id||item.listing_id||item.comment_id;
       card.append(task('İçeriği aç',()=>admin994(kindKey,0,target)));
       card.append(task('İçeriği gizle',async()=>{
         const reason=prompt('Gizleme gerekçesi (3–160 karakter)',('Şikâyet: '+String(item.reason||'')).slice(0,160));if(!reason)return;
         if(reason.trim().length<3||reason.length>160)throw Error('Gerekçe 3–160 karakter olmalı.');
         if(!confirm(kind+' gizlensin mi? Üyeler artık göremez; yönetici görmeye devam eder ve Yönetim ekranından geri alabilir.'))return;
         await query(db.rpc('hp_admin994',{k:kindKey,t:target,onoff:true,note:reason.trim()}));
         if(!reviewed){await query(table('reviewed').insert({report:item.id}));reviewed=true;card.dataset.reviewed='true';mark.textContent='İncelendi · geri al'}
         filterReports();status('İçerik gizlendi, şikâyet incelendi olarak işaretlendi.');renderPublic()
       }));
       line(card,'İçerik numarası · '+target,'small');
     }
     filterReports();offset+=rows.length;if(rows.length===25)root.append(more);
   }catch(e){if(seq===dialogSeq)error(e)}finally{more.disabled=false}
 }
 await loadReports();
}
function tools96(section='event'){
 if(section==='live'&&!user){
  const panel=document.createElement('section');panel.id='hp5';panel.className='hp5 v4card guest11';
  mod.replaceChildren(button('‹ Ana sayfa',()=>document.querySelector('[data-hpnav=HOME]').click(),'pub-back'),panel);
  window.hp5Render('live');return
 }
 if(!user)return account();if(!accountReady){pendingTool=section;return}
 viewLegacy=true;window.hp96Session={user,db,members:[...oldPeople.values()].map(p=>({id:p.owner,name:p.name}))};
 const root=document.createElement('section');root.id='hp5';root.className='v4card hp5';mod.replaceChildren(button('‹ Topluluk',()=>renderCommunity(),'pub-back'),button('Topluluk menüsü',communityMenu,'pub-back'),root);window.hp5Render();const b=[...root.querySelectorAll('[data-hp5]')].find(x=>x.dataset.hp5===section);b?.click()
}
let pendingTool='';
function destination96(){
 if(pendingTool){const k=pendingTool;pendingTool='';tools96(k);return}
 if(!waiting96)return;const dest=waiting96;waiting96='';document.querySelector('[data-hpnav=COMMUNITY]')?.click();
 if(dest==='dm')inbox96();else if(dest==='alerts')alerts96();else if(dest==='club')tools96('chat');else if(dest==='event')tools96('event')
}

async function viewStory(id,stack=[{id}],idx=0){
 if(!gate())return;const root=modal('Hikâye'),s=dialogSeq;d.classList.add('story96');
 try{const x=await query(table('stories').select('*').eq('id',id).maybeSingle());if(!active96(s))return;
 if(!x||!photoOk(x.photo))return line(root,'Hikâye artık görüntülenemiyor.');
 await peopleFor([x.owner]);if(!active96(s))return;
 const mine=auth()===x.owner,bar=el96('div','segments96',root);
 for(let i=0;i<stack.length;i++)el96('i',i<idx?'done96':'',bar);
 const info=el96('div','by96',root);info.append(person(x.owner));line(info,hp61Date(x.created_at)+(x.friends_only?' · Arkadaşlar':' · Tüm üyeler'),'small');
 const stage=el96('div','stage96',root),img=new Image();
 img.onerror=()=>{if(active96(s))line(stage,'Hikâye görseli yüklenemedi.','strong')};
 stage.tabIndex=0;stage.onkeydown=e=>{
  if(e.target!==stage)return;
  if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1);else if(e.key===' '){e.preventDefault();pause.click()}
 };img.alt='Hikâye';img.src=x.photo;stage.append(img);
 if(x.area||x.card999)line(stage,[x.area,x.card999].filter(Boolean).join(' · '),'strong');
 function go(step){if(!active96(s))return;const i=Math.max(0,idx+step);if(i>=stack.length){d.close();return}viewStory(stack[i].id,stack,i)}
 let paused=false,held=false,elapsed=0,start=performance.now(),touchX=0,swipe=false;
 const pause=button('Ⅱ',()=>{paused=!paused;pause.textContent=paused?'▶':'Ⅱ'},'pause96');pause.setAttribute('aria-label','Durdur veya devam et');info.append(button('Büyüt',()=>{held=true;viewer14(x.photo,()=>{held=false;prev=performance.now()})}),pause);
 for(const [label,step] of [['Önceki',-1],['Sonraki',1]]){const b=button('',()=>{if(!swipe)go(step)},'tap96');b.setAttribute('aria-label',label);stage.append(b)}
 stage.onpointerdown=e=>{touchX=e.clientX;held=true;swipe=false;start=performance.now()};
 stage.onpointerup=e=>{held=false;const dx=e.clientX-touchX;swipe=Math.abs(dx)>42||performance.now()-start>360;if(Math.abs(dx)>42)go(dx>0?-1:1)};
 stage.onpointercancel=stage.onpointerleave=()=>{held=false};
 const foot=el96('div','storyFoot96',root);
 const expires=Date.parse(x.created_at)+86400000;
 let prev=performance.now();
 let frame;
 function progress(now){
 const delta=now-prev;prev=now;
 if(!active96(s))return;if(Date.now()>=expires){go(1);return}
 frame=requestAnimationFrame(progress);
 if(document.querySelector('.zoom14[open]')||held||paused||info.querySelector('.safety06[open]')||document.hidden||foot.contains(document.activeElement)||!img.complete)return;
 elapsed+=Math.min(200,delta);bar.children[idx].style.setProperty('--progress',Math.min(100,elapsed/80)+'%');if(elapsed>=8000)go(1)}
 frame=requestAnimationFrame(progress);
 cleanup96=()=>cancelAnimationFrame(frame);
 if(mine){
 const detail=el96('div','views96',foot);detail.hidden=true;
 const views=button('Görenler ve yanıtlar',()=>{detail.hidden=!detail.hidden;paused=!detail.hidden;pause.textContent=paused?'▶':'Ⅱ'});
 foot.prepend(views,task('Sil',async()=>{if(!confirm('Hikâye silinsin mi?'))return;await query(table('stories').delete().eq('id',id));d.close();renderPublic()}));
 const [v,m,hearts]=await Promise.all(['views','replies','hearts'].map(k=>query(table(k).select('*').eq('story',id))));await peopleFor([...v,...m,...hearts].map(z=>z.owner));if(!active96(s))return;
 const seen=[...new Set(v.map(row=>row.owner))];
 views.textContent=seen.length+' kişi gördü · '+m.length+' yanıt';
 if(hearts.length)line(detail,'Beğenenler · '+hearts.map(z=>memberName(z.owner)).join(', '));if(!seen.length)line(detail,'Henüz kimse görmedi.','small');
 for(const uid of seen)detail.append(person(uid));for(const z of m)detail.append(mini96(z.owner,z.body,()=>chat96(z.owner)))
 }else{
 const safety=el96('details','safety06',info);
 const more=el96('summary','',safety);more.textContent='•••';
 more.setAttribute('aria-label',document.documentElement.lang==='en'?'Story options':'Hikâye seçenekleri');
 safety06(safety,x.owner,'Hikâye',id);
 const fast=el96('div','fast16',foot);for(const emoji of ['❤️','👏','🔥'])fast.append(button(emoji,()=>{if(f.elements[0].value)return;f.elements[0].value=emoji;f.requestSubmit()}));const f=el96('form','write96',foot);f.innerHTML='<input aria-label="Hikâye yanıtı" maxlength="400" placeholder="Özel yanıt yaz…" required><button class="pub-primary">Gönder</button>';
 f.onsubmit=e=>{e.preventDefault();const body=f.elements[0].value.trim();if(!body)return;action(f.elements[1],async()=>{await query(table('replies').insert({story:id,body}));f.reset();f.elements[0].blur();status('Yanıt gönderildi.')})};
 let heart=!!await query(table('hearts').select('owner').eq('story',id).eq('owner',auth()).maybeSingle());
 if(!active96(s))return;
 const like=task(heart?'Beğenildi':'Beğen',async()=>{await query(heart?table('hearts').delete().eq('story',id).eq('owner',auth()):table('hearts').insert({story:id}));heart=!heart;like.textContent=heart?'Beğenildi':'Beğen'});foot.prepend(like);
 const a=await table('views').insert({story:id});if(a.error&&a.error.code!=='23505')throw a.error
 }
 }catch(e){if(active96(s))error(e)}
}
async function stories(root,n){
 const rail=el96('div','hp95rail',root);rail.append(button('+ Hikâye',addStory));
 const rows=await query(table('stories').select('id,owner,created_at').order('created_at',{ascending:false}).limit(100));await peopleFor(rows.map(x=>x.owner));if(n!==req)return;
 const users=[...new Set(rows.map(x=>x.owner))];users.sort((a,b)=>Number(b===auth())-Number(a===auth()));
 const queue=users.flatMap(id=>rows.filter(x=>x.owner===id).reverse());
 for(const id of users){const idx=queue.findIndex(x=>x.owner===id),b=button('',()=>viewStory(queue[idx].id,queue,idx));b.innerHTML=avatar(people.get(id));line(b,id===auth()?'Sen':memberName(id),'small');rail.append(b)}
}
// Keep dialogs inside the visual viewport, including iOS keyboard and safe areas.
const vv=window.visualViewport,html=document.documentElement;
if(navigator.standalone===true&&/iPad|iPhone|iPod/.test(navigator.userAgent))html.classList.add('pub-ios-standalone');
function resize(){const vals={'--pub-vh':vv?.height||innerHeight,'--pub-vw':vv?.width||innerWidth,'--pub-vtop':vv?.offsetTop||0,'--pub-vleft':vv?.offsetLeft||0};for(const [key,value] of Object.entries(vals))html.style.setProperty(key,Math.max(0,value)+'px');}
vv?.addEventListener('resize',resize);vv?.addEventListener('scroll',resize);window.addEventListener('resize',resize);window.addEventListener('orientationchange',resize);resize();
})();
