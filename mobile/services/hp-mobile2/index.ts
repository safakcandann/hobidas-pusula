import {createClient} from 'npm:@supabase/supabase-js@2.95.3';
import {canClose,deleteVerified,tokenOK} from './policy.mjs';
import {deliver} from './providers.ts';
const env=(k:string)=>Deno.env.get(k)||'';
const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'';
 const allowed=['capacitor://localhost','https://localhost'];
 if(origin&&!allowed.includes(origin))return new Response(null,{status:403});
 const headers={'Access-Control-Allow-Origin':origin||allowed[0],'Access-Control-Allow-Headers':'authorization,apikey,x-client-info,content-type','Access-Control-Allow-Methods':'POST,OPTIONS','Cache-Control':'no-store'};
 const reply=(status:number)=>Response.json({ok:status===200},{headers,status});
 if(req.method==='OPTIONS')return new Response(null,{headers});
 if(req.method!=='POST')return reply(405);
 try{
  const jwt=req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];
  if(!jwt)return reply(401);
  const db=createClient(env('SUPABASE_URL'),env('SUPABASE_SERVICE_ROLE_KEY'),opts);
  const auth=createClient(env('SUPABASE_URL'),env('SUPABASE_ANON_KEY'),opts).auth;
  const {data:{user},error}=await db.auth.getUser(jwt);
  if(error||!user)return reply(401);
  // Only inspect claims from the exact token validated above.
  const claims=JSON.parse(atob(jwt.split('.')[1].replaceAll('-','+').replaceAll('_','/')));
  const sid=claims.session_id,uid=user.id;
  const active=async()=>sid&&claims.sub===uid&&(await db.rpc('hp_mobile2_active',{uid,sid})).data===true;
  if(!await active())return reply(403);
  const body=await req.json();
  if(body.owner!==uid)return reply(403);
  const table=()=>db.from('hp_mobile2_devices');
  const mine=()=>table().delete().eq('owner',uid).eq('session_id',sid);
  if(body.action==='off')return reply((await mine()).error?409:200);
  if(body.action==='on'){
   if(!tokenOK(body.platform,body.token))return reply(400);
   const row={session_id:sid,owner:uid,platform:body.platform,token:body.token,expires:new Date(Date.now()+30*86400000).toISOString()};
   // No client can claim a token already owned by another account.
   const stale=await table().delete().eq('owner',uid).eq('token',body.token).neq('session_id',sid);
   if(stale.error)return reply(409);
   return reply((await table().upsert(row,{onConflict:'session_id'})).error?409:200)
  }
  if(body.action==='test'){
   const now=Date.now();
   const {data:row}=await table().update({sent:new Date(now).toISOString()}).eq('owner',uid).eq('session_id',sid)
    .gt('expires',new Date(now).toISOString()).or('sent.is.null,sent.lt.'+new Date(now-60000).toISOString()).select('token,platform').maybeSingle();
   if(!row)return reply(429);
   const sent=await deliver(row.platform,row.token,'Deneme bildirimi');
   if(sent.invalid)await mine().eq('token',row.token);
   return reply(sent.ok?200:502)
  }
  if(!['code','delete'].includes(body.action)||env('HP_ALLOW_CLOSE')!=='yes')return reply(403);
  const guard=async()=>{
   const roles=await db.from('hp_admin_roles').select('role').eq('owner',uid);
   const fresh=await db.auth.getUser(jwt);
   return !roles.error&&!fresh.error&&fresh.data.user?.email===user.email&&canClose(fresh.data.user,claims,roles.data)&&await active()
  };
  if(!await guard()||!user.email)return reply(403);
  if(body.action==='code'){
   const result=await auth.signInWithOtp({email:user.email,options:{shouldCreateUser:false}});
   return reply(result.error?429:200)
  }
  return reply(await deleteVerified(user,body,auth,db.auth.admin,guard)?200:403)
 }catch{return reply(400)}
});
