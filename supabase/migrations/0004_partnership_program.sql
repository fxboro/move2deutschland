-- Move2Deutschland Partnership Program schema, RLS, triggers, helpers & realtime

-- ---------------------------------------------------------------------------
-- 1. Extend public.profiles.role CHECK constraint to allow 'partner'
--    (private.protect_profile_admin_fields() remains unchanged and still
--     blocks non-staff users from self-promoting to 'partner' or any staff role)
-- ---------------------------------------------------------------------------

do $$
declare
  c_name text;
begin
  for c_name in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace nsp on nsp.oid = rel.relnamespace
    where nsp.nspname = 'public'
      and rel.relname = 'profiles'
      and con.contype = 'c'
      and con.conkey = array[
        (
          select att.attnum
          from pg_attribute att
          where att.attrelid = rel.oid
            and att.attname = 'role'
            and not att.attisdropped
        )
      ]
  loop
    execute format('alter table public.profiles drop constraint if exists %I', c_name);
  end loop;
end $$;

alter table public.profiles
  add constraint profiles_role_check
  check (role in ('user', 'partner', 'document_verifier', 'counselor', 'super_admin'));

-- ---------------------------------------------------------------------------
-- 2. Partnership tables
-- ---------------------------------------------------------------------------

create table if not exists public.partner_applications (
  id uuid primary key default gen_random_uuid(),
  partner_type text not null default 'independent_agent'
    check (partner_type in ('independent_agent', 'institutional')),
  user_id uuid references auth.users(id) on delete set null,
  organization_name text,
  organization_type text
    check (
      organization_type is null
      or organization_type in (
        'hospital_healthcare',
        'employer_company',
        'university_school',
        'licensed_recruiter',
        'public_institution',
        'independent_consultant'
      )
    ),
  contact_name text not null check (char_length(trim(contact_name)) between 1 and 200),
  email text not null check (char_length(email) <= 254 and email ~ '^[^@ ]+@[^@ ]+\.[^@ ]+$'),
  phone text,
  country text not null check (char_length(trim(country)) between 1 and 120),
  city text,
  website text,
  estimated_annual_volume text,
  focus_routes text[] not null default '{}',
  target_sectors text,
  experience_summary text,
  message text not null check (char_length(trim(message)) between 1 and 5000),
  status text not null default 'pending'
    check (status in ('pending', 'under_review', 'approved', 'rejected')),
  admin_notes text,
  reviewed_by text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists partner_applications_created_at_idx
  on public.partner_applications (created_at desc);
create index if not exists partner_applications_user_id_idx
  on public.partner_applications (user_id);
create index if not exists partner_applications_status_idx
  on public.partner_applications (status);
create index if not exists partner_applications_email_lower_idx
  on public.partner_applications (lower(email));

create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  application_id uuid references public.partner_applications(id) on delete set null,
  partner_type text not null default 'independent_agent'
    check (partner_type in ('independent_agent', 'institutional')),
  partner_code text not null unique
    check (char_length(trim(partner_code)) between 4 and 32),
  tier text not null default 'bronze'
    check (tier in ('bronze', 'silver', 'gold', 'strategic')),
  commission_rate_pct numeric(5,2) not null default 10.00
    check (commission_rate_pct >= 0 and commission_rate_pct <= 100),
  organization_name text,
  contact_name text not null check (char_length(trim(contact_name)) between 1 and 200),
  email text not null check (char_length(email) <= 254 and email ~ '^[^@ ]+@[^@ ]+\.[^@ ]+$'),
  phone text,
  country text not null check (char_length(trim(country)) between 1 and 120),
  status text not null default 'active'
    check (status in ('active', 'suspended', 'terminated')),
  contract_version text not null default '2026-v1',
  contract_accepted_at timestamptz,
  contract_signed_name text,
  payout_details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists partners_created_at_idx
  on public.partners (created_at desc);
create index if not exists partners_application_id_idx
  on public.partners (application_id);
create index if not exists partners_status_idx
  on public.partners (status);
create index if not exists partners_partner_code_upper_idx
  on public.partners (upper(partner_code));

create table if not exists public.partner_referrals (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete cascade,
  candidate_user_id uuid references auth.users(id) on delete set null,
  candidate_name text not null check (char_length(trim(candidate_name)) between 1 and 200),
  candidate_email text not null check (char_length(candidate_email) <= 254 and candidate_email ~ '^[^@ ]+@[^@ ]+\.[^@ ]+$'),
  candidate_phone text,
  route text not null
    check (route in ('study', 'opportunity_card', 'healthcare_nursing', 'vocational_ausbildung', 'other')),
  status text not null default 'submitted'
    check (status in ('submitted', 'contacted', 'in_review', 'enrolled', 'visa_granted', 'ineligible', 'withdrawn')),
  commission_amount_eur numeric(10,2) not null default 0
    check (commission_amount_eur >= 0),
  payout_status text not null default 'pending'
    check (payout_status in ('pending', 'eligible', 'paid', 'void')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists partner_referrals_created_at_idx
  on public.partner_referrals (created_at desc);
create index if not exists partner_referrals_partner_id_idx
  on public.partner_referrals (partner_id);
create index if not exists partner_referrals_candidate_user_id_idx
  on public.partner_referrals (candidate_user_id);
create index if not exists partner_referrals_status_idx
  on public.partner_referrals (status);
create index if not exists partner_referrals_payout_status_idx
  on public.partner_referrals (payout_status);

-- ---------------------------------------------------------------------------
-- 3. Private helpers & protection triggers
-- ---------------------------------------------------------------------------

create or replace function private.is_partner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (
    (select private.get_my_role()) = 'partner'
    or exists (
      select 1
      from public.partners p
      where p.user_id = (select auth.uid())
        and p.status = 'active'
    )
  );
$$;

revoke all on function private.is_partner() from public, anon;
grant execute on function private.is_partner() to authenticated;

drop trigger if exists set_partner_applications_updated_at on public.partner_applications;
create trigger set_partner_applications_updated_at
  before update on public.partner_applications
  for each row execute function private.set_updated_at();

drop trigger if exists set_partners_updated_at on public.partners;
create trigger set_partners_updated_at
  before update on public.partners
  for each row execute function private.set_updated_at();

drop trigger if exists set_partner_referrals_updated_at on public.partner_referrals;
create trigger set_partner_referrals_updated_at
  before update on public.partner_referrals
  for each row execute function private.set_updated_at();

-- Protect admin-only columns on public.partners from non-staff edits
-- Partners CAN update: contract_accepted_at, contract_signed_name, contract_version,
-- payout_details, phone, organization_name, contact_name, country
create or replace function private.protect_partner_admin_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not (select private.is_counselor()) then
    if new.user_id is distinct from old.user_id then
      raise exception 'Permission denied: cannot modify partner user_id';
    end if;
    if new.application_id is distinct from old.application_id then
      raise exception 'Permission denied: cannot modify partner application_id';
    end if;
    if new.partner_type is distinct from old.partner_type then
      raise exception 'Permission denied: cannot modify partner_type';
    end if;
    if new.partner_code is distinct from old.partner_code then
      raise exception 'Permission denied: cannot modify partner_code';
    end if;
    if new.tier is distinct from old.tier then
      raise exception 'Permission denied: cannot modify partner tier';
    end if;
    if new.commission_rate_pct is distinct from old.commission_rate_pct then
      raise exception 'Permission denied: cannot modify commission_rate_pct';
    end if;
    if new.status is distinct from old.status then
      raise exception 'Permission denied: cannot modify partner status';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function private.protect_partner_admin_fields() from public, anon, authenticated;

drop trigger if exists protect_partner_admin_fields_trigger on public.partners;
create trigger protect_partner_admin_fields_trigger
  before update on public.partners
  for each row execute function private.protect_partner_admin_fields();

-- Protect admin-only columns on public.partner_referrals from non-staff edits
create or replace function private.protect_partner_referral_admin_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not (select private.is_counselor()) then
    if tg_op = 'INSERT' then
      if new.status is distinct from 'submitted' then
        raise exception 'Permission denied: referrals must be submitted with initial status';
      end if;
      if new.commission_amount_eur is distinct from 0 then
        raise exception 'Permission denied: cannot set commission_amount_eur';
      end if;
      if new.payout_status is distinct from 'pending' then
        raise exception 'Permission denied: cannot set payout_status';
      end if;
    elsif tg_op = 'UPDATE' then
      if new.partner_id is distinct from old.partner_id then
        raise exception 'Permission denied: cannot reassign partner_id';
      end if;
      if new.candidate_user_id is distinct from old.candidate_user_id then
        raise exception 'Permission denied: cannot modify candidate_user_id';
      end if;
      if new.status is distinct from old.status then
        raise exception 'Permission denied: cannot modify referral status';
      end if;
      if new.commission_amount_eur is distinct from old.commission_amount_eur then
        raise exception 'Permission denied: cannot modify commission_amount_eur';
      end if;
      if new.payout_status is distinct from old.payout_status then
        raise exception 'Permission denied: cannot modify payout_status';
      end if;
    end if;
  end if;
  return new;
end;
$$;

revoke all on function private.protect_partner_referral_admin_fields() from public, anon, authenticated;

drop trigger if exists protect_partner_referral_admin_fields_trigger on public.partner_referrals;
create trigger protect_partner_referral_admin_fields_trigger
  before insert or update on public.partner_referrals
  for each row execute function private.protect_partner_referral_admin_fields();

-- ---------------------------------------------------------------------------
-- 4. Candidate referral attribution RPC (SECURITY DEFINER, authenticated only)
-- ---------------------------------------------------------------------------

create or replace function public.register_referral_by_code(
  p_partner_code text,
  p_candidate_name text,
  p_candidate_email text,
  p_route text default 'study'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_code text;
  v_route text;
  v_name text;
  v_email text;
  v_partner_id uuid;
  v_partner_user_id uuid;
  v_existing_id uuid;
  v_referral_id uuid;
begin
  v_uid := (select auth.uid());
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  v_code := upper(trim(coalesce(p_partner_code, '')));
  if v_code = '' then
    return null;
  end if;

  v_route := coalesce(nullif(trim(p_route), ''), 'study');
  if v_route not in ('study', 'opportunity_card', 'healthcare_nursing', 'vocational_ausbildung', 'other') then
    v_route := 'study';
  end if;

  v_name := coalesce(nullif(trim(p_candidate_name), ''), 'Candidate');
  v_email := lower(trim(coalesce(nullif(trim(p_candidate_email), ''), (select auth.jwt() ->> 'email'), '')));
  if v_email = '' or v_email !~ '^[^@ ]+@[^@ ]+\.[^@ ]+$' then
    raise exception 'Valid candidate email required';
  end if;

  select p.id, p.user_id
  into v_partner_id, v_partner_user_id
  from public.partners p
  where upper(p.partner_code) = v_code
    and p.status = 'active'
  limit 1;

  if v_partner_id is null then
    return null;
  end if;

  -- Prevent self-referral
  if v_partner_user_id is not null and v_partner_user_id = v_uid then
    return null;
  end if;

  -- Idempotent: keep first attribution for this candidate account
  select r.id
  into v_existing_id
  from public.partner_referrals r
  where r.candidate_user_id = v_uid
  limit 1;

  if v_existing_id is not null then
    return v_existing_id;
  end if;

  insert into public.partner_referrals (
    partner_id,
    candidate_user_id,
    candidate_name,
    candidate_email,
    route,
    status,
    commission_amount_eur,
    payout_status,
    notes
  ) values (
    v_partner_id,
    v_uid,
    v_name,
    v_email,
    v_route,
    'submitted',
    0,
    'pending',
    'Attributed via partner referral link (' || v_code || ')'
  )
  returning id into v_referral_id;

  return v_referral_id;
end;
$$;

revoke all on function public.register_referral_by_code(text, text, text, text) from public, anon;
grant execute on function public.register_referral_by_code(text, text, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 5. Explicit Data API grants & Row Level Security
-- ---------------------------------------------------------------------------

grant insert on public.partner_applications to anon, authenticated;
grant select, update, delete on public.partner_applications to authenticated;

grant select, insert, update, delete on public.partners to authenticated;

grant select, insert, update, delete on public.partner_referrals to authenticated;

alter table public.partner_applications enable row level security;
alter table public.partners enable row level security;
alter table public.partner_referrals enable row level security;

-- partner_applications
create policy "Partner applications anon insert"
  on public.partner_applications for insert to anon
  with check (
    user_id is null
    and status = 'pending'
    and admin_notes is null
    and reviewed_by is null
    and reviewed_at is null
  );

create policy "Partner applications authenticated insert"
  on public.partner_applications for insert to authenticated
  with check (
    (
      (user_id is null or user_id = (select auth.uid()))
      and status = 'pending'
      and admin_notes is null
      and reviewed_by is null
      and reviewed_at is null
    )
    or (select private.is_counselor())
  );

create policy "Partner applications select own or counselor"
  on public.partner_applications for select to authenticated
  using (
    (select auth.uid()) = user_id
    or (
      coalesce((select auth.jwt() ->> 'email'), '') <> ''
      and lower(email) = lower((select auth.jwt() ->> 'email'))
    )
    or (select private.is_counselor())
  );

create policy "Partner applications counselor update"
  on public.partner_applications for update to authenticated
  using ((select private.is_counselor()))
  with check ((select private.is_counselor()));

create policy "Partner applications super admin delete"
  on public.partner_applications for delete to authenticated
  using ((select private.is_super_admin()));

-- partners
create policy "Partners select own or counselor"
  on public.partners for select to authenticated
  using (
    (select auth.uid()) = user_id
    or (select private.is_counselor())
  );

create policy "Partners counselor insert"
  on public.partners for insert to authenticated
  with check ((select private.is_counselor()));

create policy "Partners update own or counselor"
  on public.partners for update to authenticated
  using (
    (select auth.uid()) = user_id
    or (select private.is_counselor())
  )
  with check (
    (select auth.uid()) = user_id
    or (select private.is_counselor())
  );

create policy "Partners super admin delete"
  on public.partners for delete to authenticated
  using ((select private.is_super_admin()));

-- partner_referrals
create policy "Partner referrals select own or counselor"
  on public.partner_referrals for select to authenticated
  using (
    exists (
      select 1
      from public.partners p
      where p.id = partner_id
        and p.user_id = (select auth.uid())
    )
    or (select private.is_counselor())
  );

create policy "Partner referrals insert own or counselor"
  on public.partner_referrals for insert to authenticated
  with check (
    (
      exists (
        select 1
        from public.partners p
        where p.id = partner_id
          and p.user_id = (select auth.uid())
          and p.status = 'active'
      )
      and status = 'submitted'
      and commission_amount_eur = 0
      and payout_status = 'pending'
    )
    or (select private.is_counselor())
  );

create policy "Partner referrals counselor update"
  on public.partner_referrals for update to authenticated
  using ((select private.is_counselor()))
  with check ((select private.is_counselor()));

create policy "Partner referrals super admin delete"
  on public.partner_referrals for delete to authenticated
  using ((select private.is_super_admin()));

-- ---------------------------------------------------------------------------
-- 6. Realtime publication
-- ---------------------------------------------------------------------------

do $$
declare
  tbl text;
begin
  foreach tbl in array array['partner_applications', 'partners', 'partner_referrals'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    exception when duplicate_object then
      null;
    end;
  end loop;
end $$;
