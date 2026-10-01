-- =========================================================================
-- CARGA DE DADOS: DIREITO ADMINISTRATIVO (DA) NO SUPABASE
-- =========================================================================
-- 1. Insere Direito Administrativo (DA) com 60 min (4 blocos de 15 min)
--    no Ciclo 1 de todos os usuários já existentes no sistema.
-- 2. Atualiza a trigger de novos usuários para incluir DA no Ciclo 1.
-- =========================================================================

-- 1. Inserção no Ciclo 1 para usuários já existentes
insert into public.cycle_subjects (user_id, cycle_id, name, subject_group, color, allocated_minutes, studied_minutes, display_order)
select 
  c.user_id,
  c.id,
  'Direito Administrativo (DA)',
  'Jurídico Administrativo',
  '#F97316',
  60,
  0,
  coalesce((select max(display_order) from public.cycle_subjects cs where cs.cycle_id = c.id), 0) + 1
from public.study_cycles c
where c.cycle_number = 1
  and not exists (
    select 1 from public.cycle_subjects cs
    where cs.cycle_id = c.id 
      and (cs.name ilike '%Direito Administrativo%' or cs.name ilike '%(DA)%')
  );

-- 2. Atualização da função de onboarding para novos usuários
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
      'Resolução massiva de cadernos estruturantes (Língua Portuguesa, Direito Administrativo, Constitucional, Penal e Raciocínio Lógico).',
      true,
      false
    )
    returning id into v_cycle_id;

    -- D. Disciplinas do Ciclo 1 (com Direito Administrativo - 60 min)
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

-- Revoga privilégios públicos para conformidade com o Security Advisor
revoke execute on function public.handle_new_user_onboarding() from public, anon, authenticated;
