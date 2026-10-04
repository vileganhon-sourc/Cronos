-- =========================================================================
-- MIGRATION: AJUSTE DO ONBOARDING DO MÉTODO DO CICLO CONTÍNUO
-- =========================================================================
-- 1. Atualiza a trigger de novo usuário para criar o Ciclo 1 como
--    "Ciclo 1: Ciclo Contínuo Inicial" SEM matérias fake pré-injetadas,
--    permitindo que o abençoado escolha suas 3 matérias iniciais e 5
--    cadernos sequenciais do seu edital.
-- =========================================================================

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

  -- 1. Cria o perfil do usuário
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    v_role
  )
  on conflict (id) do nothing;

  -- 2. Cria as configurações do ciclo
  insert into public.user_cycle_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  -- 3. Cria o Ciclo 1 limpo para o Método do Ciclo Contínuo
  if not exists (select 1 from public.study_cycles where user_id = new.id and cycle_number = 1) then
    insert into public.study_cycles (id, user_id, cycle_number, name, description, is_unlocked, is_completed)
    values (
      gen_random_uuid(),
      new.id,
      1,
      'Ciclo 1: Ciclo Contínuo Inicial',
      'Ciclo de largada com 3 disciplinas prioritárias e 5 cadernos sequenciais cada.',
      true,
      false
    );
  end if;

  return new;
end;
$$;

revoke execute on function public.handle_new_user_onboarding() from public, anon, authenticated;

-- Garante que a trigger esteja ativa
drop trigger if exists on_auth_user_created_onboarding on auth.users;
create trigger on_auth_user_created_onboarding
  after insert on auth.users
  for each row execute procedure public.handle_new_user_onboarding();
