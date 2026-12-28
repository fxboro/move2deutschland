-- Move2Deutschland initial Supabase schema, RLS, triggers, realtime & storage

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------------
-- 1. Core tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default 'Candidate',
  role text not null default 'user'
    check (role in ('user', 'document_verifier', 'counselor', 'super_admin')),
  status text not null default 'pending'
    check (status in ('pending', 'submitted', 'under_review', 'reviewing', 'action_required', 'approved', 'rejected')),
  archived boolean not null default false,
  admin_notes text not null default '',
  profile jsonb not null default '{}'::jsonb,
  documents jsonb not null default '{}'::jsonb,
  opportunity_card jsonb,
  activity_log jsonb not null default '[]'::jsonb,
  role_assigned_at timestamptz,
  role_assigned_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles (role);
create index if not exists profiles_status_idx on public.profiles (status);
create index if not exists profiles_archived_idx on public.profiles (archived);
create index if not exists profiles_created_at_idx on public.profiles (created_at desc);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  full_name text not null,
  email text,
  phone text,
  nigerian_cgpa numeric(4,2),
  german_grade numeric(3,1),
  transcript_url text,
  passport_url text,
  status text not null default 'pending'
    check (status in ('pending', 'submitted', 'under_review', 'approved', 'rejected')),
  assigned_counselor text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists applications_user_id_idx on public.applications (user_id);
create index if not exists applications_status_idx on public.applications (status);
create index if not exists applications_created_at_idx on public.applications (created_at desc);

create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 200),
  email text not null check (char_length(email) <= 254 and email ~ '^[^@ ]+@[^@ ]+\.[^@ ]+$'),
  phone text not null default '',
  subject text not null default 'General Inquiry',
  message text not null check (char_length(trim(message)) between 1 and 5000),
  status text not null default 'new' check (status in ('new', 'in_progress', 'resolved')),
  assigned_to text,
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists contact_submissions_created_at_idx on public.contact_submissions (created_at desc);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) <= 254 and email ~ '^[^@ ]+@[^@ ]+\.[^@ ]+$'),
  source text not null default 'footer' check (source in ('footer', 'landing', 'contact')),
  created_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  from_location text not null,
  to_location text not null,
  university text not null,
  programme text not null,
  quote text not null,
  photo_url text,
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists testimonials_approved_idx on public.testimonials (approved);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  target_id text,
  details text,
  by text not null,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_created_at_idx on public.audit_logs (created_at desc);

-- ---------------------------------------------------------------------------
-- 2. Private RBAC helpers & triggers (never exposed in public schema)
-- ---------------------------------------------------------------------------

create or replace function private.get_my_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.role from public.profiles p where p.id = (select auth.uid())),
    'user'
  );
$$;

create or replace function private.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select private.get_my_role()) = 'super_admin';
$$;

create or replace function private.is_counselor()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select private.get_my_role()) in ('super_admin', 'counselor');
$$;

create or replace function private.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select private.get_my_role()) in ('super_admin', 'counselor', 'document_verifier');
$$;

revoke all on function private.get_my_role() from public, anon;
revoke all on function private.is_super_admin() from public, anon;
revoke all on function private.is_counselor() from public, anon;
revoke all on function private.is_staff() from public, anon;
grant execute on function private.get_my_role() to authenticated;
grant execute on function private.is_super_admin() to authenticated;
grant execute on function private.is_counselor() to authenticated;
grant execute on function private.is_staff() to authenticated;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

drop trigger if exists set_applications_updated_at on public.applications;
create trigger set_applications_updated_at
  before update on public.applications
  for each row execute function private.set_updated_at();

drop trigger if exists set_contact_submissions_updated_at on public.contact_submissions;
create trigger set_contact_submissions_updated_at
  before update on public.contact_submissions
  for each row execute function private.set_updated_at();

drop trigger if exists set_testimonials_updated_at on public.testimonials;
create trigger set_testimonials_updated_at
  before update on public.testimonials
  for each row execute function private.set_updated_at();

-- Protect admin-only columns from self-modification / privilege escalation
create or replace function private.protect_profile_admin_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not (select private.is_staff()) then
    if new.role is distinct from old.role then
      raise exception 'Permission denied: cannot modify role';
    end if;
    if new.archived is distinct from old.archived then
      raise exception 'Permission denied: cannot modify archived state';
    end if;
    if new.admin_notes is distinct from old.admin_notes then
      raise exception 'Permission denied: cannot modify admin notes';
    end if;
    if new.role_assigned_at is distinct from old.role_assigned_at
       or new.role_assigned_by is distinct from old.role_assigned_by then
      raise exception 'Permission denied: cannot modify role metadata';
    end if;
    if new.status is distinct from old.status and new.status <> 'submitted' then
      raise exception 'Permission denied: invalid status transition';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_admin_fields_trigger on public.profiles;
create trigger protect_profile_admin_fields_trigger
  before update on public.profiles
  for each row execute function private.protect_profile_admin_fields();

-- Automatically provision a profile row whenever a new auth user signs up
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text;
  v_role text;
