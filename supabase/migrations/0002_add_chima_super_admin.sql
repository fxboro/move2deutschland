-- Add chima@move2deutschland.com as a super_admin alias on signup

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
    when lower(coalesce(new.email, '')) in (
      'chimadayo43@gmail.com',
      'admin@move2deutschland.com',
      'chima@move2deutschland.com'
    )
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

update public.profiles
set role = 'super_admin'
where lower(email) in (
  'chimadayo43@gmail.com',
  'admin@move2deutschland.com',
  'chima@move2deutschland.com'
);
