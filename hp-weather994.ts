import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.95.0";
const env=(k:string)=>Deno.env.get(k)||"";
function validEndpoint(v:string){try{const u=new URL(v);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&(u.hostname==="fcm.googleapis.com"||u.hostname==="updates.push.services.mozilla.com"||u.hostname==="web.push.apple.com"||u.hostname.endsWith(".push.apple.com")||u.hostname==="wns.windows.com"||u.hostname.endsWith(".notify.windows.com"))}catch{return false}}
Deno.serve(async(req)=>{
 if(req.method!=="POST")return new Response("Method not allowed",{status:405});
 const secret=env("HP_WEBHOOK_SECRET");if(!secret||req.headers.get("x-hp-secret")!==secret)return new Response("Unauthorized",{status:401});

 try{
 const db=createClient(env("SUPABASE_URL"),env("SUPABASE_SERVICE_ROLE_KEY"),{auth:{persistSession:false}});
 webpush.setVapidDetails(env("HP_VAPID_SUBJECT"),env("HP_VAPID_PUBLIC"),env("HP_VAPID_PRIVATE"));
 const now=new Date(Date.now()+10800000),day=now.toISOString().slice(0,10),hour=now.getUTCHours();
 if(hour<5||hour>21)return Response.json({quiet:true});
 const {data:rows,error}=await db.from("hp_watch994").select("*").order("owner");
 if(error)throw error;
 let sent=0,failed=0;
 const cache=new Map();
 async function forecast(w:any){
 const base="?latitude="+w.lat+"&longitude="+w.lon+"&timezone=Europe%2FIstanbul&forecast_days=1&hourly=";
 async function read(url:string){const res=await fetch(url,{signal:AbortSignal.timeout(6500)});if(!res.ok)throw Error();return (await res.json()).hourly}
 const [a,b]=await Promise.all([read("https://api.open-meteo.com/v1/forecast"+base+"wind_speed_10m,wind_gusts_10m,precipitation_probability,weather_code"),w.fresh?null:read("https://marine-api.open-meteo.com/v1/marine"+base+"wave_height")]);
 const vals=[];
 for(const h of [hour,hour+1]){
 const ts=day+"T"+String(h).padStart(2,"0")+":00",i=a.time.indexOf(ts);
 const wind=a.wind_speed_10m[i],gust=a.wind_gusts_10m[i],rain=a.precipitation_probability[i],code=a.weather_code[i],wave=w.fresh?0:b.wave_height[b.time.indexOf(ts)];
 vals.push({wind,gust,rain,code,wave});
 }return vals
 }
 async function run(w:any){
 const {data:prev,error:err}=await db.from("hp_sent994").select("day").eq("owner",w.owner).maybeSingle();
 if(err||prev?.day===day)return;
 const {data:devices}=await db.from("hp_push_devices").select("endpoint,keys").eq("owner",w.owner);
 if(!devices?.length)return;
 const key=[w.lat,w.lon,w.fresh].join();
 if(!cache.has(key))cache.set(key,forecast(w));
 const vals=await cache.get(key);
 if(!vals.every((v:any)=>fits(v,w)))return;
 const {data:active}=await db.from("hp_watch994").select("owner").eq("owner",w.owner).eq("spot",w.spot).maybeSingle();if(!active)return;
 const claim=prev?db.from("hp_sent994").update({day}).eq("owner",w.owner).eq("day",prev.day):db.from("hp_sent994").insert({owner:w.owner,day});
 if(!(await claim.select()).data?.length)return;
 let ok=false;
 await Promise.all(devices.map(async d=>{
 if(!validEndpoint(d.endpoint))return;
 const v=vals[0],body=w.label+" · "+hour+":00–"+(hour+2)+":00 tahmini eşiklerine uyuyor. Rüzgâr "+v.wind+" km/sa"+(w.fresh?"":", dalga "+v.wave+" m")+". Yerel uyarıları kontrol et.";
 try{await webpush.sendNotification(d,JSON.stringify({body,page:"weather",spot:w.spot}),{TTL:2700,timeout:7000});ok=true;sent++}catch{failed++}
 }));
 if(!ok)await db.from("hp_sent994").delete().eq("owner",w.owner).eq("day",day)
 }
 const queue=rows.slice();
 await Promise.all(Array.from({length:5},async()=>{while(queue.length){try{await run(queue.shift())}catch{failed++}}}));
 return Response.json({sent,failed})
 }catch{return new Response("Service unavailable",{status:503})}
});
function fits(v:any,w:any){
 return [v.wind,v.gust,v.rain,v.code,v.wave].every(x=>Number.isFinite(x)&&x>=0)&&v.wind<=w.wind&&v.gust<=30&&v.rain<=25&&v.code<=3&&v.wave<=w.wave;
}