begin
  v_display_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    'Candidate'
  );

  v_role := case
    when lower(coalesce(new.email, '')) in ('chimadayo43@gmail.com', 'admin@move2deutschland.com')
      then 'super_admin'
    else 'user'
  end;

  insert into public.profiles (
    id,
    email,
    display_name,
    role,
    status,
    archived,
    profile,
    documents,
    activity_log
  ) values (
    new.id,
    coalesce(new.email, ''),
    v_display_name,
    v_role,
    'pending',
    false,
    jsonb_build_object('name', v_display_name, 'email', coalesce(new.email, '')),
    '{}'::jsonb,
    jsonb_build_array(
      jsonb_build_object(
        'action', 'Account Created',
        'timestamp', now()::text,
        'by', 'User'
      )
    )
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------------------
-- 3. Explicit Data API grants & Row Level Security
-- ---------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.applications to authenticated;
grant insert on public.contact_submissions to anon, authenticated;
grant select, update, delete on public.contact_submissions to authenticated;
grant insert on public.newsletter_subscribers to anon, authenticated;
grant select, update, delete on public.newsletter_subscribers to authenticated;
grant select on public.testimonials to anon, authenticated;
grant insert, update, delete on public.testimonials to authenticated;
grant select, insert on public.audit_logs to authenticated;

alter table public.profiles enable row level security;
alter table public.applications enable row level security;
alter table public.contact_submissions enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.testimonials enable row level security;
alter table public.audit_logs enable row level security;

-- profiles
create policy "Profiles select own or staff"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id or (select private.is_staff()));

create policy "Profiles insert own as user"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id and role = 'user');

create policy "Profiles update own or staff"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id or (select private.is_staff()))
  with check ((select auth.uid()) = id or (select private.is_staff()));

create policy "Profiles delete super admin only"
  on public.profiles for delete to authenticated
  using ((select private.is_super_admin()));

-- applications
create policy "Applications select own or staff"
  on public.applications for select to authenticated
  using ((select auth.uid()) = user_id or (select private.is_staff()));

create policy "Applications insert own"
  on public.applications for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Applications update own or counselor"
  on public.applications for update to authenticated
  using ((select auth.uid()) = user_id or (select private.is_counselor()))
  with check ((select auth.uid()) = user_id or (select private.is_counselor()));

create policy "Applications delete super admin only"
  on public.applications for delete to authenticated
  using ((select private.is_super_admin()));

-- contact_submissions
create policy "Contact submissions public insert"
  on public.contact_submissions for insert to anon, authenticated
  with check (status = 'new' and admin_notes is null and assigned_to is null);

create policy "Contact submissions counselor select"
  on public.contact_submissions for select to authenticated
  using ((select private.is_counselor()));

create policy "Contact submissions counselor update"
  on public.contact_submissions for update to authenticated
  using ((select private.is_counselor()))
  with check ((select private.is_counselor()));

create policy "Contact submissions super admin delete"
  on public.contact_submissions for delete to authenticated
  using ((select private.is_super_admin()));

-- newsletter_subscribers
create policy "Newsletter public insert"
  on public.newsletter_subscribers for insert to anon, authenticated
  with check (source in ('footer', 'landing', 'contact'));

create policy "Newsletter counselor select"
  on public.newsletter_subscribers for select to authenticated
  using ((select private.is_counselor()));

create policy "Newsletter counselor update"
  on public.newsletter_subscribers for update to authenticated
  using ((select private.is_counselor()))
  with check ((select private.is_counselor()));

create policy "Newsletter super admin delete"
  on public.newsletter_subscribers for delete to authenticated
  using ((select private.is_super_admin()));

-- testimonials (separate anon policy so anon never calls private schema helpers)
create policy "Testimonials anon select approved"
  on public.testimonials for select to anon
  using (approved = true);

create policy "Testimonials authenticated select approved or staff"
  on public.testimonials for select to authenticated
  using (approved = true or (select private.is_staff()));

create policy "Testimonials counselor insert"
  on public.testimonials for insert to authenticated
  with check ((select private.is_counselor()));

create policy "Testimonials counselor update"
  on public.testimonials for update to authenticated
  using ((select private.is_counselor()))
  with check ((select private.is_counselor()));

create policy "Testimonials super admin delete"
  on public.testimonials for delete to authenticated
  using ((select private.is_super_admin()));

-- audit_logs (immutable: insert by staff, select by super admin)
create policy "Audit logs super admin select"
  on public.audit_logs for select to authenticated
  using ((select private.is_super_admin()));

create policy "Audit logs staff insert"
  on public.audit_logs for insert to authenticated
  with check ((select private.is_staff()));

-- ---------------------------------------------------------------------------
-- 4. Realtime publication
-- ---------------------------------------------------------------------------

do $$
declare
  tbl text;
begin
  foreach tbl in array array['profiles', 'applications', 'contact_submissions', 'testimonials', 'audit_logs'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    exception when duplicate_object then
      null;
    end;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 5. Storage bucket & RLS policies (private candidate documents)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'candidate-documents',
  'candidate-documents',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Candidate docs select own or staff"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'candidate-documents'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (select private.is_staff())
    )
  );

create policy "Candidate docs insert own or staff"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'candidate-documents'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (select private.is_staff())
    )
  );

create policy "Candidate docs update own or staff"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'candidate-documents'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (select private.is_staff())
    )
  )
  with check (
    bucket_id = 'candidate-documents'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (select private.is_staff())
    )
  );

create policy "Candidate docs delete own or super admin"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'candidate-documents'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (select private.is_super_admin())
    )
  );
