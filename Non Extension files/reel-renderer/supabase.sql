create table if not exists public.reel_render_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  publication text not null,
  status text not null check (status in ('queued', 'processing', 'completed', 'failed')),
  payload jsonb not null,
  output_url text,
  error text,
  render_service text not null default 'render',
  render_version text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.reel_render_jobs enable row level security;

revoke all on table public.reel_render_jobs from anon, authenticated;

create or replace function public.set_updated_at_reel_render_jobs()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_reel_render_jobs_updated_at on public.reel_render_jobs;
create trigger trg_reel_render_jobs_updated_at
before update on public.reel_render_jobs
for each row
execute function public.set_updated_at_reel_render_jobs();
