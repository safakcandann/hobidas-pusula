// Keep Capacitor's asynchronous watch IDs behind the synchronous UI contract.
export function locationBridge(plugin){
 const active=new Map();
 let count=0,generation=0;
 const error=e=>({code:/GLOC-00(03|08|09)$/.test(e?.code)?1:e?.code==='OS-PLUG-GLOC-0010'?3:2});
 const options=o=>({...o,minimumUpdateInterval:2000,interval:5000});
 function clearWatch(id){
  const state=active.get(id);
  if(!state)return;
  active.delete(id);
  if(state.native!=null)plugin.clearWatch({id:state.native}).catch(()=>{});
 }
 return {
  getCurrentPosition(ok,fail,o={}){
   const ticket=generation;
   plugin.getCurrentPosition(options(o)).then(p=>{if(ticket===generation)ok(p)},e=>{if(ticket===generation)fail?.(error(e))});
  },
  watchPosition(ok,fail,o={}){
   const id=++count,state={};active.set(id,state);
   const failed=e=>{if(!active.has(id))return;clearWatch(id);fail?.(error(e))};
   plugin.watchPosition(options(o),(p,e)=>{
    if(!active.has(id))return;
    if(e||!p)failed(e);else ok(p);
   }).then(native=>{
    state.native=native;
    if(!active.has(id))plugin.clearWatch({id:native}).catch(()=>{});
   },failed);
   return id;
  },
  clearWatch,
  stop(){generation++;for(const id of active.keys())clearWatch(id)}
 };
}

export function device03({camera,gps,scanner,photoType,allFormats,convert,impact}){
 const geo=locationBridge(gps);
 const t=(a,b)=>document.documentElement.lang==='en'?b:a;
 let picking=false;
 async function permissions(){
  const [cam,pos]=await Promise.all([camera.checkPermissions().catch(()=>null),gps.checkPermissions().catch(()=>null)]);
  return {camera:cam?.camera,photos:cam?.photos,location:pos?.location==='granted'?'granted':pos?.coarseLocation==='granted'?'limited':pos?.location};
 }
 async function picture(take){
  if(picking)return null;
  picking=true;
  try{
   const opts={quality:90,targetWidth:1920,targetHeight:1920,correctOrientation:true,includeMetadata:false,editable:'no'};
   const result=take?await camera.takePhoto({...opts,saveToGallery:false}):
    (await camera.chooseFromGallery({...opts,mediaType:photoType,allowMultipleSelection:false,limit:1})).results?.[0];
   if(!result)return null;
   const path=result.webPath||(result.uri&&convert(result.uri));
   if(!path)throw Error();
   const src=new URL(path,location.href);
   if(src.protocol!==location.protocol||src.host!==location.host)throw Error();
   const response=await fetch(src.href,{cache:'no-store',credentials:'omit'});
   if(!response.ok)throw Error();
   const blob=await response.blob();
   if(!blob.size||blob.size>20000000)throw Error();
   return new File([blob],'hobidas.jpg',{type:blob.type||'image/jpeg'});
  }catch(e){
   if(/CAMR-00(06|20)$/.test(e?.code))return null;
   throw Error(t('Fotoğraf alınamadı. Telefonun kamera ve fotoğraf izinlerini kontrol et.','Photo unavailable. Check camera and photo permissions.'));
  }finally{picking=false}
 }
 async function scan(){
  const result=await scanner.scanBarcode({hint:allFormats,vibrateOnScan:false,
    scanInstructions:t('Ürün barkodunu çerçeveye al','Frame the product barcode')});
  return result.ScanResult?.trim()||'';
 }
 return {geo,picture,scan,permissions,impact};
}
