create extension if not exists "uuid-ossp";

create table if not exists public.users (
  id uuid primary key default uuid_generate_v4(),
  full_name text not null,
  email text unique not null,
  role text default 'student',
  created_at timestamp with time zone default now()
);

create table if not exists public.face_embeddings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  embedding float8[] not null,
  image_url text,
  created_at timestamp with time zone default now()
);

create table if not exists public.verification_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id),
  match_confidence float8,
  match_status text not null,
  attempted_at timestamp with time zone default now()
);

create table if not exists public.attendance_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  attendance_date date not null default current_date,
  check_in_at timestamp with time zone default now(),
  check_out_at timestamp with time zone,
  status text not null default 'checked_in'
);

alter table public.users enable row level security;
alter table public.face_embeddings enable row level security;
alter table public.verification_logs enable row level security;
alter table public.attendance_logs enable row level security;

create policy "service role full access users"
on public.users
for all
to service_role
using (true)
with check (true);

create policy "service role full access face embeddings"
on public.face_embeddings
for all
to service_role
using (true)
with check (true);

create policy "service role full access verification logs"
on public.verification_logs
for all
to service_role
using (true)
with check (true);

create policy "service role full access attendance logs"
on public.attendance_logs
for all
to service_role
using (true)
with check (true);

revoke all on public.users from anon, authenticated;
revoke all on public.face_embeddings from anon, authenticated;
revoke all on public.verification_logs from anon, authenticated;
revoke all on public.attendance_logs from anon, authenticated;

insert into storage.buckets (id, name, public)
values ('face-images', 'face-images', false)
on conflict (id) do nothing;
