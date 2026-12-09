-- ============================================================
-- TCC-UAM - Centralisation des inscriptions membre
-- Enrichit les inscriptions aux formations avec un ticket/QR
-- afin que l'Espace membre puisse présenter les mêmes informations
-- que pour les événements.
-- ============================================================

alter table public.training_registrations
  add column if not exists registration_code text,
  add column if not exists qr_token text,
  add column if not exists registered_at timestamptz default now(),
  add column if not exists cancelled_at timestamptz;

update public.training_registrations
set
  registration_code = coalesce(registration_code, 'REG-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  qr_token = coalesce(qr_token, replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')),
  registered_at = coalesce(registered_at, now())
where registration_code is null or qr_token is null or registered_at is null;

create unique index if not exists training_registrations_code_unique
on public.training_registrations (registration_code)
where registration_code is not null;

create unique index if not exists training_registrations_qr_unique
on public.training_registrations (qr_token)
where qr_token is not null;

create index if not exists idx_training_reg_user on public.training_registrations(user_id);
create index if not exists idx_training_reg_code on public.training_registrations(registration_code);
create index if not exists idx_training_reg_qr on public.training_registrations(qr_token);

create or replace function public.register_to_training(p_training_id uuid)
returns table(registration_id uuid, registration_code text, qr_token text)
language plpgsql
security definer
set search_path=public
as $$
declare
  uid uuid := auth.uid();
  t public.trainings;
  rid uuid;
  code text;
  token text;
begin
  if uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  select * into t
  from public.trainings
  where id = p_training_id
    and status in ('published','ongoing')
  for update;

  if not found then
    raise exception 'TRAINING_NOT_AVAILABLE';
  end if;

  select id, registration_code, qr_token
  into rid, code, token
  from public.training_registrations
  where training_id = p_training_id
    and user_id = uid
  limit 1;

  if rid is not null then
    if exists (select 1 from public.training_registrations where id = rid and status = 'cancelled') then
      code := 'REG-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
      token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
      update public.training_registrations
      set status = 'registered', progress = 0, completed_at = null, cancelled_at = null,
          registration_code = code, qr_token = token, registered_at = now()
      where id = rid;
    end if;
    return query select rid, code, token;
    return;
  end if;

  rid := gen_random_uuid();
  code := 'REG-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');

  insert into public.training_registrations(
    id, training_id, user_id, status, progress, registration_code, qr_token, registered_at
  ) values (
    rid, p_training_id, uid, 'registered', 0, code, token, now()
  );

  return query select rid, code, token;
end
$$;

revoke all on function public.register_to_training(uuid) from public;
grant execute on function public.register_to_training(uuid) to authenticated;

comment on column public.training_registrations.registration_code is 'Identifiant unique de ticket, affiché au membre.';
comment on column public.training_registrations.qr_token is 'Jeton opaque et unique utilisé pour identifier le ticket sans données sensibles.';
comment on column public.training_registrations.registered_at is 'Date de création de l''inscription.';

create or replace function public.resolve_registration_qr(p_qr_token text)
returns table(
  registration_id uuid,
  user_id uuid,
  content_type text,
  content_id uuid,
  title text,
  registration_code text,
  status text,
  registered_at timestamptz
)
language sql
security definer
set search_path=public
as $$
  select
    er.id,
    er.user_id,
    'event'::text,
    er.event_id,
    e.title,
    er.registration_code,
    er.status,
    er.registered_at
  from public.event_registrations er
  join public.events e on e.id = er.event_id
  where er.qr_token = p_qr_token

  union all

  select
    tr.id,
    tr.user_id,
    'training'::text,
    tr.training_id,
    t.title,
    tr.registration_code,
    tr.status,
    tr.registered_at
  from public.training_registrations tr
  join public.trainings t on t.id = tr.training_id
  where tr.qr_token = p_qr_token
  limit 1
$$;

revoke all on function public.resolve_registration_qr(text) from public;
grant execute on function public.resolve_registration_qr(text) to authenticated;

comment on function public.resolve_registration_qr(text) is 'Résout un QR opaque vers son inscription, membre, contenu et statut sans exposer de données sensibles.';

create policy training_regs_staff_write
on public.training_registrations
for all
using (public.is_staff())
with check (public.is_staff());

