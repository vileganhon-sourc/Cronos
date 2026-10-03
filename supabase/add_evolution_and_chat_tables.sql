-- =========================================================================
-- MIGRATION: CRIAÇÃO DAS TABELAS DE EVOLUÇÃO METODOLÓGICA E DIÁLOGO DO MENTOR
-- =========================================================================
-- 1. public.user_evolution_state:
--    Persistência do estado metodológico do aluno (fases por matéria,
--    cotas de cadernos desbloqueados de 5 a 30, vagas de matérias ativas
--    de 3 a 6, marcos temporais de 7, 15 e 30 dias e notificações).
--
-- 2. public.subject_chat_messages:
--    Histórico de diálogo conversacional com o Mentor Cronos por matéria,
--    instruções de agrupamento no TEC e diário de anotações do aluno.
-- =========================================================================

-- 1. TABELA DE ESTADO DE EVOLUÇÃO DO USUÁRIO
create table if not exists public.user_evolution_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  study_start_date timestamptz not null default now(),
  unlocked_subjects_count int not null default 3 check (unlocked_subjects_count between 3 and 6),
  unlocked_notebooks_per_subject jsonb not null default '{}'::jsonb,
  subject_phases jsonb not null default '{}'::jsonb,
  last_initial_check timestamptz,
  last_biweekly_check timestamptz,
  last_monthly_check timestamptz,
  notifications jsonb not null default '[]'::jsonb,
  study_mode text default 'evolucao' check (study_mode in ('evolucao', 'pos_edital')),
  exam_date timestamptz,
  exam_target_name text default 'Concurso Alvo',
  daily_questions_goal int default 60,
  updated_at timestamptz not null default now()
);

-- Índices de Alta Performance
create index if not exists idx_user_evolution_state_user on public.user_evolution_state(user_id);

-- Ativação de Row Level Security (RLS)
alter table public.user_evolution_state enable row level security;

-- Políticas de Acesso Estrito por Usuário
drop policy if exists "Usuarios gerenciam seu proprio estado de evolucao" on public.user_evolution_state;
create policy "Usuarios gerenciam seu proprio estado de evolucao" on public.user_evolution_state
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);


-- 2. TABELA DE MENSAGENS E DIÁLOGO DO MENTOR POR MATÉRIA
create table if not exists public.subject_chat_messages (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  subject_code text not null,
  sender text not null check (sender in ('mentor', 'aluno')),
  sender_name text not null default 'Mentor Cronos',
  message text not null,
  type text default 'chat_geral',
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Índices de Alta Performance para listagem e ordenação cronológica
create index if not exists idx_subject_chat_messages_user on public.subject_chat_messages(user_id, created_at asc);
create index if not exists idx_subject_chat_messages_user_subject on public.subject_chat_messages(user_id, subject_code, created_at asc);

-- Ativação de Row Level Security (RLS)
alter table public.subject_chat_messages enable row level security;

-- Políticas de Acesso Estrito por Usuário
drop policy if exists "Usuarios gerenciam suas proprias mensagens de chat" on public.subject_chat_messages;
create policy "Usuarios gerenciam suas proprias mensagens de chat" on public.subject_chat_messages
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
