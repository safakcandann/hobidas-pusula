-- Schema reference for isolated tests, NOT a production migration.
-- Requires auth.uid(), auth.jwt(), auth.users and hp95_private.actions994.
-- No user rows. Indexes, triggers, sequences and unrelated RPCs are out of scope.
begin;
create schema if not exists hp95_private;
revoke all on schema hp95_private from public;
grant usage on schema hp95_private to authenticated;
create table public.hp5_items (
  id uuid default gen_random_uuid() not null,
  author uuid default auth.uid() not null,
  kind text not null,
  payload jsonb not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);
alter table public.hp5_items enable row level security;
create table public.hp95_fish_usage (
  owner uuid not null,
  day date not null,
  count integer not null
);
alter table public.hp95_fish_usage enable row level security;
create table public.hp_admin_roles (
  owner uuid not null,
  role text not null,
  created_at timestamp with time zone default now() not null
);
alter table public.hp_admin_roles enable row level security;
create table public.hp_clips16 (
  post_id uuid not null,
  media text not null
);
alter table public.hp_clips16 enable row level security;
create table public.hp_comments (
  id uuid default gen_random_uuid() not null,
  post_id uuid not null,
  author uuid default auth.uid() not null,
  body text not null,
  created_at timestamp with time zone default now() not null
);
alter table public.hp_comments enable row level security;
create table public.hp_fish_ai_usage (
  owner uuid not null,
  day date not null,
  count integer not null
);
alter table public.hp_fish_ai_usage enable row level security;
create table public.hp_geo999 (
  id uuid default gen_random_uuid() not null,
  owner uuid default auth.uid() not null,
  spot text not null,
  reason text not null,
  stamp timestamp with time zone default now() not null,
  done boolean default false
);
alter table public.hp_geo999 enable row level security;
create table public.hp_likes (
  post_id uuid not null,
  author uuid default auth.uid() not null
);
alter table public.hp_likes enable row level security;
create table public.hp_market_comments (
  id uuid default gen_random_uuid() not null,
  listing_id uuid not null,
  author uuid default auth.uid() not null,
  body text not null,
  created_at timestamp with time zone default now() not null
);
alter table public.hp_market_comments enable row level security;
create table public.hp_market_listings (
  id uuid default gen_random_uuid() not null,
  owner uuid default auth.uid() not null,
  title text not null,
  description text not null,
  area text not null,
  price numeric(12,2) not null,
  condition text not null,
  photo text not null,
  sold boolean default false not null,
  created_at timestamp with time zone default now() not null
);
alter table public.hp_market_listings enable row level security;
create table public.hp_member_avatars (
  owner uuid not null,
  photo text not null
);
alter table public.hp_member_avatars enable row level security;
create table public.hp_members (
  id uuid not null,
  name text not null
);
alter table public.hp_members enable row level security;
create table public.hp_notice994 (
  id boolean default true not null,
  body text not null,
  stamp timestamp with time zone default now()
);
alter table public.hp_notice994 enable row level security;
create table public.hp_posts (
  id uuid default gen_random_uuid() not null,
  author uuid default auth.uid() not null,
  kind text not null,
  area text not null,
  body text not null,
  fish_count integer default 0 not null,
  photo text,
  created_at timestamp with time zone default now() not null
);
alter table public.hp_posts enable row level security;
create table public.hp_public_alerts (
  id uuid default gen_random_uuid() not null,
  actor uuid not null,
  recipient uuid not null,
  kind text not null,
  item uuid,
  created_at timestamp with time zone default now() not null,
  seen boolean default false not null
);
alter table public.hp_public_alerts enable row level security;
create table public.hp_public_blocks (
  owner uuid default auth.uid() not null,
  target uuid not null
);
alter table public.hp_public_blocks enable row level security;
create table public.hp_public_comments (
  id uuid default gen_random_uuid() not null,
  owner uuid default auth.uid() not null,
  post_id uuid,
  listing_id uuid,
  body text not null,
  created_at timestamp with time zone default now() not null
);
alter table public.hp_public_comments enable row level security;
create table public.hp_public_dm (
  id uuid default gen_random_uuid() not null,
  sender uuid default auth.uid() not null,
  recipient uuid not null,
  body text not null,
  created_at timestamp with time zone default now() not null,
  seen boolean default false not null,
  attachment text,
  has_media boolean generated always as (attachment IS NOT NULL) stored,
  story_origin uuid,
  reply13 uuid,
  sr13 text,
  rr13 text,
  edited16 timestamp with time zone,
  removed16 boolean default false not null
);
alter table public.hp_public_dm enable row level security;
create table public.hp_public_eventchat (
  id uuid default gen_random_uuid() not null,
  event uuid not null,
  owner uuid default auth.uid() not null,
  body text not null,
  created_at timestamp with time zone default now() not null
);
alter table public.hp_public_eventchat enable row level security;
create table public.hp_public_flags (
  id uuid default gen_random_uuid() not null,
  owner uuid default auth.uid() not null,
  target uuid not null,
  reason text not null,
  created_at timestamp with time zone default now() not null
);
alter table public.hp_public_flags enable row level security;
create table public.hp_public_friends (
  sender uuid default auth.uid() not null,
  recipient uuid not null,
  accepted boolean default false not null
);
alter table public.hp_public_friends enable row level security;
create table public.hp_public_hearts (
  story uuid not null,
  owner uuid default auth.uid() not null
);
alter table public.hp_public_hearts enable row level security;
create table public.hp_public_likes (
  post_id uuid not null,
  owner uuid default auth.uid() not null
);
alter table public.hp_public_likes enable row level security;
create table public.hp_public_listings (
  id uuid default gen_random_uuid() not null,
  owner uuid default auth.uid() not null,
  title text not null,
  description text not null,
  area text not null,
  price numeric(12,2) not null,
  condition text not null,
  photo text not null,
  sold boolean default false not null,
  created_at timestamp with time zone default now() not null
);
alter table public.hp_public_listings enable row level security;
create table public.hp_public_posts (
  id uuid default gen_random_uuid() not null,
  owner uuid default auth.uid() not null,
  body text not null,
  area text default ''::text not null,
  photo text,
  created_at timestamp with time zone default now() not null,
  friends_only boolean default false not null,
  gallery text[],
  gear999 text,
  buddy999 boolean default false not null
);
alter table public.hp_public_posts enable row level security;
create table public.hp_public_profiles (
  owner uuid default auth.uid() not null,
  name text not null,
  photo text,
  bag jsonb default '[]'::jsonb not null,
  created_at timestamp with time zone default now() not null
);
alter table public.hp_public_profiles enable row level security;
create table public.hp_public_replies (
  id uuid default gen_random_uuid() not null,
  story uuid not null,
  owner uuid default auth.uid() not null,
  body text not null,
  created_at timestamp with time zone default now() not null
);
alter table public.hp_public_replies enable row level security;
create table public.hp_public_reports (
  id uuid default gen_random_uuid() not null,
  owner uuid default auth.uid() not null,
  post_id uuid,
  listing_id uuid,
  comment_id uuid,
  reason text not null,
  created_at timestamp with time zone default now() not null
);
alter table public.hp_public_reports enable row level security;
create table public.hp_public_reviewed (
  report uuid not null,
  reviewer uuid default auth.uid() not null,
  created_at timestamp with time zone default now()
);
alter table public.hp_public_reviewed enable row level security;
create table public.hp_public_stories (
  id uuid default gen_random_uuid() not null,
  owner uuid default auth.uid() not null,
  photo text not null,
  area text default ''::text not null,
  friends_only boolean default true not null,
  created_at timestamp with time zone default now() not null,
  card999 text
);
alter table public.hp_public_stories enable row level security;
create table public.hp_public_views (
  story uuid not null,
  owner uuid default auth.uid() not null
);
alter table public.hp_public_views enable row level security;
create table public.hp_push_devices (
  endpoint text not null,
  owner uuid not null,
  keys jsonb not null,
  topics text[] default ARRAY['chat'::text, 'event'::text, 'post'::text, 'comment'::text, 'release'::text] not null,
  created_at timestamp with time zone default now() not null
);
alter table public.hp_push_devices enable row level security;
create table public.hp_push_test_limit (
  owner uuid not null,
  last_at timestamp with time zone not null
);
alter table public.hp_push_test_limit enable row level security;
create table public.hp_sent994 (
  owner uuid not null,
  day date not null
);
alter table public.hp_sent994 enable row level security;
create table public.hp_shared_bags (
  owner uuid default auth.uid() not null,
  items jsonb default '[]'::jsonb not null,
  updated_at timestamp with time zone default now() not null
);
alter table public.hp_shared_bags enable row level security;
create table public.hp_sites999 (
  spot text not null,
  checked boolean default false not null,
  note text not null,
  stamp timestamp with time zone default now() not null
);
alter table public.hp_sites999 enable row level security;
create table public.hp_sync999 (
  owner uuid default auth.uid() not null,
  payload jsonb not null,
  rev uuid default gen_random_uuid() not null
);
alter table public.hp_sync999 enable row level security;
create table public.hp_watch994 (
  owner uuid default auth.uid() not null,
  spot text not null,
  label text not null,
  lat numeric(8,5) not null,
  lon numeric(8,5) not null,
  fresh boolean not null,
  wind integer not null,
  wave numeric not null
);
alter table public.hp_watch994 enable row level security;
alter table public.hp_admin_roles add constraint "hp_admin_roles_pkey" PRIMARY KEY (owner);
alter table public.hp_admin_roles add constraint "hp_admin_roles_role_check" CHECK ((role = ANY (ARRAY['super_admin'::text, 'moderator'::text])));
alter table public.hp_clips16 add constraint "hp_clips16_media_check" CHECK (((octet_length(media) <= 5600000) AND (media ~ '^data:video/(mp4|webm);base64,[A-Za-z0-9+/=]+$'::text)));
alter table public.hp_clips16 add constraint "hp_clips16_pkey" PRIMARY KEY (post_id);
alter table public.hp_comments add constraint "hp_comments_body_check" CHECK (((char_length(body) >= 1) AND (char_length(body) <= 500)));
alter table public.hp_comments add constraint "hp_comments_pkey" PRIMARY KEY (id);
alter table public.hp_fish_ai_usage add constraint "hp_fish_ai_usage_count_check" CHECK (((count >= 1) AND (count <= 3)));
alter table public.hp_fish_ai_usage add constraint "hp_fish_ai_usage_pkey" PRIMARY KEY (owner, day);
alter table public.hp_geo999 add constraint "hp_geo999_pkey" PRIMARY KEY (id);
alter table public.hp_geo999 add constraint "hp_geo999_reason_check" CHECK (((length(reason) >= 5) AND (length(reason) <= 300)));
alter table public.hp_geo999 add constraint "hp_geo999_spot_check" CHECK ((length(spot) <= 90));
alter table public.hp_likes add constraint "hp_likes_pkey" PRIMARY KEY (post_id, author);
alter table public.hp_market_comments add constraint "hp_market_comments_body_check" CHECK (((char_length(btrim(body)) >= 1) AND (char_length(btrim(body)) <= 500)));
alter table public.hp_market_comments add constraint "hp_market_comments_pkey" PRIMARY KEY (id);
alter table public.hp_market_listings add constraint "hp_market_listings_area_check" CHECK (((char_length(btrim(area)) >= 1) AND (char_length(btrim(area)) <= 160)));
alter table public.hp_market_listings add constraint "hp_market_listings_condition_check" CHECK ((condition = ANY (ARRAY['new'::text, 'like_new'::text, 'good'::text, 'used'::text])));
alter table public.hp_market_listings add constraint "hp_market_listings_description_check" CHECK (((char_length(btrim(description)) >= 1) AND (char_length(btrim(description)) <= 2000)));
alter table public.hp_market_listings add constraint "hp_market_listings_photo_check" CHECK (((char_length(photo) <= 350000) AND (photo ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$'::text)));
alter table public.hp_market_listings add constraint "hp_market_listings_pkey" PRIMARY KEY (id);
alter table public.hp_market_listings add constraint "hp_market_listings_price_check" CHECK (((price > (0)::numeric) AND (price <= (10000000)::numeric)));
alter table public.hp_market_listings add constraint "hp_market_listings_title_check" CHECK (((char_length(btrim(title)) >= 1) AND (char_length(btrim(title)) <= 120)));
alter table public.hp_member_avatars add constraint "hp_member_avatars_photo_check" CHECK (((length(photo) <= 100000) AND (photo ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$'::text)));
alter table public.hp_member_avatars add constraint "hp_member_avatars_pkey" PRIMARY KEY (owner);
alter table public.hp_members add constraint "hp_members_name_check" CHECK (((char_length(name) >= 1) AND (char_length(name) <= 60)));
alter table public.hp_members add constraint "hp_members_pkey" PRIMARY KEY (id);
alter table public.hp_notice994 add constraint "hp_notice994_body_check" CHECK ((length(body) <= 500));
alter table public.hp_notice994 add constraint "hp_notice994_id_check" CHECK (id);
alter table public.hp_notice994 add constraint "hp_notice994_pkey" PRIMARY KEY (id);
alter table public.hp_posts add constraint "hp_posts_area_check" CHECK (((char_length(area) >= 1) AND (char_length(area) <= 160)));
alter table public.hp_posts add constraint "hp_posts_body_check" CHECK (((char_length(body) >= 1) AND (char_length(body) <= 4000)));
alter table public.hp_posts add constraint "hp_posts_fish_count_check" CHECK (((fish_count >= 0) AND (fish_count <= 1000)));
alter table public.hp_posts add constraint "hp_posts_kind_check" CHECK ((kind = ANY (ARRAY['av'::text, 'plan'::text, 'mera'::text, 'rapor'::text])));
alter table public.hp_posts add constraint "hp_posts_photo_check" CHECK (((char_length(photo) <= 350000) AND (photo ~~ 'data:image/jpeg;base64,%'::text)));
alter table public.hp_posts add constraint "hp_posts_pkey" PRIMARY KEY (id);
alter table public.hp_public_alerts add constraint "hp_public_alerts_pkey" PRIMARY KEY (id);
alter table public.hp_public_blocks add constraint "hp_public_blocks_check" CHECK ((owner <> target));
alter table public.hp_public_blocks add constraint "hp_public_blocks_pkey" PRIMARY KEY (owner, target);
alter table public.hp_public_comments add constraint "hp_public_comments_body_check" CHECK (((char_length(btrim(body)) >= 1) AND (char_length(btrim(body)) <= 500)));
alter table public.hp_public_comments add constraint "hp_public_comments_check" CHECK ((num_nonnulls(post_id, listing_id) = 1));
alter table public.hp_public_comments add constraint "hp_public_comments_pkey" PRIMARY KEY (id);
alter table public.hp_public_dm add constraint "hp_public_dm_attachment_check" CHECK (((attachment IS NULL) OR ((octet_length(attachment) <= 650000) AND (attachment ~ '^data:(image/jpeg|audio/(webm|mp4|ogg));base64,[A-Za-z0-9+/=]+$'::text))));
alter table public.hp_public_dm add constraint "hp_public_dm_body_check" CHECK (((char_length(TRIM(BOTH FROM body)) >= 1) AND (char_length(TRIM(BOTH FROM body)) <= 2000)));
alter table public.hp_public_dm add constraint "hp_public_dm_check" CHECK ((sender <> recipient));
alter table public.hp_public_dm add constraint "hp_public_dm_pkey" PRIMARY KEY (id);
alter table public.hp_public_eventchat add constraint "hp_public_eventchat_body_check" CHECK (((length(TRIM(BOTH FROM body)) >= 1) AND (length(TRIM(BOTH FROM body)) <= 500)));
alter table public.hp_public_eventchat add constraint "hp_public_eventchat_pkey" PRIMARY KEY (id);
alter table public.hp_public_flags add constraint "hp_public_flags_check" CHECK ((owner <> target));
alter table public.hp_public_flags add constraint "hp_public_flags_pkey" PRIMARY KEY (id);
alter table public.hp_public_flags add constraint "hp_public_flags_reason_check" CHECK (((length(TRIM(BOTH FROM reason)) >= 1) AND (length(TRIM(BOTH FROM reason)) <= 500)));
alter table public.hp_public_friends add constraint "hp_public_friends_check" CHECK ((sender <> recipient));
alter table public.hp_public_friends add constraint "hp_public_friends_pkey" PRIMARY KEY (sender, recipient);
alter table public.hp_public_hearts add constraint "hp_public_hearts_pkey" PRIMARY KEY (story, owner);
alter table public.hp_public_likes add constraint "hp_public_likes_pkey" PRIMARY KEY (post_id, owner);
alter table public.hp_public_listings add constraint "hp_public_listings_area_check" CHECK (((char_length(btrim(area)) >= 1) AND (char_length(btrim(area)) <= 160)));
alter table public.hp_public_listings add constraint "hp_public_listings_condition_check" CHECK ((condition = ANY (ARRAY['new'::text, 'like_new'::text, 'good'::text, 'used'::text])));
alter table public.hp_public_listings add constraint "hp_public_listings_description_check" CHECK (((char_length(btrim(description)) >= 1) AND (char_length(btrim(description)) <= 2000)));
alter table public.hp_public_listings add constraint "hp_public_listings_photo_check" CHECK (((char_length(photo) <= 350000) AND (photo ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$'::text)));
alter table public.hp_public_listings add constraint "hp_public_listings_pkey" PRIMARY KEY (id);
alter table public.hp_public_listings add constraint "hp_public_listings_price_check" CHECK (((price > (0)::numeric) AND (price <= (10000000)::numeric)));
alter table public.hp_public_listings add constraint "hp_public_listings_title_check" CHECK (((char_length(btrim(title)) >= 1) AND (char_length(btrim(title)) <= 120)));
alter table public.hp_public_posts add constraint "hp_public_posts_area_check" CHECK ((char_length(area) <= 160));
alter table public.hp_public_posts add constraint "hp_public_posts_body_check" CHECK (((char_length(btrim(body)) >= 1) AND (char_length(btrim(body)) <= 4000)));
alter table public.hp_public_posts add constraint "hp_public_posts_gallery_check" CHECK (((gallery IS NULL) OR ((array_ndims(gallery) = 1) AND (array_lower(gallery, 1) = 1) AND ((cardinality(gallery) >= 1) AND (cardinality(gallery) <= 3)) AND (array_position(gallery, NULL::text) IS NULL) AND (octet_length(array_to_string(gallery, ''::text)) <= 850000))));
alter table public.hp_public_posts add constraint "hp_public_posts_gear999_check" CHECK ((length(gear999) <= 160));
alter table public.hp_public_posts add constraint "hp_public_posts_photo_check" CHECK (((photo IS NULL) OR ((char_length(photo) <= 350000) AND (photo ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$'::text))));
alter table public.hp_public_posts add constraint "hp_public_posts_pkey" PRIMARY KEY (id);
alter table public.hp_public_profiles add constraint "hp_public_profiles_bag_check" CHECK (((jsonb_typeof(bag) = 'array'::text) AND (jsonb_array_length(bag) <= 200) AND (octet_length((bag)::text) <= 80000)));
alter table public.hp_public_profiles add constraint "hp_public_profiles_name_check" CHECK (((char_length(btrim(name)) >= 2) AND (char_length(btrim(name)) <= 60)));
alter table public.hp_public_profiles add constraint "hp_public_profiles_photo_check" CHECK (((photo IS NULL) OR ((char_length(photo) <= 100000) AND (photo ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$'::text))));
alter table public.hp_public_profiles add constraint "hp_public_profiles_pkey" PRIMARY KEY (owner);
alter table public.hp_public_replies add constraint "hp_public_replies_body_check" CHECK (((length(TRIM(BOTH FROM body)) >= 1) AND (length(TRIM(BOTH FROM body)) <= 400)));
alter table public.hp_public_replies add constraint "hp_public_replies_pkey" PRIMARY KEY (id);
alter table public.hp_public_reports add constraint "hp_public_reports_check" CHECK ((num_nonnulls(post_id, listing_id, comment_id) = 1));
alter table public.hp_public_reports add constraint "hp_public_reports_pkey" PRIMARY KEY (id);
alter table public.hp_public_reports add constraint "hp_public_reports_reason_check" CHECK (((char_length(btrim(reason)) >= 1) AND (char_length(btrim(reason)) <= 500)));
alter table public.hp_public_reviewed add constraint "hp_public_reviewed_pkey" PRIMARY KEY (report);
alter table public.hp_public_stories add constraint "hp_public_stories_area_check" CHECK ((length(area) <= 100));
alter table public.hp_public_stories add constraint "hp_public_stories_card999_check" CHECK ((length(card999) <= 240));
alter table public.hp_public_stories add constraint "hp_public_stories_photo_check" CHECK ((((length(photo) >= 100) AND (length(photo) <= 350000)) AND (photo ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$'::text)));
alter table public.hp_public_stories add constraint "hp_public_stories_pkey" PRIMARY KEY (id);
alter table public.hp_public_views add constraint "hp_public_views_pkey" PRIMARY KEY (story, owner);
alter table public.hp_push_devices add constraint "hp_push_devices_endpoint_check" CHECK (((length(endpoint) >= 20) AND (length(endpoint) <= 2048)));
alter table public.hp_push_devices add constraint "hp_push_devices_keys_check" CHECK (((jsonb_typeof(keys) = 'object'::text) AND (length((keys)::text) < 1000)));
alter table public.hp_push_devices add constraint "hp_push_devices_pkey" PRIMARY KEY (endpoint);
alter table public.hp_push_devices add constraint "hp_push_devices_topics_check" CHECK ((topics <@ ARRAY['chat'::text, 'event'::text, 'post'::text, 'comment'::text, 'release'::text]));
alter table public.hp_push_test_limit add constraint "hp_push_test_limit_pkey" PRIMARY KEY (owner);
alter table public.hp_sent994 add constraint "hp_sent994_pkey" PRIMARY KEY (owner);
alter table public.hp_shared_bags add constraint "hp_shared_bags_items_check" CHECK (((jsonb_typeof(items) = 'array'::text) AND (jsonb_array_length(items) <= 200) AND (octet_length((items)::text) <= 80000)));
alter table public.hp_shared_bags add constraint "hp_shared_bags_pkey" PRIMARY KEY (owner);
alter table public.hp_sites999 add constraint "hp_sites999_note_check" CHECK (((length(note) >= 3) AND (length(note) <= 300)));
alter table public.hp_sites999 add constraint "hp_sites999_pkey" PRIMARY KEY (spot);
alter table public.hp_sites999 add constraint "hp_sites999_spot_check" CHECK ((length(spot) <= 90));
alter table public.hp_sync999 add constraint "hp_sync999_payload_check" CHECK (((jsonb_typeof(payload) = 'object'::text) AND (octet_length((payload)::text) < 10000000)));
alter table public.hp_sync999 add constraint "hp_sync999_pkey" PRIMARY KEY (owner);
alter table public.hp_watch994 add constraint "hp_watch994_label_check" CHECK (((length(label) >= 1) AND (length(label) <= 110)));
alter table public.hp_watch994 add constraint "hp_watch994_lat_check" CHECK (((lat >= (35)::numeric) AND (lat <= (43)::numeric)));
alter table public.hp_watch994 add constraint "hp_watch994_lon_check" CHECK (((lon >= (25)::numeric) AND (lon <= (46)::numeric)));
alter table public.hp_watch994 add constraint "hp_watch994_pkey" PRIMARY KEY (owner);
alter table public.hp_watch994 add constraint "hp_watch994_spot_check" CHECK ((spot ~ '^[a-zA-Z0-9_-]{1,80}$'::text));
alter table public.hp_watch994 add constraint "hp_watch994_wave_check" CHECK ((wave = ANY (ARRAY[0.3, 0.5, 0.8])));
alter table public.hp_watch994 add constraint "hp_watch994_wind_check" CHECK ((wind = ANY (ARRAY[12, 18, 24])));
alter table public.hp5_items add constraint "hp5_items_kind_check" CHECK ((kind = ANY (ARRAY['event'::text, 'rsvp'::text, 'chat'::text, 'expense'::text, 'backup'::text, 'live'::text])));
alter table public.hp5_items add constraint "hp5_items_payload_check" CHECK (((jsonb_typeof(payload) = 'object'::text) AND (octet_length((payload)::text) < 2000000)));
alter table public.hp5_items add constraint "hp5_items_pkey" PRIMARY KEY (id);
alter table public.hp95_fish_usage add constraint "hp95_fish_usage_pkey" PRIMARY KEY (owner, day);
alter table public.hp_admin_roles add constraint "hp_admin_roles_owner_fkey" FOREIGN KEY (owner) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.hp_clips16 add constraint "hp_clips16_post_id_fkey" FOREIGN KEY (post_id) REFERENCES hp_public_posts(id) ON DELETE CASCADE;
alter table public.hp_comments add constraint "hp_comments_author_fkey" FOREIGN KEY (author) REFERENCES hp_members(id) ON DELETE CASCADE;
alter table public.hp_comments add constraint "hp_comments_post_id_fkey" FOREIGN KEY (post_id) REFERENCES hp_posts(id) ON DELETE CASCADE;
alter table public.hp_fish_ai_usage add constraint "hp_fish_ai_usage_owner_fkey" FOREIGN KEY (owner) REFERENCES hp_members(id) ON DELETE CASCADE;
alter table public.hp_geo999 add constraint "hp_geo999_owner_fkey" FOREIGN KEY (owner) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.hp_likes add constraint "hp_likes_author_fkey" FOREIGN KEY (author) REFERENCES hp_members(id) ON DELETE CASCADE;
alter table public.hp_likes add constraint "hp_likes_post_id_fkey" FOREIGN KEY (post_id) REFERENCES hp_posts(id) ON DELETE CASCADE;
alter table public.hp_market_comments add constraint "hp_market_comments_author_fkey" FOREIGN KEY (author) REFERENCES hp_members(id) ON DELETE CASCADE;
alter table public.hp_market_comments add constraint "hp_market_comments_listing_id_fkey" FOREIGN KEY (listing_id) REFERENCES hp_market_listings(id) ON DELETE CASCADE;
alter table public.hp_market_listings add constraint "hp_market_listings_owner_fkey" FOREIGN KEY (owner) REFERENCES hp_members(id) ON DELETE CASCADE;
alter table public.hp_member_avatars add constraint "hp_member_avatars_owner_fkey" FOREIGN KEY (owner) REFERENCES hp_members(id) ON DELETE CASCADE;
alter table public.hp_members add constraint "hp_members_id_fkey" FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.hp_posts add constraint "hp_posts_author_fkey" FOREIGN KEY (author) REFERENCES hp_members(id) ON DELETE CASCADE;
alter table public.hp_public_alerts add constraint "hp_public_alerts_actor_fkey" FOREIGN KEY (actor) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_alerts add constraint "hp_public_alerts_recipient_fkey" FOREIGN KEY (recipient) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_blocks add constraint "hp_public_blocks_owner_fkey" FOREIGN KEY (owner) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_blocks add constraint "hp_public_blocks_target_fkey" FOREIGN KEY (target) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_comments add constraint "hp_public_comments_listing_id_fkey" FOREIGN KEY (listing_id) REFERENCES hp_public_listings(id) ON DELETE CASCADE;
alter table public.hp_public_comments add constraint "hp_public_comments_owner_fkey" FOREIGN KEY (owner) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_comments add constraint "hp_public_comments_post_id_fkey" FOREIGN KEY (post_id) REFERENCES hp_public_posts(id) ON DELETE CASCADE;
alter table public.hp_public_dm add constraint "hp_public_dm_recipient_fkey" FOREIGN KEY (recipient) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_dm add constraint "hp_public_dm_reply13_fkey" FOREIGN KEY (reply13) REFERENCES hp_public_dm(id) ON DELETE SET NULL;
alter table public.hp_public_dm add constraint "hp_public_dm_sender_fkey" FOREIGN KEY (sender) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_dm add constraint "hp_public_dm_story_origin_fkey" FOREIGN KEY (story_origin) REFERENCES hp_public_stories(id) ON DELETE SET NULL;
alter table public.hp_public_eventchat add constraint "hp_public_eventchat_event_fkey" FOREIGN KEY (event) REFERENCES hp5_items(id) ON DELETE CASCADE;
alter table public.hp_public_eventchat add constraint "hp_public_eventchat_owner_fkey" FOREIGN KEY (owner) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.hp_public_flags add constraint "hp_public_flags_owner_fkey" FOREIGN KEY (owner) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_flags add constraint "hp_public_flags_target_fkey" FOREIGN KEY (target) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_friends add constraint "hp_public_friends_recipient_fkey" FOREIGN KEY (recipient) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_friends add constraint "hp_public_friends_sender_fkey" FOREIGN KEY (sender) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_hearts add constraint "hp_public_hearts_owner_fkey" FOREIGN KEY (owner) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.hp_public_hearts add constraint "hp_public_hearts_story_fkey" FOREIGN KEY (story) REFERENCES hp_public_stories(id) ON DELETE CASCADE;
alter table public.hp_public_likes add constraint "hp_public_likes_owner_fkey" FOREIGN KEY (owner) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_likes add constraint "hp_public_likes_post_id_fkey" FOREIGN KEY (post_id) REFERENCES hp_public_posts(id) ON DELETE CASCADE;
alter table public.hp_public_listings add constraint "hp_public_listings_owner_fkey" FOREIGN KEY (owner) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_posts add constraint "hp_public_posts_owner_fkey" FOREIGN KEY (owner) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_profiles add constraint "hp_public_profiles_owner_fkey" FOREIGN KEY (owner) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.hp_public_replies add constraint "hp_public_replies_owner_fkey" FOREIGN KEY (owner) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_replies add constraint "hp_public_replies_story_fkey" FOREIGN KEY (story) REFERENCES hp_public_stories(id) ON DELETE CASCADE;
alter table public.hp_public_reports add constraint "hp_public_reports_comment_id_fkey" FOREIGN KEY (comment_id) REFERENCES hp_public_comments(id) ON DELETE CASCADE;
alter table public.hp_public_reports add constraint "hp_public_reports_listing_id_fkey" FOREIGN KEY (listing_id) REFERENCES hp_public_listings(id) ON DELETE CASCADE;
alter table public.hp_public_reports add constraint "hp_public_reports_owner_fkey" FOREIGN KEY (owner) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_reports add constraint "hp_public_reports_post_id_fkey" FOREIGN KEY (post_id) REFERENCES hp_public_posts(id) ON DELETE CASCADE;
alter table public.hp_public_reviewed add constraint "hp_public_reviewed_report_fkey" FOREIGN KEY (report) REFERENCES hp_public_reports(id) ON DELETE CASCADE;
alter table public.hp_public_stories add constraint "hp_public_stories_owner_fkey" FOREIGN KEY (owner) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_views add constraint "hp_public_views_owner_fkey" FOREIGN KEY (owner) REFERENCES hp_public_profiles(owner) ON DELETE CASCADE;
alter table public.hp_public_views add constraint "hp_public_views_story_fkey" FOREIGN KEY (story) REFERENCES hp_public_stories(id) ON DELETE CASCADE;
alter table public.hp_push_devices add constraint "hp_push_devices_owner_fkey" FOREIGN KEY (owner) REFERENCES hp_members(id) ON DELETE CASCADE;
alter table public.hp_push_test_limit add constraint "hp_push_test_limit_owner_fkey" FOREIGN KEY (owner) REFERENCES hp_members(id) ON DELETE CASCADE;
alter table public.hp_sent994 add constraint "hp_sent994_owner_fkey" FOREIGN KEY (owner) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.hp_shared_bags add constraint "hp_shared_bags_owner_fkey" FOREIGN KEY (owner) REFERENCES hp_members(id) ON DELETE CASCADE;
alter table public.hp_sync999 add constraint "hp_sync999_owner_fkey" FOREIGN KEY (owner) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.hp_watch994 add constraint "hp_watch994_owner_fkey" FOREIGN KEY (owner) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.hp5_items add constraint "hp5_items_author_fkey" FOREIGN KEY (author) REFERENCES hp_members(id) ON DELETE CASCADE;
alter table public.hp95_fish_usage add constraint "hp95_fish_usage_owner_fkey" FOREIGN KEY (owner) REFERENCES auth.users(id) ON DELETE CASCADE;
CREATE OR REPLACE FUNCTION public.hp_is_member()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ select exists(select 1 from public.hp_members where id=auth.uid()) $function$
;
CREATE OR REPLACE FUNCTION hp95_private.allowed(other uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$select auth.uid() is not null and not exists(select from public.hp_public_blocks where (owner=auth.uid() and target=other) or (owner=other and target=auth.uid()))$function$
;
CREATE OR REPLACE FUNCTION hp95_private.friends(other uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$select exists(select from public.hp_public_friends where accepted and ((sender=auth.uid() and recipient=other) or (recipient=auth.uid() and sender=other)))$function$
;
CREATE OR REPLACE FUNCTION hp95_private.visible994(k text, t uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select not coalesce((select active from hp95_private.actions994 where kind=k and target=t order by seq desc limit 1),false) or exists(select from public.hp_admin_roles where owner=auth.uid() and role='super_admin')
$function$
;
create policy "hp5_delete" on public.hp5_items as PERMISSIVE for DELETE to authenticated using ((hp_is_member() AND (author = auth.uid())));
create policy "hp5_insert" on public.hp5_items as PERMISSIVE for INSERT to authenticated with check ((hp_is_member() AND (author = auth.uid())));
create policy "hp5_read" on public.hp5_items as PERMISSIVE for SELECT to authenticated using ((hp_is_member() AND ((kind <> 'backup'::text) OR (author = auth.uid()))));
create policy "hp5_update" on public.hp5_items as PERMISSIVE for UPDATE to authenticated using ((hp_is_member() AND (author = auth.uid()))) with check ((hp_is_member() AND (author = auth.uid())));
create policy "hp96_blocks" on public.hp5_items as RESTRICTIVE for SELECT to authenticated using (hp95_private.allowed(author));
create policy "hp_admin_read_self" on public.hp_admin_roles as PERMISSIVE for SELECT to authenticated using (((owner = ( SELECT auth.uid() AS uid)) AND (NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false))));
create policy "clip_audience" on public.hp_clips16 as PERMISSIVE for SELECT to authenticated using ((EXISTS ( SELECT 1
   FROM hp_public_posts p
  WHERE (p.id = hp_clips16.post_id))));
create policy "delete_own" on public.hp_comments as PERMISSIVE for DELETE to authenticated using ((hp_is_member() AND (author = auth.uid())));
create policy "hp96_blocks" on public.hp_comments as RESTRICTIVE for SELECT to authenticated using (hp95_private.allowed(author));
create policy "insert_own" on public.hp_comments as PERMISSIVE for INSERT to authenticated with check ((hp_is_member() AND (author = auth.uid())));
create policy "read_member" on public.hp_comments as PERMISSIVE for SELECT to authenticated using (hp_is_member());
create policy "geoadd" on public.hp_geo999 as PERMISSIVE for INSERT to authenticated with check (((owner = auth.uid()) AND (done = false)));
create policy "geoedit" on public.hp_geo999 as PERMISSIVE for UPDATE to authenticated using ((EXISTS ( SELECT
   FROM hp_admin_roles
  WHERE ((hp_admin_roles.owner = auth.uid()) AND (hp_admin_roles.role = 'super_admin'::text)))));
create policy "georead" on public.hp_geo999 as PERMISSIVE for SELECT to authenticated using ((EXISTS ( SELECT
   FROM hp_admin_roles
  WHERE ((hp_admin_roles.owner = auth.uid()) AND (hp_admin_roles.role = 'super_admin'::text)))));
create policy "delete_own" on public.hp_likes as PERMISSIVE for DELETE to authenticated using ((hp_is_member() AND (author = auth.uid())));
create policy "hp96_blocks" on public.hp_likes as RESTRICTIVE for SELECT to authenticated using (hp95_private.allowed(author));
create policy "insert_own" on public.hp_likes as PERMISSIVE for INSERT to authenticated with check ((hp_is_member() AND (author = auth.uid())));
create policy "read_member" on public.hp_likes as PERMISSIVE for SELECT to authenticated using (hp_is_member());
create policy "hp96_blocks" on public.hp_market_comments as RESTRICTIVE for SELECT to authenticated using (hp95_private.allowed(author));
create policy "hp_mc_delete" on public.hp_market_comments as PERMISSIVE for DELETE to authenticated using ((( SELECT hp_is_member() AS hp_is_member) AND (NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (author = ( SELECT auth.uid() AS uid))));
create policy "hp_mc_insert" on public.hp_market_comments as PERMISSIVE for INSERT to authenticated with check ((( SELECT hp_is_member() AS hp_is_member) AND (NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (author = ( SELECT auth.uid() AS uid))));
create policy "hp_mc_read" on public.hp_market_comments as PERMISSIVE for SELECT to authenticated using ((( SELECT hp_is_member() AS hp_is_member) AND (NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false))));
create policy "hp96_blocks" on public.hp_market_listings as RESTRICTIVE for SELECT to authenticated using (hp95_private.allowed(owner));
create policy "hp_market_delete_owner" on public.hp_market_listings as PERMISSIVE for DELETE to authenticated using ((( SELECT hp_is_member() AS hp_is_member) AND (COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false) = false) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_market_insert_owner" on public.hp_market_listings as PERMISSIVE for INSERT to authenticated with check ((( SELECT hp_is_member() AS hp_is_member) AND (COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false) = false) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_market_read_member" on public.hp_market_listings as PERMISSIVE for SELECT to authenticated using ((( SELECT hp_is_member() AS hp_is_member) AND (COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false) = false)));
create policy "hp_market_update_owner" on public.hp_market_listings as PERMISSIVE for UPDATE to authenticated using ((( SELECT hp_is_member() AS hp_is_member) AND (COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false) = false) AND (owner = ( SELECT auth.uid() AS uid)))) with check ((( SELECT hp_is_member() AS hp_is_member) AND (COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false) = false) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp96_blocks" on public.hp_member_avatars as RESTRICTIVE for SELECT to authenticated using (hp95_private.allowed(owner));
create policy "hp_avatar_delete" on public.hp_member_avatars as PERMISSIVE for DELETE to authenticated using (((owner = auth.uid()) AND hp_is_member()));
create policy "hp_avatar_insert" on public.hp_member_avatars as PERMISSIVE for INSERT to authenticated with check (((owner = auth.uid()) AND hp_is_member()));
create policy "hp_avatar_read" on public.hp_member_avatars as PERMISSIVE for SELECT to authenticated using (hp_is_member());
create policy "hp_avatar_update" on public.hp_member_avatars as PERMISSIVE for UPDATE to authenticated using (((owner = auth.uid()) AND hp_is_member())) with check (((owner = auth.uid()) AND hp_is_member()));
create policy "hp96_blocks" on public.hp_members as RESTRICTIVE for SELECT to authenticated using (hp95_private.allowed(id));
create policy "member_read" on public.hp_members as PERMISSIVE for SELECT to authenticated using (hp_is_member());
create policy "members994" on public.hp_notice994 as PERMISSIVE for SELECT to authenticated using (true);
create policy "delete_own" on public.hp_posts as PERMISSIVE for DELETE to authenticated using ((hp_is_member() AND (author = auth.uid())));
create policy "hp96_blocks" on public.hp_posts as RESTRICTIVE for SELECT to authenticated using (hp95_private.allowed(author));
create policy "insert_own" on public.hp_posts as PERMISSIVE for INSERT to authenticated with check ((hp_is_member() AND (author = auth.uid())));
create policy "read_member" on public.hp_posts as PERMISSIVE for SELECT to authenticated using (hp_is_member());
create policy "mine" on public.hp_public_alerts as PERMISSIVE for SELECT to authenticated using (((recipient = auth.uid()) AND hp95_private.allowed(actor)));
create policy "seen" on public.hp_public_alerts as PERMISSIVE for UPDATE to authenticated using ((recipient = auth.uid())) with check (((recipient = auth.uid()) AND seen));
create policy "own_blocks" on public.hp_public_blocks as PERMISSIVE for ALL to authenticated using ((owner = auth.uid())) with check ((owner = auth.uid()));
create policy "audience" on public.hp_public_comments as RESTRICTIVE for ALL to authenticated using ((hp95_private.allowed(owner) AND ((post_id IS NULL) OR (EXISTS ( SELECT
   FROM hp_public_posts p
  WHERE (p.id = hp_public_comments.post_id)))))) with check (((post_id IS NULL) OR (EXISTS ( SELECT
   FROM hp_public_posts p
  WHERE (p.id = hp_public_comments.post_id)))));
create policy "hp_pub_comments_delete" on public.hp_public_comments as PERMISSIVE for DELETE to authenticated using (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_pub_comments_insert" on public.hp_public_comments as PERMISSIVE for INSERT to authenticated with check (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_pub_comments_read" on public.hp_public_comments as PERMISSIVE for SELECT to authenticated using (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL)));
create policy "listing_comments" on public.hp_public_comments as RESTRICTIVE for ALL to authenticated using (((listing_id IS NULL) OR (EXISTS ( SELECT
   FROM hp_public_listings p
  WHERE (p.id = hp_public_comments.listing_id))))) with check (((listing_id IS NULL) OR (EXISTS ( SELECT
   FROM hp_public_listings p
  WHERE (p.id = hp_public_comments.listing_id)))));
create policy "moderate994" on public.hp_public_comments as RESTRICTIVE for SELECT to public using (hp95_private.visible994('comments'::text, id));
create policy "pause994" on public.hp_public_comments as RESTRICTIVE for INSERT to authenticated with check (( SELECT hp95_private.visible994('profiles'::text, auth.uid()) AS visible994));
create policy "pauseedit994" on public.hp_public_comments as RESTRICTIVE for UPDATE to authenticated using (( SELECT hp95_private.visible994('profiles'::text, auth.uid()) AS visible994));
create policy "parties" on public.hp_public_dm as PERMISSIVE for SELECT to authenticated using ((((auth.uid() = sender) OR (auth.uid() = recipient)) AND hp95_private.allowed(
CASE
    WHEN (sender = auth.uid()) THEN recipient
    ELSE sender
END)));
create policy "receipt" on public.hp_public_dm as PERMISSIVE for UPDATE to authenticated using (((recipient = auth.uid()) AND hp95_private.allowed(sender))) with check (((recipient = auth.uid()) AND seen));
create policy "send_message" on public.hp_public_dm as PERMISSIVE for INSERT to authenticated with check (((sender = auth.uid()) AND hp95_private.allowed(recipient)));
create policy "event_delete" on public.hp_public_eventchat as PERMISSIVE for DELETE to authenticated using ((owner = auth.uid()));
create policy "event_visible" on public.hp_public_eventchat as PERMISSIVE for SELECT to authenticated using ((hp95_private.allowed(owner) AND (EXISTS ( SELECT
   FROM hp5_items i
  WHERE ((i.id = hp_public_eventchat.event) AND (i.kind = 'event'::text) AND hp95_private.allowed(i.author))))));
create policy "event_write" on public.hp_public_eventchat as PERMISSIVE for INSERT to authenticated with check (((owner = auth.uid()) AND (EXISTS ( SELECT
   FROM hp5_items i
  WHERE ((i.id = hp_public_eventchat.event) AND (i.kind = 'event'::text) AND hp95_private.allowed(i.author))))));
create policy "pause994" on public.hp_public_eventchat as RESTRICTIVE for INSERT to authenticated with check (( SELECT hp95_private.visible994('profiles'::text, auth.uid()) AS visible994));
create policy "pauseedit994" on public.hp_public_eventchat as RESTRICTIVE for UPDATE to authenticated using (( SELECT hp95_private.visible994('profiles'::text, auth.uid()) AS visible994));
create policy "flag" on public.hp_public_flags as PERMISSIVE for INSERT to authenticated with check ((owner = auth.uid()));
create policy "accept_pair" on public.hp_public_friends as PERMISSIVE for UPDATE to authenticated using (((recipient = auth.uid()) AND (NOT accepted))) with check (((recipient = auth.uid()) AND accepted AND hp95_private.allowed(sender)));
create policy "my_pairs" on public.hp_public_friends as PERMISSIVE for SELECT to authenticated using (((auth.uid() = sender) OR (auth.uid() = recipient)));
create policy "request" on public.hp_public_friends as PERMISSIVE for INSERT to authenticated with check (((sender = auth.uid()) AND (NOT accepted) AND hp95_private.allowed(recipient)));
create policy "unfriend" on public.hp_public_friends as PERMISSIVE for DELETE to authenticated using (((auth.uid() = sender) OR (auth.uid() = recipient)));
create policy "own_heart" on public.hp_public_hearts as PERMISSIVE for ALL to authenticated using ((owner = auth.uid())) with check (((owner = auth.uid()) AND (EXISTS ( SELECT
   FROM hp_public_stories s
  WHERE ((s.id = hp_public_hearts.story) AND (s.owner <> auth.uid()))))));
create policy "see_hearts" on public.hp_public_hearts as PERMISSIVE for SELECT to authenticated using ((EXISTS ( SELECT
   FROM hp_public_stories s
  WHERE ((s.id = hp_public_hearts.story) AND (s.owner = auth.uid()) AND hp95_private.allowed(hp_public_hearts.owner)))));
create policy "audience" on public.hp_public_likes as RESTRICTIVE for ALL to authenticated using ((hp95_private.allowed(owner) AND ((post_id IS NULL) OR (EXISTS ( SELECT
   FROM hp_public_posts p
  WHERE (p.id = hp_public_likes.post_id)))))) with check (((post_id IS NULL) OR (EXISTS ( SELECT
   FROM hp_public_posts p
  WHERE (p.id = hp_public_likes.post_id)))));
create policy "hp_pub_likes_delete" on public.hp_public_likes as PERMISSIVE for DELETE to authenticated using (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_pub_likes_insert" on public.hp_public_likes as PERMISSIVE for INSERT to authenticated with check (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_pub_likes_read" on public.hp_public_likes as PERMISSIVE for SELECT to authenticated using (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL)));
create policy "audience" on public.hp_public_listings as RESTRICTIVE for SELECT to authenticated using (hp95_private.allowed(owner));
create policy "hp_pub_listings_delete" on public.hp_public_listings as PERMISSIVE for DELETE to authenticated using (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_pub_listings_insert" on public.hp_public_listings as PERMISSIVE for INSERT to authenticated with check (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_pub_listings_read" on public.hp_public_listings as PERMISSIVE for SELECT to authenticated using (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL)));
create policy "hp_pub_listings_update" on public.hp_public_listings as PERMISSIVE for UPDATE to authenticated using (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid)))) with check (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "moderate994" on public.hp_public_listings as RESTRICTIVE for SELECT to public using (hp95_private.visible994('listings'::text, id));
create policy "pause994" on public.hp_public_listings as RESTRICTIVE for INSERT to authenticated with check (( SELECT hp95_private.visible994('profiles'::text, auth.uid()) AS visible994));
create policy "pauseedit994" on public.hp_public_listings as RESTRICTIVE for UPDATE to authenticated using (( SELECT hp95_private.visible994('profiles'::text, auth.uid()) AS visible994));
create policy "audience" on public.hp_public_posts as RESTRICTIVE for SELECT to authenticated using ((hp95_private.allowed(owner) AND ((NOT friends_only) OR (owner = auth.uid()) OR hp95_private.friends(owner))));
create policy "hp_pub_posts_delete" on public.hp_public_posts as PERMISSIVE for DELETE to authenticated using (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_pub_posts_insert" on public.hp_public_posts as PERMISSIVE for INSERT to authenticated with check (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_pub_posts_read" on public.hp_public_posts as PERMISSIVE for SELECT to authenticated using (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL)));
create policy "hp_pub_posts_update" on public.hp_public_posts as PERMISSIVE for UPDATE to authenticated using (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid)))) with check (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "moderate994" on public.hp_public_posts as RESTRICTIVE for SELECT to public using (hp95_private.visible994('posts'::text, id));
create policy "pause994" on public.hp_public_posts as RESTRICTIVE for INSERT to authenticated with check (( SELECT hp95_private.visible994('profiles'::text, auth.uid()) AS visible994));
create policy "pauseedit994" on public.hp_public_posts as RESTRICTIVE for UPDATE to authenticated using (( SELECT hp95_private.visible994('profiles'::text, auth.uid()) AS visible994));
create policy "audience" on public.hp_public_profiles as RESTRICTIVE for SELECT to authenticated using (hp95_private.allowed(owner));
create policy "hp_pub_profiles_delete" on public.hp_public_profiles as PERMISSIVE for DELETE to authenticated using (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_pub_profiles_insert" on public.hp_public_profiles as PERMISSIVE for INSERT to authenticated with check (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_pub_profiles_read" on public.hp_public_profiles as PERMISSIVE for SELECT to authenticated using (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL)));
create policy "hp_pub_profiles_update" on public.hp_public_profiles as PERMISSIVE for UPDATE to authenticated using (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid)))) with check (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "add_replies" on public.hp_public_replies as PERMISSIVE for INSERT to authenticated with check (((owner = auth.uid()) AND (EXISTS ( SELECT
   FROM hp_public_stories s
  WHERE ((s.id = hp_public_replies.story) AND (s.owner <> auth.uid()))))));
create policy "see_replies" on public.hp_public_replies as PERMISSIVE for SELECT to authenticated using ((hp95_private.allowed(owner) AND (EXISTS ( SELECT
   FROM hp_public_stories s
  WHERE ((s.id = hp_public_replies.story) AND ((s.owner = auth.uid()) OR (hp_public_replies.owner = auth.uid())))))));
create policy "hp_pub_reports_delete" on public.hp_public_reports as PERMISSIVE for DELETE to authenticated using (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_pub_reports_insert" on public.hp_public_reports as PERMISSIVE for INSERT to authenticated with check (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_pub_reports_read" on public.hp_public_reports as PERMISSIVE for SELECT to authenticated using (((NOT COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false)) AND (( SELECT auth.uid() AS uid) IS NOT NULL) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_public_reports_super_admin_read" on public.hp_public_reports as PERMISSIVE for SELECT to authenticated using ((EXISTS ( SELECT 1
   FROM hp_admin_roles r
  WHERE ((r.owner = ( SELECT auth.uid() AS uid)) AND (r.role = 'super_admin'::text)))));
create policy "review_admin" on public.hp_public_reviewed as PERMISSIVE for ALL to authenticated using ((EXISTS ( SELECT
   FROM hp_admin_roles
  WHERE ((hp_admin_roles.owner = auth.uid()) AND (hp_admin_roles.role = 'super_admin'::text))))) with check (((reviewer = auth.uid()) AND (EXISTS ( SELECT
   FROM hp_admin_roles
  WHERE ((hp_admin_roles.owner = auth.uid()) AND (hp_admin_roles.role = 'super_admin'::text))))));
create policy "moderate994" on public.hp_public_stories as RESTRICTIVE for SELECT to public using (hp95_private.visible994('stories'::text, id));
create policy "pause994" on public.hp_public_stories as RESTRICTIVE for INSERT to authenticated with check (( SELECT hp95_private.visible994('profiles'::text, auth.uid()) AS visible994));
create policy "pauseedit994" on public.hp_public_stories as RESTRICTIVE for UPDATE to authenticated using (( SELECT hp95_private.visible994('profiles'::text, auth.uid()) AS visible994));
create policy "story_add" on public.hp_public_stories as PERMISSIVE for INSERT to authenticated with check ((owner = auth.uid()));
create policy "story_remove" on public.hp_public_stories as PERMISSIVE for DELETE to authenticated using ((owner = auth.uid()));
create policy "story_visible" on public.hp_public_stories as PERMISSIVE for SELECT to authenticated using (((created_at > (now() - '24:00:00'::interval)) AND hp95_private.allowed(owner) AND ((NOT friends_only) OR (owner = auth.uid()) OR hp95_private.friends(owner))));
create policy "add_views" on public.hp_public_views as PERMISSIVE for INSERT to authenticated with check (((owner = auth.uid()) AND (EXISTS ( SELECT
   FROM hp_public_stories s
  WHERE ((s.id = hp_public_views.story) AND (s.owner <> auth.uid()))))));
create policy "see_views" on public.hp_public_views as PERMISSIVE for SELECT to authenticated using ((hp95_private.allowed(owner) AND (EXISTS ( SELECT
   FROM hp_public_stories s
  WHERE ((s.id = hp_public_views.story) AND ((s.owner = auth.uid()) OR (hp_public_views.owner = auth.uid())))))));
create policy "hp_push_own" on public.hp_push_devices as PERMISSIVE for ALL to authenticated using (((owner = auth.uid()) AND hp_is_member())) with check (((owner = auth.uid()) AND hp_is_member()));
create policy "hp96_blocks" on public.hp_shared_bags as RESTRICTIVE for SELECT to authenticated using (hp95_private.allowed(owner));
create policy "hp_bag_delete_owner" on public.hp_shared_bags as PERMISSIVE for DELETE to authenticated using ((( SELECT hp_is_member() AS hp_is_member) AND (COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false) = false) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_bag_insert_owner" on public.hp_shared_bags as PERMISSIVE for INSERT to authenticated with check ((( SELECT hp_is_member() AS hp_is_member) AND (COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false) = false) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "hp_bag_read_member" on public.hp_shared_bags as PERMISSIVE for SELECT to authenticated using ((( SELECT hp_is_member() AS hp_is_member) AND (COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false) = false)));
create policy "hp_bag_update_owner" on public.hp_shared_bags as PERMISSIVE for UPDATE to authenticated using ((( SELECT hp_is_member() AS hp_is_member) AND (COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false) = false) AND (owner = ( SELECT auth.uid() AS uid)))) with check ((( SELECT hp_is_member() AS hp_is_member) AND (COALESCE(( SELECT ((auth.jwt() ->> 'is_anonymous'::text))::boolean AS bool), false) = false) AND (owner = ( SELECT auth.uid() AS uid))));
create policy "editsites" on public.hp_sites999 as PERMISSIVE for ALL to authenticated using ((EXISTS ( SELECT
   FROM hp_admin_roles
  WHERE ((hp_admin_roles.owner = auth.uid()) AND (hp_admin_roles.role = 'super_admin'::text))))) with check ((EXISTS ( SELECT
   FROM hp_admin_roles
  WHERE ((hp_admin_roles.owner = auth.uid()) AND (hp_admin_roles.role = 'super_admin'::text)))));
create policy "readsites" on public.hp_sites999 as PERMISSIVE for SELECT to public using (true);
create policy "own999" on public.hp_sync999 as PERMISSIVE for ALL to authenticated using ((owner = auth.uid())) with check ((owner = auth.uid()));
create policy "own994" on public.hp_watch994 as PERMISSIVE for ALL to authenticated using ((owner = auth.uid())) with check ((owner = auth.uid()));
-- Only DML permissions are reproduced, never TRUNCATE/TRIGGER/REFERENCES.
grant DELETE, INSERT, SELECT, UPDATE on public.hp5_items to authenticated;
grant SELECT on public.hp_admin_roles to authenticated;
grant SELECT on public.hp_clips16 to authenticated;
grant DELETE, INSERT, SELECT on public.hp_comments to authenticated;
grant SELECT on public.hp_geo999 to authenticated;
grant DELETE, INSERT, SELECT on public.hp_likes to authenticated;
grant DELETE, INSERT, SELECT on public.hp_market_comments to authenticated;
grant DELETE, INSERT, SELECT, UPDATE on public.hp_market_listings to authenticated;
grant DELETE, INSERT, SELECT, UPDATE on public.hp_member_avatars to authenticated;
grant SELECT on public.hp_members to authenticated;
grant SELECT on public.hp_notice994 to authenticated;
grant DELETE, INSERT, SELECT on public.hp_posts to authenticated;
grant SELECT on public.hp_public_alerts to authenticated;
grant DELETE, SELECT on public.hp_public_blocks to authenticated;
grant DELETE, INSERT, SELECT on public.hp_public_comments to authenticated;
grant SELECT on public.hp_public_dm to authenticated;
grant DELETE, SELECT on public.hp_public_eventchat to authenticated;
grant DELETE, SELECT on public.hp_public_friends to authenticated;
grant DELETE, SELECT on public.hp_public_hearts to authenticated;
grant DELETE, INSERT, SELECT on public.hp_public_likes to authenticated;
grant DELETE, INSERT, SELECT, UPDATE on public.hp_public_listings to authenticated;
grant DELETE, INSERT, SELECT, UPDATE on public.hp_public_posts to authenticated;
grant DELETE, INSERT, SELECT, UPDATE on public.hp_public_profiles to authenticated;
grant SELECT on public.hp_public_replies to authenticated;
grant DELETE, INSERT, SELECT on public.hp_public_reports to authenticated;
grant DELETE, SELECT on public.hp_public_reviewed to authenticated;
grant DELETE, SELECT on public.hp_public_stories to authenticated;
grant SELECT on public.hp_public_views to authenticated;
grant DELETE, INSERT, SELECT, UPDATE on public.hp_push_devices to authenticated;
grant DELETE, INSERT, SELECT, UPDATE on public.hp_shared_bags to authenticated;
grant SELECT on public.hp_sites999 to anon;
grant INSERT, SELECT, UPDATE on public.hp_sites999 to authenticated;
grant DELETE, INSERT, SELECT, UPDATE on public.hp_sync999 to authenticated;
grant DELETE, INSERT, SELECT, UPDATE on public.hp_watch994 to authenticated;

grant INSERT (reason, spot) on public.hp_geo999 to authenticated;
grant UPDATE (done) on public.hp_geo999 to authenticated;
grant UPDATE (seen) on public.hp_public_alerts to authenticated;
grant INSERT (target) on public.hp_public_blocks to authenticated;
grant INSERT (attachment, body, recipient, reply13, story_origin) on public.hp_public_dm to authenticated;
grant UPDATE (seen) on public.hp_public_dm to authenticated;
grant INSERT (body, event) on public.hp_public_eventchat to authenticated;
grant INSERT (reason, target) on public.hp_public_flags to authenticated;
grant INSERT (recipient) on public.hp_public_friends to authenticated;
grant UPDATE (accepted) on public.hp_public_friends to authenticated;
grant INSERT (story) on public.hp_public_hearts to authenticated;
grant INSERT (body, story) on public.hp_public_replies to authenticated;
grant INSERT (report) on public.hp_public_reviewed to authenticated;
grant INSERT (area, card999, friends_only, photo) on public.hp_public_stories to authenticated;
grant INSERT (story) on public.hp_public_views to authenticated;
rollback;
