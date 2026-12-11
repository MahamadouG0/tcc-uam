-- Distribution email des notifications TCC-UAM.
create table if not exists public.email_deliveries (
  id uuid primary key default gen_random_uuid(),
  notification_id uuid not null references public.notifications(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check(status in ('pending','sending','sent','failed')),
  attempts integer not null default 0,
  provider_message_id text,
  error_message text,
  created_at timestamptz not null default now(),
  last_attempt_at timestamptz,
  sent_at timestamptz,
  unique(notification_id)
);

create index if not exists idx_email_deliveries_status_created
on public.email_deliveries(status, created_at asc);

create index if not exists idx_email_deliveries_user_created
on public.email_deliveries(user_id, created_at desc);

alter table public.email_deliveries enable row level security;

drop policy if exists email_deliveries_staff_select on public.email_deliveries;
create policy email_deliveries_staff_select
on public.email_deliveries for select using(public.is_staff());

drop policy if exists email_deliveries_staff_update on public.email_deliveries;
create policy email_deliveries_staff_update
on public.email_deliveries for update using(public.is_staff()) with check(public.is_staff());

create or replace function public.queue_notification_email()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
begin
  insert into public.email_deliveries(notification_id,user_id)
  values(new.id,new.user_id)
  on conflict(notification_id) do nothing;
  return new;
end;
$$;

drop trigger if exists trg_queue_notification_email on public.notifications;
create trigger trg_queue_notification_email
after insert on public.notifications
for each row execute function public.queue_notification_email();

comment on table public.email_deliveries is 'File d’attente et journal de livraison email des notifications TCC-UAM.';
