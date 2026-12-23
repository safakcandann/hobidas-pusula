const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
let store,notification,hour;
const listeners={};
const self={registration:{scope:'https://example.invalid/app/',showNotification:(_,o)=>notification=o},addEventListener:(k,f)=>listeners[k]=f};
const caches={open:async()=>({put:(_,v)=>store=v,match:()=>store?.clone()})};
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{self,URL,Response,caches,Date:class{getHours(){return hour}getMinutes(){return 0}}});
async function test(from,to,h,on,silent){
 hour=h;let promise;
 const waitUntil=p=>promise=p;
 listeners.message({data:{type:'QUIET22',from,to,on},waitUntil});await promise;
 listeners.push({data:{json:()=>({page:'dm',body:'test'})},waitUntil});await promise;
 assert.equal(!!notification.silent,silent);assert.equal(notification.data.page,'dm')
}
(async()=>{
 for(const h of [0,6,7,15,21,22,23])await test('22:00','07:00',h,true,h>=22||h<7);
 await test('10:00','14:00',11,true,true);await test('09:00','09:00',12,true,false);await test('22:00','07:00',23,false,false);
 console.log('Quiet hours and push payload OK')
})()
