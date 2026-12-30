export const reminderId=23004;
const reminders=[
 ['Av hazırlığı','Trip preparation','Yola çıkmadan güncel koşulları kontrol et.','Check the latest conditions before leaving.'],
 ['Ekipman bakımı','Gear care','Takımını temizleyip kontrol et.','Clean and inspect your gear.'],
 ['Dönüş saati','Return time','Dönüş planını kontrol et.','Check your return plan.']
];
export function reminderTarget(id){
 return id===reminderId+1?'gear':id===reminderId||id===reminderId+2?'map':null
}
export async function schedule(local,at,now=Date.now(),index=0){
  if(!Number.isInteger(index)||!reminders[index])throw Error('type');
  if(!Number.isFinite(+at)||+at<now+60000)throw Error('time');
  let p=await local.checkPermissions();
  if(p.display==='prompt'||p.display==='prompt-with-rationale')p=await local.requestPermissions();
  if(p.display!=='granted')throw Error('permission');
  if(+at<=Date.now())throw Error('time');
  const en=document.documentElement.lang==='en';
  await local.schedule({notifications:[{
    id:reminderId+index,title:'Hobidaş Pusulam',
    body:reminders[index][en?3:2],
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
    handles.push(await push.addListener('registration',r=>finish(r.value)));
    handles.push(await push.addListener('registrationError',()=>finish(false)));
    timer=setTimeout(()=>finish(false),15000);
    await push.register();
    const token=await result;if(!token)throw Error('registration');return token;
  }finally{
    clearTimeout(timer);
    await Promise.allSettled(handles.map(h=>h.remove()));
  }
}
export function beta({local,push,network,configured,alerts,health}){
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
    add('small','HOBİDAŞ PUSULAM  ·  1.0.0 Beta 2');
    add('h3',t('Av hatırlatıcısı','Fishing reminder'));
    add('small',t('Tek seferlik · Cihaz saati · İnternetsiz çalışır','One time · Device time · Works offline'));
    const kind=add('select','');
    kind.setAttribute('aria-label',t('Hatırlatma türü','Reminder type'));
    reminders.forEach(([tr,en],i)=>kind.add(new Option(t(tr,en),String(i))));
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
    let request=0;
    async function pending(){
      const ticket=++request;
      const items=(await local.getPending()).notifications;
      if(ticket!==request)return;
      const item=items.find(n=>n.id===reminderId+Number(kind.value));
      cancel.hidden=!item;
      const at=new Date(item?.schedule?.at);
      const count=items.filter(n=>reminderTarget(n.id)).length;
      status.textContent=(item?t('Planlandı','Scheduled')+(isFinite(+at)?' · '+at.toLocaleString():''):
        t('Bu tür için plan yok','No reminder of this type'))+t(' · Toplam ',' · Total ')+count;
    }
    action(t('Saati kaydet','Set time'),async()=>{
      await schedule(local,new Date(date.value),Date.now(),Number(kind.value));await pending()
    });
    const cancel=action(t('Seçili hatırlatmayı kaldır','Cancel selected reminder'),async()=>{
      await local.cancel({notifications:[{id:reminderId+Number(kind.value)}]});await pending()
    });
    kind.onchange=()=>{
      cancel.hidden=true;date.value='';status.textContent='…';
      pending().catch(()=>{status.textContent=t('Plan okunamadı','Schedule unavailable')});
    };
    kind.onchange();
    if(configured)action(t('Push kaydını test et','Test push registration'),async()=>{
      await probe(push);status.textContent=t('Cihaz anahtarı alındı. Teslimat test edilmedi.','Token received. Delivery untested.')
    });
    if(alerts)alerts(box);else add('small',t('Uzaktan bildirimler henüz kapalı.','Remote alerts are not enabled yet.'));
    add('h3',t('Saha kayıtları','Field records'));
    add('p','…','connection05').setAttribute('role','status');
    window.hpSavedForecasts?.(box);health?.panel(box);
    setTimeout(refresh,0);
    return box
  }
}
