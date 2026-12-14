create table public.hp_watch994(
 owner uuid primary key default auth.uid() references auth.users on delete cascade,
 spot text not null check(spot ~ '^[a-zA-Z0-9_-]{1,80}$'), label text not null check(length(label) between 1 and 110),
 lat numeric(8,5) not null check(lat between 35 and 43), lon numeric(8,5) not null check(lon between 25 and 46),
 fresh boolean not null, wind int not null check(wind in (12,18,24)), wave numeric not null check(wave in (0.3,0.5,0.8)));
alter table public.hp_watch994 enable row level security;
create policy own994 on public.hp_watch994 for all to authenticated using(owner=auth.uid()) with check(owner=auth.uid());
grant select,insert,update,delete on public.hp_watch994 to authenticated;
create table public.hp_sent994(owner uuid primary key references auth.users on delete cascade, day date not null);
alter table public.hp_sent994 enable row level security;
revoke all on public.hp_sent994 from public,anon,authenticated;
grant all on public.hp_sent994,public.hp_watch994 to service_role;
create table hp95_private.actions994(seq bigint generated always as identity primary key,kind text not null,target uuid not null,active boolean not null,reason text not null,actor uuid not null,stamp timestamptz default now());
create index act994 on hp95_private.actions994(kind,target,seq desc);
revoke all on hp95_private.actions994 from public,anon,authenticated;
create function hp95_private.visible994(k text,t uuid) returns boolean language sql stable security definer set search_path='' as $$
 select not coalesce((select active from hp95_private.actions994 where kind=k and target=t order by seq desc limit 1),false) or exists(select from public.hp_admin_roles where owner=auth.uid() and role='super_admin')
$$;
revoke execute on function hp95_private.visible994 from public;
grant execute on function hp95_private.visible994 to authenticated,anon;
create table public.hp_notice994(id boolean primary key default true check(id),body text not null check(length(body)<=500),stamp timestamptz default now());
alter table public.hp_notice994 enable row level security;
create policy members994 on public.hp_notice994 for select to authenticated using(true);
grant select on public.hp_notice994 to authenticated;
create function public.hp_admin994(k text default 'summary',t uuid default null,onoff boolean default null,note text default '',skipn int default 0) returns jsonb language plpgsql security definer set search_path='' as $$
declare res jsonb;
begin
 if not exists(select from public.hp_admin_roles where owner=auth.uid() and role='super_admin') then raise exception 'Yönetici yetkisi gerekli'; end if;
 if k='summary' then return jsonb_build_object('Üye',(select count(*) from public.hp_public_profiles),'Gönderi',(select count(*) from public.hp_public_posts),'İlan',(select count(*) from public.hp_public_listings),'Takip',(select count(*) from public.hp_watch994),'Açık şikâyet',(select count(*) from public.hp_public_reports r where not exists(select from public.hp_public_reviewed v where v.report=r.id)));end if;
 if k='notice' then
 insert into public.hp_notice994(body) values(trim(note)) on conflict(id) do update set body=excluded.body,stamp=now();
 insert into hp95_private.actions994(kind,target,active,reason,actor) values(k,auth.uid(),true,left(note,160),auth.uid());return 'true';end if;
 if k='audit' then return (select jsonb_agg(x) from (select kind,target,active,reason,stamp from hp95_private.actions994 order by seq desc limit 30 offset skipn)x);end if;
 if k is null or k not in ('profiles','posts','comments','listings','stories') then raise exception 'Geçersiz işlem';end if;
 if onoff is not null then
 if t is null or length(trim(note)) not between 3 and 160 or note is null or exists(select from public.hp_admin_roles where owner=t) then raise exception 'İşlem veya gerekçe geçersiz';end if;
 if not exists(select 1 from public.hp_public_profiles where k='profiles' and owner=t union all select 1 from public.hp_public_posts where k='posts' and id=t and not friends_only union all select 1 from public.hp_public_comments where k='comments' and id=t union all select 1 from public.hp_public_listings where k='listings' and id=t union all select 1 from public.hp_public_stories where k='stories' and id=t and not friends_only) then raise exception 'Kayıt bulunamadı';end if;
 insert into hp95_private.actions994(kind,target,active,reason,actor) values(k,t,onoff,note,auth.uid());return 'true';end if;
 with items as (
 select owner id,name txt,created_at,owner from public.hp_public_profiles where k='profiles'
 union all select id,body,created_at,owner from public.hp_public_posts where k='posts' and not friends_only
 union all select c.id,c.body,c.created_at,c.owner from public.hp_public_comments c where k='comments' and (listing_id is not null or exists(select from public.hp_public_posts p where p.id=c.post_id and not p.friends_only))
 union all select id,title,created_at,owner from public.hp_public_listings where k='listings'
 union all select id,area,created_at,owner from public.hp_public_stories where k='stories' and not friends_only and created_at>now()-interval '24 hours')
 select jsonb_agg(x) into res from (select i.id,left(i.txt,300) txt,p.name,i.created_at,
 (select a.active from hp95_private.actions994 a where a.kind=k and a.target=i.id order by seq desc limit 1) blocked
 from items i left join public.hp_public_profiles p on p.owner=i.owner where note='' or i.id::text=note or p.name ilike '%'||note||'%' or i.txt ilike '%'||note||'%' order by i.created_at desc,i.id limit 30 offset skipn)x;
 return res;
