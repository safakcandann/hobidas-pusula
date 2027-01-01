import {createClient} from "npm:@supabase/supabase-js@2.95.0";
import {createRemoteJWKSet,jwtVerify} from "npm:jose@6";
const env=(key:string)=>Deno.env.get(key)||"";
const appleKeys=createRemoteJWKSet(new URL("https://appleid.apple.com/auth/keys"));
async function revokeApple(token:string,subject:string){
 const client_id=env("APPLE_CLIENT_ID"),client_secret=env("APPLE_CLIENT_SECRET");
 if(!client_id||!client_secret||!token||!subject)return false;
 const post=(path:string,params:Record<string,string>)=>fetch("https://appleid.apple.com/auth/"+path,{
  method:"POST",redirect:"error",signal:AbortSignal.timeout(10000),
  body:new URLSearchParams({client_id,client_secret,...params})
 });
 // Never revoke an arbitrary token provided by the caller. Bind it to this identity.
 const response=await post("token",{grant_type:"refresh_token",refresh_token:token});
 if(!response.ok)return false;
 const {id_token}=await response.json();
 const {payload}=await jwtVerify(id_token,appleKeys,{
  algorithms:["RS256"],issuer:"https://appleid.apple.com",audience:client_id,requiredClaims:["exp","sub"]
 });
 if(payload.sub!==subject)return false;
 return (await post("revoke",{token,token_type_hint:"refresh_token"})).status===200;
}
Deno.serve(async req=>{
 const origin=req.headers.get("origin")||"";
 const allowed=["https://safakcandann.github.io","capacitor://localhost","https://localhost"];
 const headers={"Access-Control-Allow-Origin":allowed.includes(origin)?origin:"https://safakcandann.github.io",
 "Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type",
 "Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin","Cache-Control":"no-store"};
 const reply=(status:number,reason="")=>Response.json({ok:status===200,reason},{status,headers});
 if(origin&&!allowed.includes(origin))return reply(403);
 if(req.method==="OPTIONS")return new Response(null,{headers});
 if(req.method!=="POST")return reply(405);
 try{
  const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
  const db=createClient(env("SUPABASE_URL"),env("SUPABASE_SERVICE_ROLE_KEY"),options);
  const jwt=req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];if(!jwt)return reply(401);
  const {data:{user},error}=await db.auth.getUser(jwt);
  if(error||!user?.email)return reply(401);
  const {password,confirm,owner,appleRefresh}=await req.json();
  if(confirm!=="HESABIMI SİL"||owner!==user.id)return reply(400);
  const role=await db.from("hp_admin_roles").select("role").eq("owner",user.id);
  if(role.error||role.data?.length)return reply(403);
  const auth=createClient(env("SUPABASE_URL"),env("SUPABASE_ANON_KEY"),options).auth;
  const result=await auth.getClaims(jwt),claims=result.data?.claims;
  if(result.error||claims?.sub!==user.id)return reply(401);
  if(user.factors?.some(f=>f.status==="verified")&&claims.aal!=="aal2")return reply(403,"mfa");
  if(typeof password==="string"&&password){
   const login=await auth.signInWithPassword({email:user.email,password});
   if(login.error||login.data.user?.id!==user.id)return reply(403);
   await auth.signOut({scope:"local"});
  }else{
   // Session refresh alone does not prove a recent login.
   const now=Math.floor(Date.now()/1000);
   const fresh=claims.amr?.some(a=>typeof a==="object"&&a.method==="oauth"&&a.timestamp<=now&&now-a.timestamp<=300);
   if(!fresh)return reply(403,"reauth");
  }
  const apple=user.identities?.find(i=>i.provider==="apple");
  if(apple||user.app_metadata?.providers?.includes("apple")){
   if(!apple||typeof appleRefresh!=="string"||!await revokeApple(appleRefresh,apple.identity_data?.sub||apple.id))
    return reply(409,"apple");
  }
  const deletion=await db.auth.admin.deleteUser(user.id);
  return reply(deletion.error?409:200);
 }catch{return reply(400)}
});
