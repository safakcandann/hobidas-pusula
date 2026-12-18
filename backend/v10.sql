-- V10 staging. Requires hp_admin_roles and authenticated Supabase users.
begin;
create schema if not exists hp10_private;
revoke all on schema hp10_private from public,anon,authenticated;
create table hp10_private.usage_day (
 day date not null, screen text not null, visits bigint not null default 0,
 primary key(day,screen)
);
create table hp10_private.contributions (
 owner uuid references auth.users(id) on delete cascade,
 species text check(species ~ '^[a-z0-9_]{1,32}$'),
 season smallint check(season between 1 and 4),
 trips integer not null check(trips between 1 and 10000),
 wins integer not null check(wins between 0 and trips),
 primary key(owner,species,season)
);
alter table hp10_private.contributions enable row level security;
alter table hp10_private.usage_day enable row level security;
revoke all on all tables in schema hp10_private from public, anon, authenticated;
create function public.hp10_visit(screen_name text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if screen_name in ('HOME','PUSULA','GEAR','COMMUNITY','FISH_AI','FORECAST','SETTINGS','JOURNAL','GUIDE','ACADEMY','ADVICE','COMPARE') then
  insert into hp10_private.usage_day as d values(current_date,screen_name,1)
  on conflict(day,screen) do update set visits=d.visits+1;
 end if;
end $$;
create function public.hp10_stats() returns table(screen text, visits bigint)
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.hp_admin_roles where owner=auth.uid() and role='super_admin') then
  raise exception 'Yetki gerekli';
 end if;
 return query select u.screen,sum(u.visits)::bigint from hp10_private.usage_day u
 where u.day>=current_date-29 group by u.screen order by 2 desc;
end $$;
-- Empty array withdraws the entire contribution. Never persist raw catches or GPS.
create function public.hp10_share(batch jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare uid_now uuid:=auth.uid();
begin
 if uid_now is null or batch is null or jsonb_typeof(batch)<>'array' or jsonb_array_length(batch)>200 then
  raise exception 'Geçersiz istek';
 end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(uid_now::text));
 delete from hp10_private.contributions where owner=uid_now;
 insert into hp10_private.contributions
 select uid_now,species,season,trips,wins
 from jsonb_to_recordset(batch) as x(species text,season smallint,trips integer,wins integer);
end $$;
-- Compare a season against the year. Limit each contributor's influence.
create function public.hp10_model() returns table(species text, season smallint, adjustment integer)
language sql stable security definer set search_path='' as $$
 with buckets as (
 select c.species,c.season,count(*) as members,sum(least(c.trips,10)) as n,
 sum(c.wins::numeric/c.trips*least(c.trips,10)) as w
 from hp10_private.contributions c group by 1,2
 having count(*)>=5 and sum(least(c.trips,10))>=30
 ), annual as (
 select b.species,sum(b.w)/sum(b.n) as rate from buckets b group by 1 having count(*)>=2
 )
 select b.species,b.season,greatest(-4,least(4,round(16*(b.w-b.n*a.rate)/(b.n+30))))::integer
 from buckets b join annual a using(species);
$$;
revoke execute on function public.hp10_visit(text),public.hp10_stats(),public.hp10_share(jsonb),public.hp10_model() from public,anon,authenticated;
grant execute on function public.hp10_visit(text) to anon;
grant execute on function public.hp10_stats(),public.hp10_share(jsonb),public.hp10_model() to authenticated;
commit;
