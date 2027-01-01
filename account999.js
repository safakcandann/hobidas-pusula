(()=>{
'use strict';
const db=window.hpPushClient;
const {status,mount,uid,storage}=window.HPBackup18(db);
const systemTheme=window.matchMedia('(prefers-color-scheme: dark)');
function theme(){
 const root=document.documentElement,mode=localStorage.getItem('hp999theme')||'light';
 const dark=mode==='dark'||(mode==='system'&&systemTheme.matches);
 const lamp=mode==='dark'&&localStorage.getItem('hp4_dim13')==='true';
 root.classList.toggle('night999',dark);
 root.classList.toggle('dim13',lamp);
 root.dataset.theme23=dark?'dark':'light';
 root.style.colorScheme=root.dataset.theme23;
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#09131e':'#f3f7f6');
 for(const b of document.querySelectorAll('.modesV10 [data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
 window.dispatchEvent(new Event('hp-theme23'));
}
window.hpSetTheme23=(mode,lamp=false)=>{
 localStorage.setItem('hp4_dim13',String(mode==='dark'&&lamp));
 localStorage.setItem('hp999theme',mode);
 theme()
};
window.hpToggleTheme23=(lamp=false)=>window.hpSetTheme23(document.documentElement.classList.contains('night999')?'light':'dark',lamp);
window.addEventListener('storage',e=>{if(!e.key||['hp999theme','hp4_dim13'].includes(e.key))theme()});
window.hpThemeV10=theme;
systemTheme.addEventListener?.('change',theme);
theme();
settingsSections.set('account',()=>{const root=document.createElement('section');root.className='v4card tools999';
 root.innerHTML='<h3>Görünüm ve kişisel veriler</h3><button class="v4btn" id="theme999"></button><details><summary>Tür koleksiyonu ve aylık rozetler</summary>'+hp999.book()+'</details><details id="sync18"><summary>Hesap yedeği</summary></details><button id="copy999" class="v4btn">Yerel verilerimi indir</button><details><summary>Hesabı sil</summary><p><a href="hesap-sil.html">Parolasız hesaplar ve web üzerinden silme talebi</a></p><p>Hesap ve ona bağlı sunucu kayıtları kalıcı silinir. Cihazdaki yerel kayıtlar korunur. Yönetici hesabı korunur.</p><p>Google veya Apple ile son 5 dakikada giriş yaptıysan şifreyi boş bırakabilirsin. İki aşamalı doğrulama açıksa önce doğrulamayı tamamla.</p><form><label>Mevcut şifre<input type="password" autocomplete="current-password"></label><label>HESABIMI SİL yaz<input required autocomplete="off"></label><button class="v4btn">Hesabımı kalıcı sil</button></form></details>';
 mod.prepend(root);mount(root.querySelector("#sync18"));
 window.HPRoutes.mount(root);
 const b=root.querySelector('#theme999'),label=()=>b.textContent=document.documentElement.classList.contains('night999')?'Açık temaya geç':'Koyu temaya geç';label();
 b.onclick=()=>{window.hpToggleTheme23();label()};
 root.querySelector('#copy999').onclick=backupAll;

 root.querySelector('form').onsubmit=async e=>{
 e.preventDefault();const f=e.target;
 if(f.elements[1].value!=='HESABIMI SİL'||!confirm('Sunucudaki hesabın kalıcı olarak silinsin mi?'))return;
 const submit=f.querySelector('button');if(submit.disabled)return;submit.disabled=true;
 try{const id=await uid(),{data:{session}}=await db.auth.getSession();
 if(!id||session?.user?.id!==id)throw Error('Hesabına yeniden giriş yap.');
 const apple=session.user.app_metadata?.provider==='apple';
 const {data,error}=await db.functions.invoke('hp-close999',{body:{owner:id,password:f.elements[0].value,confirm:f.elements[1].value,
  appleRefresh:apple?session.provider_refresh_token:undefined}});
 if(error||!data?.ok)throw Error('Silme tamamlanamadı. Yeniden giriş yap veya yukarıdaki silme talebi bağlantısını kullan.');
 localStorage.removeItem(storage(id));await db.auth.signOut({scope:'local'});location.reload()
 }catch(err){status.textContent=err.message}finally{submit.disabled=false;f.reset()}}
});
})();
