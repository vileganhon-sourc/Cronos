-- =========================================================================
-- MIGRATION: CRIAÇÃO DA TABELA DE CONTROLE DE APRENDIZADO (TEC CONCURSOS)
-- =========================================================================
-- Registra a evolução dinâmica de passagens (1ª, 2ª, 3ª... passagens),
-- percentuais de retenção e status pedagógicos por usuário com RLS estrito.
-- =========================================================================

create table if not exists public.learning_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  cycle_number int not null default 1,
  subject_code text not null,
  subject_name text not null,
  notebook_id text not null,
  notebook_name text not null,
  pass_number int not null default 1,
  accuracy_percentage numeric(5,2) not null check (accuracy_percentage >= 0 and accuracy_percentage <= 100),
  feedback_message text,
  status_at_time text not null default 'em_estudo',
  notes text,
  created_at timestamptz default now() not null
);

-- Índices de Alta Performance
create index if not exists idx_learning_records_user on public.learning_records(user_id, created_at desc);
create index if not exists idx_learning_records_subject on public.learning_records(user_id, subject_code);
create index if not exists idx_learning_records_notebook on public.learning_records(user_id, notebook_id);

-- Ativação de Row Level Security (RLS)
alter table public.learning_records enable row level security;

-- Política de Acesso Estrito por Usuário
drop policy if exists "Usuarios gerenciam proprios registros de aprendizado" on public.learning_records;
create policy "Usuarios gerenciam proprios registros de aprendizado" on public.learning_records
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
