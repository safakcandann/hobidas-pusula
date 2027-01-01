-- Staging migration only. Review before deployment. No existing rows are rewritten.
begin;
revoke truncate, trigger, references on public.hp_notice994,public.hp_sites999,public.hp_sync999,public.hp_watch994 from anon,authenticated;
create schema if not exists hp_store;
revoke all on schema hp_store from public,anon,authenticated;
create table if not exists hp_store.rate (
 owner uuid references auth.users(id) on delete cascade,
 channel text not null, since timestamptz not null, hits integer not null,
 primary key(owner,channel)
);
alter table hp_store.rate enable row level security;
create or replace function hp_store.guard() returns trigger language plpgsql security definer set search_path='' as $$
declare
 payload jsonb:=to_jsonb(new);
 actor uuid:=auth.uid();
 key text;
 v text;
 used integer;
 max_hits integer:=case when tg_table_name in ('hp_public_dm','hp_public_eventchat') then 30 else 10 end;
begin
 if actor is null then return new; end if;
 foreach key in array array['body','title','area','name','description'] loop
  v:=translate(lower(payload->>key),U&'\200B\200C\200D\200E\200F\FEFF','');
  if v ~* '(seni öldüreceğim|seni geberteceğim|çocuk pornosu|bahis bonusu|garantili kazanç|\msiktir\M)' or
     v ~* '(https?://.*){4}' or v ~ '(.)\1{19}' then
    raise exception 'Topluluk kurallarına aykırı içerik' using errcode='23514';
  end if;
 end loop;
 insert into hp_store.rate as r values(actor,tg_table_name,statement_timestamp(),1)
 on conflict(owner,channel) do update set
 hits=case when r.since<=statement_timestamp()-interval '1 minute' then 1 else r.hits+1 end,
 since=case when r.since<=statement_timestamp()-interval '1 minute' then statement_timestamp() else r.since end
 returning hits into used;
 if used>max_hits then raise exception 'Gönderim sınırı aşıldı. Bir dakika sonra tekrar dene.'; end if;
 return new;
end $$;
revoke all on function hp_store.guard() from public,anon,authenticated;
do $$
declare t text;
begin
 foreach t in array array['hp_public_posts','hp_public_comments','hp_public_replies','hp_public_eventchat','hp_public_listings','hp_public_stories','hp_public_profiles','hp_posts','hp_comments','hp_market_comments','hp_market_listings'] loop
  execute format('create or replace trigger hp_store_guard before insert or update on public.%I for each row execute function hp_store.guard()',t);
 end loop;
end $$;
create or replace trigger hp_store_guard before insert or update of body on public.hp_public_dm for each row execute function hp_store.guard();
commit;
