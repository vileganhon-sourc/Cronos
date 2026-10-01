-- =========================================================================
-- CRONOS - MIGRAÇÃO AUTH, PERFIS RBAC (USER / ADMIN) E SEMENTE INICIAL
-- =========================================================================

-- 1. Tabela de Perfis de Usuário (public.profiles)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  avatar_url text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 2. Tabela de Registros de Questões Resolvidas (public.question_records)
create table if not exists public.question_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  cycle_number int not null default 1,
  subject_id text not null,
  subject_code text not null,
  subject_name text not null,
  notebook_id text,
  notebook_name text,
  solved int not null check (solved >= 0),
  correct int not null check (correct >= 0 and correct <= solved),
  notes text,
  created_at timestamptz default now() not null
);

-- Índices de Alta Performance
create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_question_records_user on public.question_records(user_id, created_at desc);
create index if not exists idx_question_records_subject on public.question_records(user_id, subject_code);

-- Habilitar RLS
alter table public.profiles enable row level security;
alter table public.question_records enable row level security;

-- 3. Função auxiliar para checagem de Admin (security invoker para atender ao Security Advisor)
create or replace function public.is_admin()
returns boolean
language sql
security invoker
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- 4. Políticas RLS de Perfis
drop policy if exists "Perfis visiveis por autenticados" on public.profiles;
create policy "Perfis visiveis por autenticados" on public.profiles
  for select using (auth.role() = 'authenticated');

drop policy if exists "Usuarios atualizam proprio perfil" on public.profiles;
create policy "Usuarios atualizam proprio perfil" on public.profiles
  for update using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Admins gerenciam todos os perfis" on public.profiles;
create policy "Admins gerenciam todos os perfis" on public.profiles
  for all using (public.is_admin());

-- 5. Políticas RLS de Questões
drop policy if exists "Usuarios gerenciam proprias questoes" on public.question_records;
create policy "Usuarios gerenciam proprias questoes" on public.question_records
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 6. Trigger Inteligente de Onboarding ao Criar Usuário (auth.users)
-- Regra de Admin: O primeiro usuário registrado no sistema torna-se 'admin' automaticamente!
-- Usuários subsequentes tornam-se 'user'. O admin pode promover outros a qualquer momento.
create or replace function public.handle_new_user_onboarding()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_has_admin boolean;
  v_cycle_id uuid;
begin
  -- Verifica se já existe algum admin cadastrado no sistema
  select exists(select 1 from public.profiles where role = 'admin') into v_has_admin;
  
  if not v_has_admin then
    v_role := 'admin';
  else
    v_role := 'user';
  end if;

  -- A. Cria o perfil do usuário
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    v_role
  )
  on conflict (id) do nothing;

  -- B. Cria as configurações do ciclo
  insert into public.user_cycle_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  -- C. Cria o Ciclo 1 padrão se o usuário não possuir ciclos
  if not exists (select 1 from public.study_cycles where user_id = new.id and cycle_number = 1) then
    insert into public.study_cycles (id, user_id, cycle_number, name, description, is_unlocked, is_completed)
    values (
      gen_random_uuid(),
      new.id,
      1,
      'Ciclo 1: Base Essencial de Cadernos',
      'Resolução massiva de cadernos estruturantes (Língua Portuguesa, Constitucional, Penal e Raciocínio Lógico).',
      true,
      false
    )
    returning id into v_cycle_id;

    -- D. Disciplinas do Ciclo 1
    insert into public.cycle_subjects (user_id, cycle_id, name, subject_group, color, allocated_minutes, studied_minutes, display_order)
    values
      (new.id, v_cycle_id, 'Língua Portuguesa (LP)', 'Linguagem', '#8B5CF6', 60, 0, 1),
      (new.id, v_cycle_id, 'Direito Administrativo (DA)', 'Jurídico Administrativo', '#F97316', 60, 0, 2),
      (new.id, v_cycle_id, 'Direito Constitucional (DC)', 'Jurídico Constitucional', '#10B981', 60, 0, 3),
      (new.id, v_cycle_id, 'Direito Penal (DP)', 'Jurídico Substantivo', '#F43F5E', 60, 0, 4),
      (new.id, v_cycle_id, 'Raciocínio Lógico (RL)', 'Exatas / Lógica', '#06B6D4', 45, 0, 5);

    -- E. Ciclo 2 bloqueado
    insert into public.study_cycles (id, user_id, cycle_number, name, description, is_unlocked, is_completed)
    values (
      gen_random_uuid(),
      new.id,
      2,
      'Ciclo 2: Cadernos Processuais & Militar',
      'Cadernos de Processo Penal, Direito Penal Militar, Processo Penal Militar e Informática.',
      false,
      false
    );
  end if;

  return new;
end;
$$;

-- Revoga execução pública da função de trigger (segurança Supabase)
revoke execute on function public.handle_new_user_onboarding() from public, anon, authenticated;

-- Ativa o trigger no auth.users
drop trigger if exists on_auth_user_created_onboarding on auth.users;
create trigger on_auth_user_created_onboarding
  after insert on auth.users
  for each row execute procedure public.handle_new_user_onboarding();
