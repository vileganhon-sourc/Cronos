-- =========================================================================
-- CRONOS - ATUALIZAÇÃO DE PERSISTÊNCIA E SINCRONIZAÇÃO EM NUVEM
-- =========================================================================

-- 1. Garante colunas auxiliares opcionais na tabela cycle_subjects (se não existirem)
alter table public.cycle_subjects add column if not exists assigned_notebooks text[];
alter table public.cycle_subjects add column if not exists code text;

-- 2. Índices de performance para sincronização rápida entre dispositivos
create index if not exists idx_cycle_subjects_user_cycle on public.cycle_subjects(user_id, cycle_id);
create index if not exists idx_study_sessions_user_subject on public.study_sessions(user_id, subject_id);
