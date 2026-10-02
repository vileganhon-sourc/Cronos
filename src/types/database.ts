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

export interface EvolutionNotification {
  id: string;
  type: 'quinzenal_cadernos' | 'mensal_materias' | 'fusao_cadernos' | 'reforco_erros';
  title: string;
  message: string;
  reward_text?: string;
  created_at: string;
  read?: boolean;
}

export interface EvolutionState {
  study_start_date: string; // Data de início dos estudos
  unlocked_subjects_count: number; // Inicial 3
  unlocked_notebooks_per_subject: Record<string, number>; // Inicial 5 por matéria
  last_biweekly_check?: string;
  last_monthly_check?: string;
  notifications: EvolutionNotification[];
}
