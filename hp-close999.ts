import {createClient} from "npm:@supabase/supabase-js@2.95.0";
const env=(k:string)=>Deno.env.get(k)||"";
const headers={"Access-Control-Allow-Origin":"https://safakcandann.github.io","Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
Deno.serve(async req=>{
 const reply=(status:number)=>Response.json({ok:status===200},{status,headers});
 if(req.method==="OPTIONS")return new Response(null,{headers});
 if(req.method!=="POST")return reply(405);
 try{
 const options={auth:{persistSession:false,autoRefreshToken:false}};
 const db=createClient(env("SUPABASE_URL"),env("SUPABASE_SERVICE_ROLE_KEY"),options);
 const jwt=req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];if(!jwt)return reply(401);
 const {data:{user},error}=await db.auth.getUser(jwt);
 if(error||!user?.email)return reply(401);
 const {password,confirm}=await req.json();
 if(confirm!=="HESABIMI SİL"||!password||typeof password!=="string")return reply(400);
 const role=await db.from("hp_admin_roles").select("role").eq("owner",user.id);
 if(role.error||role.data?.length)return reply(403);
 const auth=createClient(env("SUPABASE_URL"),env("SUPABASE_ANON_KEY"),options).auth;
 const login=await auth.signInWithPassword({email:user.email,password});
 if(login.error||login.data.user?.id!==user.id)return reply(403);
 const {data:mfa,error:err}=await auth.mfa.getAuthenticatorAssuranceLevel();
 if(err||!mfa||mfa.nextLevel!==mfa.currentLevel)return reply(403);
 const result=await db.auth.admin.deleteUser(user.id);
 return reply(result.error?409:200);
 }catch{return reply(400)}
});
