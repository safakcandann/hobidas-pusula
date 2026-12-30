-- Apply only in an isolated test project first. No access from the mobile DB client.
begin;
create table public.hp_mobile2_devices (
 session_id uuid primary key references auth.sessions(id) on delete cascade,
 owner uuid not null references auth.users(id) on delete cascade,
 platform text not null check (platform in ('ios','android')),
 token text not null unique check (length(token) between 32 and 4096),
 expires timestamptz not null,
 sent timestamptz
);
alter table public.hp_mobile2_devices enable row level security;
revoke all on public.hp_mobile2_devices from public, anon, authenticated;
grant select,insert,update,delete on public.hp_mobile2_devices to service_role;
create function public.hp_mobile2_active(uid uuid,sid uuid) returns boolean
language sql security definer stable set search_path='' as $$
 select exists(select 1 from auth.sessions where user_id=uid and id=sid and (not_after is null or not_after>now()))
$$;
revoke execute on function public.hp_mobile2_active(uuid,uuid) from public,anon,authenticated;
grant execute on function public.hp_mobile2_active(uuid,uuid) to service_role;
commit;
