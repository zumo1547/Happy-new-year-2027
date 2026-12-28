-- Private greeting storage. Run this once in the Supabase SQL Editor.
create table if not exists public.greetings (
  token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
  open_at timestamptz not null,
  reveal_style text not null check (reveal_style in ('puzzle', 'curtain', 'glow')),
  encrypted_payload text not null,
  image_path text,
  created_at timestamptz not null default now(),
  check (image_path is null or image_path ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$')
);

alter table public.greetings enable row level security;
revoke all on public.greetings from anon, authenticated;
grant select, insert on public.greetings to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('greeting-photos', 'greeting-photos', false, 4194304, array['application/octet-stream'])
on conflict (id) do update set public = false, file_size_limit = 4194304, allowed_mime_types = array['application/octet-stream'];

create table if not exists public.greeting_create_limits (
  client_hash text not null check (client_hash ~ '^[0-9a-f]{64}$'),
  window_start timestamptz not null,
  create_count integer not null check (create_count > 0),
  primary key (client_hash, window_start)
);
alter table public.greeting_create_limits enable row level security;
alter table public.greeting_create_limits add column if not exists last_request_at timestamptz;
revoke all on public.greeting_create_limits from anon, authenticated;
grant select, insert, update, delete on public.greeting_create_limits to service_role;

create or replace function public.consume_greeting_create_limit(p_client_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  was_allowed boolean := false;
  current_window timestamptz := date_trunc('hour', now());
begin
  delete from public.greeting_create_limits where window_start < current_window - interval '24 hours';
  insert into public.greeting_create_limits as limits (client_hash, window_start, create_count, last_request_at)
  values (p_client_hash, current_window, 1, now())
  on conflict (client_hash, window_start)
  do update set create_count = limits.create_count + 1, last_request_at = now()
  where coalesce(limits.last_request_at, '-infinity'::timestamptz) <= now() - interval '10 seconds'
  returning true into was_allowed;
  return was_allowed;
end;
$$;
revoke all on function public.consume_greeting_create_limit(text) from public, anon, authenticated;
grant execute on function public.consume_greeting_create_limit(text) to service_role;
