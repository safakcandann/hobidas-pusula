(()=>{
'use strict';
const db=window.hpPushClient;
const {status,mount,uid,storage}=window.HPBackup18(db);
const systemTheme=window.matchMedia('(prefers-color-scheme: dark)');
function theme(){const mode=localStorage.getItem('hp999theme');document.documentElement.classList.toggle('night999',mode==='dark'||(mode==='system'&&systemTheme.matches))}
window.hpThemeV10=theme;
systemTheme.addEventListener?.('change',theme);
theme();
settingsSections.set('account',()=>{const root=document.createElement('section');root.className='v4card tools999';
 root.innerHTML='<h3>Görünüm ve kişisel veriler</h3><button class="v4btn" id="theme999"></button><details><summary>Tür koleksiyonu ve aylık rozetler</summary>'+hp999.book()+'</details><details id="sync18"><summary>Hesap yedeği</summary></details><button id="copy999" class="v4btn">Yerel verilerimi indir</button><details><summary>Hesabı sil</summary><p>Hesap ve ona bağlı sunucu kayıtları kalıcı silinir. Cihazdaki yerel kayıtlar korunur. Yönetici hesabı korunur.</p><form><label>Mevcut şifre<input type="password" autocomplete="current-password" required></label><label>HESABIMI SİL yaz<input required autocomplete="off"></label><button class="v4btn">Hesabımı kalıcı sil</button></form></details>';
 mod.prepend(root);mount(root.querySelector("#sync18"));
 const b=root.querySelector('#theme999'),label=()=>b.textContent=document.documentElement.classList.contains('night999')?'Açık temaya geç':'Koyu temaya geç';label();
 b.onclick=()=>{localStorage.setItem('hp999theme',localStorage.getItem('hp999theme')==='dark'?'light':'dark');theme();label()};
 root.querySelector('#copy999').onclick=backupAll;
 window.hpClose2?.(root.querySelector('form'),db,storage);
 root.querySelector('form').onsubmit=async e=>{
 e.preventDefault();const f=e.target;
 if(f.elements[1].value!=='HESABIMI SİL'||!confirm('Sunucudaki hesabın kalıcı olarak silinsin mi?'))return;
 try{const id=await uid();const {data,error}=await db.functions.invoke('hp-close999',{body:{password:f.elements[0].value,confirm:f.elements[1].value}});
 if(error||!data?.ok)throw Error('Silme tamamlanamadı. Şifreni ve hesap yetkini kontrol et.');
 localStorage.removeItem(storage(id));await db.auth.signOut({scope:'local'});location.reload()
 }catch(err){status.textContent=err.message}finally{f.reset()}}
});
})();
