// A watcher may finish registering after a trip ends or the user signs out.
export function tracks(plugin,notifications,platform,recordEvent=()=>{}){
 let active;
 function stop(){
  const old=active;active=null;if(old?.started)recordEvent('stop');
  if(old?.id)return plugin.removeWatcher({id:old.id}).catch(()=>{});
 }
 async function start(ok,fail){
  if(active)return;
  const record=active={};
  try{
   if(platform==='android'){
    let p=await notifications.checkPermissions();
    if(active!==record)return;
    if(p.display.startsWith('prompt'))p=await notifications.requestPermissions();
    if(p.display!=='granted')throw Error('permission')
   }
   if(active!==record||document.hidden)throw Error('inactive');
   const en=document.documentElement.lang==='en';
   record.started=true;recordEvent('start');
   const id=await plugin.addWatcher({
    backgroundTitle:'Hobidaş Pusulam',
    backgroundMessage:en?'Trip route recording. Open the app to stop.':'Av rotası kaydediliyor. Durdurmak için uygulamayı aç.',
    stale:false,distanceFilter:10,requestPermissions:true
   },(loc,err)=>{
    if(active!==record)return;
    if(err){recordEvent('error');stop();fail();return}
    if(loc&&!loc.simulated){recordEvent('point');ok({coords:loc,timestamp:loc.time})}
   });
   if(active!==record){await plugin.removeWatcher({id});return}
   record.id=id;
  }catch{if(active===record){recordEvent('error');stop();fail()}}
 }
 return {start,stop,get running(){return !!active}}
}
