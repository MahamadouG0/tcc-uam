-- ============================================================
-- TCC-UAM - Présence unifiée événements + formations
-- ============================================================

create table if not exists public.training_attendances(
  id uuid primary key default gen_random_uuid(),
  training_id uuid not null references public.trainings(id) on delete restrict,
  registration_id uuid not null references public.training_registrations(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  checked_in_at timestamptz not null default now(),
  checked_in_by uuid references public.profiles(id),
  method text not null check(method in('qr','public_id','phone','manual')),
  status text not null default 'present',
  unique(registration_id)
);

create index if not exists idx_training_att_training on public.training_attendances(training_id);
create index if not exists idx_training_att_user on public.training_attendances(user_id);
create index if not exists idx_training_att_checked_in on public.training_attendances(checked_in_at desc);

alter table public.training_attendances enable row level security;

drop policy if exists training_attendance_self_read on public.training_attendances;
create policy training_attendance_self_read
on public.training_attendances
for select
using(user_id = auth.uid() or public.is_staff());

drop policy if exists training_attendance_staff_write on public.training_attendances;
create policy training_attendance_staff_write
on public.training_attendances
for all
using(public.is_staff())
with check(public.is_staff());

create or replace function public.check_in_registration(
  p_qr_token text default null,
  p_content_type text default null,
  p_content_id uuid default null,
  p_public_id text default null,
  p_phone text default null,
  p_method text default null
)
returns jsonb
language plpgsql
security definer
set search_path=public
as $$
declare
  uid uuid := auth.uid();
  r_event public.event_registrations;
  r_training public.training_registrations;
  a_event public.event_attendances;
  a_training public.training_attendances;
  v_type text := lower(trim(coalesce(p_content_type,'')));
  v_method text;
begin
  if uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if not (public.is_staff() or public.has_role('scanner') or public.has_role('event_manager') or public.has_role('trainer')) then
    raise exception 'FORBIDDEN';
  end if;

  if p_qr_token is not null and trim(p_qr_token) <> '' then
    v_method := coalesce(nullif(lower(trim(p_method)), ''), 'qr');

    select * into r_event
    from public.event_registrations
    where qr_token = trim(p_qr_token)
      and status = 'registered'
      and (p_content_type is null or v_type = 'event')
      and (p_content_id is null or event_id = p_content_id)
    limit 1;

    if r_event.id is null then
      select * into r_training
      from public.training_registrations
      where qr_token = trim(p_qr_token)
        and status = 'registered'
        and (p_content_type is null or v_type = 'training')
        and (p_content_id is null or training_id = p_content_id)
      limit 1;
    end if;
  elsif p_public_id is not null and trim(p_public_id) <> '' then
    v_method := coalesce(nullif(lower(trim(p_method)), ''), 'public_id');

    if v_type = 'training' then
      select tr.* into r_training
      from public.training_registrations tr
      join public.profiles p on p.id = tr.user_id
      where p.public_id = trim(p_public_id)
        and tr.status = 'registered'
        and (p_content_id is null or tr.training_id = p_content_id)
      order by tr.registered_at desc
      limit 1;
    else
      select er.* into r_event
      from public.event_registrations er
      join public.profiles p on p.id = er.user_id
      where p.public_id = trim(p_public_id)
        and er.status = 'registered'
        and (p_content_id is null or er.event_id = p_content_id)
      order by er.registered_at desc
      limit 1;
    end if;
  elsif p_phone is not null and trim(p_phone) <> '' then
    v_method := coalesce(nullif(lower(trim(p_method)), ''), 'phone');

    if v_type = 'training' then
      select tr.* into r_training
      from public.training_registrations tr
      join public.profiles p on p.id = tr.user_id
      where p.phone = trim(p_phone)
        and tr.status = 'registered'
        and (p_content_id is null or tr.training_id = p_content_id)
      order by tr.registered_at desc
      limit 1;
    else
      select er.* into r_event
      from public.event_registrations er
      join public.profiles p on p.id = er.user_id
      where p.phone = trim(p_phone)
        and er.status = 'registered'
        and (p_content_id is null or er.event_id = p_content_id)
      order by er.registered_at desc
      limit 1;
    end if;
  else
    raise exception 'IDENTIFIER_REQUIRED';
  end if;

  if r_event.id is not null then
    if exists(select 1 from public.event_attendances where registration_id = r_event.id) then
      raise exception 'ALREADY_CHECKED_IN';
    end if;

    insert into public.event_attendances(
      event_id, registration_id, user_id, checked_in_by, method
    )
    values(
      r_event.event_id, r_event.id, r_event.user_id, uid, coalesce(v_method,'manual')
    )
    returning * into a_event;

    update public.event_registrations
    set status = 'attended'
    where id = r_event.id;

    return jsonb_build_object(
      'ok', true,
      'content_type', 'event',
      'attendance_id', a_event.id,
      'registration_id', r_event.id,
      'user_id', r_event.user_id,
      'method', a_event.method,
      'checked_in_at', a_event.checked_in_at
    );
  end if;

  if r_training.id is not null then
    if exists(select 1 from public.training_attendances where registration_id = r_training.id) then
      raise exception 'ALREADY_CHECKED_IN';
    end if;

    insert into public.training_attendances(
      training_id, registration_id, user_id, checked_in_by, method
    )
    values(
      r_training.training_id, r_training.id, r_training.user_id, uid, coalesce(v_method,'manual')
    )
    returning * into a_training;

    return jsonb_build_object(
      'ok', true,
      'content_type', 'training',
      'attendance_id', a_training.id,
      'registration_id', r_training.id,
      'user_id', r_training.user_id,
      'method', a_training.method,
      'checked_in_at', a_training.checked_in_at
    );
  end if;

  raise exception 'REGISTRATION_NOT_FOUND';
end;
$$;

revoke all on function public.check_in_registration(text,text,uuid,text,text,text) from public;
grant execute on function public.check_in_registration(text,text,uuid,text,text,text) to authenticated;
