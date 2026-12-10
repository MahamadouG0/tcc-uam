-- Centre de notifications TCC-UAM
create index if not exists idx_notifications_user_unread
on public.notifications(user_id, read_at, created_at desc);

-- Autorise les administrateurs/Lead à envoyer des notifications manuelles.
drop policy if exists notifications_staff_insert on public.notifications;
create policy notifications_staff_insert
on public.notifications for insert
with check (public.is_staff());

create or replace function public.create_member_notification(
  p_user_id uuid,
  p_type text,
  p_title text,
  p_message text,
  p_data jsonb default '{}'::jsonb
) returns uuid
language plpgsql
security definer
set search_path=public
as $$
declare v_id uuid;
begin
  if p_user_id is null then return null; end if;
  insert into public.notifications(user_id,type,title,message,data)
  values (p_user_id, coalesce(p_type,'info'), p_title, p_message, coalesce(p_data,'{}'::jsonb))
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.notify_event_registration()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_title text;
begin
  select title into v_title from public.events where id = new.event_id;
  perform public.create_member_notification(
    new.user_id, 'registration', 'Inscription confirmée',
    'Votre inscription à « ' || coalesce(v_title,'un événement') || ' » est confirmée. Votre ticket et votre QR sont disponibles dans votre espace membre.',
    jsonb_build_object('source','event_registration','registration_id',new.id,'event_id',new.event_id,'registration_code',new.registration_code)
  );
  return new;
end $$;

create or replace function public.notify_training_registration()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_title text;
begin
  select title into v_title from public.trainings where id = new.training_id;
  perform public.create_member_notification(
    new.user_id, 'registration', 'Inscription confirmée',
    'Votre inscription à la formation « ' || coalesce(v_title,'Formation') || ' » est enregistrée.',
    jsonb_build_object('source','training_registration','registration_id',new.id,'training_id',new.training_id)
  );
  return new;
end $$;

create or replace function public.notify_event_attendance()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_title text;
begin
  select title into v_title from public.events where id = new.event_id;
  perform public.create_member_notification(
    new.user_id, 'attendance', 'Présence enregistrée',
    'Votre présence à « ' || coalesce(v_title,'cet événement') || ' » a été enregistrée.',
    jsonb_build_object('source','event_attendance','attendance_id',new.id,'event_id',new.event_id,'registration_id',new.registration_id)
  );
  return new;
end $$;

create or replace function public.notify_training_attendance()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_title text; v_training_id uuid;
begin
  select training_id into v_training_id from public.training_registrations where id = new.registration_id;
  select title into v_title from public.trainings where id = v_training_id;
  perform public.create_member_notification(
    new.user_id, 'attendance', 'Présence enregistrée',
    'Votre présence à la formation « ' || coalesce(v_title,'Formation') || ' » a été enregistrée.',
    jsonb_build_object('source','training_attendance','attendance_id',new.id,'training_id',v_training_id,'registration_id',new.registration_id)
  );
  return new;
end $$;

create or replace function public.notify_certificate_issued()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  perform public.create_member_notification(
    new.user_id, 'certificate', 'Certificat disponible',
    'Votre certificat « ' || new.title || ' » est maintenant disponible. Vous pouvez le consulter et l’imprimer depuis votre espace membre.',
    jsonb_build_object('source','certificate','certificate_id',new.id,'certificate_number',new.certificate_number)
  );
  return new;
end $$;

create or replace function public.notify_badge_earned()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_name text;
begin
  select name into v_name from public.badges where id = new.badge_id;
  perform public.create_member_notification(
    new.user_id, 'badge', 'Nouveau badge obtenu',
    'Félicitations ! Vous avez obtenu le badge « ' || coalesce(v_name,'Badge') || ' ».',
    jsonb_build_object('source','user_badge','user_badge_id',new.id,'badge_id',new.badge_id)
  );
  return new;
end $$;

drop trigger if exists trg_notify_event_registration on public.event_registrations;
create trigger trg_notify_event_registration after insert on public.event_registrations
for each row execute function public.notify_event_registration();

drop trigger if exists trg_notify_training_registration on public.training_registrations;
create trigger trg_notify_training_registration after insert on public.training_registrations
for each row execute function public.notify_training_registration();

drop trigger if exists trg_notify_event_attendance on public.event_attendances;
create trigger trg_notify_event_attendance after insert on public.event_attendances
for each row execute function public.notify_event_attendance();

drop trigger if exists trg_notify_training_attendance on public.training_attendances;
create trigger trg_notify_training_attendance after insert on public.training_attendances
for each row execute function public.notify_training_attendance();

drop trigger if exists trg_notify_certificate on public.certificates;
create trigger trg_notify_certificate after insert on public.certificates
for each row execute function public.notify_certificate_issued();

drop trigger if exists trg_notify_badge on public.user_badges;
create trigger trg_notify_badge after insert on public.user_badges
for each row execute function public.notify_badge_earned();
