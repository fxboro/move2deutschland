-- Index newsletter subscribers by newest first for /admin listing
create index if not exists newsletter_subscribers_created_at_idx
  on public.newsletter_subscribers (created_at desc);

-- Enable Supabase Realtime on public.newsletter_subscribers
do $$
begin
  alter publication supabase_realtime add table public.newsletter_subscribers;
exception when duplicate_object then
  null;
end $$;
