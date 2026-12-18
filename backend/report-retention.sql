-- Requires pg_cron. Apply separately after approval of the retention period.
-- Removing a report also removes its linked reviewed marker via the existing FK.
-- Do not touch moderation decisions in hp95_private.actions994.
select cron.schedule(
 'hobidas_reports_60d',
 '15 1 * * *',
 $job$
 delete from public.hp_public_reports where created_at < now() - interval '60 days';
 delete from public.hp_public_flags where created_at < now() - interval '60 days';
 $job$
);
-- Stop future runs with: select cron.unschedule('hobidas_reports_60d');