end $$;
revoke all on function public.hp_admin994 from public,anon;
grant execute on function public.hp_admin994 to authenticated;
create policy moderate994 on public.hp_public_posts as restrictive for select using(hp95_private.visible994('posts',id));
create policy pause994 on public.hp_public_posts as restrictive for insert to authenticated with check((select hp95_private.visible994('profiles',auth.uid())));
create policy pauseedit994 on public.hp_public_posts as restrictive for update to authenticated using((select hp95_private.visible994('profiles',auth.uid())));
create policy moderate994 on public.hp_public_comments as restrictive for select using(hp95_private.visible994('comments',id));
create policy pause994 on public.hp_public_comments as restrictive for insert to authenticated with check((select hp95_private.visible994('profiles',auth.uid())));
create policy pauseedit994 on public.hp_public_comments as restrictive for update to authenticated using((select hp95_private.visible994('profiles',auth.uid())));
create policy moderate994 on public.hp_public_listings as restrictive for select using(hp95_private.visible994('listings',id));
create policy pause994 on public.hp_public_listings as restrictive for insert to authenticated with check((select hp95_private.visible994('profiles',auth.uid())));
create policy pauseedit994 on public.hp_public_listings as restrictive for update to authenticated using((select hp95_private.visible994('profiles',auth.uid())));
create policy moderate994 on public.hp_public_stories as restrictive for select using(hp95_private.visible994('stories',id));
create policy pause994 on public.hp_public_stories as restrictive for insert to authenticated with check((select hp95_private.visible994('profiles',auth.uid())));
create policy pauseedit994 on public.hp_public_stories as restrictive for update to authenticated using((select hp95_private.visible994('profiles',auth.uid())));
create policy pause994 on public.hp_public_eventchat as restrictive for insert to authenticated with check((select hp95_private.visible994('profiles',auth.uid())));
create policy pauseedit994 on public.hp_public_eventchat as restrictive for update to authenticated using((select hp95_private.visible994('profiles',auth.uid())));
create function hp95_private.tick994() returns bigint language plpgsql security definer set search_path='' as $$
declare token text; job bigint;
begin
 select decrypted_secret into token from vault.decrypted_secrets where name='hp_webhook_secret' limit 1;
 if token is null then raise exception 'Webhook unavailable';end if;
 select net.http_post(url:='https://wsklpakjudcjtkozkqfg.supabase.co/functions/v1/hp-weather',headers:=jsonb_build_object('Content-Type','application/json','x-hp-secret',token),body:='{}'::jsonb,timeout_milliseconds:=55000) into job;
 return job;
end $$;
revoke all on function hp95_private.tick994 from public,anon,authenticated;
select cron.schedule('hp-weather994','7 2-18 * * *','select hp95_private.tick994() where exists(select from public.hp_watch994)');