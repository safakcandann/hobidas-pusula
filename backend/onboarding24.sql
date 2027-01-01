-- Owner-only onboarding details. Never join to the public profile feed.
create table public.hp_onboarding24 (
 owner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 age_at_signup smallint not null check (age_at_signup between 16 and 120),
 contact_phone text check (contact_phone ~ '^[+][1-9][0-9]{7,14}$'),
 discovery text check (discovery in ('instagram','tiktok','youtube','friend','shop','search','store','other')),
 created_at timestamptz not null default now()
);
alter table public.hp_onboarding24 enable row level security;
revoke all on public.hp_onboarding24 from public, anon, authenticated;
grant select,delete on public.hp_onboarding24 to authenticated;
grant insert(owner,age_at_signup,contact_phone,discovery),update(owner,age_at_signup,contact_phone,discovery)
 on public.hp_onboarding24 to authenticated;
create policy onboarding_owner on public.hp_onboarding24 for all to authenticated
 using (owner = (select auth.uid()) and not coalesce((select auth.jwt()->>'is_anonymous')::boolean,false))
 with check (owner = (select auth.uid()) and not coalesce((select auth.jwt()->>'is_anonymous')::boolean,false));
