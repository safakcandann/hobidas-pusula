-- Stage in an isolated Supabase project first. Never expose hp20_private via Data API.
begin;
create schema if not exists hp20_private;
revoke all on schema hp20_private from public, anon, authenticated;
grant usage on schema hp20_private to authenticated;

create or replace function hp20_private.can_read()
returns boolean language sql stable security definer set search_path = '' as $$
 select exists (
   select 1 from auth.sessions s
   where s.user_id = auth.uid() and s.id::text = (auth.jwt()->>'session_id')
   and (s.not_after is null or s.not_after > now())
 ) and (
   coalesce(auth.jwt()->>'aal','') = 'aal2'
   or not exists (
     select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified'
   )
 )
$$;
revoke all on function hp20_private.can_read() from public,anon;
grant execute on function hp20_private.can_read() to authenticated;

-- Intersect with the existing owner policy, never grant new row access.
drop policy if exists hp20_session_guard on public.hp_sync999;
create policy hp20_session_guard on public.hp_sync999 as restrictive for all to authenticated
 using (owner = (select auth.uid()) and (select hp20_private.can_read()))
 with check (owner = (select auth.uid()) and (select hp20_private.can_read()));

create or replace function hp20_private.session_list()
returns table (this_session boolean, platform text, started timestamptz, refreshed timestamptz)
language sql stable security definer set search_path = '' as $$
 select s.id::text = (auth.jwt()->>'session_id'),
   case when s.user_agent ~* 'iPhone|iPad|iPod' then 'iOS'
        when s.user_agent ~* 'Android' then 'Android'
        when s.user_agent ~* 'Windows' then 'Windows'
        when s.user_agent ~* 'Macintosh' then 'macOS'
        when s.user_agent ~* 'Linux' then 'Linux'
        else 'Web' end,
   s.created_at,s.refreshed_at
 from auth.sessions s
 where s.user_id = auth.uid() and (select hp20_private.can_read())
   and (s.not_after is null or s.not_after > now())
 order by 1 desc, s.refreshed_at desc nulls last,s.created_at desc limit 50
$$;
revoke all on function hp20_private.session_list() from public,anon;
grant execute on function hp20_private.session_list() to authenticated;
create or replace function public.hp20_sessions()
returns table (this_session boolean, platform text, started timestamptz, refreshed timestamptz)
language sql stable security invoker set search_path = '' as $$
 select * from hp20_private.session_list()
$$;
revoke all on function public.hp20_sessions() from public,anon;
grant execute on function public.hp20_sessions() to authenticated;
commit;
