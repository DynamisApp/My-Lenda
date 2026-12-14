-- Execute no SQL Editor do Supabase somente após criar o projeto.
-- Dados pessoais isolados por auth.uid(); arquivos em bucket privado.
create extension if not exists pgcrypto;

create table if not exists public.health_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_at date not null default current_date,
  weight_kg numeric(5,2),
  waist_cm numeric(5,2),
  sleep_hours numeric(4,2),
  mood text,
  created_at timestamptz not null default now()
);

create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_date date not null default current_date,
  workout_name text not null,
  duration_minutes integer,
  completed boolean not null default false,
  perceived_effort integer check (perceived_effort between 1 and 10),
  pain_or_symptoms text,
  created_at timestamptz not null default now()
);

create table if not exists public.feedback_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null default current_date,
  sleep_quality integer check (sleep_quality between 1 and 5),
  energy_level integer check (energy_level between 1 and 5),
  stress_level integer check (stress_level between 1 and 5),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.exam_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exam_date date,
  exam_type text not null,
  storage_path text not null,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.health_metrics enable row level security;
alter table public.workout_logs enable row level security;
alter table public.feedback_entries enable row level security;
alter table public.exam_records enable row level security;

create policy "own health metrics only" on public.health_metrics for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own workout logs only" on public.workout_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own feedback only" on public.feedback_entries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own exam records only" on public.exam_records for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Crie manualmente um bucket chamado 'private-exams' com Public desativado.
-- Policies do Storage: limitar SELECT/INSERT/UPDATE/DELETE ao primeiro diretório = auth.uid().
create policy "read own exam files" on storage.objects for select to authenticated
using (bucket_id = 'private-exams' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "upload own exam files" on storage.objects for insert to authenticated
with check (bucket_id = 'private-exams' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "update own exam files" on storage.objects for update to authenticated
using (bucket_id = 'private-exams' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'private-exams' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own exam files" on storage.objects for delete to authenticated
using (bucket_id = 'private-exams' and (storage.foldername(name))[1] = auth.uid()::text);
