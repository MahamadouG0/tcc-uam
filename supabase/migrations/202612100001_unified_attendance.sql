create table if not exists public.training_attendances(
  id uuid primary key default gen_random_uuid(),
  training_id uuid not null references public.trainings(id) on delete restrict,
  registration_id uuid not null references public.training_registrations(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  checked_in_at timestamptz not null default now(),
  checked_in_by uuid references public.profiles(id) on delete set null,
  method text not null check(method in('qr','public_id','phone','manual')),
  status text not null default 'present',
  unique(registration_id)
);

create index if not exists idx_training_attendances_training on public.training_attendances(training_id);
create index if not exists idx_training_attendances_user on public.training_attendances(user_id);
create index if not exists idx_training_attendances_checked_in_at on public.training_attendances(checked_in_at desc);

alter table public.training_attendances enable row level security;

drop policy if exists training_attendances_self_select on public.training_attendances;
create policy training_attendances_self_select on public.training_attendances
for select using (user_id = auth.uid() or public.is_staff());

drop policy if exists training_attendances_staff_all on public.training_attendances;
create policy training_attendances_staff_all on public.training_attendances
for all using (public.is_staff()) with check (public.is_staff());

create or replace function public.check_in_registration(
  p_qr_token text default null,
  p_public_id text default null,
  p_phone text default null
) returns jsonb
language plpgsql security definer set search_path=public
as $$
declare
  uid uuid := auth.uid();
  er public.event_registrations;
  tr public.training_registrations;
  a_id uuid;
  content_type text;
  content_id uuid;
  registration_id uuid;
  member_id uuid;
  method_value text;
begin
  if uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if not (public.is_staff() or public.has_role('scanner') or public.has_role('event_manager') or public.has_role('trainer')) then
    raise exception 'FORBIDDEN';
  end if;

  method_value := case when p_qr_token is not null then 'qr' when p_public_id is not null then 'public_id' else 'phone' end;

  if p_qr_token is not null then
    select * into er from public.event_registrations where qr_token = p_qr_token and status = 'registered' limit 1;
    if found then
      content_type := 'event'; content_id := er.event_id; registration_id := er.id; member_id := er.user_id;
    else
      select * into tr from public.training_registrations where qr_token = p_qr_token and status = 'registered' limit 1;
      if found then
        content_type := 'training'; content_id := tr.training_id; registration_id := tr.id; member_id := tr.user_id;
      end if;
    end if;
  elsif p_public_id is not null then
    select er.* into er from public.event_registrations er join public.profiles p on p.id=er.user_id where p.public_id=p_public_id and er.status='registered' order by er.registered_at desc limit 1;
    if found then
      content_type := 'event'; content_id := er.event_id; registration_id := er.id; member_id := er.user_id;
    else
      select tr.* into tr from public.training_registrations tr join public.profiles p on p.id=tr.user_id where p.public_id=p_public_id and tr.status='registered' order by tr.registered_at desc limit 1;
      if found then
        content_type := 'training'; content_id := tr.training_id; registration_id := tr.id; member_id := tr.user_id;
      end if;
    end if;
  elsif p_phone is not null then
    select er.* into er from public.event_registrations er join public.profiles p on p.id=er.user_id where p.phone=p_phone and er.status='registered' order by er.registered_at desc limit 1;
    if found then
      content_type := 'event'; content_id := er.event_id; registration_id := er.id; member_id := er.user_id;
    else
      select tr.* into tr from public.training_registrations tr join public.profiles p on p.id=tr.user_id where p.phone=p_phone and tr.status='registered' order by tr.registered_at desc limit 1;
      if found then
        content_type := 'training'; content_id := tr.training_id; registration_id := tr.id; member_id := tr.user_id;
      end if;
    end if;
  end if;

  if registration_id is null then raise exception 'REGISTRATION_NOT_FOUND'; end if;

  if content_type = 'event' then
    if exists(select 1 from public.event_attendances where registration_id=registration_id) then raise exception 'ALREADY_CHECKED_IN'; end if;
    insert into public.event_attendances(event_id,registration_id,user_id,checked_in_by,method)
    values(content_id,registration_id,member_id,uid,method_value) returning id into a_id;
    update public.event_registrations set status='attended' where id=registration_id;
  else
    if exists(select 1 from public.training_attendances where registration_id=registration_id) then raise exception 'ALREADY_CHECKED_IN'; end if;
    insert into public.training_attendances(training_id,registration_id,user_id,checked_in_by,method)
    values(content_id,registration_id,member_id,uid,method_value) returning id into a_id;
  end if;

  perform public.evaluate_member_achievements(member_id);
  return jsonb_build_object('ok',true,'attendance_id',a_id,'registration_id',registration_id,'user_id',member_id,'content_type',content_type,'content_id',content_id);
end
$$;

revoke all on function public.check_in_registration(text,text,text) from public;
grant execute on function public.check_in_registration(text,text,text) to authenticated;
