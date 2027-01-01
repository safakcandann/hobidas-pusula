const {PGlite}=require('@electric-sql/pglite'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const db=new PGlite(),a='10000000-0000-4000-8000-000000000001',b='10000000-0000-4000-8000-000000000002';
 await db.exec(`create role anon; create role authenticated; create schema auth;
 grant usage on schema auth to authenticated;
 create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql as $$ select current_setting('hp.uid',true)::uuid $$;
 create function auth.jwt() returns jsonb language sql as $$ select coalesce(current_setting('hp.claims',true),'{}')::jsonb $$;
 insert into auth.users values ('${a}'),('${b}');`);
 await db.exec(fs.readFileSync('backend/onboarding24.sql','utf8'));
 const select=()=>db.query('select * from hp_onboarding24');
 const write=(id,age=24,phone=null,source=null)=>db.query('insert into hp_onboarding24(owner,age_at_signup,contact_phone,discovery) values ($1,$2,$3,$4) on conflict(owner) do update set owner=excluded.owner,age_at_signup=excluded.age_at_signup,contact_phone=excluded.contact_phone,discovery=excluded.discovery',[id,age,phone,source]);
 await db.exec('set role anon');await assert.rejects(select(),/permission denied/);
 await db.exec(`set role authenticated;set hp.uid='${a}'`);
 await assert.rejects(write(a,15),/check constraint/);
 await assert.rejects(write(a,18,'invalid'),/check constraint/);
 await assert.rejects(write(a,18,null,'invalid'),/check constraint/);
 await write(a,16);await write(a,16,'+905550000000','instagram');
 assert.equal((await select()).rows[0].discovery,'instagram');
 await db.exec(`set hp.uid='${b}'`);
 assert.equal((await select()).rows.length,0);
 await assert.rejects(write(a),/row-level security/);
 await db.exec('delete from hp_onboarding24');
 await db.exec(`set hp.claims='{"is_anonymous":true}'`);
 await assert.rejects(write(b),/row-level security/);
 await db.exec('reset role');assert.equal((await select()).rows.length,1);
 await db.exec(`delete from auth.users where id='${a}'`);assert.equal((await select()).rows.length,0);
 await db.close();console.log('Private onboarding: RLS, anonymous sessions, validation, owner upsert, cascade OK');
})().catch(e=>{console.error(e.message);process.exitCode=1})
