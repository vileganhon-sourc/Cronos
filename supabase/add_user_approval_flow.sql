-- =========================================================================
-- CONTROLE DE ACESSO: APROVAÇÃO OBRIGATÓRIA DE NOVOS USUÁRIOS PELO ADMIN
-- =========================================================================
-- Novos usuários que criarem conta ficam com status PENDENTE (is_approved = false).
-- Somente o Administrador pode autorizar o acesso à plataforma.
-- O primeiro usuário registrado (Admin) já nasce automaticamente aprovado.
-- =========================================================================

-- 1. Adiciona a coluna is_approved na tabela de perfis
alter table public.profiles 
add column if not exists is_approved boolean not null default false;

-- 2. Garante que os administradores existentes fiquem com is_approved = true
update public.profiles 
set is_approved = true 
where role = 'admin';

-- 3. Atualiza a função de onboarding para novos usuários
create or replace function public.handle_new_user_onboarding()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_approved boolean;
  v_has_admin boolean;
  v_cycle_id uuid;
begin
  -- Verifica se já existe algum admin cadastrado no sistema
  select exists(select 1 from public.profiles where role = 'admin') into v_has_admin;
  
  if not v_has_admin then
    v_role := 'admin';
    v_approved := true; -- Primeiro usuário (Admin) é aprovado de imediato
  else
    v_role := 'user';
    v_approved := false; -- Novos concurseiros requerem autorização prévia do Admin
  end if;

  -- A. Cria o perfil do usuário com status de aprovação
  insert into public.profiles (id, email, full_name, role, is_approved)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    v_role,
    v_approved
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(excluded.full_name, public.profiles.full_name);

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
      'Resolução massiva de cadernos estruturantes (Língua Portuguesa, Direito Administrativo, Constitucional, Penal e Raciocínio Lógico).',
      true,
      false
    )
    returning id into v_cycle_id;

    -- D. Disciplinas do Ciclo 1 (com Direito Administrativo)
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

-- Revoga execução pública por conformidade com o Security Advisor
revoke execute on function public.handle_new_user_onboarding() from public, anon, authenticated;

-- 4. Proteção contra auto-aprovação de usuários comuns
-- Garante que somente administradores possam alterar is_approved e role
create or replace function public.check_profile_update()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if not public.is_admin() then
    -- Usuários comuns não podem alterar o próprio status de aprovação nem o seu cargo
    new.role := old.role;
    new.is_approved := old.is_approved;
  end if;
  return new;
end;
$$;

revoke execute on function public.check_profile_update() from public, anon, authenticated;

drop trigger if exists trg_check_profile_update on public.profiles;
create trigger trg_check_profile_update
  before update on public.profiles
  for each row execute procedure public.check_profile_update();
