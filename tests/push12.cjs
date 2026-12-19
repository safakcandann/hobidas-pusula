const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const pref=new Map();
let requests=0,writes=0;
const Notification={permission:'default',requestPermission:async()=>{requests++;return Notification.permission='granted'}};
async function boot(uid){
 let login,box;
 const home={prepend(n){box=n}};
 const document={documentElement:{lang:'tr'},getElementById:id=>id==='hp53home'?home:id==='pushAsk12'?box:null,
 createElement:()=>({children:[],setAttribute(){},append(x){this.children.push(x)},remove(){box=null}})};
 const hpPushClient={auth:{onAuthStateChange(cb){login=cb},getUser:async()=>({data:{user:{id:uid}}})},from:()=>({upsert:async row=>{writes++;assert.equal(row.owner,uid);return {}}})};
 const pushManager={getSubscription:async()=>null,subscribe:async()=>({toJSON:()=>({endpoint:'mock',keys:{}})})};
 const ctx={window:{Notification,PushManager:{},hpPushClient,addEventListener(){}},Notification,document,location:{search:''},navigator:{serviceWorker:{getRegistration:async()=>({pushManager})}},settingsSections:new Map(),isSecureContext:true,localStorage:{getItem:k=>pref.get(k),setItem:(k,v)=>pref.set(k,v)},URLSearchParams,atob,setTimeout:cb=>cb()};
 vm.runInNewContext(fs.readFileSync('push.js','utf8'),ctx);
 login('INITIAL_SESSION',{user:{id:uid}});
 await new Promise(resolve=>setImmediate(resolve));
 return box
}
(async()=>{
 const first=await boot('a');assert.equal(requests,0);
 await first.children[2].onclick();assert.ok(!await boot('a'));
 const second=await boot('b');await second.children[1].onclick();
 assert.equal(requests,1);assert.equal(writes,1);assert.ok(!await boot('b'));
 assert.equal(requests,1);assert.equal(writes,2);
 Notification.permission='denied';await boot('b');assert.equal(writes,2);
 console.log('One prompt, opt-out, account scope, renewal and revoked permission OK')
})().catch(e=>{console.error(e);process.exitCode=1});
