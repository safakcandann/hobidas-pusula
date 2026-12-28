export const reminderId=23004;
export async function schedule(local,at,now=Date.now()){
  if(!Number.isFinite(+at)||+at<now+60000)throw Error('time');
  let p=await local.checkPermissions();
  if(p.display==='prompt'||p.display==='prompt-with-rationale')p=await local.requestPermissions();
  if(p.display!=='granted')throw Error('permission');
  if(+at<=Date.now())throw Error('time');
  const en=document.documentElement.lang==='en';
  await local.schedule({notifications:[{
    id:reminderId,title:'Hobidaş Pusula',
    body:en?'Check the latest conditions before leaving.':'Yola çıkmadan güncel koşulları kontrol et.',
    schedule:{at}
  }]});
}
export async function probe(push){
  let p=await push.checkPermissions();
  if(p.receive==='prompt'||p.receive==='prompt-with-rationale')p=await push.requestPermissions();
  if(p.receive!=='granted')throw Error('permission');
  const handles=[];
  let timer;
  try{
    let finish;
    const result=new Promise(resolve=>{finish=resolve});
    handles.push(await push.addListener('registration',r=>finish(!!r.value)));
    handles.push(await push.addListener('registrationError',()=>finish(false)));
    timer=setTimeout(()=>finish(false),15000);
    await push.register();
    if(!await result)throw Error('registration');
  }finally{
    clearTimeout(timer);
    await Promise.allSettled(handles.map(h=>h.remove()));
  }
}
export function beta({local,push,network,configured}){
  const t=(a,b)=>document.documentElement.lang==='en'?b:a;
  let connected,seq=0;
  function update(status){
    seq++;
    const prev=connected;
    connected=status.connected;
    const el=document.getElementById('connection05');
    if(el)el.textContent=connected?t('Ağa bağlı','Connected'):t('Çevrimdışı · Av kayıtları cihazda','Offline · Trips saved locally');
    if(connected&&prev===false)window.dispatchEvent(new Event('hp-reconnect05'));
  }
  function refresh(){
    const current=++seq;
    network.getStatus().then(s=>{if(current===seq)update(s)}).catch(()=>{});
  }
  network.addListener('networkStatusChange',update).catch(()=>{});
  window.addEventListener('hp-resume03',refresh);
  refresh();
  return ()=>{
    const box=document.createElement('section');
    box.className='v4card beta04';
    function add(tag,label,id){
      const n=document.createElement(tag);
      n.textContent=label;if(id)n.id=id;box.append(n);return n
    }
    add('small','HOBİDAŞ PUSULA  ·  1.0.0 RC1');
    add('h3',t('Av hatırlatıcısı','Fishing reminder'));
    add('small',t('Tek seferlik · Cihaz saati · İnternetsiz çalışır','One time · Device time · Works offline'));
    const date=add('input','');
    date.type='datetime-local';date.setAttribute('aria-label',t('Hatırlatma zamanı','Reminder time'));
    const status=add('p','','hpPushStatus');
    status.setAttribute('role','status');
    let busy=false;
    function action(label,fn){
      const b=add('button',label);b.type='button';
      b.onclick=async()=>{
        if(busy)return;
        busy=true;b.disabled=true;
        try{await fn()}catch(e){
          status.textContent=e.message==='permission'?t('Telefon ayarlarından bildirim izni ver.','Allow notifications in device settings.'):
            e.message==='time'?t('En az bir dakika sonrası için saat seç.','Choose a time at least a minute ahead.'):
            t('İşlem doğrulanamadı. Tekrar dene.','Could not verify. Try again.');
        }finally{busy=false;b.disabled=false}
      };
      return b
    }
    async function pending(){
      const item=(await local.getPending()).notifications.find(n=>n.id===reminderId);
      cancel.hidden=!item;
      const at=new Date(item?.schedule?.at);
      status.textContent=item?t('Planlandı','Scheduled')+(isFinite(+at)?' · '+at.toLocaleString():''):t('Planlı hatırlatma yok','No reminder scheduled');
    }
    action(t('Saati kaydet','Set time'),async()=>{await schedule(local,new Date(date.value));await pending()});
    const cancel=action(t('Hatırlatmayı kaldır','Cancel reminder'),async()=>{
      await local.cancel({notifications:[{id:reminderId}]});await pending()
    });
    cancel.hidden=true;
    pending().catch(()=>{status.textContent=t('Plan okunamadı','Schedule unavailable')});
    if(configured)action(t('Push kaydını test et','Test push registration'),async()=>{
      await probe(push);status.textContent=t('Cihaz anahtarı alındı. Teslimat test edilmedi.','Token received. Delivery untested.')
    });
    add('small',t('Uzaktan bildirimler henüz kapalı.','Remote alerts are not enabled yet.'));
    add('h3',t('Saha kayıtları','Field records'));
    add('p','…','connection05').setAttribute('role','status');
    window.hpSavedForecasts?.(box);
    setTimeout(refresh,0);
    return box
  }
}
