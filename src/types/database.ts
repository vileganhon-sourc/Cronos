export interface UserProfile {
  id: string;
  email: string;
  full_name?: string | null;
  role: 'user' | 'admin';
  is_approved: boolean;
  avatar_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudyCycle {
  id: string;
  user_id: string;
  cycle_number: number;
  name: string;
  description?: string | null;
  is_unlocked: boolean;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface CycleSubject {
  id: string;
  code?: string;
  user_id: string;
  cycle_id: string;
  name: string;
  subject_group: string;
  color: string;
  allocated_minutes: number;
  studied_minutes: number;
  display_order: number;
  notes?: string | null;
  questions_solved: number;
  questions_correct: number;
  created_at: string;
  blocks?: number;
  block_minutes?: number;
  assigned_notebooks?: string[];
  selected_notebook_ids?: string[];
  is_revision?: boolean;
}

export interface StudySession {
  id: string;
  user_id: string;
  cycle_id: string;
  subject_id: string;
  duration_seconds: number;
  blocks_count: number;
  mode: 'countdown' | 'stopwatch';
  questions_solved?: number;
  questions_correct?: number;
  notes?: string | null;
  completed_at: string;
}

export interface UserCycleSettings {
  user_id: string;
  active_cycle_id?: string | null;
  current_subject_pointer_id?: string | null;
  block_duration_minutes: number;
  hide_completed_subjects: boolean;
  sound_enabled: boolean;
  updated_at: string;
}

export interface CycleNotebook {
  id: string;
  user_id?: string;
  subject_code: string; // 'LP', 'DA', 'DC', 'DP', 'RL', 'DPP', 'DPM', 'DPPM', 'IN'
  name: string;
  topics: string;
  questions_count: number;
  questions_solved?: number;
  questions_correct?: number;
  display_order: number;
  is_completed?: boolean;
  created_at?: string;
}

export type StudyMode = 'pos_edital' | 'evolucao';

export type NotebookLearningStatus =
  | 'novo'
  | 'em_estudo'
  | 'refazer_erros'
  | 'stand_by'
  | 'agrupado'
  | 'concluido';

export interface NotebookPassHistoryItem {
  pass_number: number;
  accuracy: number;
  date: string;
  stage_label: string;
  feedback?: string;
}

export interface LearningRecord {
  id: string;
  user_id?: string;
  cycle_number?: number;
  subject_code: string;
  subject_name: string;
  notebook_id: string;
  notebook_name: string;
  pass_number: number; // 1 = 1ª Passagem, 2 = 2ª Passagem, etc.
  accuracy_percentage: number; // Percentual extraído do TEC Concursos (ex: 85.5)
  previous_accuracy?: number;
  feedback_message: string;
  status_at_time: NotebookLearningStatus;
  notes?: string;
  created_at: string;
}

export type SubjectMethodPhase = 'bereano' | 'discipulo' | 'obreiro_aprovado' | 'apologista';

export interface SubjectChatMessage {
  id: string;
  user_id?: string;
  subject_code: string;
  sender: 'mentor' | 'aluno';
  sender_name: string;
  message: string;
  type?: 'feedback_lancamento' | 'auditoria' | 'mudanca_fase' | 'acao_tec' | 'nota_estudo' | 'chat_geral';
  metadata?: {
    notebook_id?: string;
    notebook_name?: string;
    accuracy?: number;
    pass_number?: number;
    previous_phase?: SubjectMethodPhase;
    new_phase?: SubjectMethodPhase;
    tec_action_required?: boolean;
    tec_action_completed?: boolean;
    merged_notebooks?: string[];
    grouped_code?: string;
  };
  created_at: string;
}

export interface EvolutionNotification {
  id: string;
  type: 'inicial_7d' | 'quinzenal_cadernos' | 'mensal_materias' | 'fusao_cadernos' | 'reforco_erros' | 'fase_metodologica';
  title: string;
  message: string;
  reward_text?: string;
  created_at: string;
  read?: boolean;
}

export interface EvolutionState {
  study_start_date: string; // Data de início dos estudos
  unlocked_subjects_count: number; // Inicial 3 (expansível até 6 conforme metas)
  unlocked_notebooks_per_subject: Record<string, number>; // Inicial 5 por matéria (teto 30)
  subject_phases: Record<string, SubjectMethodPhase>; // Fase metodológica por matéria ('bereano' | 'discipulo' | 'obreiro_aprovado' | 'apologista')
  last_initial_check?: string; // Marco 7 dias
  last_biweekly_check?: string; // Marco Quinzenal (15 dias)
  last_monthly_check?: string; // Marco Mensal (30 dias)
  notifications: EvolutionNotification[];
  // Campos de Reta Final (Modo Pós-Edital)
  study_mode?: StudyMode; // 'evolucao' | 'pos_edital'
  exam_date?: string | null; // Data do concurso (ISO string ou YYYY-MM-DD)
  exam_target_name?: string; // Nome do concurso/cargo (ex: 'PC-SP Escrivão')
  daily_questions_goal?: number; // Meta diária de questões (padrão 60)
}


