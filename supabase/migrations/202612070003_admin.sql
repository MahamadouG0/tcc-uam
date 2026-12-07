-- Administration TCC-UAM : gestion des rôles par les administrateurs
create policy user_roles_staff_write
on public.user_roles
for all
using (public.is_staff())
with check (public.is_staff());

-- Permet aux membres du staff de consulter toutes les inscriptions d'événements.
create policy registrations_staff_write
on public.event_registrations
for all
using (public.is_staff())
with check (public.is_staff());

-- Permet au staff de gérer les certificats depuis l'administration.
create policy certificates_staff_write
on public.certificates
for all
using (public.is_staff())
with check (public.is_staff());

-- Journalisation minimale des actions d'administration.
create or replace function public.admin_log(
  p_action text,
  p_entity_type text,
  p_entity_id uuid default null,
  p_metadata jsonb default '{}'::jsonb
) returns void
language plpgsql
security definer
set search_path=public
as $$
begin
  if not public.is_staff() then
    raise exception 'FORBIDDEN';
  end if;
  insert into public.audit_logs(actor_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), p_action, p_entity_type, p_entity_id, coalesce(p_metadata, '{}'::jsonb));
end
$$;
