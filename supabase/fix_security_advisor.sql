-- =========================================================================
-- SCRIPT DE CORREÇÃO: SUPABASE SECURITY ADVISOR (CRONOS)
-- =========================================================================
-- Este script corrige os 6 avisos relatados no painel de segurança do Supabase:
-- 1 e 2: "Function Search Path Mutable" (define search_path = public)
-- 3 e 4: "Public Can Execute SECURITY DEFINER Function" (revoga execução de public/anon)
-- 5 e 6: "Signed-In Users Can Execute SECURITY DEFINER Function" (revoga de authenticated)
-- 
-- Ambas as funções são funções de trigger chamadas exclusivamente pelo banco
-- de dados e não devem ser invocadas diretamente pela API pública.
-- =========================================================================

-- 1. Correção para public.handle_new_user_cycle_settings()
create or replace function public.handle_new_user_cycle_settings()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_cycle_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

-- Revoga privilégio de execução direta via API REST/GraphQL/RPC
revoke execute on function public.handle_new_user_cycle_settings() from public, anon, authenticated;


-- 2. Correção para public.handle_study_session_inserted()
create or replace function public.handle_study_session_inserted()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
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
$$;

-- Revoga privilégio de execução direta via API REST/GraphQL/RPC
revoke execute on function public.handle_study_session_inserted() from public, anon, authenticated;
