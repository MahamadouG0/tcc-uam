create or replace function public.evaluate_member_achievements(p_user_id uuid)
returns void
language plpgsql security definer set search_path=public
as $$
declare
  b record;
  value integer;
  matched boolean;
  cert_title text;
begin
  for b in select * from public.badges loop
    matched := false;
    value := coalesce((b.criteria->>'value')::integer, 1);

    if b.criteria->>'type' = 'event_count' then
      select count(*)::integer into value from public.event_attendances where user_id=p_user_id;
      matched := value >= coalesce((b.criteria->>'value')::integer,1);
    elsif b.criteria->>'type' = 'volunteer_count' then
      select count(*)::integer into value from public.volunteer_assignments where user_id=p_user_id and lower(coalesce(status,'')) in ('completed','validated','termine','terminé');
      matched := value >= coalesce((b.criteria->>'value')::integer,1);
    elsif b.criteria->>'type' = 'training_completed' then
      select count(*)::integer into value from public.training_registrations where user_id=p_user_id and (progress=100 or status='completed');
      matched := value >= coalesce((b.criteria->>'value')::integer,1);
    end if;

    if matched then
      insert into public.user_badges(user_id,badge_id,metadata)
      values(p_user_id,b.id,jsonb_build_object('criterion',b.criteria,'value',value))
      on conflict(user_id,badge_id) do nothing;
    end if;
  end loop;

  for cert_title in select t.title from public.training_registrations tr join public.trainings t on t.id=tr.training_id where tr.user_id=p_user_id and (tr.progress=100 or tr.status='completed') loop
    insert into public.certificates(certificate_number,user_id,training_id,title,verification_token,status,metadata)
    select public.generate_certificate_number(),p_user_id,tr.training_id,cert_title,replace(gen_random_uuid()::text,'-',''),'valid',jsonb_build_object('source','training_completion','automatic',true)
    from public.training_registrations tr
    join public.trainings t on t.id=tr.training_id
    where tr.user_id=p_user_id and t.title=cert_title and (tr.progress=100 or tr.status='completed')
      and not exists(select 1 from public.certificates c where c.user_id=p_user_id and c.training_id=tr.training_id and c.status='valid');
  end loop;
end
$$;

revoke all on function public.evaluate_member_achievements(uuid) from public;
grant execute on function public.evaluate_member_achievements(uuid) to authenticated;

create or replace function public.training_registration_achievement_trigger()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  perform public.evaluate_member_achievements(new.user_id);
  return new;
end
$$;

drop trigger if exists trg_training_registration_achievements on public.training_registrations;
create trigger trg_training_registration_achievements
after insert or update of progress,status on public.training_registrations
for each row execute function public.training_registration_achievement_trigger();

create or replace function public.check_in_participant(p_qr_token text,p_event_id uuid default null,p_public_id text default null,p_phone text default null) returns jsonb language plpgsql security definer set search_path=public as $$
declare
  uid uuid:=auth.uid();
  r public.event_registrations;
  a public.event_attendances;
begin
  if not(public.is_staff() or public.has_role('scanner') or public.has_role('event_manager')) then raise exception 'FORBIDDEN'; end if;
  if p_qr_token is not null then
    select * into r from public.event_registrations where qr_token=p_qr_token and (p_event_id is null or event_id=p_event_id) and status='registered';
  elsif p_public_id is not null then
    select er.* into r from public.event_registrations er join public.profiles p on p.id=er.user_id where p.public_id=p_public_id and (p_event_id is null or er.event_id=p_event_id) and er.status='registered' order by er.registered_at desc limit 1;
  elsif p_phone is not null then
    select er.* into r from public.event_registrations er join public.profiles p on p.id=er.user_id where p.phone=p_phone and (p_event_id is null or er.event_id=p_event_id) and er.status='registered' order by er.registered_at desc limit 1;
  end if;
  if r.id is null then raise exception 'REGISTRATION_NOT_FOUND'; end if;
  if exists(select 1 from public.event_attendances where registration_id=r.id) then raise exception 'ALREADY_CHECKED_IN'; end if;
  insert into public.event_attendances(event_id,registration_id,user_id,checked_in_by,method)
  values(r.event_id,r.id,r.user_id,uid,case when p_qr_token is not null then 'qr' when p_public_id is not null then 'public_id' else 'phone' end)
  returning * into a;
  update public.event_registrations set status='attended' where id=r.id;
  perform public.evaluate_member_achievements(r.user_id);
  return jsonb_build_object('ok',true,'attendance_id',a.id,'registration_id',r.id,'user_id',r.user_id,'content_type','event','content_id',r.event_id);
end$$;

revoke all on function public.check_in_participant(text,uuid,text,text) from public;
grant execute on function public.check_in_participant(text,uuid,text,text) to authenticated;
