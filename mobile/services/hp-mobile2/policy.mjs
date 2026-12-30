export function tokenOK(platform,token){
 return typeof token==='string'&&(platform==='ios'?/^[a-f0-9]{64,256}$/i.test(token):
  platform==='android'&&/^[A-Za-z0-9_:\-]{32,4096}$/.test(token))
}
export function canClose(user,claims,roles){
 return !!user?.id&&!!user.email&&!!user.email_confirmed_at&&user.id===claims?.sub&&!!claims.session_id&&
   Array.isArray(roles)&&roles.length===0&&
   (!user.factors?.some(f=>f.status==='verified')||claims.aal==='aal2')
}
export async function deleteVerified(user,request,auth,admin,guard){
 if(request.confirm!=='HESABIMI SİL'||typeof request.code!=='string'||!/^\d{6,10}$/.test(request.code))return false;
 const result=await auth.verifyOtp({type:'email',email:user.email,token:request.code});
 if(result.error||!result.data?.session)return false;
 try{
  if(result.data.user?.id!==user.id||result.data.session.user?.id!==user.id||!await guard())return false;
  const revoked=await admin.signOut(result.data.session.access_token,'global');
  if(revoked.error)return false;
  const deleted=await admin.deleteUser(user.id);
  return !deleted.error&&deleted.data?.user?.id===user.id
 }finally{await auth.signOut({scope:'local'}).catch(()=>{})}
}
