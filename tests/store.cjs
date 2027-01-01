const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const window={};
vm.runInNewContext(fs.readFileSync('store-safety.js','utf8'),{window});
const {screen}=window.HPStore,{validate}=window.HPRoutes;
screen({body:'Sabah Kumburgaz’da buluşuyoruz.'});
for(const body of ['bahis bonusu','SENİ ÖLDÜRECEĞİM','http://x '.repeat(4),'ba\u200bhis bonusu'])assert.throws(()=>screen({body}));
const archive={format:'hobidas-routes-v1',rows:[['hp22route_1',[[28,41,1700000000000,3]]]]};
assert.equal(validate(archive).length,1);
for(const row of [['hp4_gear',[]],['hp22route_2',[[181,43,1,2]]],archive.rows[0]])assert.throws(()=>validate({...archive,rows:[...archive.rows,row]}));
for(const ref of JSON.parse(fs.readFileSync('sw.js','utf8').match(/const ASSETS=(\[.*?\]);/s)[1].replaceAll("'",'"'))){
 if(!/\.(js|html|json)(\?|$)/.test(ref))continue;
 const code=fs.readFileSync(ref.split('?')[0],'utf8');
 assert(!/sb_secret_|service_role|hp-fish-ai|SUPABASE_SERVICE_ROLE_KEY/i.test(code),ref);
 for(const [,payload] of code.matchAll(/eyJ[\w-]+\.([\w-]+)\.[\w-]+/g))assert(!Buffer.from(payload,'base64url').toString().includes('service_role'));
}
console.log('Local route validation, moderation, client secrets and remote fish analysis checks OK');

const old={type:'Feature',properties:{start:123},geometry:{type:'LineString',coordinates:[[28,41],[28.1,41.1]]}};
assert.equal(validate(old)[0][0],'hp22route_123');
assert.deepEqual(validate(old)[0][1],old.geometry.coordinates);
assert.throws(()=>validate({...old,properties:{start:'hp4_gear'}}));
assert.throws(()=>validate({...old,geometry:{type:'LineString',coordinates:[[28,41],[181,41]]}}));
