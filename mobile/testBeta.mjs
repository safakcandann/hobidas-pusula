import assert from 'node:assert/strict';
import {schedule,reminderId,probe,reminderTarget} from './beta.mjs';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
global.document={documentElement:{lang:'tr'}};
const date=new Date(Date.now()+120000);
let saved,asked=0;
const local={checkPermissions:async()=>({display:'prompt'}),
 requestPermissions:async()=>{asked++;return {display:'granted'}},
 schedule:async p=>saved=p.notifications[0]};
await assert.rejects(schedule(local,new Date(NaN)),/time/);
await assert.rejects(schedule(local,new Date()),/time/);
await assert.rejects(schedule({...local,checkPermissions:async()=>({display:'denied'})},date),/permission/);
assert.equal(asked,0);
await schedule(local,date);
assert.equal(saved.id,reminderId);
assert.equal(saved.schedule.at,date);
assert.equal(asked,1);
assert.equal(saved.title,'Hobidaş Pusulam');
for(const [i,target] of ['map','gear','map'].entries()){
 await schedule(local,date,Date.now(),i);
 assert.equal(saved.id,reminderId+i);
 assert.equal(reminderTarget(saved.id),target);
}
assert.equal(reminderTarget(42),null);
await assert.rejects(schedule(local,date,Date.now(),3),/type/);
const events=new Map();
const push={checkPermissions:async()=>({receive:'granted'}),
 addListener:async(k,f)=>{events.set(k,f);return {remove:()=>events.delete(k)}},
 register:async()=>events.get('registration')({value:'fixture'})};
await probe(push);
assert.equal(events.size,0);
await assert.rejects(probe({...push,register:async()=>events.get('registrationError')()}),/registration/);
assert.equal(events.size,0);
const social=readFileSync('www/public-social.js','utf8');
const code=social.slice(social.indexOf('function safety06('),social.indexOf('function actions10('));
let buttons=[],rows=[],closed=false;
const ctx={document,auth:()=>1,epoch:1,dialogSeq:1,active96:()=>true,
 ensurePublicProfile:async()=>true,prompt:()=>'test',confirm:()=>true,
 table:k=>({insert:data=>rows.push([k,data])}),query:async()=>{},task:(label,f)=>f,
 d:{close:()=>closed=true},renderPublic(){},status(){}};
vm.runInNewContext(code,ctx);
const parent={append:(...f)=>buttons=f,isConnected:true};
ctx.safety06(parent,1,'Mesaj','a');
assert.equal(buttons.length,0);
ctx.safety06(parent,2,'Mesaj','b');
await buttons[0]();
assert.equal(rows[0][1].reason,'Mesaj #b · test');
ctx.epoch++;
await buttons[1]();
assert.equal(rows.length,1);
ctx.safety06(parent,2,'Hikâye','c');
await buttons[1]();
assert.equal(rows[1][0],'blocks');
assert.equal(rows[1][1].target,2);
assert(closed);
console.log('Reminder permissions, push callbacks, moderation and stale session checks OK');
