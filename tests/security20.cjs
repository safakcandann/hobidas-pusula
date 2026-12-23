const {PGlite}=require('@electric-sql/pglite'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const db=new PGlite();
 const a='00000000-0000-0000-0000-000000000001',b=a.replace(/1$/,'2');
 await db.exec(`create role anon;create role authenticated;create schema auth;
 create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;
 create function auth.jwt() returns jsonb language sql as $$select current_setting('test.jwt')::jsonb$$;
 grant usage on schema auth to authenticated;
 create table auth.sessions(id uuid,user_id uuid,created_at timestamptz,refreshed_at timestamptz,user_agent text,not_after timestamptz);
 create table auth.mfa_factors(user_id uuid,status text);
 insert into auth.sessions values
 ('${a}','${a}',now(),null,'iPhone private',null),
 (gen_random_uuid(),'${a}',now(),now(),'Android',null),
 (gen_random_uuid(),'${a}',now(),now(),'expired',now()-interval '1 day'),
 ('${b}','${b}',now(),now(),'Windows',null);
 create table public.hp_sync999(owner uuid, payload text);
 insert into public.hp_sync999 values ('${a}','A'),('${b}','B');
 alter table public.hp_sync999 enable row level security;
 create policy own999 on public.hp_sync999 for all to authenticated using(owner=auth.uid()) with check(owner=auth.uid());
 grant select,insert,update,delete on public.hp_sync999 to authenticated;`);
 const sql=fs.readFileSync('backend/security20.sql','utf8');
 await db.exec(sql);await db.exec(sql);
 const rows=async()=> (await db.query('select * from public.hp20_sessions()')).rows;
 const backups=async()=> (await db.query('select payload from public.hp_sync999')).rows.map(x=>x.payload);
 const login=async(uid,id,aal)=>db.exec(`set role authenticated;set test.uid='${uid}';set test.jwt='{"session_id":"${id}","aal":"${aal}"}'`);
 await db.exec('set role anon');await assert.rejects(rows());await db.exec('reset role');
 await login(a,a,'aal1');assert.deepEqual(await backups(),['A']);
 const list=await rows();assert.deepEqual(list.map(x=>x.platform),['iOS','Android']);
 assert.equal(list[0].this_session,true);assert.deepEqual(Object.keys(list[0]),['this_session','platform','started','refreshed']);
 await assert.rejects(db.query('select * from auth.sessions'));
 await db.exec(`reset role;insert into auth.mfa_factors values ('${a}','verified');set role authenticated;`);
 assert.deepEqual(await backups(),[]);assert.deepEqual(await rows(),[]);
 await assert.rejects(db.exec(`insert into public.hp_sync999 values ('${a}','bad')`));
 await db.exec("update public.hp_sync999 set payload='bad';delete from public.hp_sync999");
 await login(a,a,'aal2');assert.deepEqual(await backups(),['A']);assert.equal((await rows()).length,2);
 await login(a,b,'aal2');assert.deepEqual(await rows(),[]);assert.deepEqual(await backups(),[]);
 await login(b,b,'aal1');assert.deepEqual(await backups(),['B']);
 await db.exec(`reset role;delete from auth.sessions where id='${b}';set role authenticated;`);
 assert.deepEqual(await backups(),[]);assert.deepEqual(await rows(),[]);
 console.log('Session, owner, MFA, revoked session and RLS tests passed');await db.close()
})().catch(e=>{console.error(e.message);process.exitCode=1});
