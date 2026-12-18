const {PGlite}=require('@electric-sql/pglite'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
const db=new PGlite();
await db.exec(`create role anon; create role authenticated;create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$ select current_setting('hp.uid',true)::uuid $$;
create table public.hp_admin_roles(owner uuid,role text);`);
await db.exec(fs.readFileSync('backend/v10.sql','utf8'));
for(let i=1;i<=5;i++){
const id='00000000-0000-0000-0000-00000000000'+i;
await db.exec(`insert into auth.users values('${id}');set hp.uid='${id}';set role authenticated;
select public.hp10_share('[{"species":"levrek","season":1,"trips":10,"wins":9},{"species":"levrek","season":2,"trips":10,"wins":1}]');reset role;`);
}
await db.exec("set role anon;select public.hp10_visit('HOME');select public.hp10_visit('private');");
await assert.rejects(db.query("select public.hp10_share('[]')"));
await db.exec('reset role; set role authenticated;');
await assert.rejects(db.query("select * from public.hp10_stats()"));
await assert.rejects(db.query("select * from hp10_private.contributions"));
const scores=(await db.query("select * from public.hp10_model() order by season")).rows;
assert.deepEqual(scores.map(x=>x.adjustment),[4,-4]);
await db.exec("select public.hp10_share('[]');");
assert.equal((await db.query('select * from public.hp10_model()')).rows.length,0);
await db.exec("reset role; insert into public.hp_admin_roles values(auth.uid(),'super_admin');set role authenticated;");
assert.deepEqual((await db.query('select * from public.hp10_stats()')).rows.map(x=>x.screen),['HOME']);
console.log('Postgres roles, counts, withdrawal, threshold and bounded model OK');await db.close()
})().catch(e=>{console.error(e.message,e.position);process.exitCode=1})
