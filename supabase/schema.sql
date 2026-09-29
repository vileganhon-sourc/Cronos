-- ============================================================
-- CRONOS - SISTEMA DE CICLOS DE ESTUDO CONTÍNUO
-- SCHEMA DDL, RLS, TRIGGERS & PROCEDURES
-- ============================================================

-- 1. Ciclos de Estudo
create table if not exists public.study_cycles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  cycle_number int not null,
  name text not null,
  description text,
  is_unlocked boolean default false not null,
  is_completed boolean default false not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique (user_id, cycle_number)
);

-- 2. Disciplinas do Ciclo (Tempo em múltiplos de 15 minutos)
create table if not exists public.cycle_subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  cycle_id uuid references public.study_cycles(id) on delete cascade not null,
  name text not null,
  subject_group text not null,
  color text default '#8B5CF6' not null,
  allocated_minutes int not null check (allocated_minutes > 0 and allocated_minutes % 15 = 0),
  studied_minutes int default 0 not null check (studied_minutes >= 0),
  display_order int not null,
  notes text,
  questions_solved int default 0 not null check (questions_solved >= 0),
  questions_correct int default 0 not null check (questions_correct >= 0 and questions_correct <= questions_solved),
  created_at timestamptz default now() not null,
  unique (cycle_id, display_order)
);

-- 3. Histórico de Sessões Líquidas (Cronômetro / Blocos de 15 min)
create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  cycle_id uuid references public.study_cycles(id) on delete cascade not null,
  subject_id uuid references public.cycle_subjects(id) on delete cascade not null,
  duration_seconds int not null check (duration_seconds >= 0),
  blocks_count int not null default 1 check (blocks_count >= 0),
  mode text check (mode in ('countdown', 'stopwatch')) default 'countdown',
  questions_solved int default 0 check (questions_solved >= 0),
  questions_correct int default 0 check (questions_correct >= 0 and questions_correct <= questions_solved),
  notes text,
  completed_at timestamptz default now() not null
);

-- 4. Configurações e Ponteiro do Usuário
create table if not exists public.user_cycle_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  active_cycle_id uuid references public.study_cycles(id) on delete set null,
  current_subject_pointer_id uuid references public.cycle_subjects(id) on delete set null,
  block_duration_minutes int default 15 not null check (block_duration_minutes > 0),
  hide_completed_subjects boolean default true not null,
  sound_enabled boolean default true not null,
  updated_at timestamptz default now() not null
);

-- 5. Cadernos de Questões das Disciplinas
create table if not exists public.cycle_notebooks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  subject_code text not null,
  name text not null,
  topics text not null,
  questions_count int not null default 100 check (questions_count > 0),
  questions_solved int default 0 not null check (questions_solved >= 0),
  questions_correct int default 0 not null check (questions_correct >= 0 and questions_correct <= questions_solved),
  display_order int not null default 1,
  is_completed boolean default false not null,
  created_at timestamptz default now() not null
);

-- Índices de Alta Performance
create index if not exists idx_study_cycles_user on public.study_cycles(user_id, cycle_number);
create index if not exists idx_cycle_subjects_cycle on public.cycle_subjects(cycle_id, display_order);
create index if not exists idx_study_sessions_user_date on public.study_sessions(user_id, completed_at desc);
create index if not exists idx_study_sessions_subject on public.study_sessions(subject_id);

-- Ativação de Row Level Security (RLS)
alter table public.study_cycles enable row level security;
alter table public.cycle_subjects enable row level security;
alter table public.study_sessions enable row level security;
alter table public.user_cycle_settings enable row level security;
alter table public.cycle_notebooks enable row level security;

-- Políticas RLS
drop policy if exists "Users manage own cycles" on public.study_cycles;
create policy "Users manage own cycles" on public.study_cycles
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own subjects" on public.cycle_subjects;
create policy "Users manage own subjects" on public.cycle_subjects
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own sessions" on public.study_sessions;
create policy "Users manage own sessions" on public.study_sessions
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own settings" on public.user_cycle_settings;
create policy "Users manage own settings" on public.user_cycle_settings
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own notebooks" on public.cycle_notebooks;
create policy "Users manage own notebooks" on public.cycle_notebooks
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ============================================================
-- TRIGGERS E FUNÇÕES DE INTEGRIDADE AUTOMÁTICA
-- ============================================================

-- A. Auto-criação de configurações ao registrar novo usuário
create or replace function public.handle_new_user_cycle_settings()
returns trigger as $$
begin
  insert into public.user_cycle_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created_cycle_settings on auth.users;
create trigger on_auth_user_created_cycle_settings
  after insert on auth.users
  for each row execute procedure public.handle_new_user_cycle_settings();

-- B. Sincronização automática de horas e questões em cycle_subjects
create or replace function public.handle_study_session_inserted()
returns trigger as $$
declare
  v_minutes_to_add int;
  v_current_cycle_number int;
begin
  -- Calcula minutos estudados da sessão
  v_minutes_to_add := (new.duration_seconds / 60);

  -- Atualiza o acumulador da disciplina
  update public.cycle_subjects
  set 
    studied_minutes = studied_minutes + v_minutes_to_add,
    questions_solved = questions_solved + coalesce(new.questions_solved, 0),
    questions_correct = questions_correct + coalesce(new.questions_correct, 0)
  where id = new.subject_id;

  -- Verifica se ainda resta alguma matéria com minutos pendentes no ciclo
  perform 1
  from public.cycle_subjects
  where cycle_id = new.cycle_id
    and studied_minutes < allocated_minutes;

  -- Se não encontrou nenhuma pendente, o ciclo foi 100% concluído!
  if not found then
    -- Obtém o cycle_number do ciclo atual
    select cycle_number into v_current_cycle_number
    from public.study_cycles
    where id = new.cycle_id;

    -- Marca o ciclo atual como concluído
    update public.study_cycles
    set is_completed = true, updated_at = now()
    where id = new.cycle_id;

    -- Desbloqueia o próximo ciclo (se existir)
    if v_current_cycle_number is not null then
      update public.study_cycles
      set is_unlocked = true, updated_at = now()
      where user_id = new.user_id
        and cycle_number = v_current_cycle_number + 1;
    end if;
  end if;

  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_study_session_inserted on public.study_sessions;
create trigger on_study_session_inserted
  after insert on public.study_sessions
  for each row execute procedure public.handle_study_session_inserted();
