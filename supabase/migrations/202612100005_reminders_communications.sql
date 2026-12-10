-- Rappels et communications TCC-UAM
-- Les rappels sont idempotents via data->>'reminder_key'.

create index if not exists idx_notifications_type_created
on public.notifications(type, created_at desc);

create index if not exists idx_notifications_user_type_created
on public.notifications(user_id, type, created_at desc);

create or replace function public.send_upcoming_event_reminders(p_hours integer default 24)
returns integer
language plpgsql
security definer
set search_path=public
as $$
declare
  v_count integer := 0;
  r record;
  v_key text;
  v_title text;
  v_when text;
begin
  if not public.is_staff() then
    raise exception 'FORBIDDEN';
  end if;

  if p_hours <= 0 or p_hours > 168 then
    raise exception 'INVALID_HORIZON';
  end if;

  for r in
    select e.id, e.title, e.start_at, e.location, er.user_id, er.id as registration_id
    from public.events e
    join public.event_registrations er on er.event_id = e.id
    where e.deleted_at is null
      and e.status in ('published','ongoing')
      and er.status = 'registered'
      and e.start_at > now()
      and e.start_at <= now() + make_interval(hours => p_hours)
  loop
    v_key := 'event:' || r.id::text || ':registration:' || r.registration_id::text || ':h' || p_hours::text;
    if not exists (
      select 1 from public.notifications n
      where n.user_id = r.user_id
        and n.type = 'event_reminder'
        and n.data->>'reminder_key' = v_key
    ) then
      v_when := to_char(r.start_at at time zone 'Africa/Niamey', 'DD/MM/YYYY à HH24:MI');
      perform public.create_member_notification(
        r.user_id,
        'event_reminder',
        'Rappel : événement à venir',
        'Votre événement « ' || coalesce(r.title,'Événement') || ' » commence le ' || v_when || coalesce(' à ' || nullif(r.location,''), '') || '.',
        jsonb_build_object(
          'source','event_reminder',
          'reminder_key',v_key,
          'event_id',r.id,
          'registration_id',r.registration_id,
          'start_at',r.start_at,
          'location',r.location,
          'horizon_hours',p_hours,
          'channel','in_app'
        )
      );
      v_count := v_count + 1;
    end if;
  end loop;

  return v_count;
end;
$$;

create or replace function public.send_upcoming_training_reminders(p_hours integer default 24)
returns integer
language plpgsql
security definer
set search_path=public
as $$
declare
  v_count integer := 0;
  r record;
  v_key text;
  v_when text;
begin
  if not public.is_staff() then
    raise exception 'FORBIDDEN';
  end if;

  if p_hours <= 0 or p_hours > 168 then
    raise exception 'INVALID_HORIZON';
  end if;

  for r in
    select t.id, t.title, t.start_at, tr.user_id, tr.id as registration_id
    from public.trainings t
    join public.training_registrations tr on tr.training_id = t.id
    where t.start_at is not null
      and coalesce(t.status,'published') not in ('draft','cancelled','archived')
      and tr.status = 'registered'
      and t.start_at > now()
      and t.start_at <= now() + make_interval(hours => p_hours)
  loop
    v_key := 'training:' || r.id::text || ':registration:' || r.registration_id::text || ':h' || p_hours::text;
    if not exists (
      select 1 from public.notifications n
      where n.user_id = r.user_id
        and n.type = 'training_reminder'
        and n.data->>'reminder_key' = v_key
    ) then
      v_when := to_char(r.start_at at time zone 'Africa/Niamey', 'DD/MM/YYYY à HH24:MI');
      perform public.create_member_notification(
        r.user_id,
        'training_reminder',
        'Rappel : formation à venir',
        'Votre formation « ' || coalesce(r.title,'Formation') || ' » commence le ' || v_when || '.',
        jsonb_build_object(
          'source','training_reminder',
          'reminder_key',v_key,
          'training_id',r.id,
          'registration_id',r.registration_id,
          'start_at',r.start_at,
          'horizon_hours',p_hours,
          'channel','in_app'
        )
      );
      v_count := v_count + 1;
    end if;
  end loop;

  return v_count;
end;
$$;

create or replace function public.send_all_upcoming_reminders(p_hours integer default 24)
returns jsonb
language plpgsql
security definer
set search_path=public
as $$
declare
  v_events integer;
  v_trainings integer;
begin
  if not public.is_staff() then
    raise exception 'FORBIDDEN';
  end if;
  v_events := public.send_upcoming_event_reminders(p_hours);
  v_trainings := public.send_upcoming_training_reminders(p_hours);
  return jsonb_build_object('events',v_events,'trainings',v_trainings,'total',v_events+v_trainings,'horizon_hours',p_hours);
end;
$$;

comment on function public.send_all_upcoming_reminders(integer) is
'Prépare les rappels in-app des événements et formations à venir. Idempotent par inscription et horizon.';
