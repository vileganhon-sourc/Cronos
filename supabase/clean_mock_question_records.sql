-- =========================================================================
-- LIMPEZA DEFINITIVA: REGISTROS MOCK DE QUESTÕES NO SUPABASE
-- =========================================================================
-- Remove definitivamente os dois registros de teste iniciais (LP e DC)
-- que foram migrados durante o primeiro setup e ficavam reaparecendo.
-- =========================================================================

delete from public.question_records
where notes ilike '%Bateria inicial de questões%'
   or notes ilike '%Princípios fundamentais da CF/88%'
   or subject_name ilike '%CA01 - LP - Interpretação e Compreensão de Textos%'
   or notebook_name ilike '%CA01 - DC - Teoria da Constituição%';
