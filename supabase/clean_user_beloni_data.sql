-- =========================================================================
-- SCRIPT DE LIMPEZA DEFINITIVA: DADOS DO USUÁRIO BELONI (ZERO LEAK)
-- =========================================================================
-- Executa a esterilização completa de quaisquer sessões, tempos de estudo
-- ou registros de questões que possam ter sido herdados indevidamente
-- do administrador (vileganhon@gmail.com) no primeiro acesso.
-- =========================================================================

do $$
declare
  v_beloni_id uuid;
begin
  -- 1. Localiza o UUID do usuário beloniaraujo@gmail.com
  select id into v_beloni_id 
  from auth.users 
  where email ilike 'beloniaraujo@gmail.com';

  if v_beloni_id is null then
    -- Tenta localizar pelo perfil caso auth.users esteja inacessível diretamente
    select id into v_beloni_id from public.profiles where email ilike 'beloniaraujo@gmail.com';
  end if;

  if v_beloni_id is not null then
    -- 2. Limpa todas as sessões de estudo registradas para este usuário
    delete from public.study_sessions where user_id = v_beloni_id;

    -- 3. Limpa todos os registros de questões e aprendizado TEC
    delete from public.question_records where user_id = v_beloni_id;

    -- 4. Limpa tabela learning_records se existir
    if exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'learning_records') then
      execute 'delete from public.learning_records where user_id = $1' using v_beloni_id;
    end if;

    -- 5. Zera completamente os minutos estudados, contadores e progresso em cycle_subjects
    update public.cycle_subjects 
    set studied_minutes = 0,
        questions_solved = 0,
        questions_correct = 0,
        notes = case 
          when notes is not null and notes != '' and notes like '{%' then 
            (notes::jsonb || '{"assigned_notebooks": []}'::jsonb)::text
          else notes 
        end
    where user_id = v_beloni_id;

    -- 5.1 Se a coluna assigned_notebooks existir fisicamente na tabela, zera também
    if exists (
      select 1 from information_schema.columns 
      where table_schema = 'public' and table_name = 'cycle_subjects' and column_name = 'assigned_notebooks'
    ) then
      execute 'update public.cycle_subjects set assigned_notebooks = ''{}'' where user_id = $1' using v_beloni_id;
    end if;

    -- 6. Zera qualquer progresso nos cadernos do usuário (se a tabela existir)
    if exists (
      select 1 from information_schema.tables 
      where table_schema = 'public' and table_name = 'cycle_notebooks'
    ) then
      execute 'update public.cycle_notebooks set questions_solved = 0, questions_correct = 0, is_completed = false where user_id = $1' using v_beloni_id;
    end if;

    -- 7. Reseta o ponteiro do ciclo do usuário para o início (primeira matéria do ciclo)
    if exists (
      select 1 from information_schema.tables 
      where table_schema = 'public' and table_name = 'user_cycle_settings'
    ) then
      update public.user_cycle_settings
      set current_subject_pointer_id = (
            select id from public.cycle_subjects 
            where user_id = v_beloni_id 
            order by display_order asc limit 1
          ),
          updated_at = now()
      where user_id = v_beloni_id;
    end if;

    raise notice 'Usuário beloniaraujo@gmail.com (UUID: %) esterilizado com sucesso!', v_beloni_id;
  else
    raise notice 'Usuário beloniaraujo@gmail.com não foi localizado no banco.';
  end if;
end $$;
