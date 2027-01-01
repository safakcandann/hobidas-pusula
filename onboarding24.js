(()=>{
 'use strict';
 const t=(tr,en)=>document.documentElement.lang==='en'||localStorage.getItem('hp10_locale')==='en'?en:tr;
 const slides=[
  [t('Meranı keşfet','Find a fishing spot'),t('Haritada kıyıları gez. Rüzgârı, dalgayı ve önerilen saatleri karşılaştır. Kendi meranı da kaydedebilirsin.','Explore the map. Compare wind, waves and suggested times, then save your favourite spots.'),
   '<path fill="#307369" stroke="none" d="M0 0H147Q95 33 142 64T70 154H0Z"/><path d="M0 65L130 28M19 0L64 148M0 124L130 82" stroke="#69b0a0"/><path d="M32 118Q55 51 127 90T232 90" stroke-dasharray="4 8"/><circle cx="32" cy="118" r="5"/><ellipse cx="232" cy="105" rx="32" ry="7"/><path fill="#ffcf79" stroke="none" d="M232 103C224 90 201 69 201 49a31 31 0 0 1 62 0c0 20-23 41-31 54"/><circle cx="232" cy="49" r="12" fill="#0b3b43" stroke="none"/>'],
  [t('Çantanı hazırla','Pack your tackle'),t('Kamışını, makineni ve yemlerini çantana ekle. Avdan sonra kullandığın takımı günlüğüne not et.','Add rods, reels and lures to your bag. Record the tackle you used in your trip journal.'),
   '<path d="M124 57V42Q124 33 134 33H186Q196 33 196 42V57"/><rect x="75" y="56" width="170" height="77" rx="12" fill="#24756c"/><path d="M75 84H245M145 101H175"/><g fill="#ffcf79" stroke="none"><rect x="99" y="75" width="16" height="22" rx="3"/><rect x="205" y="75" width="16" height="22" rx="3"/></g><path d="M44 14V86a12 12 0 1 1-24 0l6 5M278 36V82"/><ellipse cx="278" cy="64" rx="8" ry="18" fill="#ffcf79"/>'],
  [t('Hobidaşlarınla buluş','Meet other anglers'),t('Hikâye paylaş, arkadaşlarına mesaj gönder ve birlikte ava çık. Etkinliklere ve ikinci el ilanlara göz at.','Share stories, message friends and plan a trip together. Browse events and second-hand gear.'),
   '<path fill="#267c70" d="M91 121V54Q91 39 106 39H213Q228 39 228 54V89Q228 103 213 103H124Z"/><g fill="#ffcf79" stroke="none"><circle cx="126" cy="70" r="6"/><circle cx="159" cy="70" r="6"/><circle cx="192" cy="70" r="6"/></g><circle cx="54" cy="53" r="16"/><path d="M25 107Q26 77 54 77T82 107"/><circle cx="265" cy="74" r="16"/><path d="M236 128Q237 98 265 98T294 128"/>']
 ];
 function dialog(id){
  const d=document.createElement('dialog');d.id=id;d.className='hp-start24';d.setAttribute('aria-labelledby',id+'Title');
  document.body.append(d);
  const stop=()=>{d.close();d.remove()};
  window.addEventListener('hp-session13',stop,{once:true});
  d.addEventListener('close',()=>{window.removeEventListener('hp-session13',stop);d.remove()},{once:true});
  return d
 }
 function tour(done){
  if(document.querySelector('#tour24'))return;
  let index=0,finished=false;
  const d=dialog('tour24');
  d.innerHTML='<header><strong>Hobidaş Pusulam</strong><button class="skip24">'+t('Atla','Skip')+'</button></header><section aria-live="polite"></section><footer><button class="back24">'+t('Geri','Back')+'</button><button class="next24"></button></footer>';
  const next=d.querySelector('.next24'),back=d.querySelector('.back24');
  function paint(){
   const [title,copy,svg]=slides[index];
   d.querySelector('section').innerHTML='<svg aria-hidden="true" viewBox="0 0 320 154" fill="none" stroke="#baf3d8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+svg+'</svg><div class="dots24" aria-hidden="true">'+slides.map((_,i)=>'<i class="'+(index===i?'active':'')+'"></i>').join('')+'</div><h2 id="tour24Title">'+title+'</h2><p>'+copy+'</p>';
   next.textContent=index===2?t('Başlayalım','Get started'):t('İleri','Next');
   back.hidden=index===0;
   d.scrollTop=0
  }
  function finish(){
   if(finished||!d.open)return;
   finished=true;d.close();d.remove();done()
  }
  d.querySelector('.skip24').onclick=finish;
  d.oncancel=e=>{e.preventDefault();finish()};
  next.onclick=()=>{if(index===2)return finish();index++;paint()};
  back.onclick=()=>{if(index){index--;paint();next.focus()}};
  let start;
  d.addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
  d.addEventListener('touchend',e=>{
   if(!start)return;
   const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;start=null;
   if(Math.abs(dx)<55||Math.abs(dx)<Math.abs(dy)*1.5)return;
   index=Math.max(0,Math.min(2,index+(dx<0?1:-1)));paint()
  },{passive:true});
  paint();d.showModal();next.focus()
 }
 function normalize(value){
  let n=value.trim().replace(/[\s().-]/g,'');if(!n)return null;
  if(/^0?5[0-9]{9}$/.test(n))n='+90'+n.slice(-10);
  if(/^90[0-9]{10}$/.test(n))n='+'+n;
  if(!/^\+[1-9][0-9]{7,14}$/.test(n)||(n.startsWith('+90')&&n.length!==13))throw Error(t('Telefon numaranı ülke koduyla kontrol et.','Check the phone number and country code.'));
  return n
 }
 const choices=[['instagram','Instagram'],['tiktok','TikTok'],['youtube','YouTube'],['friend',t('Arkadaş tavsiyesi','A friend')],['shop',t('Balıkçı mağazası','Tackle shop')],['search',t('Google / arama motoru','Web search')],['store','App Store / Google Play'],['other',t('Diğer','Other')]];
 async function profile({db,uid,create,complete,priorName='',active}){
  if(!uid||!active()||document.querySelector('#profile24'))return;
  const d=dialog('profile24');
  d.innerHTML='<header><strong>Hobidaş Pusulam</strong><button class="skip24">'+(create?t('Daha sonra','Later'):t('Kapat','Close'))+'</button></header><h2 id="profile24Title">'+(create?t('Seni tanıyalım','Introduce yourself'):t('Özel bilgilerim','Private details'))+'</h2><form>'+
   (create?'<label>'+t('Kullanıcı adı','Display name')+'<input name="nickname" required minlength="2" maxlength="60" autocomplete="nickname" placeholder="'+t('Toplulukta görünecek adın','Shown to the community')+'"></label>':'')+
   '<label>'+t('Kayıt sırasındaki yaşın','Age at signup')+'<input type="number" name="age" min="16" max="120" required inputmode="numeric" placeholder="16+"></label>'+
   '<label>'+t('Telefon · isteğe bağlı','Phone · optional')+'<input type="tel" maxlength="24" name="phone" autocomplete="tel" placeholder="+90 5xx xxx xx xx"></label>'+
   '<label>'+t('Bizi nereden duydun?','How did you hear about us?')+'<select name="source"><option value="">'+t('Yanıtlamak istemiyorum','Prefer not to say')+'</option>'+choices.map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label>'+
   '<p>'+t('Yaşın, telefonun ve anket yanıtın toplulukta görünmez. Telefon yalnızca hesap desteği içindir.','Age, phone and survey responses stay private. Phone is only for account support.')+' <a href="gizlilik.html" target="_blank" rel="noopener">'+t('Gizlilik','Privacy')+'</a></p>'+
   (create?'<label class="agree24"><input type="checkbox" required name="visible">'+t('Kullanıcı adımın üyelere görünmesini kabul ediyorum.','I agree to show my display name to members.')+'</label>':'')+
   '<div role="status"></div><footer><button type="submit" class="next24" disabled>'+t('Kaydet','Save')+'</button></footer></form>';
  const f=d.querySelector('form'),fields=f.elements,msg=d.querySelector('[role=status]'),save=d.querySelector('.next24'),close=d.querySelector('.skip24');
  let loading=true;
  close.onclick=()=>d.close();
  for(const input of f.querySelectorAll('input,select'))input.disabled=true;
  d.showModal();msg.textContent=t('Yükleniyor…','Loading…');
  const valid=()=>d.open&&active();
  const table=()=>db.from('hp_onboarding24');
  try{
   const {data,error}=await table().select('age_at_signup,contact_phone,discovery').eq('owner',uid).maybeSingle();
   if(!valid())return;
   if(error)throw error;
   if(create)fields.nickname.value=priorName==='Hobidaş'?'':priorName;
   fields.age.value=data?.age_at_signup??'';fields.phone.value=data?.contact_phone??'';fields.source.value=data?.discovery??'';
   for(const input of f.querySelectorAll('input,select'))input.disabled=false;
   msg.textContent='';save.disabled=false;loading=false
  }catch{msg.textContent=t('Bilgiler yüklenemedi. Bağlantını kontrol edip tekrar dene.','Unable to load. Check your connection and retry.');return}
  f.onsubmit=async e=>{
   e.preventDefault();if(!valid()||loading||save.disabled||!f.reportValidity())return;
   let phone,name;
   try{
    phone=normalize(fields.phone.value);
    if(create){
     name=fields.nickname.value.trim();
     if(name.length<2)throw Error(t('En az iki karakter yaz.','Use at least two characters.'));
     window.HPStore.screen({name})
    }
   }catch(err){msg.textContent=err.message;return}
   save.disabled=close.disabled=true;d.oncancel=e=>e.preventDefault();
   msg.textContent=t('Kaydediliyor…','Saving…');
   const values={owner:uid,age_at_signup:fields.age.valueAsNumber,contact_phone:phone,discovery:fields.source.value||null};
   let saved=false;
   try{
    const session=await db.auth.getSession();
    if(!valid()||session.data?.session?.user?.id!==uid)throw Error();
    const {error}=await table().upsert(values,{onConflict:'owner'});
    if(error)throw error;saved=true;
    if(!valid())return;
    if(create)await complete(name);
    if(valid())d.close()
   }catch{
    if(valid())msg.textContent=saved?t('Özel bilgiler kaydedildi. Kullanıcı adı kaydedilemedi. Tekrar dene.','Private details saved. Retry saving your name.'):t('Kaydedilemedi. Bağlantını kontrol edip tekrar dene.','Unable to save. Please retry.')
   }finally{save.disabled=close.disabled=false;d.oncancel=null}
  }
 }
 window.HPIntro24={tour,profile,normalize}
})();
