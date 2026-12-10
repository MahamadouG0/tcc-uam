create or replace function public.verify_certificate(p_certificate_number text)
returns table(
  certificate_number text,
  title text,
  issued_at timestamptz,
  status text,
  member_public_id text,
  display_name text
)
language sql
security definer
set search_path=public
as $$
  select
    c.certificate_number,
    c.title,
    c.issued_at,
    c.status,
    p.public_id,
    p.display_name
  from public.certificates c
  join public.profiles p on p.id = c.user_id
  where upper(trim(c.certificate_number)) = upper(trim(p_certificate_number))
  limit 1;
$$;

revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;
