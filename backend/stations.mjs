// The browser never transmits a user's location to the station service.
const endpoint='https://aviationweather.gov/api/data/metar?bbox=35,25,43,45&format=json';
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET, OPTIONS',
 'Access-Control-Allow-Headers':'apikey, content-type','Content-Type':'application/json'};
export function clean(records,now){
 const newest=new Map();
 for(const row of records){
  const {icaoId:id,lat,lon,temp,wspd,obsTime}=row||{};
  if(typeof id!=='string'||!/^[A-Z0-9]{4}$/.test(id)||![lat,lon,temp,wspd,obsTime].every(Number.isFinite))continue;
  if(lat<35||lat>43||lon<25||lon>45||temp< -60||temp>60||wspd<0||wspd>200)continue;
  const at=obsTime*1000;
  if(at>now||now-at>7200000||at<=(newest.get(id)?.at||0))continue;
  newest.set(id,{id,lat,lon,at,temp,wind:Math.round(wspd*18.52)/10})
 }
 return [...newest.values()]
}
let stations=[],next=0,pending;
async function obtain(){
 if(Date.now()<next)return;
 if(!pending)pending=(async()=>{
  try{
   const res=await fetch(endpoint,{headers:{'User-Agent':'Hobidas-Pusula/10 station-reader'},signal:AbortSignal.timeout(8500)});
   if(!res.ok)throw Error('METAR unavailable');
   const rows=clean(await res.json(),Date.now());
   if(!rows.length)throw Error('No data');
   stations=rows;next=Date.now()+600000
  }catch{next=Date.now()+60000}finally{pending=null}
 })();
 await pending
}
export async function serve(req){
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='GET')return new Response(null,{status:405,headers});
 await obtain();
 const fresh=stations.filter(r=>Date.now()-r.at<=7200000);
 return Response.json({stations:fresh},{status:fresh.length?200:503,headers:{...headers,'Cache-Control':fresh.length?'public, max-age=300':'no-store'}})
}
if(typeof Deno!=='undefined')Deno.serve(serve);
