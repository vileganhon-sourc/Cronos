'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { INITIAL_NOTEBOOKS, NotebookItem } from '@/data/initialNotebooks';
import {
  CycleSubject,
  StudyMode,
  NotebookLearningStatus,
  LearningRecord,
  EvolutionState,
  EvolutionNotification,
  SubjectMethodPhase,
  SubjectChatMessage,
} from '@/types/database';
import { soundEffects } from '@/lib/audio';
import { createClient } from '@/lib/supabase/client';
import { formatMinutesFriendly } from '@/lib/formatTime';

export interface CatalogSubject {
  code: string;
  name: string;
  group: string;
  color: string;
  is_revision?: boolean;
}

export interface CycleSubjectItem {
  id: string;
  code: string;
  name: string;
  group: string;
  color: string;
  blocks: number; // quantidade de blocos inteiros
  block_minutes?: number; // duração de cada bloco em minutos (ex: 15, 20, 25, 30, 45, 50, 60)
  total_minutes?: number; // tempo total alocado em minutos (sempre blocks * block_minutes)
  display_order: number;
  studied_minutes?: number;
  questions_solved?: number;
  questions_correct?: number;
  assigned_notebooks?: string[];
  selected_notebook_ids?: string[];
  is_revision?: boolean;
}

export interface StudyCycleConfig {
  id: string;
  cycle_number: number;
  name: string;
  description: string;
  is_unlocked?: boolean;
  is_completed?: boolean;
  subjects: CycleSubjectItem[];
}

export interface QuestionRecord {
  id: string;
  cycle_number: number;
  subject_id: string;
  subject_code: string;
  subject_name: string;
  notebook_id?: string;
  notebook_name?: string;
  solved: number;
  correct: number;
  notes?: string;
  created_at: string;
}

export interface StudySessionItem {
  id: string;
  user_id?: string;
  cycle_id?: string;
  subject_id: string;
  subject_code?: string;
  duration_seconds: number;
  completed_at: string;
  mode?: string;
  notes?: string | null;
}

export const INITIAL_QUESTION_RECORDS: QuestionRecord[] = [];

export const INITIAL_EVOLUTION_STATE: EvolutionState = {
  study_start_date: new Date().toISOString(),
  unlocked_subjects_count: 3,
  unlocked_notebooks_per_subject: {
    LP: 5,
    DA: 5,
    DC: 5,
    DP: 5,
    RL: 5,
    DPP: 5,
    DPM: 5,
    DPPM: 5,
    IN: 5,
  },
  subject_phases: {
    LP: 'bereano',
    DA: 'bereano',
    DC: 'bereano',
    DP: 'bereano',
    RL: 'bereano',
    DPP: 'bereano',
    DPM: 'bereano',
    DPPM: 'bereano',
    IN: 'bereano',
  },
  notifications: [],
  study_mode: 'evolucao',
  exam_date: null,
  exam_target_name: 'Concurso Alvo',
  daily_questions_goal: 60,
};

export const INITIAL_SUBJECT_MESSAGES: SubjectChatMessage[] = [
  {
    id: 'msg-welcome-geral',
    subject_code: 'TODAS',
    sender: 'mentor',
    sender_name: 'Mentor Cronos',
    message: 'Olá, abençoado! Seja muito bem-vindo ao Cronos no Método do Ciclo Contínuo. Seu foco inicial é cumprir os blocos líquidos no cronômetro e resolver os cadernos sequenciais no TEC Concursos lendo atentamente os comentários das questões para extrair a teoria e calibrar sua retenção.',
    type: 'chat_geral',
    created_at: new Date().toISOString(),
  },
  {
    id: 'msg-welcome-lp',
    subject_code: 'LP',
    sender: 'mentor',
    sender_name: 'Mentor Cronos',
    message: 'Olá, abençoado! Bem-vindo ao estudo de Língua Portuguesa no Método do Ciclo Contínuo. Resolva a bateria sequencial de cadernos no TEC Concursos e lance seu percentual de acerto após cada caderno para mantermos seu alto rendimento!',
    type: 'chat_geral',
    created_at: new Date().toISOString(),
  },
  {
    id: 'msg-welcome-da',
    subject_code: 'DA',
    sender: 'mentor',
    sender_name: 'Mentor Cronos',
    message: 'Olá, abençoado! Bem-vindo a Direito Administrativo no Método do Ciclo Contínuo. Desbrave cada bateria com calma, extraindo a doutrina e a jurisprudência pelos comentários no TEC Concursos. Lance seu percentual após cada caderno!',
    type: 'chat_geral',
    created_at: new Date().toISOString(),
  },
  {
    id: 'msg-welcome-dc',
    subject_code: 'DC',
    sender: 'mentor',
    sender_name: 'Mentor Cronos',
    message: 'Olá, abençoado! Bem-vindo a Direito Constitucional no Método do Ciclo Contínuo. Resolva as questões sequencialmente na ordem dos cadernos e registre seu desempenho para calibrarmos seu avanço!',
    type: 'chat_geral',
    created_at: new Date().toISOString(),
  },
];

export const INITIAL_CATALOG_SUBJECTS: CatalogSubject[] = [
  { code: 'LP', name: 'Língua Portuguesa (LP)', group: 'Linguagem', color: '#8B5CF6' },
  { code: 'DA', name: 'Direito Administrativo (DA)', group: 'Jurídico Administrativo', color: '#F97316' },
  { code: 'DC', name: 'Direito Constitucional (DC)', group: 'Jurídico Constitucional', color: '#10B981' },
  { code: 'DP', name: 'Direito Penal (DP)', group: 'Jurídico Substantivo', color: '#F43F5E' },
  { code: 'RL', name: 'Raciocínio Lógico (RL)', group: 'Exatas / Lógica', color: '#06B6D4' },
  { code: 'DPP', name: 'Direito Processual Penal (DPP)', group: 'Jurídico Processual', color: '#818CF8' },
  { code: 'DPM', name: 'Direito Penal Militar (DPM)', group: 'Jurídico Militar', color: '#F59E0B' },
  { code: 'DPPM', name: 'Direito Processual Penal Militar (DPPM)', group: 'Jurídico Processual Militar', color: '#EF4444' },
  { code: 'IN', name: 'Informática (IN)', group: 'Exatas / Tecnologia', color: '#14B8A6' },
];

export const INITIAL_CYCLES_STATE: StudyCycleConfig[] = [
  {
    id: 'cycle-1',
    cycle_number: 1,
    name: 'Ciclo Contínuo',
    description: 'Resolução sequencial de cadernos no Método do Ciclo Contínuo com 3 disciplinas iniciais prioritárias.',
    is_unlocked: true,
    is_completed: false,
    subjects: [
      {
        id: 'cs-1',
        code: 'LP',
        name: 'Língua Portuguesa (LP)',
        group: 'Linguagem',
        color: '#8B5CF6',
        blocks: 4,
        block_minutes: 15,
        total_minutes: 60,
        studied_minutes: 0,
        questions_solved: 0,
        questions_correct: 0,
        display_order: 1,
        selected_notebook_ids: ['nb-1', 'nb-2', 'nb-3', 'nb-4', 'nb-5'],
        assigned_notebooks: ['CA01', 'CA02', 'CA03', 'CA04'],
      },
      {
        id: 'cs-4',
        code: 'RL',
        name: 'Raciocínio Lógico (RL)',
        group: 'Exatas / Lógica',
        color: '#06B6D4',
        blocks: 4,
        block_minutes: 15,
        total_minutes: 60,
        studied_minutes: 0,
        questions_solved: 0,
        questions_correct: 0,
        display_order: 2,
        selected_notebook_ids: ['nb-185', 'nb-186', 'nb-187', 'nb-188', 'nb-189'],
        assigned_notebooks: ['CA01', 'CA02', 'CA03', 'CA04'],
      },
      {
        id: 'cs-2',
        code: 'DC',
        name: 'Direito Constitucional (DC)',
        group: 'Jurídico Constitucional',
        color: '#10B981',
        blocks: 4,
        block_minutes: 15,
        total_minutes: 60,
        studied_minutes: 0,
        questions_solved: 0,
        questions_correct: 0,
        display_order: 3,
        selected_notebook_ids: ['nb-36', 'nb-37', 'nb-38', 'nb-39', 'nb-40'],
        assigned_notebooks: ['CA01', 'CA02', 'CA03', 'CA04'],
      },
    ],
  },
];

interface StudyContextType {
  catalogSubjects: CatalogSubject[];
  catalogNotebooks: NotebookItem[];
  cycles: StudyCycleConfig[];
  activeStudyCycleNumber: number;
  setActiveStudyCycleNumber: (n: number) => void;
  activeCycle: StudyCycleConfig;
  activeCycleSubjects: CycleSubject[];
  soundEnabled: boolean;
  toggleSound: () => void;
  recordStudyTime: (
    cycleNumber: number,
    subjectId: string,
    minutes: number,
    notebookCode?: string
  ) => void;
  recordQuestions: (
    cycleNumber: number,
    subjectId: string,
    solved: number,
    correct: number,
    notebookId?: string
  ) => void;
  updateNotebookStats: (id: string, solved: number, correct: number) => void;
  getSubjectRetention: (subjectCode: string) => {
    solved: number;
    correct: number;
    totalQuestions: number;
    percentage: number;
  };
  unlockNextCycle: (completedCycleNumber: number) => void;
  assignNotebookToBlock: (
    cycleNumber: number,
    subjectId: string,
    blockIndex: number,
    notebookCode: string
  ) => void;
  getLastStudiedNotebookForSubject: (
    subjectCode: string,
    currentCycleNumber?: number
  ) => string | null;
  getNextNotebookForSubject: (
    subjectCode: string,
    currentCycleNumber?: number
  ) => NotebookItem | null;
  // Gerenciamento do Acervo
  addCatalogSubject: (subject: CatalogSubject) => void;
  updateCatalogSubject: (code: string, data: Partial<CatalogSubject>) => void;
  deleteCatalogSubject: (code: string) => void;
  toggleSubjectRevision: (subjectCode: string) => void;
  addCatalogNotebook: (notebook: Omit<NotebookItem, 'id' | 'display_order'>) => void;
  updateCatalogNotebook: (id: string, data: Partial<NotebookItem>) => void;
  updateNotebookQuestions: (id: string, questionsCount: number) => void;
  deleteCatalogNotebook: (id: string) => void;
  // Gerenciamento de Ciclos
  addSubjectToCycle: (cycleNumber: number, subjectCode: string, blocks?: number) => void;
  removeSubjectFromCycle: (cycleNumber: number, subjectId: string) => void;
  updateCycleSubjectBlocks: (cycleNumber: number, subjectId: string, delta: number) => void;
  updateCycleSubjectTime: (
    cycleNumber: number,
    subjectId: string,
    totalMinutes: number,
    blockMinutes: number
  ) => void;
  reorderCycleSubjects: (cycleNumber: number, fromIndex: number, toIndex: number) => void;
  toggleCycleSubjectNotebook: (
    cycleNumber: number,
    subjectId: string,
    notebookId: string
  ) => void;
  setCycleSubjectNotebooks: (
    cycleNumber: number,
    subjectId: string,
    notebookIds: string[]
  ) => void;
  selectAllCycleSubjectNotebooks: (
    cycleNumber: number,
    subjectId: string,
    selectAll: boolean
  ) => void;
  createCycle: (name: string, description?: string) => void;
  resetStudySessions: (resetQuestions?: boolean) => void;
  resetAllDefaults: () => void;
  questionRecords: QuestionRecord[];
  addQuestionRecord: (record: Omit<QuestionRecord, 'id' | 'created_at'>) => void;
  updateQuestionRecord: (id: string, data: Partial<QuestionRecord>) => void;
  deleteQuestionRecord: (id: string) => void;
  // Modo de Estudo
  studyMode: StudyMode;
  setStudyMode: (mode: StudyMode) => void;
  // Controle de Aprendizado (TEC Concursos)
  learningRecords: LearningRecord[];
  recordLearningAccuracy: (
    subjectCode: string,
    notebookId: string,
    accuracyPercentage: number,
    cycleNumber?: number
  ) => {
    feedback: string;
    status: NotebookLearningStatus;
    passNumber?: number;
    generatedMergedNotebook?: NotebookItem;
  };
  deleteLearningRecord: (id: string) => void;
  // Modo Evolução - Progressão & Notificações
  evolutionState: EvolutionState;
  checkEvolutionMilestones: () => void;
  markNotificationAsRead: (id: string) => void;
  clearAllNotifications: () => void;
  getSubjectPhase: (subjectCode: string) => SubjectMethodPhase;
  updateExamDetails: (examDate: string | null, targetName: string, dailyGoal?: number) => void;
  // Diálogo Conversacional com o Aluno (Mentor por Matéria)
  subjectChatMessages: SubjectChatMessage[];
  sendSubjectChatMessage: (
    subjectCode: string,
    message: string,
    sender?: 'mentor' | 'aluno',
    metadata?: SubjectChatMessage['metadata']
  ) => void;
  confirmTecAction: (messageId: string) => void;
  // Geração do Ciclo Inicial (Método do Ciclo Contínuo)
  generateInitialContinuousCycle: (chosenSubjectCodes: string[]) => Promise<void>;
  // Geração do Ciclo Pós-Edital Completo (Todas as Matérias e Cadernos)
  generatePostEditalFullCycle: (targetExamName?: string) => Promise<void>;
  // Sessões e Estatísticas de Horas Estudadas (Dia, Semana, Mês, Total)
  studySessions: StudySessionItem[];
  getSubjectStudyStats: (subjectId: string, subjectCode?: string) => {
    todayMinutes: number;
    weekMinutes: number;
    monthMinutes: number;
    totalMinutes: number;
  };
  resetActiveCycleBlocksForNewRound: (cycleNumber: number) => void;
  resetSubjectRoundBlocks: (cycleNumber: number, subjectId: string) => void;
}

const StudyContext = createContext<StudyContextType | undefined>(undefined);

export const getStorageKeys = (uid?: string | null) => {
  const prefix = uid ? `cronos_user_${uid}` : 'cronos_guest';
  return {
    SUBJECTS: `${prefix}_catalog_subjects_v1`,
    NOTEBOOKS: `${prefix}_catalog_notebooks_v1`,
    CYCLES: `${prefix}_cycles_v1`,
    ACTIVE_CYCLE_NUM: `${prefix}_active_study_cycle_num_v1`,
    SOUND_ENABLED: `${prefix}_sound_enabled_v1`,
    QUESTION_RECORDS: `${prefix}_question_records_v1`,
    STUDY_MODE: `${prefix}_study_mode_v1`,
    LEARNING_RECORDS: `${prefix}_learning_records_v1`,
    EVOLUTION_STATE: `${prefix}_evolution_state_v1`,
    SUBJECT_CHAT_MESSAGES: `${prefix}_subject_chat_messages_v1`,
    STUDY_SESSIONS: `${prefix}_study_sessions_v1`,
  };
};

export const clearGlobalLegacyStorage = () => {
  if (typeof window === 'undefined') return;
  try {
    const legacyKeys = [
      'cronos_catalog_subjects_v1',
      'cronos_catalog_notebooks_v1',
      'cronos_cycles_v1',
      'cronos_active_study_cycle_num_v1',
      'cronos_question_records_v1',
      'cronos_sound_enabled_v1',
    ];
    legacyKeys.forEach((k) => localStorage.removeItem(k));
  } catch {}
};

export const clearUserStorage = (uid?: string | null) => {
  if (typeof window === 'undefined') return;
  try {
    if (uid) {
      const keys = getStorageKeys(uid);
      Object.values(keys).forEach((k) => localStorage.removeItem(k));
    }
    clearGlobalLegacyStorage();
  } catch {}
};

export const resolveSubjectCode = (name?: string, order?: number, existingCode?: string): string => {
  if (existingCode && existingCode !== 'MAT') return existingCode.toUpperCase();
  if (!name) return 'MAT';
  const match = name.match(/\(([A-Z]+)\)$/i);
  if (match) return match[1].toUpperCase();
  const clean = name.toLowerCase().trim();
  if (clean.includes('portugues') || clean.includes('português')) return 'LP';
  if (clean.includes('administrativ')) return 'DA';
  if (clean.includes('constitucional')) return 'DC';
  if (clean.includes('processual penal militar')) return 'DPPM';
  if (clean.includes('penal militar')) return 'DPM';
  if (clean.includes('processual penal')) return 'DPP';
  if (clean.includes('penal')) return 'DP';
  if (clean.includes('logico') || clean.includes('lógica') || clean.includes('raciocinio') || clean.includes('raciocínio')) return 'RL';
  if (clean.includes('informatica') || clean.includes('informática')) return 'IN';
  const orderMap: Record<number, string> = { 1: 'LP', 2: 'DA', 3: 'DC', 4: 'DP', 5: 'RL' };
  if (order && orderMap[order]) return orderMap[order];
  return 'MAT';
};

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [userId, setUserId] = useState<string | null>(null);
  const loadedUserIdRef = useRef<string | null>(null);

  const [catalogSubjects, setCatalogSubjects] = useState<CatalogSubject[]>(INITIAL_CATALOG_SUBJECTS);
  const [catalogNotebooks, setCatalogNotebooks] = useState<NotebookItem[]>(INITIAL_NOTEBOOKS);
  const [cycles, setCycles] = useState<StudyCycleConfig[]>(INITIAL_CYCLES_STATE);
  const cyclesRef = useRef<StudyCycleConfig[]>(cycles);
  cyclesRef.current = cycles;
  const [activeStudyCycleNumber, setActiveStudyCycleNumberState] = useState<number>(1);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(true);
  const [questionRecords, setQuestionRecords] = useState<QuestionRecord[]>([]);
  const [studyMode, setStudyModeState] = useState<StudyMode>('evolucao');
  const [learningRecords, setLearningRecords] = useState<LearningRecord[]>([]);
  const [evolutionState, setEvolutionState] = useState<EvolutionState>(INITIAL_EVOLUTION_STATE);
  const [subjectChatMessages, setSubjectChatMessages] = useState<SubjectChatMessage[]>(INITIAL_SUBJECT_MESSAGES);
  const [studySessions, setStudySessions] = useState<StudySessionItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  const resetToVirginState = useCallback(() => {
    loadedUserIdRef.current = null;
    setQuestionRecords([]);
    setLearningRecords([]);
    setCycles(INITIAL_CYCLES_STATE);
    setCatalogSubjects(INITIAL_CATALOG_SUBJECTS);
    setCatalogNotebooks(INITIAL_NOTEBOOKS);
    setActiveStudyCycleNumberState(1);
    setStudyModeState('evolucao');
    setEvolutionState(INITIAL_EVOLUTION_STATE);
    setSubjectChatMessages(INITIAL_SUBJECT_MESSAGES);
    setStudySessions([]);
  }, []);

  const isUUID = useCallback((str?: string | null) => {
    return Boolean(str && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str));
  }, []);

  // Carrega dados completos do Supabase ESTRITAMENTE para o usuário logado
  const loadUserDataFromSupabase = useCallback(async (uid: string) => {
    try {
      const userStorage = getStorageKeys(uid);

      // 1. Carrega ciclos, disciplinas, sessões, histórico e cadernos da nuvem para este usuário específico
      const [
        { data: dbCycles },
        { data: dbSubjects },
        { data: dbSessions },
        { data: dbQuestions },
        { data: dbSettings },
        { data: dbLearning },
        { data: dbNotebooks },
      ] = await Promise.all([
        supabase
          .from('study_cycles')
          .select('*')
          .eq('user_id', uid)
          .order('cycle_number', { ascending: true }),
        supabase
          .from('cycle_subjects')
          .select('*')
          .eq('user_id', uid)
          .order('display_order', { ascending: true }),
        supabase
          .from('study_sessions')
          .select('id, user_id, cycle_id, subject_id, duration_seconds, completed_at, mode, notes')
          .eq('user_id', uid)
          .order('completed_at', { ascending: false }),
        supabase
          .from('question_records')
          .select('*')
          .eq('user_id', uid)
          .order('created_at', { ascending: false }),
        supabase
          .from('user_cycle_settings')
          .select('*')
          .eq('user_id', uid)
          .maybeSingle(),
        supabase
          .from('learning_records')
          .select('*')
          .eq('user_id', uid)
          .order('created_at', { ascending: false }),
        supabase
          .from('cycle_notebooks')
          .select('*')
          .eq('user_id', uid)
          .order('display_order', { ascending: true }),
      ]);

      // Se o usuário ainda não tiver ciclos no Supabase (novo usuário)
      if (!dbCycles || dbCycles.length === 0) {
        const pristineCycles: StudyCycleConfig[] = INITIAL_CYCLES_STATE.map((c) => ({
          ...c,
          id: `cycle-${Date.now()}-${c.cycle_number}`,
          subjects: c.subjects.map((s, idx) => ({
            ...s,
            id: `cs-${Date.now()}-${c.cycle_number}-${idx}`,
            studied_minutes: 0,
            questions_solved: 0,
            questions_correct: 0,
            assigned_notebooks: [],
          })),
        }));

        setCycles(pristineCycles);
        setQuestionRecords([]);
        setCatalogSubjects(INITIAL_CATALOG_SUBJECTS);
        setCatalogNotebooks(INITIAL_NOTEBOOKS);

        try {
          localStorage.setItem(userStorage.CYCLES, JSON.stringify(pristineCycles));
          localStorage.setItem(userStorage.ACTIVE_CYCLE_NUM, '1');
          localStorage.removeItem(userStorage.QUESTION_RECORDS);
        } catch {}

        try {
          const { data: insertedCycle } = await supabase
            .from('study_cycles')
            .insert({
              user_id: uid,
              cycle_number: 1,
              name: 'Ciclo Contínuo: Base Essencial de Cadernos',
              description: 'Resolução massiva de cadernos estruturantes (Língua Portuguesa, Direito Administrativo, Constitucional, Penal e Raciocínio Lógico).',
              is_unlocked: true,
              is_completed: false,
            })
            .select('id')
            .single();

          if (insertedCycle?.id) {
            const initialSubjectsToInsert = pristineCycles[0].subjects.map((sub, idx) => ({
              user_id: uid,
              cycle_id: insertedCycle.id,
              name: sub.name,
              subject_group: sub.group,
              color: sub.color,
              allocated_minutes: sub.total_minutes,
              studied_minutes: 0,
              display_order: idx + 1,
              notes: JSON.stringify({ code: sub.code, block_minutes: sub.block_minutes, assigned_notebooks: [] }),
            }));

            await supabase.from('cycle_subjects').insert(initialSubjectsToInsert);
          }
        } catch (e) {
          console.warn('Erro ao auto-provisionar ciclos no Supabase:', e);
        }
      } else {
        // Usuário possui ciclos no banco:
        const sessionMinutesMap: Record<string, number> = {};
        if (dbSessions && dbSessions.length > 0) {
          const subCodeMap = new Map<string, string>();
          (dbSubjects || []).forEach((s) => {
            let sCode = s.code;
            if (!sCode && s.notes) {
              try {
                const meta = JSON.parse(s.notes);
                if (meta?.code) sCode = meta.code;
              } catch {}
            }
            if (!sCode) {
              sCode = resolveSubjectCode(s.name, s.display_order);
            }
            subCodeMap.set(s.id, sCode);
          });

          const mappedSessions: StudySessionItem[] = dbSessions.map((sess) => {
            const mins = Math.round((sess.duration_seconds || 0) / 60);
            sessionMinutesMap[sess.subject_id] = (sessionMinutesMap[sess.subject_id] || 0) + mins;
            return {
              ...sess,
              subject_code: subCodeMap.get(sess.subject_id),
            } as StudySessionItem;
          });

          setStudySessions(mappedSessions);
          try {
            localStorage.setItem(userStorage.STUDY_SESSIONS, JSON.stringify(mappedSessions));
          } catch {}
        } else {
          try {
            const cachedSessionsStr = localStorage.getItem(userStorage.STUDY_SESSIONS);
            if (cachedSessionsStr) {
              const parsed = JSON.parse(cachedSessionsStr);
              if (Array.isArray(parsed)) setStudySessions(parsed);
            }
          } catch {}
        }

        // Lê dados locais existentes EXCLUSIVOS deste usuário (se houver cache local deste mesmo uid)
        let localCyclesCache: StudyCycleConfig[] = [];
        try {
          const savedCyclesStr = localStorage.getItem(userStorage.CYCLES);
          if (savedCyclesStr) {
            const parsed = JSON.parse(savedCyclesStr);
            if (Array.isArray(parsed)) localCyclesCache = parsed;
          }
        } catch {}

        let localSubjectsCache: CatalogSubject[] = [];
        try {
          const savedSubsStr = localStorage.getItem(userStorage.SUBJECTS);
          if (savedSubsStr) {
            const parsed = JSON.parse(savedSubsStr);
            if (Array.isArray(parsed)) localSubjectsCache = parsed;
          }
        } catch {}

        let currentDbSubjects = dbSubjects || [];

        // Monta os ciclos do usuário
        const assembledCycles: StudyCycleConfig[] = dbCycles.map((c) => {
          const subjectsForCycle = currentDbSubjects.filter((s) => s.cycle_id === c.id);
          const mappedSubjects: CycleSubjectItem[] = subjectsForCycle.map((s) => {
            let meta: {
              code?: string;
              assigned_notebooks?: string[];
              selected_notebook_ids?: string[];
              is_revision?: boolean;
              block_minutes?: number;
              last_studied?: string;
            } = {};

            if (s.notes) {
              try {
                if (s.notes.startsWith('{') || s.notes.startsWith('[')) {
                  const parsed = JSON.parse(s.notes);
                  if (Array.isArray(parsed)) {
                    meta.assigned_notebooks = parsed;
                  } else {
                    meta = parsed;
                  }
                }
              } catch {}
            }

            const code = resolveSubjectCode(s.name, s.display_order, s.code || meta.code);
            const dbStudied = s.studied_minutes || 0;
            const sessStudied = sessionMinutesMap[s.id] || 0;
            let localStudied = 0;
            let localAssignments: string[] = [];
            let localSelectedNotebooks: string[] | undefined;
            let localTotalMins: number | undefined;
            let localBlockMins: number | undefined;

            for (const lc of localCyclesCache) {
              const lSub = lc.subjects?.find((sub) => sub.id === s.id || sub.code === code);
              if (lSub) {
                if ((lSub.studied_minutes || 0) > localStudied) {
                  localStudied = lSub.studied_minutes || 0;
                }
                if (lSub.assigned_notebooks && lSub.assigned_notebooks.length > 0) {
                  localAssignments = lSub.assigned_notebooks;
                }
                if (lSub.selected_notebook_ids && lSub.selected_notebook_ids.length > 0) {
                  localSelectedNotebooks = lSub.selected_notebook_ids;
                }
                if (lSub.total_minutes && lSub.total_minutes > 0) localTotalMins = lSub.total_minutes;
                if (lSub.block_minutes && lSub.block_minutes > 0) localBlockMins = lSub.block_minutes;
              }
            }

            const effectiveBlockMins = localBlockMins || s.block_minutes || meta.block_minutes || 15;
            const effectiveTotalMins = localTotalMins || s.allocated_minutes;
            const effectiveBlocks = Math.max(1, Math.round(effectiveTotalMins / effectiveBlockMins));

            const isDatabaseClean = dbStudied === 0 && sessStudied === 0;
            const finalStudied = dbStudied;

            const assignedNotebooks = isDatabaseClean
              ? []
              : (s.assigned_notebooks && s.assigned_notebooks.length > 0
                ? s.assigned_notebooks
                : (meta.assigned_notebooks || []));

            const localCatSub = localSubjectsCache.find((cs) => cs.code?.toUpperCase() === code.toUpperCase());
            const finalName = localCatSub?.name || s.name;

            const selectedNotebookIds = isDatabaseClean
              ? undefined
              : (s.selected_notebook_ids || meta.selected_notebook_ids);

            return {
              id: s.id,
              code,
              name: finalName,
              group: s.subject_group,
              color: s.color || '#8B5CF6',
              blocks: effectiveBlocks,
              block_minutes: effectiveBlockMins,
              total_minutes: effectiveTotalMins,
              studied_minutes: finalStudied,
              questions_solved: s.questions_solved || 0,
              questions_correct: s.questions_correct || 0,
              display_order: s.display_order,
              assigned_notebooks: assignedNotebooks,
              selected_notebook_ids: selectedNotebookIds,
              is_revision: s.is_revision || meta.is_revision || false,
            };
          });

          return {
            id: c.id,
            cycle_number: c.cycle_number,
            name: c.name,
            description: c.description || '',
            is_unlocked: c.is_unlocked,
            is_completed: c.is_completed,
            subjects: mappedSubjects,
          };
        });

        setCycles(assembledCycles);

        setCatalogSubjects((prev) =>
          prev.map((cs) => {
            const matchInCycles = assembledCycles
              .flatMap((c) => c.subjects)
              .find((sub) => sub.code === cs.code);
            if (matchInCycles) {
              return {
                ...cs,
                name: matchInCycles.name || cs.name,
                is_revision: matchInCycles.is_revision !== undefined ? Boolean(matchInCycles.is_revision) : cs.is_revision,
              };
            }
            return cs;
          })
        );
      }

      // 2. Carrega lista base de cadernos (priorizando Supabase ou INITIAL_NOTEBOOKS filtrados por deleted_ids)
      let deletedNotebookIds: string[] = [];
      try {
        const savedDeleted = localStorage.getItem(`${userStorage.NOTEBOOKS}_deleted_ids`);
        if (savedDeleted) {
          deletedNotebookIds = JSON.parse(savedDeleted);
        }
      } catch {}

      let baseNotebooks: NotebookItem[] = [];
      if (dbNotebooks && dbNotebooks.length > 0) {
        baseNotebooks = dbNotebooks
          .filter((n) => !deletedNotebookIds.includes(n.id))
          .map((n) => ({
            id: n.id,
            subject_code: n.subject_code,
            name: n.name,
            topics: n.topics || '',
            questions_count: n.questions_count || 100,
            display_order: n.display_order || 1,
            is_completed: Boolean(n.is_completed),
          }));
      } else {
        baseNotebooks = INITIAL_NOTEBOOKS.filter((nb) => !deletedNotebookIds.includes(nb.id));
      }

      // Carrega histórico de questões e controle de aprendizado exclusivo do usuário logado
      const cleanDbQuestions =
        dbQuestions && dbQuestions.length > 0
          ? dbQuestions.filter(
              (q) =>
                !q.notes?.includes('Bateria inicial de questões') &&
                !q.notes?.includes('Princípios fundamentais da CF/88.')
            )
          : [];
      setQuestionRecords(cleanDbQuestions);

      // Reconstrói ou carrega learningRecords do Supabase (zero leak e 100% persistente na nuvem)
      let effectiveLearnings: LearningRecord[] = [];
      if (dbLearning && dbLearning.length > 0) {
        effectiveLearnings = dbLearning as LearningRecord[];
      } else if (cleanDbQuestions.length > 0) {
        effectiveLearnings = cleanDbQuestions
          .filter((q) => q.notes && q.notes.includes('"type":"learning_record"'))
          .map((q) => {
            let meta: any = {};
            try {
              meta = JSON.parse(q.notes || '{}');
            } catch {}
            return {
              id: q.id,
              user_id: q.user_id,
              cycle_number: q.cycle_number,
              subject_code: q.subject_code,
              subject_name: q.subject_name,
              notebook_id: q.notebook_id || '',
              notebook_name: q.notebook_name || '',
              pass_number: meta.pass_number || 1,
              accuracy_percentage: meta.accuracy_percentage ?? (q.solved > 0 ? Math.round((q.correct / q.solved) * 100) : 0),
              feedback_message: meta.feedback_message || '',
              status_at_time: meta.status_at_time || 'em_estudo',
              notes: q.notes,
              created_at: q.created_at,
            };
          });
      }

      if (effectiveLearnings.length > 0) {
        setLearningRecords(effectiveLearnings);
      } else {
        try {
          const savedLearning = localStorage.getItem(userStorage.LEARNING_RECORDS);
          if (savedLearning) {
            const parsed = JSON.parse(savedLearning);
            if (Array.isArray(parsed) && parsed.length > 0) {
              effectiveLearnings = parsed;
              setLearningRecords(parsed);
            }
          }
        } catch {}
      }

      setCatalogNotebooks(
        baseNotebooks.map((nb) => {
          const nbRecords = cleanDbQuestions.filter((q) => q.notebook_id === nb.id);
          const latestLearning = effectiveLearnings.find((l) => l.notebook_id === nb.id);
          if (nbRecords.length > 0 || latestLearning) {
            const solved = nbRecords.reduce((sum, q) => sum + (q.solved || 0), 0);
            const correct = nbRecords.reduce((sum, q) => sum + (q.correct || 0), 0);
            const isCompleted =
              (nb.questions_count > 0 && solved >= nb.questions_count) ||
              (latestLearning ? latestLearning.accuracy_percentage >= 90 : false);
            return {
              ...nb,
              questions_solved: solved,
              questions_correct: correct,
              is_completed: isCompleted || Boolean(nb.is_completed),
              accuracy_percentage: latestLearning ? latestLearning.accuracy_percentage : nb.accuracy_percentage,
              learning_status: latestLearning ? latestLearning.status_at_time : nb.learning_status,
              pass_count: latestLearning ? latestLearning.pass_number : nb.pass_count,
            };
          }
          return {
            ...nb,
            questions_solved: 0,
            questions_correct: 0,
            is_completed: Boolean(nb.is_completed),
          };
        })
      );

      // 3. Configurações do usuário e Modos de Estudo
      if (dbSettings && typeof dbSettings.sound_enabled === 'boolean') {
        setSoundEnabledState(dbSettings.sound_enabled);
      }

      try {
        const savedMode = localStorage.getItem(userStorage.STUDY_MODE) as StudyMode | null;
        if (savedMode === 'pos_edital' || savedMode === 'evolucao') {
          setStudyModeState(savedMode);
        }
      } catch {}

      // 4. Carrega Estado de Evolução Metodológica do Supabase (com fallback seguro para localStorage)
      try {
        const { data: dbEvo, error: evoError } = await supabase
          .from('user_evolution_state')
          .select('*')
          .eq('user_id', uid)
          .maybeSingle();

        if (dbEvo && !evoError) {
          if (dbEvo.study_mode === 'pos_edital' || dbEvo.study_mode === 'evolucao') {
            setStudyModeState(dbEvo.study_mode);
          }
          setEvolutionState({
            study_start_date: dbEvo.study_start_date || new Date().toISOString(),
            unlocked_subjects_count: dbEvo.unlocked_subjects_count || 3,
            unlocked_notebooks_per_subject: (dbEvo.unlocked_notebooks_per_subject as Record<string, number>) || {},
            subject_phases: (dbEvo.subject_phases as Record<string, SubjectMethodPhase>) || {},
            last_initial_check: dbEvo.last_initial_check || undefined,
            last_biweekly_check: dbEvo.last_biweekly_check || undefined,
            last_monthly_check: dbEvo.last_monthly_check || undefined,
            notifications: (dbEvo.notifications as EvolutionNotification[]) || [],
            study_mode: (dbEvo.study_mode as StudyMode) || 'evolucao',
            exam_date: dbEvo.exam_date || null,
            exam_target_name: dbEvo.exam_target_name || 'Concurso Alvo',
            daily_questions_goal: dbEvo.daily_questions_goal || 60,
          });
        } else {
          const savedEvo = localStorage.getItem(userStorage.EVOLUTION_STATE);
          if (savedEvo) {
            const parsed = JSON.parse(savedEvo);
            if (parsed && typeof parsed === 'object') {
              setEvolutionState((prev) => ({
                ...prev,
                ...parsed,
                subject_phases: {
                  ...prev.subject_phases,
                  ...(parsed.subject_phases || {}),
                },
              }));
            }
          }
        }
      } catch (e) {
        console.warn('Aviso: fallback local para user_evolution_state:', e);
      }

      // 5. Carrega Histórico de Mensagens do Chat do Supabase (com fallback seguro para localStorage)
      try {
        const { data: dbChat, error: chatError } = await supabase
          .from('subject_chat_messages')
          .select('*')
          .eq('user_id', uid)
          .order('created_at', { ascending: false });

        if (dbChat && !chatError && dbChat.length > 0) {
          setSubjectChatMessages(dbChat as SubjectChatMessage[]);
        } else {
          const savedMsgs = localStorage.getItem(userStorage.SUBJECT_CHAT_MESSAGES);
          if (savedMsgs) {
            const parsed = JSON.parse(savedMsgs);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setSubjectChatMessages(parsed);
            }
          }
        }
      } catch (e) {
        console.warn('Aviso: fallback local para subject_chat_messages:', e);
      }

      // Marca o carregamento como concluído estritamente para este usuário
      loadedUserIdRef.current = uid;
    } catch (err) {
      console.error('Falha ao carregar dados do Supabase:', err);
    }
  }, [supabase]);

  // Monitora sessão e login no Supabase
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        if (loadedUserIdRef.current && loadedUserIdRef.current !== user.id) {
          resetToVirginState();
        }
        setUserId(user.id);
        loadUserDataFromSupabase(user.id);
      } else {
        setUserId(null);
        resetToVirginState();
        clearGlobalLegacyStorage();
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const uid = session?.user?.id || null;
      if (uid) {
        if (loadedUserIdRef.current && loadedUserIdRef.current !== uid) {
          resetToVirginState();
        }
        setUserId(uid);
        loadUserDataFromSupabase(uid);
      } else {
        setUserId(null);
        resetToVirginState();
        clearGlobalLegacyStorage();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase, loadUserDataFromSupabase, resetToVirginState]);

  // Limpa storage legado global na inicialização
  useEffect(() => {
    clearGlobalLegacyStorage();
    setIsHydrated(true);
  }, []);

  // Revalidação em tempo real segura ao retornar de segundo plano prolongado (Cross-Device Sync)
  useEffect(() => {
    if (!userId) return;

    let hiddenAt: number | null = null;
    const onVisChange = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now();
        return;
      }
      if (document.visibilityState === 'visible') {
        let isTimerRunning = false;
        try {
          isTimerRunning = !!localStorage.getItem('cronos_running_session');
        } catch {}

        // Só recarrega se ficou fora por mais de 60s e NÃO há cronômetro ativo rodando
        if (hiddenAt && Date.now() - hiddenAt > 60000 && !isTimerRunning) {
          loadUserDataFromSupabase(userId);
        }
        hiddenAt = null;
      }
    };

    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [userId, loadUserDataFromSupabase]);

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => {
      const next = !prev;
      if (userId) {
        try {
          const userStorage = getStorageKeys(userId);
          localStorage.setItem(userStorage.SOUND_ENABLED, String(next));
        } catch (e) {
          console.warn('Erro ao salvar preferência de som:', e);
        }
      }
      if (next) {
        soundEffects.playTestSound();
      }
      return next;
    });
  }, [userId]);

  // Salva no localStorage quando alterado, estritamente no namespace do usuário logado
  // e APENAS após os dados exclusivos daquele usuário terem sido carregados do Supabase!
  useEffect(() => {
    if (!isHydrated || !userId || loadedUserIdRef.current !== userId) return;
    const userStorage = getStorageKeys(userId);
    try {
      localStorage.setItem(userStorage.SUBJECTS, JSON.stringify(catalogSubjects));
      localStorage.setItem(userStorage.NOTEBOOKS, JSON.stringify(catalogNotebooks));
      localStorage.setItem(userStorage.CYCLES, JSON.stringify(cycles));
      localStorage.setItem(userStorage.ACTIVE_CYCLE_NUM, String(activeStudyCycleNumber));
      localStorage.setItem(userStorage.QUESTION_RECORDS, JSON.stringify(questionRecords));
      localStorage.setItem(userStorage.STUDY_MODE, studyMode);
      localStorage.setItem(userStorage.LEARNING_RECORDS, JSON.stringify(learningRecords));
      localStorage.setItem(userStorage.EVOLUTION_STATE, JSON.stringify(evolutionState));
      localStorage.setItem(userStorage.SUBJECT_CHAT_MESSAGES, JSON.stringify(subjectChatMessages));
      localStorage.setItem(userStorage.STUDY_SESSIONS, JSON.stringify(studySessions));
    } catch (e) {
      console.warn('Erro ao salvar no localStorage:', e);
    }

    // Persistência em Nuvem do Estado de Evolução Metodológica no Supabase
    if (isUUID(userId)) {
      supabase
        .from('user_evolution_state')
        .upsert({
          user_id: userId,
          study_start_date: evolutionState.study_start_date,
          unlocked_subjects_count: evolutionState.unlocked_subjects_count,
          unlocked_notebooks_per_subject: evolutionState.unlocked_notebooks_per_subject,
          subject_phases: evolutionState.subject_phases,
          last_initial_check: evolutionState.last_initial_check || null,
          last_biweekly_check: evolutionState.last_biweekly_check || null,
          last_monthly_check: evolutionState.last_monthly_check || null,
          notifications: evolutionState.notifications,
          study_mode: studyMode,
          exam_date: evolutionState.exam_date || null,
          exam_target_name: evolutionState.exam_target_name || 'Concurso Alvo',
          daily_questions_goal: evolutionState.daily_questions_goal || 60,
          updated_at: new Date().toISOString(),
        })
        .then(({ error }) => {
          if (error) {
            console.warn('Aviso: sync user_evolution_state no Supabase:', error.message);
          }
        });
    }
  }, [
    catalogSubjects,
    catalogNotebooks,
    cycles,
    activeStudyCycleNumber,
    questionRecords,
    studyMode,
    learningRecords,
    evolutionState,
    subjectChatMessages,
    studySessions,
    isHydrated,
    userId,
    supabase,
    isUUID,
  ]);

  const setActiveStudyCycleNumber = (num: number) => {
    setActiveStudyCycleNumberState(num);
    if (userId) {
      try {
        const userStorage = getStorageKeys(userId);
        localStorage.setItem(userStorage.ACTIVE_CYCLE_NUM, String(num));
      } catch (e) {
        console.warn('Erro ao salvar ciclo ativo:', e);
      }
    }
  };

  // Ciclo Ativo atual de estudo (Método do Ciclo Contínuo)
  const activeCycle = useMemo(() => {
    const target = cycles.find((c) => c.cycle_number === activeStudyCycleNumber);
    if (target && target.subjects && target.subjects.length > 0) {
      return target;
    }
    // Fallback de segurança: recupera o ciclo contínuo com matérias ativas
    const withSubjects = cycles.find((c) => c.subjects && c.subjects.length > 0);
    if (withSubjects) {
      return withSubjects;
    }
    return cycles[0] || INITIAL_CYCLES_STATE[0];
  }, [cycles, activeStudyCycleNumber]);

  // Lista de matérias do ciclo ativo formatadas como CycleSubject para uso no Estudo Diário e Modais
  const activeCycleSubjects = useMemo<CycleSubject[]>(() => {
    if (!activeCycle || !activeCycle.subjects) return [];
    return activeCycle.subjects.map((sub, idx) => {
      const blockMins = sub.block_minutes || 15;
      const totalMins = sub.total_minutes || (sub.blocks * blockMins);
      const code = sub.code || resolveSubjectCode(sub.name, sub.display_order ?? (idx + 1));

      // Garante estritamente que os cadernos sigam a regra do Método do Ciclo Contínuo (5 cadernos sequenciais)
      const subNotebooks = catalogNotebooks
        .filter((nb) => nb.subject_code.toUpperCase() === code.toUpperCase())
        .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

      const safeSelectedNotebookIds =
        Array.isArray(sub.selected_notebook_ids) && sub.selected_notebook_ids.length > 0
          ? sub.selected_notebook_ids
          : subNotebooks.slice(0, 5).map((nb) => nb.id);

      return {
        id: sub.id,
        code,
        user_id: userId || 'default-user',
        cycle_id: activeCycle.id,
        name: sub.name,
        subject_group: sub.group,
        color: sub.color,
        blocks: sub.blocks,
        block_minutes: blockMins,
        allocated_minutes: totalMins,
        studied_minutes: sub.studied_minutes || 0,
        display_order: sub.display_order ?? (idx + 1),
        questions_solved: sub.questions_solved || 0,
        questions_correct: sub.questions_correct || 0,
        assigned_notebooks: sub.assigned_notebooks || [],
        selected_notebook_ids: safeSelectedNotebookIds,
        is_revision: sub.is_revision || false,
        created_at: new Date().toISOString(),
      };
    });
  }, [activeCycle, userId, catalogNotebooks]);

  // A. Ações de Matérias do Acervo
  const addCatalogSubject = (subject: CatalogSubject) => {
    setCatalogSubjects((prev) => {
      const exists = prev.some((s) => s.code.toUpperCase() === subject.code.toUpperCase());
      if (exists) return prev;
      return [...prev, { ...subject, code: subject.code.toUpperCase() }];
    });
  };

  const updateCatalogSubject = (code: string, data: Partial<CatalogSubject>) => {
    const oldCode = code.trim().toUpperCase();
    const newCode = data.code ? data.code.trim().toUpperCase() : oldCode;

    setCatalogSubjects((prev) =>
      prev.map((s) => (s.code.toUpperCase() === oldCode ? { ...s, ...data, code: newCode } : s))
    );

    if (newCode !== oldCode) {
      setCatalogNotebooks((prev) =>
        prev.map((nb) =>
          nb.subject_code.toUpperCase() === oldCode ? { ...nb, subject_code: newCode } : nb
        )
      );
      setQuestionRecords((prev) =>
        prev.map((qr) =>
          qr.subject_code.toUpperCase() === oldCode ? { ...qr, subject_code: newCode } : qr
        )
      );
    }

    const affectedSubjectIds: string[] = [];

    setCycles((prev) =>
      prev.map((c) => ({
        ...c,
        subjects: c.subjects.map((sub) => {
          const subCode = (sub.code || resolveSubjectCode(sub.name)).toUpperCase();
          if (subCode === oldCode) {
            if (isUUID(sub.id)) affectedSubjectIds.push(sub.id);
            return {
              ...sub,
              code: newCode,
              name: data.name !== undefined ? data.name : sub.name,
              group: data.group !== undefined ? data.group : sub.group,
              color: data.color !== undefined ? data.color : sub.color,
              is_revision: data.is_revision !== undefined ? data.is_revision : sub.is_revision,
            };
          }
          return sub;
        }),
      }))
    );

    // Persistência em nuvem (Supabase)
    if (userId && affectedSubjectIds.length > 0) {
      const updatePayload: Record<string, any> = {};
      if (data.name !== undefined) updatePayload.name = data.name;
      if (data.group !== undefined) updatePayload.subject_group = data.group;
      if (data.color !== undefined) updatePayload.color = data.color;

      supabase
        .from('cycle_subjects')
        .update(updatePayload)
        .in('id', affectedSubjectIds)
        .then(({ error }) => {
          if (error) console.error('Erro ao atualizar cycle_subjects no Supabase:', error);
        });
    }
  };

  const deleteCatalogSubject = (code: string) => {
    const sCode = code.trim().toUpperCase();
    setCatalogSubjects((prev) => prev.filter((s) => s.code.toUpperCase() !== sCode));
    setCatalogNotebooks((prev) => prev.filter((n) => n.subject_code.toUpperCase() !== sCode));

    const affectedSubjectIds: string[] = [];

    // Remove também de qualquer ciclo onde esteja inclusa
    setCycles((prev) =>
      prev.map((c) => ({
        ...c,
        subjects: c.subjects
          .filter((s) => {
            const subCode = (s.code || resolveSubjectCode(s.name)).toUpperCase();
            if (subCode === sCode) {
              if (isUUID(s.id)) affectedSubjectIds.push(s.id);
              return false;
            }
            return true;
          })
          .map((s, idx) => ({ ...s, display_order: idx + 1 })),
      }))
    );

    if (userId && affectedSubjectIds.length > 0) {
      supabase
        .from('cycle_subjects')
        .delete()
        .in('id', affectedSubjectIds)
        .then(({ error }) => {
          if (error) console.error('Erro ao deletar cycle_subjects no Supabase:', error);
        });
    }
  };

  const toggleSubjectRevision = (subjectCode: string) => {
    const code = subjectCode.trim().toUpperCase();
    let newRevisionState = false;

    setCatalogSubjects((prev) =>
      prev.map((s) => {
        if (s.code.toUpperCase() === code) {
          newRevisionState = !s.is_revision;
          return { ...s, is_revision: newRevisionState };
        }
        return s;
      })
    );

    setCycles((prev) =>
      prev.map((c) => ({
        ...c,
        subjects: c.subjects.map((sub) => {
          const sCode = (sub.code || resolveSubjectCode(sub.name)).toUpperCase();
          if (sCode === code) {
            return { ...sub, is_revision: newRevisionState };
          }
          return sub;
        }),
      }))
    );

    // Persistência em nuvem (Supabase) para sincronizar entre PC e celular
    if (userId) {
      (async () => {
        try {
          const { data: userSubs } = await supabase
            .from('cycle_subjects')
            .select('id, name, code, notes')
            .eq('user_id', userId);

          if (userSubs && userSubs.length > 0) {
            for (const sub of userSubs) {
              const sCode = (sub.code || resolveSubjectCode(sub.name)).toUpperCase();
              if (sCode === code && isUUID(sub.id)) {
                let meta: Record<string, any> = {};
                if (sub.notes) {
                  try {
                    meta = JSON.parse(sub.notes);
                  } catch {}
                }
                meta.is_revision = newRevisionState;
                meta.code = sCode;
                await supabase
                  .from('cycle_subjects')
                  .update({ notes: JSON.stringify(meta) })
                  .eq('id', sub.id);
              }
            }
          }
        } catch (e) {
          console.error('Erro ao persistir is_revision no Supabase:', e);
        }
      })();
    }
  };

  // B. Ações de Cadernos do Acervo
  const addCatalogNotebook = (data: Omit<NotebookItem, 'id' | 'display_order'>) => {
    const tempId = `nb-${Date.now()}`;
    setCatalogNotebooks((prev) => {
      const subjectNbs = prev.filter((n) => n.subject_code === data.subject_code);
      const newNb: NotebookItem = {
        id: tempId,
        subject_code: data.subject_code,
        name: data.name,
        topics: data.topics,
        questions_count: Number(data.questions_count) || 100,
        display_order: subjectNbs.length + 1,
      };
      return [...prev, newNb];
    });

    if (userId) {
      supabase
        .from('cycle_notebooks')
        .insert({
          user_id: userId,
          subject_code: data.subject_code,
          name: data.name,
          topics: data.topics,
          questions_count: Number(data.questions_count) || 100,
          display_order: 99,
        })
        .select()
        .single()
        .then(({ data: dbNb, error }) => {
          if (!error && dbNb?.id) {
            setCatalogNotebooks((prev) =>
              prev.map((nb) => (nb.id === tempId ? { ...nb, id: dbNb.id } : nb))
            );
          }
        });
    }
  };

  const updateCatalogNotebook = (id: string, data: Partial<NotebookItem>) => {
    setCatalogNotebooks((prev) =>
      prev.map((nb) => (nb.id === id ? { ...nb, ...data } : nb))
    );

    if (userId && isUUID(id)) {
      const updatePayload: Record<string, any> = {};
      if (data.name !== undefined) updatePayload.name = data.name;
      if (data.topics !== undefined) updatePayload.topics = data.topics;
      if (data.questions_count !== undefined) updatePayload.questions_count = data.questions_count;

      supabase.from('cycle_notebooks').update(updatePayload).eq('id', id).then();
    }
  };

  const updateNotebookQuestions = (id: string, questionsCount: number) => {
    setCatalogNotebooks((prev) =>
      prev.map((nb) => (nb.id === id ? { ...nb, questions_count: Math.max(1, questionsCount) } : nb))
    );

    if (userId && isUUID(id)) {
      supabase
        .from('cycle_notebooks')
        .update({ questions_count: Math.max(1, questionsCount) })
        .eq('id', id)
        .then();
    }
  };

  const deleteCatalogNotebook = (id: string) => {
    setCatalogNotebooks((prev) => prev.filter((nb) => nb.id !== id));

    if (userId) {
      if (isUUID(id)) {
        supabase.from('cycle_notebooks').delete().eq('id', id).then();
      }

      try {
        const userStorage = getStorageKeys(userId);
        const savedDeleted = localStorage.getItem(`${userStorage.NOTEBOOKS}_deleted_ids`) || '[]';
        const deletedIds: string[] = JSON.parse(savedDeleted);
        if (!deletedIds.includes(id)) {
          deletedIds.push(id);
          localStorage.setItem(`${userStorage.NOTEBOOKS}_deleted_ids`, JSON.stringify(deletedIds));
        }
      } catch {}
    }
  };

  // C. Ações de Configuração dos Ciclos
  const addSubjectToCycle = (cycleNumber: number, subjectCode: string, blocks = 4) => {
    const subjectInfo = catalogSubjects.find((s) => s.code.toUpperCase() === subjectCode.toUpperCase());
    if (!subjectInfo) return;

    const targetCycle = cycles.find((c) => c.cycle_number === cycleNumber);
    if (!targetCycle) return;
    const alreadyInCycle = targetCycle.subjects.some(
      (s) => (s.code || resolveSubjectCode(s.name)).toUpperCase() === subjectCode.toUpperCase()
    );
    if (alreadyInCycle) return;

    const nextOrder = targetCycle.subjects.length + 1;
    const safeBlocks = Math.max(1, blocks);
    const blockMinutes = 15;
    const totalMinutes = safeBlocks * blockMinutes;
    const tempId = `cs-${Date.now()}`;

    // Obtém os 5 primeiros cadernos sequenciais da matéria no acervo (Regra do Ciclo Contínuo)
    const subNotebooks = catalogNotebooks
      .filter((nb) => nb.subject_code.toUpperCase() === subjectInfo.code.toUpperCase())
      .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
    const initial5 = subNotebooks.slice(0, 5);
    const initial5Ids = initial5.map((nb) => nb.id);
    const initialAssignedCodes = initial5.slice(0, safeBlocks).map((nb) => {
      const match = nb.name.match(/\b(CA\d+)\b/i);
      return match ? match[1].toUpperCase() : `CA${String(nb.display_order).padStart(2, '0')}`;
    });

    const newCycleSub: CycleSubjectItem = {
      id: tempId,
      code: subjectInfo.code,
      name: subjectInfo.name,
      group: subjectInfo.group,
      color: subjectInfo.color,
      blocks: safeBlocks,
      block_minutes: blockMinutes,
      total_minutes: totalMinutes,
      studied_minutes: 0,
      questions_solved: 0,
      questions_correct: 0,
      display_order: nextOrder,
      assigned_notebooks: initialAssignedCodes,
      selected_notebook_ids: initial5Ids,
      is_revision: Boolean(subjectInfo.is_revision),
    };

    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== cycleNumber) return c;
        return {
          ...c,
          subjects: [...c.subjects, newCycleSub],
        };
      })
    );

    // Persistência em nuvem (Supabase)
    if (userId && isUUID(targetCycle.id)) {
      const meta = {
        code: subjectInfo.code,
        block_minutes: blockMinutes,
        assigned_notebooks: initialAssignedCodes,
        selected_notebook_ids: initial5Ids,
        is_revision: Boolean(subjectInfo.is_revision),
      };

      supabase
        .from('cycle_subjects')
        .insert({
          user_id: userId,
          cycle_id: targetCycle.id,
          name: subjectInfo.name,
          subject_group: subjectInfo.group,
          color: subjectInfo.color,
          allocated_minutes: totalMinutes,
          studied_minutes: 0,
          display_order: nextOrder,
          notes: JSON.stringify(meta),
        })
        .select()
        .single()
        .then(({ data, error }) => {
          if (error) {
            console.error('Erro ao adicionar matéria ao ciclo no Supabase:', error);
          } else if (data?.id) {
            setCycles((prev) =>
              prev.map((c) => {
                if (c.cycle_number !== cycleNumber) return c;
                return {
                  ...c,
                  subjects: c.subjects.map((sub) => (sub.id === tempId ? { ...sub, id: data.id } : sub)),
                };
              })
            );
          }
        });
    }
  };

  const removeSubjectFromCycle = (cycleNumber: number, subjectId: string) => {
    const targetCycle = cycles.find((c) => c.cycle_number === cycleNumber);
    if (!targetCycle) return;

    const targetSub = targetCycle.subjects.find((s) => s.id === subjectId);
    const remaining = targetCycle.subjects.filter((s) => s.id !== subjectId);
    const updatedRemaining = remaining.map((s, idx) => ({ ...s, display_order: idx + 1 }));

    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== cycleNumber) return c;
        return {
          ...c,
          subjects: updatedRemaining,
        };
      })
    );

    if (userId) {
      (async () => {
        try {
          if (isUUID(subjectId)) {
            await supabase.from('cycle_subjects').delete().eq('id', subjectId);
          } else if (targetSub && isUUID(targetCycle.id)) {
            await supabase
              .from('cycle_subjects')
              .delete()
              .eq('cycle_id', targetCycle.id)
              .eq('name', targetSub.name);
          }
          // Atualiza display_order dos remanescentes em duas etapas seguras (para evitar colisão unique)
          for (let i = 0; i < updatedRemaining.length; i++) {
            const sub = updatedRemaining[i];
            if (isUUID(sub.id)) {
              await supabase.from('cycle_subjects').update({ display_order: -(i + 1) }).eq('id', sub.id);
            }
          }
          for (let i = 0; i < updatedRemaining.length; i++) {
            const sub = updatedRemaining[i];
            if (isUUID(sub.id)) {
              await supabase.from('cycle_subjects').update({ display_order: i + 1 }).eq('id', sub.id);
            }
          }
        } catch (e) {
          console.error('Erro ao remover matéria do ciclo no Supabase:', e);
        }
      })();
    }
  };

  const updateCycleSubjectBlocks = (cycleNumber: number, subjectId: string, delta: number) => {
    let targetSub: CycleSubjectItem | undefined;
    let safeTotalMins = 60;
    let blockMins = 15;

    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== cycleNumber) return c;
        return {
          ...c,
          subjects: c.subjects.map((sub) => {
            if (sub.id !== subjectId) return sub;
            blockMins = sub.block_minutes || 15;
            const newBlocks = Math.max(1, Math.min(32, sub.blocks + delta));
            safeTotalMins = newBlocks * blockMins;
            targetSub = sub;
            return {
              ...sub,
              blocks: newBlocks,
              block_minutes: blockMins,
              total_minutes: safeTotalMins,
            };
          }),
        };
      })
    );

    if (userId && isUUID(subjectId) && targetSub) {
      const meta = {
        code: targetSub.code || resolveSubjectCode(targetSub.name),
        assigned_notebooks: targetSub.assigned_notebooks || [],
        selected_notebook_ids: targetSub.selected_notebook_ids,
        is_revision: Boolean(targetSub.is_revision),
        block_minutes: blockMins,
      };

      supabase
        .from('cycle_subjects')
        .update({
          allocated_minutes: safeTotalMins,
          notes: JSON.stringify(meta),
        })
        .eq('id', subjectId)
        .then(({ error }) => {
          if (error) console.error('Erro ao atualizar blocos no Supabase:', error);
        });
    }
  };

  const updateCycleSubjectTime = (
    cycleNumber: number,
    subjectId: string,
    totalMinutes: number,
    blockMinutes: number
  ) => {
    const safeBlockMins = Math.max(1, blockMinutes || 15);
    const blocks = Math.max(1, Math.round(totalMinutes / safeBlockMins));
    const safeTotalMins = blocks * safeBlockMins;

    let targetSub: CycleSubjectItem | undefined;

    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== cycleNumber) return c;
        return {
          ...c,
          subjects: c.subjects.map((sub) => {
            if (sub.id !== subjectId) return sub;
            targetSub = sub;
            return {
              ...sub,
              blocks,
              block_minutes: safeBlockMins,
              total_minutes: safeTotalMins,
            };
          }),
        };
      })
    );

    if (userId && isUUID(subjectId) && targetSub) {
      const meta = {
        code: targetSub.code || resolveSubjectCode(targetSub.name),
        assigned_notebooks: targetSub.assigned_notebooks || [],
        selected_notebook_ids: targetSub.selected_notebook_ids,
        is_revision: Boolean(targetSub.is_revision),
        block_minutes: safeBlockMins,
      };

      supabase
        .from('cycle_subjects')
        .update({
          allocated_minutes: safeTotalMins,
          notes: JSON.stringify(meta),
        })
        .eq('id', subjectId)
        .then(({ error }) => {
          if (error) console.error('Erro ao atualizar tempo da matéria no Supabase:', error);
        });
    }
  };

  const reorderCycleSubjects = (cycleNumber: number, fromIndex: number, toIndex: number) => {
    const targetCycle = cycles.find((c) => c.cycle_number === cycleNumber);
    if (!targetCycle) return;
    if (fromIndex < 0 || toIndex < 0 || fromIndex >= targetCycle.subjects.length || toIndex >= targetCycle.subjects.length) {
      return;
    }
    const updated = [...targetCycle.subjects];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    const reorderedSubjects = updated.map((s, idx) => ({ ...s, display_order: idx + 1 }));

    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== cycleNumber) return c;
        return {
          ...c,
          subjects: reorderedSubjects,
        };
      })
    );

    if (userId) {
      (async () => {
        try {
          // Fase 1: Atribui ordem temporária negativa para evitar colisão com constraint UNIQUE (cycle_id, display_order)
          for (let i = 0; i < reorderedSubjects.length; i++) {
            const sub = reorderedSubjects[i];
            if (isUUID(sub.id)) {
              await supabase
                .from('cycle_subjects')
                .update({ display_order: -(i + 1) })
                .eq('id', sub.id);
            }
          }
          // Fase 2: Atribui a ordem definitiva (1, 2, 3...)
          for (let i = 0; i < reorderedSubjects.length; i++) {
            const sub = reorderedSubjects[i];
            if (isUUID(sub.id)) {
              await supabase
                .from('cycle_subjects')
                .update({ display_order: i + 1 })
                .eq('id', sub.id);
            }
          }
        } catch (e) {
          console.error('Erro ao salvar reordenação no Supabase:', e);
        }
      })();
    }
  };

  const recordStudyTime = (
    cycleNumber: number,
    subjectId: string,
    minutes: number,
    notebookCode?: string
  ) => {
    let updatedSub: CycleSubjectItem | undefined;
    let targetCycle: StudyCycleConfig | undefined;

    const nextCycles = cyclesRef.current.map((c) => {
      if (c.cycle_number !== cycleNumber) return c;
      targetCycle = c;
      return {
        ...c,
        subjects: c.subjects.map((sub) => {
          if (sub.id !== subjectId) return sub;
          const currentStudied = sub.studied_minutes || 0;
          const blockMins = sub.block_minutes || 15;
          const blockIdx = Math.floor(currentStudied / blockMins);

          const currentAssignments = [...(sub.assigned_notebooks || [])];
          if (notebookCode) {
            currentAssignments[blockIdx] = notebookCode;
          }

          updatedSub = {
            ...sub,
            studied_minutes: currentStudied + minutes,
            assigned_notebooks: currentAssignments,
          };
          return updatedSub;
        }),
      };
    });

    cyclesRef.current = nextCycles;
    setCycles(nextCycles);

    const activeC = targetCycle || cyclesRef.current.find((c) => c.cycle_number === cycleNumber);
    const subCode = updatedSub?.code || (updatedSub?.name ? resolveSubjectCode(updatedSub.name) : undefined);
    const nowIso = new Date().toISOString();

    // Cria o item da sessão de estudo sempre
    const newSessionItem: StudySessionItem = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `sess-${Date.now()}`,
      user_id: userId || undefined,
      cycle_id: activeC?.id,
      subject_id: subjectId,
      subject_code: subCode,
      duration_seconds: minutes * 60,
      completed_at: nowIso,
      mode: 'countdown',
      notes: notebookCode || null,
    };

    // Atualiza o estado de sessões e cache local imediatamente
    setStudySessions((prev) => {
      const updated = [newSessionItem, ...prev];
      try {
        const userStorage = getStorageKeys(userId);
        localStorage.setItem(userStorage.STUDY_SESSIONS, JSON.stringify(updated));
        localStorage.setItem(userStorage.CYCLES, JSON.stringify(nextCycles));
      } catch {}
      return updated;
    });

    // Persistência em nuvem (Supabase) via RPC atômico com fallback
    if (updatedSub && userId && isUUID(subjectId) && activeC && isUUID(activeC.id)) {
      supabase
        .rpc('complete_study_block', {
          p_cycle_id: activeC.id,
          p_subject_id: subjectId,
          p_duration_seconds: minutes * 60,
          p_notebook_code: notebookCode || null,
        })
        .then(({ error }) => {
          if (error) {
            console.warn('Fallback: executando persistência direta no Supabase:', error.message);
            const meta = {
              code: subCode,
              assigned_notebooks: updatedSub!.assigned_notebooks,
              selected_notebook_ids: updatedSub!.selected_notebook_ids,
              is_revision: Boolean(updatedSub!.is_revision),
              block_minutes: updatedSub!.block_minutes || 15,
              last_studied: notebookCode,
            };

            supabase
              .from('cycle_subjects')
              .update({
                studied_minutes: updatedSub!.studied_minutes,
                notes: JSON.stringify(meta),
              })
              .eq('id', subjectId);

            supabase.from('study_sessions').insert({
              user_id: userId,
              cycle_id: activeC!.id,
              subject_id: subjectId,
              duration_seconds: minutes * 60,
              blocks_count: Math.max(1, Math.round(minutes / 15)),
              mode: 'countdown',
              notes: notebookCode || null,
              completed_at: nowIso,
            });
          }
        });
    }
  };

  const recordQuestions = (
    cycleNumber: number,
    subjectId: string,
    solved: number,
    correct: number,
    notebookId?: string
  ) => {
    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== cycleNumber) return c;
        return {
          ...c,
          subjects: c.subjects.map((sub) => {
            if (sub.id !== subjectId) return sub;
            return {
              ...sub,
              questions_solved: (sub.questions_solved || 0) + solved,
              questions_correct: (sub.questions_correct || 0) + correct,
            };
          }),
        };
      })
    );

    if (notebookId) {
      setCatalogNotebooks((prev) =>
        prev.map((nb) => {
          if (nb.id === notebookId) {
            const newSolved = (nb.questions_solved || 0) + solved;
            const newCorrect = (nb.questions_correct || 0) + correct;
            const isCompleted = nb.questions_count > 0 && newSolved >= nb.questions_count;
            return {
              ...nb,
              questions_solved: newSolved,
              questions_correct: newCorrect,
              is_completed: isCompleted || Boolean(nb.is_completed),
            };
          }
          return nb;
        })
      );
    }
  };

  const updateNotebookStats = (id: string, solved: number, correct: number) => {
    setCatalogNotebooks((prev) =>
      prev.map((nb) => {
        if (nb.id !== id) return nb;
        const safeSolved = Math.max(0, solved);
        const isCompleted = nb.questions_count > 0 && safeSolved >= nb.questions_count;
        return {
          ...nb,
          questions_solved: safeSolved,
          questions_correct: Math.max(0, Math.min(safeSolved, correct)),
          is_completed: isCompleted,
        };
      })
    );
  };

  const addQuestionRecord = (record: Omit<QuestionRecord, 'id' | 'created_at'>) => {
    const newId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `qr-${Date.now()}`;
    const newRecord: QuestionRecord = {
      ...record,
      id: newId,
      created_at: new Date().toISOString(),
    };

    setQuestionRecords((prev) => {
      const updated = [newRecord, ...prev];
      if (userId) {
        try {
          const userStorage = getStorageKeys(userId);
          localStorage.setItem(userStorage.QUESTION_RECORDS, JSON.stringify(updated));
        } catch (e) {
          console.warn('Erro ao salvar questionRecords:', e);
        }
      }
      return updated;
    });

    recordQuestions(
      record.cycle_number,
      record.subject_id,
      record.solved,
      record.correct,
      record.notebook_id
    );

    // Persistência em nuvem (Supabase)
    if (userId) {
      supabase
        .from('question_records')
        .insert({
          id: newId,
          user_id: userId,
          cycle_number: record.cycle_number,
          subject_id: record.subject_id,
          subject_code: record.subject_code,
          subject_name: record.subject_name,
          notebook_id: record.notebook_id || null,
          notebook_name: record.notebook_name || null,
          solved: record.solved,
          correct: record.correct,
          notes: record.notes || null,
        })
        .then(({ error }) => {
          if (error) console.warn('Erro ao persistir question_records:', error);
        });

      if (isUUID(record.subject_id)) {
        const sub = activeCycleSubjects.find((s) => s.id === record.subject_id);
        if (sub) {
          supabase
            .from('cycle_subjects')
            .update({
              questions_solved: (sub.questions_solved || 0) + record.solved,
              questions_correct: (sub.questions_correct || 0) + record.correct,
            })
            .eq('id', record.subject_id)
            .then();
        }
      }
    }
  };

  const updateQuestionRecord = (id: string, data: Partial<QuestionRecord>) => {
    setQuestionRecords((prev) => {
      const existing = prev.find((r) => r.id === id);
      if (!existing) return prev;

      const newSolved = data.solved !== undefined ? data.solved : existing.solved;
      const newCorrect = data.correct !== undefined ? data.correct : existing.correct;
      const diffSolved = newSolved - existing.solved;
      const diffCorrect = newCorrect - existing.correct;

      if (diffSolved !== 0 || diffCorrect !== 0) {
        if (existing.notebook_id) {
          setCatalogNotebooks((nbs) =>
            nbs.map((nb) => {
              if (nb.id === existing.notebook_id) {
                const s = Math.max(0, (nb.questions_solved || 0) + diffSolved);
                const c = Math.max(0, (nb.questions_correct || 0) + diffCorrect);
                const isCompleted = nb.questions_count > 0 && s >= nb.questions_count;
                return {
                  ...nb,
                  questions_solved: s,
                  questions_correct: c,
                  is_completed: isCompleted,
                };
              }
              return nb;
            })
          );
        }

        setCycles((cycs) =>
          cycs.map((c) => {
            if (c.cycle_number !== existing.cycle_number) return c;
            return {
              ...c,
              subjects: c.subjects.map((sub) => {
                if (sub.id !== existing.subject_id && sub.code !== existing.subject_code) return sub;
                return {
                  ...sub,
                  questions_solved: Math.max(0, (sub.questions_solved || 0) + diffSolved),
                  questions_correct: Math.max(0, (sub.questions_correct || 0) + diffCorrect),
                };
              }),
            };
          })
        );
      }

      const updated = prev.map((r) => (r.id === id ? { ...r, ...data } : r));
      if (userId) {
        try {
          const userStorage = getStorageKeys(userId);
          localStorage.setItem(userStorage.QUESTION_RECORDS, JSON.stringify(updated));
        } catch (e) {
          console.warn('Erro ao salvar questionRecords:', e);
        }
      }
      return updated;
    });
  };

  const deleteQuestionRecord = (id: string) => {
    setQuestionRecords((prev) => {
      const existing = prev.find((r) => r.id === id);
      if (!existing) return prev;

      if (existing.notebook_id) {
        setCatalogNotebooks((nbs) =>
          nbs.map((nb) => {
            if (nb.id === existing.notebook_id) {
              const s = Math.max(0, (nb.questions_solved || 0) - existing.solved);
              const c = Math.max(0, (nb.questions_correct || 0) - existing.correct);
              const isCompleted = nb.questions_count > 0 && s >= nb.questions_count;
              return {
                ...nb,
                questions_solved: s,
                questions_correct: c,
                is_completed: isCompleted,
              };
            }
            return nb;
          })
        );
      }

      setCycles((cycs) =>
        cycs.map((c) => {
          if (c.cycle_number !== existing.cycle_number) return c;
          return {
            ...c,
            subjects: c.subjects.map((sub) => {
              if (sub.id !== existing.subject_id && sub.code !== existing.subject_code) return sub;
              return {
                ...sub,
                questions_solved: Math.max(0, (sub.questions_solved || 0) - existing.solved),
                questions_correct: Math.max(0, (sub.questions_correct || 0) - existing.correct),
              };
            }),
          };
        })
      );

      const updated = prev.filter((r) => r.id !== id);
      if (userId) {
        try {
          const userStorage = getStorageKeys(userId);
          localStorage.setItem(userStorage.QUESTION_RECORDS, JSON.stringify(updated));
        } catch (e) {
          console.warn('Erro ao salvar questionRecords:', e);
        }
      }
      if (userId) {
        if (isUUID(id)) {
          supabase.from('question_records').delete().eq('id', id).then();
        } else if (existing.notes) {
          supabase
            .from('question_records')
            .delete()
            .eq('user_id', userId)
            .eq('notes', existing.notes)
            .then();
        }
      }
      return updated;
    });
  };

  const setStudyMode = (mode: StudyMode) => {
    setStudyModeState(mode);
    setEvolutionState((prev) => ({ ...prev, study_mode: mode }));
    if (userId) {
      try {
        const userStorage = getStorageKeys(userId);
        localStorage.setItem(userStorage.STUDY_MODE, mode);
      } catch (e) {
        console.warn('Erro ao salvar modo de estudo:', e);
      }
      if (isUUID(userId)) {
        supabase
          .from('user_evolution_state')
          .update({ study_mode: mode, updated_at: new Date().toISOString() })
          .eq('user_id', userId)
          .then(({ error }) => {
            if (error) console.warn('Aviso: sync setStudyMode no Supabase:', error.message);
          });
      }
    }
  };

  const updateExamDetails = (examDate: string | null, targetName: string, dailyGoal?: number) => {
    setEvolutionState((prev) => {
      const next: EvolutionState = {
        ...prev,
        exam_date: examDate,
        exam_target_name: targetName,
        daily_questions_goal: dailyGoal !== undefined ? dailyGoal : (prev.daily_questions_goal || 60),
      };
      if (isUUID(userId)) {
        supabase
          .from('user_evolution_state')
          .update({
            exam_date: examDate,
            exam_target_name: targetName,
            daily_questions_goal: next.daily_questions_goal,
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', userId)
          .then(({ error }) => {
            if (error) console.warn('Aviso: sync updateExamDetails no Supabase:', error.message);
          });
      }
      return next;
    });
  };

  const syncChatMessageToSupabase = useCallback(
    (msg: SubjectChatMessage) => {
      if (!userId || !isUUID(userId)) return;
      supabase
        .from('subject_chat_messages')
        .upsert({
          id: msg.id,
          user_id: userId,
          subject_code: msg.subject_code,
          sender: msg.sender,
          sender_name: msg.sender_name,
          message: msg.message,
          type: msg.type || 'chat_geral',
          metadata: msg.metadata || {},
          created_at: msg.created_at,
        })
        .then(({ error }) => {
          if (error) {
            console.warn('Aviso: sync subject_chat_messages no Supabase:', error.message);
          }
        });
    },
    [userId, supabase, isUUID]
  );

  const recordLearningAccuracy = useCallback(
    (
      subjectCode: string,
      notebookId: string,
      accuracyPercentage: number,
      cycleNumber = 1
    ) => {
      const code = subjectCode.trim().toUpperCase();
      const accuracy = Math.max(0, Math.min(100, accuracyPercentage));
      const targetSub = catalogSubjects.find((s) => s.code.toUpperCase() === code);
      const targetNb = catalogNotebooks.find((nb) => nb.id === notebookId);

      const subName = targetSub?.name || code;
      const nbName = targetNb?.name || `Caderno ${notebookId}`;
      const prevAccuracy = targetNb?.accuracy_percentage;
      const prevGroupLevel = targetNb?.group_level || 0;
      const currentPass = targetNb?.pass_count || 1;
      const prevStage = targetNb?.current_stage || 'initial_run';
      const prevHistory = targetNb?.pass_history || [];

      let nextStatus: NotebookLearningStatus = 'em_estudo';
      let nextPass = currentPass;
      let nextStage: 'initial_run' | 'clearing_errors' | 'second_pass_pending' | 'stand_by' | 'agrupado' = 'initial_run';
      let feedback = '';
      let stageLabel = '';

      if (accuracy < 90) {
        nextStatus = 'refazer_erros';
        nextStage = 'clearing_errors';
        nextPass = currentPass;
        feedback =
          `[${currentPass}ª Passagem] Deve zerar as questões erradas e refazer até que o percentual total do caderno atinja 100% e depois disso, zerar todo o caderno e refazer.`;
        stageLabel = `${currentPass}ª Passagem: ${accuracy}% (<90%) - Zerar Erros`;
      } else if (accuracy < 100) {
        nextStatus = 'refazer_erros';
        nextStage = 'clearing_errors';
        nextPass = currentPass;
        feedback =
          `[${currentPass}ª Passagem] Deve zerar as questões erradas e refazer até que o percentual total do caderno atinja 100% e colocar o caderno em Stand By até que qualquer outro caderno da mesma disciplina esteja em Stand by.`;
        stageLabel = `${currentPass}ª Passagem: ${accuracy}% (≥90%) - Zerar Erros rumo ao Stand By`;
      } else {
        // 100%
        if (prevAccuracy !== undefined && prevAccuracy < 90) {
          // Zerou os erros de uma passagem que teve <90%: avança a passagem e instrui reiniciar o caderno do zero
          nextPass = currentPass + 1;
          nextStatus = 'em_estudo';
          nextStage = 'second_pass_pending';
          feedback =
            `🎉 Parabéns! Você zerou todas as questões erradas da ${currentPass}ª passagem (100%). Agora zere todo o caderno no TEC Concursos e inicie a ${nextPass}ª passagem completa!`;
          stageLabel = `${currentPass}ª Passagem: Erros Zerados (100%) ➔ Reinício para ${nextPass}ª Passagem`;
        } else {
          // Atingiu 100% vindo de >= 90% ou direto: Stand By!
          nextStatus = 'stand_by';
          nextStage = 'stand_by';
          nextPass = currentPass;
          feedback =
            `🏆 Excelente! Caderno 100% dominado na ${currentPass}ª passagem. O caderno entrou em STAND BY aguardando outro caderno da mesma disciplina para gerar um Caderno Agrupado.`;
          stageLabel = `${currentPass}ª Passagem: 100% Dominado ➔ Stand By`;
        }
      }

      let generatedMergedNotebook: NotebookItem | undefined;
      let isFinalMaster = false;
      let partnerNb: NotebookItem | undefined;

      const newHistoryItem = {
        pass_number: currentPass,
        accuracy,
        date: new Date().toISOString(),
        stage_label: stageLabel,
        feedback,
      };

      const updatedPassHistory = [newHistoryItem, ...prevHistory];

      // 1. Atualiza o catálogo de cadernos
      setCatalogNotebooks((prevNbs) => {
        let updatedNbs = prevNbs.map((nb) => {
          if (nb.id === notebookId) {
            return {
              ...nb,
              accuracy_percentage: accuracy,
              learning_status: nextStatus,
              pass_count: nextPass,
              current_stage: nextStage,
              pass_history: updatedPassHistory,
              last_feedback: feedback,
              is_completed: accuracy >= 90,
              updated_at: new Date().toISOString(),
            };
          }
          return nb;
        });

        // 2. FUSÃO AUTOMÁTICA EM STAND BY:
        // Se entrou em stand_by, procura outro caderno da mesma matéria no mesmo nível também em stand_by
        let promotedPhase: SubjectMethodPhase | null = null;

        if (nextStatus === 'stand_by') {
          partnerNb = updatedNbs.find(
            (nb) =>
              nb.subject_code.toUpperCase() === code &&
              nb.id !== notebookId &&
              nb.learning_status === 'stand_by' &&
              (nb.group_level || 0) === prevGroupLevel
          );

          if (partnerNb) {
            const nextLevel = prevGroupLevel + 1;
            const cleanNameA =
              targetNb?.name?.split(' - ').slice(1).join(' - ') || targetNb?.name || 'A';
            const cleanNameB =
              partnerNb.name?.split(' - ').slice(1).join(' - ') || partnerNb.name || 'B';

            const newGrpId = `nb-grp-${Date.now()}`;
            const targetOrder = targetNb?.display_order || 1;
            const partnerOrder = partnerNb.display_order || 1;
            const minOrder = Math.min(targetOrder, partnerOrder);

            const newGroupedNb: NotebookItem = {
              id: newGrpId,
              subject_code: code,
              name: `${code} - CAAN${nextLevel} (${cleanNameA} + ${cleanNameB})`,
              topics: `Agrupamento de Maestria Nível ${nextLevel} [${targetNb?.topics || ''} + ${partnerNb.topics || ''}]`,
              questions_count: (targetNb?.questions_count || 100) + (partnerNb.questions_count || 100),
              display_order: minOrder,
              learning_status: 'em_estudo',
              pass_count: 1,
              current_stage: 'initial_run',
              group_level: nextLevel,
              is_grouped: true,
              merged_from_ids: [notebookId, partnerNb.id],
              updated_at: new Date().toISOString(),
            };

            generatedMergedNotebook = newGroupedNb;

            // Marca os dois originais como 'agrupado' (saem da fila de estudo ativo)
            updatedNbs = updatedNbs.map((nb) => {
              if (nb.id === notebookId || nb.id === partnerNb!.id) {
                return {
                  ...nb,
                  learning_status: 'agrupado' as NotebookLearningStatus,
                  current_stage: 'agrupado' as const,
                  last_feedback: `Integrado ao Caderno Agrupado ${code} - CAAN${nextLevel}`,
                };
              }
              return nb;
            });

            // Adiciona o novo caderno agrupado na ordem sequencial
            updatedNbs.push(newGroupedNb);

            // Verifica se este agrupamento gerou o Caderno Mestre Único (Apologista)
            const remainingActiveForSub = updatedNbs.filter(
              (nb) => nb.subject_code.toUpperCase() === code && nb.learning_status !== 'agrupado'
            );
            if (remainingActiveForSub.length === 1 && remainingActiveForSub[0].is_grouped) {
              isFinalMaster = true;
              promotedPhase = 'apologista';
            } else {
              const currentSubPhase = evolutionState.subject_phases?.[code] || 'bereano';
              if (currentSubPhase !== 'obreiro_aprovado' && currentSubPhase !== 'apologista') {
                promotedPhase = 'obreiro_aprovado';
              }
            }

            // Atualiza fases e emite notificação
            setEvolutionState((prevEvo) => {
              const newPhases = { ...prevEvo.subject_phases };
              if (promotedPhase) {
                newPhases[code] = promotedPhase;
              }
              return {
                ...prevEvo,
                subject_phases: newPhases,
                notifications: [
                  {
                    id: `notif-merge-${Date.now()}`,
                    type: promotedPhase ? 'fase_metodologica' : 'fusao_cadernos',
                    title: promotedPhase === 'apologista'
                      ? `👑 GLÓRIA: APOLOGISTA em ${subName}!`
                      : promotedPhase === 'obreiro_aprovado'
                      ? `⚔️ Nova Fase: OBREIRO APROVADO em ${subName}!`
                      : `🧬 Novo Caderno Agrupado ${code} - CAAN${nextLevel}!`,
                    message: promotedPhase === 'apologista'
                      ? `Todos os cadernos de ${subName} foram sintetizados no Caderno Mestre Único!`
                      : `Os cadernos "${targetNb?.name}" e "${partnerNb?.name}" foram agrupados gerando o CAAN${nextLevel}. Acesse o TEC Concursos para unificar as pastas!`,
                    reward_text: `Caderno Agrupado CAAN${nextLevel} liberado`,
                    created_at: new Date().toISOString(),
                    read: false,
                  },
                  ...prevEvo.notifications,
                ],
              };
            });
          }
        }

        // Verifica transição Bereano -> Discípulo caso não tenha havido fusão
        if (!generatedMergedNotebook) {
          const currentSubPhase = evolutionState.subject_phases?.[code] || 'bereano';
          if (currentSubPhase === 'bereano') {
            const subNbs = updatedNbs.filter((nb) => nb.subject_code.toUpperCase() === code);
            const allHavePassed =
              subNbs.length >= 30 &&
              subNbs.every(
                (nb) =>
                  (nb.pass_count || 0) >= 1 &&
                  (nb.accuracy_percentage !== undefined || (nb.pass_history && nb.pass_history.length > 0))
              );

            if (allHavePassed) {
              promotedPhase = 'discipulo';
              setEvolutionState((prevEvo) => ({
                ...prevEvo,
                subject_phases: {
                  ...prevEvo.subject_phases,
                  [code]: 'discipulo',
                },
                notifications: [
                  {
                    id: `notif-discipulo-${Date.now()}`,
                    type: 'fase_metodologica',
                    title: `🛡️ Nova Fase: 2ª Passagem (Refinamento) em ${subName}!`,
                    message: `Abençoado, você completou a 1ª passada nos cadernos sequenciais de ${subName}. A teoria dos comentários foi construída com sucesso!`,
                    reward_text: `2ª Passagem Desbloqueada`,
                    created_at: new Date().toISOString(),
                    read: false,
                  },
                  ...prevEvo.notifications,
                ],
              }));
              const discipuloChatMsg: SubjectChatMessage = {
                id: `msg-discipulo-${Date.now()}`,
                user_id: userId || undefined,
                subject_code: code,
                sender: 'mentor',
                sender_name: 'Mentor Cronos',
                message: `Parabéns, abençoado! Você concluiu a 1ª bateria completa nos cadernos de ${subName} e evoluiu para a 2ª Passagem (Refinamento)! Agora refinaremos erros e repetiremos cadernos sequencialmente no Método do Ciclo Contínuo para elevar o aproveitamento rumo ao Stand By (≥90%).`,
                type: 'mudanca_fase',
                metadata: {
                  previous_phase: 'bereano',
                  new_phase: 'discipulo',
                },
                created_at: new Date().toISOString(),
              };
              setSubjectChatMessages((prev) => [discipuloChatMsg, ...prev]);
              syncChatMessageToSupabase(discipuloChatMsg);
            }
          }
        }

        return updatedNbs;
      });

      // 3. Registra histórico de aprendizado
      const learningRecordId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `lr-${Date.now()}`;
      const solvedCount = targetNb?.questions_count || 100;
      const correctCount = Math.min(solvedCount, Math.max(0, Math.round((solvedCount * accuracy) / 100)));

      const newRecord: LearningRecord = {
        id: learningRecordId,
        user_id: userId || undefined,
        cycle_number: cycleNumber,
        subject_code: code,
        subject_name: subName,
        notebook_id: notebookId,
        notebook_name: nbName,
        pass_number: currentPass,
        accuracy_percentage: accuracy,
        previous_accuracy: prevAccuracy,
        feedback_message: feedback,
        status_at_time: nextStatus,
        notes: JSON.stringify({
          type: 'learning_record',
          pass_number: currentPass,
          accuracy_percentage: accuracy,
          feedback_message: feedback,
          status_at_time: nextStatus,
          stage_label: stageLabel,
        }),
        created_at: new Date().toISOString(),
      };

      setLearningRecords((prev) => [newRecord, ...prev]);

      // 4. MENSAGEM HUMANIZADA NO CHAT DO MENTOR POR MATÉRIA:
      if (generatedMergedNotebook) {
        const curPhase = evolutionState.subject_phases?.[code] || 'bereano';
        const isFirstObreiro = curPhase !== 'obreiro_aprovado' && curPhase !== 'apologista';
        const nextLvl = (prevGroupLevel || 0) + 1;

        if (isFinalMaster) {
          const apologistaMsg: SubjectChatMessage = {
            id: `msg-apologista-${Date.now()}`,
            user_id: userId || undefined,
            subject_code: code,
            sender: 'mentor',
            sender_name: 'Mentor Cronos',
            message: `🏆 GLÓRIA E HONRA! Você alcançou o nível supremo de APOLOGISTA em ${subName}! Todos os 30 cadernos da disciplina foram agrupados no Caderno Mestre Consolidado. Sua retenção nesta matéria atingiu o patamar de excelência máxima para a prova!`,
            type: 'mudanca_fase',
            metadata: {
              previous_phase: 'obreiro_aprovado',
              new_phase: 'apologista',
              grouped_code: generatedMergedNotebook.name,
            },
            created_at: new Date().toISOString(),
          };
          setSubjectChatMessages((prev) => [apologistaMsg, ...prev]);
          syncChatMessageToSupabase(apologistaMsg);
        } else if (isFirstObreiro) {
          const obreiroMsg: SubjectChatMessage = {
            id: `msg-obreiro-${Date.now()}`,
            user_id: userId || undefined,
            subject_code: code,
            sender: 'mentor',
            sender_name: 'Mentor Cronos',
            message: `Parabéns, você evoluiu para Obreiro Aprovado! Em ${subName}, os cadernos "${targetNb?.name}" e "${partnerNb?.name}" foram dominados e agrupados, gerando o ${code} - CAAN${nextLvl}. Faça o agrupamento no TEC Concursos e me avise por aqui clicando no botão abaixo.`,
            type: 'acao_tec',
            metadata: {
              notebook_id: generatedMergedNotebook.id,
              notebook_name: generatedMergedNotebook.name,
              previous_phase: curPhase,
              new_phase: 'obreiro_aprovado',
              tec_action_required: true,
              tec_action_completed: false,
              merged_notebooks: [targetNb?.name || 'A', partnerNb?.name || 'B'],
              grouped_code: `CAAN${nextLvl}`,
            },
            created_at: new Date().toISOString(),
          };
          setSubjectChatMessages((prev) => [obreiroMsg, ...prev]);
          syncChatMessageToSupabase(obreiroMsg);
        } else {
          const grpMsg: SubjectChatMessage = {
            id: `msg-grp-${Date.now()}`,
            user_id: userId || undefined,
            subject_code: code,
            sender: 'mentor',
            sender_name: 'Mentor Cronos',
            message: `Excelente progresso em Obreiro Aprovado! Em ${subName}, os cadernos "${targetNb?.name}" e "${partnerNb?.name}" atingiram 100% e foram agrupados no ${code} - CAAN${nextLvl}. Faça o agrupamento dessas pastas no TEC Concursos e confirme abaixo!`,
            type: 'acao_tec',
            metadata: {
              notebook_id: generatedMergedNotebook.id,
              notebook_name: generatedMergedNotebook.name,
              tec_action_required: true,
              tec_action_completed: false,
              merged_notebooks: [targetNb?.name || 'A', partnerNb?.name || 'B'],
              grouped_code: `CAAN${nextLvl}`,
            },
            created_at: new Date().toISOString(),
          };
          setSubjectChatMessages((prev) => [grpMsg, ...prev]);
          syncChatMessageToSupabase(grpMsg);
        }
      } else {
        const curPhase = evolutionState.subject_phases?.[code] || 'bereano';
        if (accuracy < 90) {
          const fbMsg: SubjectChatMessage = {
            id: `msg-fb-${Date.now()}`,
            user_id: userId || undefined,
            subject_code: code,
            sender: 'mentor',
            sender_name: 'Mentor Cronos',
            message: `Registrado: ${accuracy.toFixed(1)}% no caderno ${nbName} (${currentPass}ª Passagem). O método orienta: como ficou abaixo de 90%, leia com atenção os comentários no TEC Concursos e refaça as questões erradas até alcançar 100%, para então reiniciar o caderno completo.`,
            type: 'feedback_lancamento',
            metadata: {
              notebook_id: notebookId,
              notebook_name: nbName,
              accuracy,
              pass_number: currentPass,
            },
            created_at: new Date().toISOString(),
          };
          setSubjectChatMessages((prev) => [fbMsg, ...prev]);
          syncChatMessageToSupabase(fbMsg);
        } else if (accuracy < 100) {
          const fbMsg: SubjectChatMessage = {
            id: `msg-fb-${Date.now()}`,
            user_id: userId || undefined,
            subject_code: code,
            sender: 'mentor',
            sender_name: 'Mentor Cronos',
            message: `Ótimo desempenho! ${accuracy.toFixed(1)}% no caderno ${nbName} (${currentPass}ª Passagem). Você já está na faixa de alta retenção (≥90%). Agora é só zerar as poucas questões erradas para colocar este caderno em Stand By rumo ao agrupamento!`,
            type: 'feedback_lancamento',
            metadata: {
              notebook_id: notebookId,
              notebook_name: nbName,
              accuracy,
              pass_number: currentPass,
            },
            created_at: new Date().toISOString(),
          };
          setSubjectChatMessages((prev) => [fbMsg, ...prev]);
          syncChatMessageToSupabase(fbMsg);
        } else {
          const fbMsg: SubjectChatMessage = {
            id: `msg-fb-${Date.now()}`,
            user_id: userId || undefined,
            subject_code: code,
            sender: 'mentor',
            sender_name: 'Mentor Cronos',
            message: `Perfeito! 100% de aproveitamento no caderno ${nbName} (${currentPass}ª Passagem). O caderno atingiu o domínio e está em STAND BY, aguardando o próximo caderno da disciplina atingir a meta para realizarmos a fusão.`,
            type: 'feedback_lancamento',
            metadata: {
              notebook_id: notebookId,
              notebook_name: nbName,
              accuracy,
              pass_number: currentPass,
            },
            created_at: new Date().toISOString(),
          };
          setSubjectChatMessages((prev) => [fbMsg, ...prev]);
          syncChatMessageToSupabase(fbMsg);
        }
      }

      // PERSISTÊNCIA NATIVA NO SUPABASE
      if (userId) {
        const activeSub = activeCycleSubjects.find((s) => s.code?.toUpperCase() === code || s.name.includes(code));
        const subId = activeSub?.id || `sub-${code}`;

        supabase
          .from('question_records')
          .insert({
            id: learningRecordId,
            user_id: userId,
            cycle_number: cycleNumber,
            subject_id: subId,
            subject_code: code,
            subject_name: subName,
            notebook_id: notebookId,
            notebook_name: nbName,
            solved: solvedCount,
            correct: correctCount,
            notes: JSON.stringify({
              type: 'learning_record',
              pass_number: currentPass,
              accuracy_percentage: accuracy,
              feedback_message: feedback,
              status_at_time: nextStatus,
              stage_label: stageLabel,
            }),
          })
          .then(({ error }) => {
            if (error) {
              console.warn('Erro ao salvar no question_records do Supabase:', error);
            }
          });

        supabase
          .from('learning_records')
          .insert({
            id: learningRecordId,
            user_id: userId,
            cycle_number: cycleNumber,
            subject_code: code,
            subject_name: subName,
            notebook_id: notebookId,
            notebook_name: nbName,
            pass_number: currentPass,
            accuracy_percentage: accuracy,
            feedback_message: feedback,
            status_at_time: nextStatus,
          })
          .then(
            () => {},
            () => {}
          );
      }

      return {
        feedback,
        status: nextStatus,
        passNumber: nextPass,
        generatedMergedNotebook,
      };
    },
    [catalogSubjects, catalogNotebooks, activeCycleSubjects, userId, supabase, evolutionState.subject_phases, syncChatMessageToSupabase]
  );

  const sendSubjectChatMessage = useCallback(
    (
      subjectCode: string,
      message: string,
      sender: 'mentor' | 'aluno' = 'aluno',
      metadata?: SubjectChatMessage['metadata']
    ) => {
      const code = subjectCode.trim().toUpperCase();
      const targetSub = catalogSubjects.find((s) => s.code.toUpperCase() === code);
      const subName = targetSub?.name || code;

      const newMsg: SubjectChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        user_id: userId || undefined,
        subject_code: code,
        sender,
        sender_name: sender === 'mentor' ? 'Mentor Cronos' : 'Você',
        message,
        type: metadata?.tec_action_required ? 'acao_tec' : sender === 'aluno' ? 'nota_estudo' : 'chat_geral',
        metadata,
        created_at: new Date().toISOString(),
      };

      setSubjectChatMessages((prev) => [newMsg, ...prev]);
      syncChatMessageToSupabase(newMsg);
    },
    [userId, catalogSubjects, syncChatMessageToSupabase]
  );

  const confirmTecAction = useCallback(
    (messageId: string) => {
      setSubjectChatMessages((prev) => {
        let confirmedSubCode = 'LP';
        let grpCode = 'CAAN';
        const updated = prev.map((msg) => {
          if (msg.id === messageId) {
            confirmedSubCode = msg.subject_code;
            grpCode = msg.metadata?.grouped_code || 'CAAN';
            return {
              ...msg,
              metadata: {
                ...msg.metadata,
                tec_action_completed: true,
              },
            };
          }
          return msg;
        });

        const confirmMsg: SubjectChatMessage = {
          id: `msg-confirm-${Date.now()}`,
          user_id: userId || undefined,
          subject_code: confirmedSubCode,
          sender: 'aluno',
          sender_name: 'Você',
          message: `✅ Agrupamento do caderno ${grpCode} realizado com sucesso no TEC Concursos!`,
          type: 'nota_estudo',
          created_at: new Date().toISOString(),
        };

        const mentorPraise: SubjectChatMessage = {
          id: `msg-praise-${Date.now()}`,
          user_id: userId || undefined,
          subject_code: confirmedSubCode,
          sender: 'mentor',
          sender_name: 'Mentor Cronos',
          message: `Excelente! Seu agrupamento no TEC Concursos foi confirmado. Este caderno agora lidera sua fila de estudos consolidada!`,
          type: 'chat_geral',
          created_at: new Date().toISOString(),
        };

        // Sincronização em nuvem da ação no Supabase
        if (userId && isUUID(userId)) {
          supabase
            .from('subject_chat_messages')
            .update({
              metadata: {
                tec_action_completed: true,
              },
            })
            .eq('id', messageId)
            .then();

          syncChatMessageToSupabase(confirmMsg);
          syncChatMessageToSupabase(mentorPraise);
        }

        return [mentorPraise, confirmMsg, ...updated];
      });
    },
    [userId, supabase, isUUID, syncChatMessageToSupabase]
  );

  const generateInitialContinuousCycle = useCallback(
    async (chosenSubjectCodes: string[]) => {
      if (chosenSubjectCodes.length !== 3) {
        console.warn('Método do Ciclo Contínuo requer exatamente 3 disciplinas iniciais.');
        return;
      }

      // 1. Localiza as 3 matérias no catálogo do acervo
      const selectedSubjects = catalogSubjects.filter((s) =>
        chosenSubjectCodes.map((c) => c.toUpperCase()).includes(s.code.toUpperCase())
      );

      // 2. Para cada uma das 3 matérias, busca os 5 primeiros cadernos sequenciais
      const cycle1Subjects: CycleSubjectItem[] = selectedSubjects.map((sub, idx) => {
        const subNotebooks = catalogNotebooks
          .filter((nb) => nb.subject_code.toUpperCase() === sub.code.toUpperCase())
          .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

        // Pega até os 5 primeiros cadernos em ordem
        const initial5 = subNotebooks.slice(0, 5);
        const assignedIds = initial5.map((nb) => nb.id);

        return {
          id: `cs-${Date.now()}-1-${idx + 1}`,
          code: sub.code,
          name: sub.name,
          group: sub.group,
          color: sub.color,
          blocks: 4,
          block_minutes: 15,
          total_minutes: 60,
          studied_minutes: 0,
          questions_solved: 0,
          questions_correct: 0,
          display_order: idx + 1,
          assigned_notebooks: assignedIds,
          selected_notebook_ids: assignedIds,
        };
      });

      const newCycle1: StudyCycleConfig = {
        id: `cycle-${Date.now()}-1`,
        cycle_number: 1,
        name: 'Ciclo Contínuo',
        description: 'Ciclo de largada com 3 disciplinas prioritárias e 5 cadernos sequenciais cada.',
        is_unlocked: true,
        is_completed: false,
        subjects: cycle1Subjects,
      };

      setCycles((prev) => {
        const otherCycles = prev.filter((c) => c.cycle_number !== 1);
        return [newCycle1, ...otherCycles].sort((a, b) => a.cycle_number - b.cycle_number);
      });
      setActiveStudyCycleNumberState(1);

      // Atualiza o cache local
      const userStorage = getStorageKeys(userId);
      try {
        localStorage.setItem(userStorage.CYCLES, JSON.stringify([newCycle1]));
        localStorage.setItem(userStorage.ACTIVE_CYCLE_NUM, '1');
      } catch {}

      // 3. Persistência em nuvem no Supabase
      if (userId && isUUID(userId)) {
        try {
          const { data: dbCycle } = await supabase
            .from('study_cycles')
            .select('id')
            .eq('user_id', userId)
            .eq('cycle_number', 1)
            .maybeSingle();

          let cycleId = dbCycle?.id;
          if (!cycleId) {
            const { data: createdCycle } = await supabase
              .from('study_cycles')
              .insert({
                user_id: userId,
                cycle_number: 1,
                name: 'Ciclo Contínuo',
                description: 'Ciclo de largada com 3 disciplinas prioritárias e 5 cadernos sequenciais cada.',
                is_unlocked: true,
                is_completed: false,
              })
              .select('id')
              .single();
            cycleId = createdCycle?.id;
          }

          if (cycleId) {
            await supabase.from('cycle_subjects').delete().eq('cycle_id', cycleId).eq('user_id', userId);

            const subjectsToInsert = cycle1Subjects.map((sub, idx) => ({
              user_id: userId,
              cycle_id: cycleId,
              name: sub.name,
              subject_group: sub.group,
              color: sub.color,
              allocated_minutes: sub.total_minutes,
              studied_minutes: 0,
              display_order: idx + 1,
              notes: JSON.stringify({
                code: sub.code,
                block_minutes: sub.block_minutes,
                assigned_notebooks: sub.assigned_notebooks,
              }),
            }));

            await supabase.from('cycle_subjects').insert(subjectsToInsert);
          }
        } catch (err) {
          console.error('Erro ao sincronizar Ciclo Contínuo gerado no Supabase:', err);
        }
      }

      // 4. Emite mensagem no Feed do Mentor orientando o abençoado
      const firstSub = selectedSubjects[0];
      const welcomeMsg: SubjectChatMessage = {
        id: `msg-generated-${Date.now()}`,
        user_id: userId || undefined,
        subject_code: firstSub ? firstSub.code : 'TODAS',
        sender: 'mentor',
        sender_name: 'Mentor Cronos',
        message: `Abençoado, seu Ciclo Contínuo foi gerado com sucesso no Método! Foram selecionadas 3 disciplinas (${selectedSubjects.map((s) => s.code).join(', ')}) com os 5 primeiros cadernos sequenciais de cada uma. Você é Bereiano nestas matérias. Sua primeira matéria da fila é ${firstSub?.name || 'sua disciplina inicial'}. Inicie seu bloco no cronômetro e resolva o Caderno 01 no TEC Concursos!`,
        type: 'chat_geral',
        created_at: new Date().toISOString(),
      };
      setSubjectChatMessages((prev) => [welcomeMsg, ...prev]);
      syncChatMessageToSupabase(welcomeMsg);
    },
    [catalogSubjects, catalogNotebooks, userId, isUUID, supabase, syncChatMessageToSupabase]
  );

  const generatePostEditalFullCycle = useCallback(
    async (targetExamName?: string) => {
      if (!catalogSubjects || catalogSubjects.length === 0) {
        console.warn('Nenhuma matéria cadastrada no catálogo.');
        return;
      }

      // 1. Mapeia TODAS as matérias cadastradas no acervo do edital
      const fullCycleSubjects: CycleSubjectItem[] = catalogSubjects.map((sub, idx) => {
        const subNotebooks = catalogNotebooks
          .filter((nb) => nb.subject_code.toUpperCase() === sub.code.toUpperCase())
          .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

        // Vincula todos os cadernos da matéria (sem limite de 5)
        const allNotebookIds = subNotebooks.map((nb) => nb.id);

        return {
          id: `cs-pe-${Date.now()}-${idx + 1}`,
          code: sub.code,
          name: sub.name,
          group: sub.group,
          color: sub.color,
          blocks: 4,
          block_minutes: 15,
          total_minutes: 60,
          studied_minutes: 0,
          questions_solved: 0,
          questions_correct: 0,
          display_order: idx + 1,
          assigned_notebooks: allNotebookIds,
          selected_notebook_ids: allNotebookIds,
        };
      });

      const examLabel = targetExamName ? ` - ${targetExamName}` : '';
      const newPostEditalCycle: StudyCycleConfig = {
        id: `cycle-${Date.now()}-pe`,
        cycle_number: 1,
        name: `Ciclo Reta Final (Pós-Edital)${examLabel}`,
        description: `Ciclo completo com todas as ${catalogSubjects.length} disciplinas do edital e 100% dos cadernos liberados.`,
        is_unlocked: true,
        is_completed: false,
        subjects: fullCycleSubjects,
      };

      setCycles((prev) => {
        const otherCycles = prev.filter((c) => c.cycle_number !== 1);
        return [newPostEditalCycle, ...otherCycles].sort((a, b) => a.cycle_number - b.cycle_number);
      });
      setActiveStudyCycleNumberState(1);

      // Atualiza o cache local
      const userStorage = getStorageKeys(userId);
      try {
        localStorage.setItem(userStorage.CYCLES, JSON.stringify([newPostEditalCycle]));
        localStorage.setItem(userStorage.ACTIVE_CYCLE_NUM, '1');
      } catch {}

      // Persistência em nuvem no Supabase
      if (userId && isUUID(userId)) {
        try {
          const { data: dbCycle } = await supabase
            .from('study_cycles')
            .select('id')
            .eq('user_id', userId)
            .eq('cycle_number', 1)
            .maybeSingle();

          let cycleId = dbCycle?.id;
          if (!cycleId) {
            const { data: createdCycle } = await supabase
              .from('study_cycles')
              .insert({
                user_id: userId,
                cycle_number: 1,
                name: newPostEditalCycle.name,
                description: newPostEditalCycle.description,
                is_unlocked: true,
                is_completed: false,
              })
              .select('id')
              .single();
            cycleId = createdCycle?.id;
          } else {
            await supabase
              .from('study_cycles')
              .update({
                name: newPostEditalCycle.name,
                description: newPostEditalCycle.description,
                is_completed: false,
              })
              .eq('id', cycleId);
          }

          if (cycleId) {
            await supabase.from('cycle_subjects').delete().eq('cycle_id', cycleId).eq('user_id', userId);

            const subjectsToInsert = fullCycleSubjects.map((sub, idx) => ({
              user_id: userId,
              cycle_id: cycleId,
              name: sub.name,
              subject_group: sub.group,
              color: sub.color,
              allocated_minutes: sub.total_minutes,
              studied_minutes: 0,
              display_order: idx + 1,
              notes: JSON.stringify({
                code: sub.code,
                block_minutes: sub.block_minutes,
                assigned_notebooks: sub.assigned_notebooks,
                selected_notebook_ids: sub.selected_notebook_ids,
              }),
            }));

            await supabase.from('cycle_subjects').insert(subjectsToInsert);
          }
        } catch (err) {
          console.error('Erro ao sincronizar Ciclo Pós-Edital no Supabase:', err);
        }
      }

      // Emite mensagem no Feed do Mentor orientando o concurseiro
      const mentorMsg: SubjectChatMessage = {
        id: `msg-pe-cycle-${Date.now()}`,
        user_id: userId || undefined,
        subject_code: 'TODAS',
        sender: 'mentor',
        sender_name: 'Mentor Cronos',
        message: `🔥 MODO PÓS-EDITAL: Ciclo Reta Final gerado com sucesso! Todas as ${catalogSubjects.length} disciplinas foram incluídas na rotação com 100% dos cadernos liberados. Mantenha o ritmo de prova diário no TEC Concursos!`,
        type: 'chat_geral',
        created_at: new Date().toISOString(),
      };
      setSubjectChatMessages((prev) => [mentorMsg, ...prev]);
      syncChatMessageToSupabase(mentorMsg);
    },
    [catalogSubjects, catalogNotebooks, userId, isUUID, supabase, syncChatMessageToSupabase]
  );

  const getSubjectPhase = useCallback(
    (subjectCode: string): SubjectMethodPhase => {
      const code = subjectCode.trim().toUpperCase();
      return evolutionState.subject_phases?.[code] || 'bereano';
    },
    [evolutionState.subject_phases]
  );

  const deleteLearningRecord = (id: string) => {
    setLearningRecords((prev) => {
      const updated = prev.filter((r) => r.id !== id);
      if (userId) {
        try {
          const userStorage = getStorageKeys(userId);
          localStorage.setItem(userStorage.LEARNING_RECORDS, JSON.stringify(updated));
        } catch {}
        if (isUUID(id)) {
          supabase.from('question_records').delete().eq('id', id).then();
          supabase.from('learning_records').delete().eq('id', id).then();
        }
      }
      return updated;
    });
  };

  const markNotificationAsRead = (id: string) => {
    setEvolutionState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const clearAllNotifications = () => {
    setEvolutionState((prev) => ({
      ...prev,
      notifications: [],
    }));
  };

  const checkEvolutionMilestones = useCallback(() => {
    setEvolutionState((prev) => {
      const startDate = new Date(prev.study_start_date || new Date().toISOString());
      const now = new Date();
      const diffMs = now.getTime() - startDate.getTime();
      const daysElapsed = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)));

      const newNotifications: EvolutionNotification[] = [...prev.notifications];
      let newUnlockedSubs = prev.unlocked_subjects_count || 3;
      const newUnlockedNbs = { ...prev.unlocked_notebooks_per_subject };
      const chatMessagesToAdd: SubjectChatMessage[] = [];

      // Helper: extrai o desempenho cumulativo mais recente de cada caderno estudado na janela
      const getLatestCumulativeStats = (records: LearningRecord[]) => {
        const latestBySubjectAndNotebook = new Map<string, Map<string, LearningRecord>>();

        const sorted = [...records].sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );

        sorted.forEach((rec) => {
          const sCode = rec.subject_code.toUpperCase();
          if (!latestBySubjectAndNotebook.has(sCode)) {
            latestBySubjectAndNotebook.set(sCode, new Map());
          }
          latestBySubjectAndNotebook.get(sCode)!.set(rec.notebook_id, rec);
        });

        const subjectAverages = new Map<string, number>();
        latestBySubjectAndNotebook.forEach((notebooksMap, sCode) => {
          const latestAccuracies = Array.from(notebooksMap.values()).map((r) => r.accuracy_percentage);
          if (latestAccuracies.length > 0) {
            const avg = latestAccuracies.reduce((sum, acc) => sum + acc, 0) / latestAccuracies.length;
            subjectAverages.set(sCode, avg);
          }
        });

        const allSubAvgs = Array.from(subjectAverages.values());
        const globalAvg =
          allSubAvgs.length > 0
            ? allSubAvgs.reduce((sum, a) => sum + a, 0) / allSubAvgs.length
            : 0;

        return {
          subjectAverages,
          globalAvg,
        };
      };

      const effectiveStartDate = startDate;
      let evaluatedInitial = false;
      let evaluatedBiweekly = false;
      let evaluatedMonthly = false;

      // 1. MARCO INICIAL (7 DIAS):
      const isInitialDue = daysElapsed >= 7 && !prev.last_initial_check;
      if (isInitialDue) {
        const sevenDaysMs = 7.5 * 24 * 3600 * 1000;
        const initialRecords = learningRecords.filter((r) => {
          const recDate = new Date(r.created_at).getTime();
          return recDate - effectiveStartDate.getTime() <= sevenDaysMs;
        });

        if (initialRecords.length > 0) {
          evaluatedInitial = true;
          const stats7d = getLatestCumulativeStats(initialRecords);
          const globalAvg = stats7d.globalAvg;

          if (stats7d.subjectAverages.size > 0) {
            let targetSubs = 3;
            if (globalAvg > 90) targetSubs = 6;
            else if (globalAvg >= 80) targetSubs = 5;
            else if (globalAvg >= 70) targetSubs = 4;
            else targetSubs = 3;

            newUnlockedSubs = Math.max(newUnlockedSubs, targetSubs);

            // Cadernos por matéria nos primeiros 7 dias
            catalogSubjects.forEach((sub) => {
              const subAvg = stats7d.subjectAverages.get(sub.code.toUpperCase());
              if (subAvg !== undefined) {
                const currentCap = newUnlockedNbs[sub.code] || 5;
                let bonus = 0;
                if (subAvg > 90) bonus = 10;
                else if (subAvg >= 80) bonus = 5;

                if (bonus > 0) {
                  newUnlockedNbs[sub.code] = Math.min(30, currentCap + bonus);
                  chatMessagesToAdd.push({
                    id: `msg-init-nb-${sub.code}-${Date.now()}`,
                    user_id: userId || undefined,
                    subject_code: sub.code,
                    sender: 'mentor',
                    sender_name: 'Mentor Cronos',
                    message: `🎯 Marco Inicial (7 Dias): Seu aproveitamento cumulativo em ${sub.name} foi de ${subAvg.toFixed(1)}%! Você conquistou +${bonus} cadernos sequenciais (Capacidade atual: ${newUnlockedNbs[sub.code]}/30 cadernos).`,
                    type: 'auditoria',
                    created_at: new Date().toISOString(),
                  });
                }
              }
            });

            newNotifications.unshift({
              id: `notif-initial-7d-${Date.now()}`,
              type: 'inicial_7d',
              title: `🎯 Marco Inicial (7 Dias) Concluído!`,
              message: `Desempenho Global cumulativo de ${globalAvg.toFixed(1)}% nos 7 primeiros dias. Sua capacidade no ciclo foi dimensionada para ${newUnlockedSubs} matérias ativas!`,
              reward_text: `${newUnlockedSubs} Matérias Ativas`,
              created_at: new Date().toISOString(),
              read: false,
            });
          }
        }
      }

      // 2. MARCO QUINZENAL (15 DIAS APÓS ÚLTIMA ANÁLISE):
      const lastBiweeklyRef = prev.last_biweekly_check
        ? new Date(prev.last_biweekly_check)
        : prev.last_initial_check
        ? new Date(prev.last_initial_check)
        : null;

      const isBiweeklyDue =
        Boolean(lastBiweeklyRef) &&
        now.getTime() - lastBiweeklyRef!.getTime() >= 14 * 24 * 3600 * 1000;

      if (isBiweeklyDue) {
        const windowStart = lastBiweeklyRef!.getTime();
        const biweeklyRecords = learningRecords.filter(
          (r) => new Date(r.created_at).getTime() >= windowStart
        );

        if (biweeklyRecords.length > 0) {
          evaluatedBiweekly = true;
          const stats15d = getLatestCumulativeStats(biweeklyRecords);

          catalogSubjects.forEach((sub) => {
            const avgAcc = stats15d.subjectAverages.get(sub.code.toUpperCase());
            if (avgAcc !== undefined) {
              const currentNbCap = newUnlockedNbs[sub.code] || 5;
              let addNbs = 0;
              if (avgAcc > 90) addNbs = 10;
              else if (avgAcc >= 80) addNbs = 5;

              if (addNbs > 0 && currentNbCap < 30) {
                newUnlockedNbs[sub.code] = Math.min(30, currentNbCap + addNbs);
                newNotifications.unshift({
                  id: `notif-biweekly-${sub.code}-${Date.now()}`,
                  type: 'quinzenal_cadernos',
                  title: `🏆 Avaliação Quinzenal: +${addNbs} Cadernos em ${sub.name}!`,
                  message: `Desempenho cumulativo excelente (${avgAcc.toFixed(1)}% no TEC). Você desbloqueou +${addNbs} cadernos nesta matéria (Capacidade: ${newUnlockedNbs[sub.code]}/30)!`,
                  reward_text: `Capacidade de ${sub.code}: ${newUnlockedNbs[sub.code]} cadernos`,
                  created_at: new Date().toISOString(),
                  read: false,
                });

                chatMessagesToAdd.push({
                  id: `msg-biweekly-${sub.code}-${Date.now()}`,
                  user_id: userId || undefined,
                  subject_code: sub.code,
                  sender: 'mentor',
                  sender_name: 'Mentor Cronos',
                  message: `🏆 Avaliação Quinzenal (15 Dias): Seu aproveitamento cumulativo na quinzena em ${sub.name} foi de ${avgAcc.toFixed(1)}%! Desbloqueamos +${addNbs} cadernos em sequência. Capacidade: ${newUnlockedNbs[sub.code]}/30 cadernos.`,
                  type: 'auditoria',
                  created_at: new Date().toISOString(),
                });
              }
            }
          });
        }
      }

      // 3. MARCO MENSAL (30 DIAS / CONTÍNUO):
      const lastMonthlyRef = prev.last_monthly_check
        ? new Date(prev.last_monthly_check)
        : prev.last_biweekly_check
        ? new Date(prev.last_biweekly_check)
        : null;

      const isMonthlyDue =
        daysElapsed >= 30 &&
        (!prev.last_monthly_check ||
          (lastMonthlyRef && now.getTime() - lastMonthlyRef.getTime() >= 28 * 24 * 3600 * 1000));

      if (isMonthlyDue) {
        const monthStart = now.getTime() - 30 * 24 * 3600 * 1000;
        const monthlyRecs = learningRecords.filter(
          (r) => new Date(r.created_at).getTime() >= monthStart
        );

        if (monthlyRecs.length > 0) {
          evaluatedMonthly = true;
          const stats30d = getLatestCumulativeStats(monthlyRecs);
          const globalAvg = stats30d.globalAvg;

          let addedSubs = 0;

          // Cenário 1: Expansão por Média Geral (>= 80% e ainda não completou 6 matérias)
          if (globalAvg >= 80 && newUnlockedSubs < 6) {
            addedSubs += 1;
          }

          // Cenário 2: Expansão por Limite de Carga (qualquer matéria atingiu o teto de 30 cadernos)
          const hasReached30Limit = Object.values(newUnlockedNbs).some((cap) => cap >= 30);
          if (hasReached30Limit && addedSubs < 2 && newUnlockedSubs + addedSubs < 6) {
            addedSubs += 1;
          }

          if (addedSubs > 0) {
            newUnlockedSubs = Math.min(6, newUnlockedSubs + addedSubs);
            newNotifications.unshift({
              id: `notif-monthly-${Date.now()}`,
              type: 'mensal_materias',
              title: `🌟 Avaliação Mensal: +${addedSubs} ${addedSubs === 1 ? 'Matéria Desbloqueada' : 'Matérias Desbloqueadas'}!`,
              message: `Desempenho Global consistente (${globalAvg.toFixed(1)}% cumulativo no TEC). Seu ciclo agora permite até ${newUnlockedSubs} matérias simultâneas!`,
              reward_text: `Capacidade Global: ${newUnlockedSubs} matérias`,
              created_at: new Date().toISOString(),
              read: false,
            });
          }
        }
      }

      if (chatMessagesToAdd.length > 0) {
        setSubjectChatMessages((prevMsgs) => [...chatMessagesToAdd, ...prevMsgs]);
        chatMessagesToAdd.forEach((m) => syncChatMessageToSupabase(m));
      }

      return {
        ...prev,
        unlocked_subjects_count: newUnlockedSubs,
        unlocked_notebooks_per_subject: newUnlockedNbs,
        last_initial_check: evaluatedInitial ? now.toISOString() : prev.last_initial_check,
        last_biweekly_check: evaluatedBiweekly ? now.toISOString() : prev.last_biweekly_check,
        last_monthly_check: evaluatedMonthly ? now.toISOString() : prev.last_monthly_check,
        notifications: newNotifications,
      };
    });
  }, [catalogSubjects, learningRecords, userId, syncChatMessageToSupabase]);

  // Executa verificação global de marcos de evolução (7 dias, quinzenal, mensal)
  // ao hidratar o usuário e sempre que novos registros de desempenho forem lançados
  useEffect(() => {
    if (isHydrated && userId) {
      checkEvolutionMilestones();
    }
  }, [isHydrated, userId, learningRecords.length, checkEvolutionMilestones]);

  const getSubjectRetention = useCallback(
    (subjectCode: string) => {
      const sCode = subjectCode.toUpperCase();
      const subjectNbs = catalogNotebooks.filter(
        (nb) => nb.subject_code.toUpperCase() === sCode
      );
      const totalQuestions = subjectNbs.reduce(
        (sum, nb) => sum + (nb.questions_count || 0),
        0
      );

      // Registros reais de questões em questionRecords
      const qrMatches = questionRecords.filter(
        (r) => r.subject_code?.toUpperCase() === sCode
      );
      const qrSolved = qrMatches.reduce((sum, r) => sum + (r.solved || 0), 0);
      const qrCorrect = qrMatches.reduce((sum, r) => sum + (r.correct || 0), 0);

      // Total sempre fiel à lista questionRecords ativa
      const solved = qrSolved;
      const correct = qrCorrect;
      const percentage = solved > 0 ? Math.round((correct / solved) * 100) : 0;

      return { solved, correct, totalQuestions, percentage };
    },
    [catalogNotebooks, questionRecords]
  );

  const unlockNextCycle = (completedCycleNumber: number) => {
    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number === completedCycleNumber) {
          return { ...c, is_completed: true };
        }
        if (c.cycle_number === completedCycleNumber + 1) {
          return { ...c, is_unlocked: true };
        }
        return c;
      })
    );
    const nextCycle = cycles.find((c) => c.cycle_number === completedCycleNumber + 1);
    if (nextCycle) {
      setActiveStudyCycleNumber(completedCycleNumber + 1);
    }

    if (userId) {
      supabase
        .from('study_cycles')
        .update({ is_completed: true })
        .eq('user_id', userId)
        .eq('cycle_number', completedCycleNumber)
        .then();

      supabase
        .from('study_cycles')
        .update({ is_unlocked: true })
        .eq('user_id', userId)
        .eq('cycle_number', completedCycleNumber + 1)
        .then();
    }
  };

  const resetSubjectRoundBlocks = useCallback(
    (cycleNumber: number, subjectId: string) => {
      setCycles((prev) => {
        const updated = prev.map((c) => {
          if (c.cycle_number !== cycleNumber) return c;
          return {
            ...c,
            subjects: c.subjects.map((sub) => {
              if (sub.id !== subjectId) return sub;
              return {
                ...sub,
                studied_minutes: 0,
                assigned_notebooks: [],
              };
            }),
          };
        });

        try {
          if (userId) {
            const userStorage = getStorageKeys(userId);
            localStorage.setItem(userStorage.CYCLES, JSON.stringify(updated));
          }
        } catch {}

        return updated;
      });

      // Persiste no Supabase zerando studied_minutes desta matéria específica
      if (userId && isUUID(subjectId)) {
        const targetC = cycles.find((c) => c.cycle_number === cycleNumber);
        const targetSub = targetC?.subjects.find((s) => s.id === subjectId);
        const subCode = targetSub?.code || (targetSub ? resolveSubjectCode(targetSub.name) : '');
        const meta = {
          code: subCode,
          assigned_notebooks: [],
          selected_notebook_ids: targetSub?.selected_notebook_ids,
          is_revision: Boolean(targetSub?.is_revision),
          block_minutes: targetSub?.block_minutes || 15,
        };

        supabase
          .from('cycle_subjects')
          .update({
            studied_minutes: 0,
            notes: JSON.stringify(meta),
          })
          .eq('id', subjectId)
          .then(({ error }) => {
            if (error) console.warn('Aviso: erro ao reiniciar blocos da matéria no Supabase:', error.message);
          });
      }
    },
    [cycles, userId, isUUID, supabase]
  );

  const resetActiveCycleBlocksForNewRound = useCallback(
    (cycleNumber: number) => {
      setCycles((prev) => {
        const updated = prev.map((c) => {
          if (c.cycle_number !== cycleNumber) return c;
          return {
            ...c,
            subjects: c.subjects.map((sub) => ({
              ...sub,
              studied_minutes: 0,
              assigned_notebooks: [],
            })),
          };
        });

        try {
          if (userId) {
            const userStorage = getStorageKeys(userId);
            localStorage.setItem(userStorage.CYCLES, JSON.stringify(updated));
          }
        } catch {}

        return updated;
      });

      // Persiste no Supabase zerando studied_minutes dos cycle_subjects daquele ciclo
      if (userId) {
        const targetC = cycles.find((c) => c.cycle_number === cycleNumber);
        if (targetC && isUUID(targetC.id)) {
          supabase
            .rpc('reset_cycle_round', { p_cycle_id: targetC.id })
            .then(({ error }) => {
              if (error) {
                console.warn('Fallback: executando reset de volta diretamente no Supabase:', error.message);
                supabase
                  .from('cycle_subjects')
                  .update({ studied_minutes: 0 })
                  .eq('cycle_id', targetC.id);
              }
            });
        }
      }
    },
    [cycles, userId, isUUID, supabase]
  );

  const getSubjectStudyStats = useCallback(
    (subjectId: string, subjectCode?: string) => {
      const now = new Date();
      const todayYear = now.getFullYear();
      const todayMonth = now.getMonth();
      const todayDate = now.getDate();

      // Início da semana (Segunda-feira às 00:00:00 da semana corrente)
      const dayOfWeek = now.getDay();
      const diffToMonday = (dayOfWeek + 6) % 7;
      const startOfWeek = new Date(todayYear, todayMonth, todayDate - diffToMonday, 0, 0, 0, 0);

      // Início do mês (1º dia às 00:00:00)
      const startOfMonth = new Date(todayYear, todayMonth, 1, 0, 0, 0, 0);

      const sCode = subjectCode?.trim().toUpperCase();

      const matchedSessions = studySessions.filter((s) => {
        if (s.subject_id === subjectId) return true;
        if (sCode && s.subject_code && s.subject_code.trim().toUpperCase() === sCode) return true;
        return false;
      });

      let todaySecs = 0;
      let weekSecs = 0;
      let monthSecs = 0;
      let totalSecs = 0;

      matchedSessions.forEach((s) => {
        const secs = s.duration_seconds || 0;
        totalSecs += secs;

        if (s.completed_at) {
          const sessDate = new Date(s.completed_at);
          if (
            sessDate.getFullYear() === todayYear &&
            sessDate.getMonth() === todayMonth &&
            sessDate.getDate() === todayDate
          ) {
            todaySecs += secs;
          }
          if (sessDate >= startOfWeek) {
            weekSecs += secs;
          }
          if (sessDate >= startOfMonth) {
            monthSecs += secs;
          }
        }
      });

      // Total acumulado considera também minutos da matéria nos ciclos caso sessões antigas não estejam no banco
      const targetSub = activeCycleSubjects.find(
        (sub) => sub.id === subjectId || (sCode && sub.code?.toUpperCase() === sCode)
      );
      const studiedFromSubjectSecs = (targetSub?.studied_minutes || 0) * 60;
      const finalTotalSecs = Math.max(totalSecs, studiedFromSubjectSecs);

      return {
        todayMinutes: Math.round(todaySecs / 60),
        weekMinutes: Math.round(weekSecs / 60),
        monthMinutes: Math.round(monthSecs / 60),
        totalMinutes: Math.round(finalTotalSecs / 60),
      };
    },
    [studySessions, activeCycleSubjects]
  );

  const assignNotebookToBlock = (
    cycleNumber: number,
    subjectId: string,
    blockIndex: number,
    notebookCode: string
  ) => {
    let updatedSub: CycleSubjectItem | undefined;

    const nextCycles = cyclesRef.current.map((c) => {
      if (c.cycle_number !== cycleNumber) return c;
      return {
        ...c,
        subjects: c.subjects.map((sub) => {
          if (sub.id !== subjectId) return sub;
          const currentAssignments = [...(sub.assigned_notebooks || [])];
          currentAssignments[blockIndex] = notebookCode;
          updatedSub = {
            ...sub,
            assigned_notebooks: currentAssignments,
          };
          return updatedSub;
        }),
      };
    });

    cyclesRef.current = nextCycles;
    setCycles(nextCycles);

    // Persistência em nuvem (Supabase) via notes JSON
    if (updatedSub && userId && isUUID(subjectId)) {
      const subCode = updatedSub.code || resolveSubjectCode(updatedSub.name);
      const meta = {
        code: subCode,
        assigned_notebooks: updatedSub.assigned_notebooks,
        selected_notebook_ids: updatedSub.selected_notebook_ids,
        is_revision: Boolean(updatedSub.is_revision),
        block_minutes: updatedSub.block_minutes || 15,
        last_studied: notebookCode,
      };
      supabase
        .from('cycle_subjects')
        .update({ notes: JSON.stringify(meta) })
        .eq('id', subjectId)
        .then(({ error }) => {
          if (error) console.error('Erro ao persistir cadernos no Supabase:', error);
        });
    }
  };

  /**
   * Obtém o último caderno estudado de uma disciplina no ciclo atual ou em ciclos anteriores
   * (Retorna apenas cadernos de blocos efetivamente CONCLUÍDOS)
   */
  const getLastStudiedNotebookForSubject = (
    subjectCode: string,
    currentCycleNumber?: number
  ): string | null => {
    const code = subjectCode.trim().toUpperCase();

    // 1. Procura primeiro no ciclo atual (se currentCycleNumber for passado)
    if (currentCycleNumber) {
      const curCycle = cycles.find((c) => c.cycle_number === currentCycleNumber);
      if (curCycle) {
        const sub = curCycle.subjects.find((s) => {
          const sCode = (s.code || resolveSubjectCode(s.name)).toUpperCase();
          return sCode === code;
        });
        if (sub && sub.assigned_notebooks && sub.assigned_notebooks.length > 0) {
          const blockMins = sub.block_minutes || 15;
          const completedBlocks = Math.floor((sub.studied_minutes || 0) / blockMins);
          // Apenas considera cadernos de blocos concluídos
          if (completedBlocks > 0) {
            const lastIdx = Math.min(completedBlocks - 1, sub.assigned_notebooks.length - 1);
            if (sub.assigned_notebooks[lastIdx]) return sub.assigned_notebooks[lastIdx];
          }
        }
      }
    }

    // 2. Filtra ciclos anteriores ao atual, ordenados decrescente
    const candidateCycles = [...cycles]
      .filter((c) => (currentCycleNumber ? c.cycle_number < currentCycleNumber : true))
      .sort((a, b) => b.cycle_number - a.cycle_number);

    for (const c of candidateCycles) {
      const sub = c.subjects.find((s) => {
        const sCode = (s.code || resolveSubjectCode(s.name)).toUpperCase();
        return sCode === code;
      });
      if (!sub) continue;

      const blockMins = sub.block_minutes || 15;
      const completedBlocks = Math.floor((sub.studied_minutes || 0) / blockMins);

      // Se concluiu blocos e tem cadernos atribuídos
      if (completedBlocks > 0 && sub.assigned_notebooks && sub.assigned_notebooks.length > 0) {
        const lastIdx = Math.min(completedBlocks - 1, sub.assigned_notebooks.length - 1);
        const assigned = sub.assigned_notebooks[lastIdx];
        if (assigned) return assigned;
      }
    }

    return null;
  };

  /**
   * Obtém o próximo caderno sugerido na sequência do catálogo para a matéria.
   * Se o caderno em estudo ainda não foi zerado (questions_solved < questions_count),
   * MANTÉM o mesmo caderno para que o estudante continue no próximo bloco até zerar!
   * Apenas quando zerar (questions_solved >= questions_count), avança para o próximo pendente.
   */
  const getNextNotebookForSubject = (
    subjectCode: string,
    currentCycleNumber?: number
  ): NotebookItem | null => {
    const code = subjectCode.trim().toUpperCase();
    let subjectNbs = catalogNotebooks
      .filter((nb) => nb.subject_code.toUpperCase() === code)
      .sort((a, b) => a.display_order - b.display_order);

    if (subjectNbs.length === 0) return null;

    // Filtra apenas os cadernos selecionados para a matéria no ciclo atual (regra estrita do Ciclo Contínuo)
    const targetCycleNum = currentCycleNumber || activeStudyCycleNumber || 1;
    const curCycle = cycles.find((c) => c.cycle_number === targetCycleNum);
    const curSub = curCycle?.subjects.find(
      (s) => (s.code || resolveSubjectCode(s.name)).toUpperCase() === code
    );
    const unlockedCap = evolutionState.unlocked_notebooks_per_subject?.[code] || 5;

    if (curSub && Array.isArray(curSub.selected_notebook_ids) && curSub.selected_notebook_ids.length > 0) {
      const filtered = subjectNbs.filter(
        (nb) => curSub.selected_notebook_ids!.includes(nb.id) || ((nb.display_order || 0) <= unlockedCap)
      );
      if (filtered.length > 0) {
        subjectNbs = filtered;
      } else {
        subjectNbs = subjectNbs.slice(0, unlockedCap);
      }
    } else {
      subjectNbs = subjectNbs.slice(0, unlockedCap);
    }

    // Helper: identifica se o caderno já concluiu sua passagem no TEC Concursos
    // (seja por registro de percentual no controle de aprendizado, status concluído, ou questões zeradas)
    const isNotebookConcluded = (nb: NotebookItem): boolean => {
      if (nb.is_completed) return true;
      if (nb.questions_count > 0 && (nb.questions_solved || 0) >= nb.questions_count) return true;
      if (nb.accuracy_percentage !== undefined && nb.accuracy_percentage > 0) return true;
      if (nb.pass_history && nb.pass_history.length > 0) return true;
      if (learningRecords.some((r) => r.notebook_id === nb.id)) return true;
      return false;
    };

    const lastCode = getLastStudiedNotebookForSubject(code, currentCycleNumber);
    if (!lastCode) {
      // Se nenhum caderno foi estudado, procura o primeiro não concluído
      const firstPending = subjectNbs.find((nb) => !isNotebookConcluded(nb));
      return firstPending || subjectNbs[0];
    }

    // Localiza o caderno no catálogo correspondente ao lastCode
    const currentIdx = subjectNbs.findIndex((nb) => {
      const match = nb.name.match(/\b(CA\d+)\b/i);
      const nbCode = match ? match[1].toUpperCase() : `CA${String(nb.display_order).padStart(2, '0')}`;
      return nbCode === lastCode.toUpperCase();
    });

    if (currentIdx === -1) {
      const firstPending = subjectNbs.find((nb) => !isNotebookConcluded(nb));
      return firstPending || subjectNbs[0];
    }

    const currentNb = subjectNbs[currentIdx];
    const isConcluded = isNotebookConcluded(currentNb);

    // REGRA DE CONTINUIDADE:
    // Se o caderno atual NÃO concluiu sua passagem ainda, CONTINUA nele no próximo bloco!
    if (!isConcluded) {
      return currentNb;
    }

    // Se o caderno atual FOI concluído nesta passagem, avança para o próximo caderno pendente na ordem a partir dele
    for (let i = currentIdx + 1; i < subjectNbs.length; i++) {
      const nextNb = subjectNbs[i];
      if (!isNotebookConcluded(nextNb)) {
        return nextNb;
      }
    }

    // Se todos a partir de currentIdx concluíram, busca algum anterior pendente
    for (let i = 0; i < currentIdx; i++) {
      const prevNb = subjectNbs[i];
      if (!isNotebookConcluded(prevNb)) {
        return prevNb;
      }
    }

    // Se absolutamente TODOS os cadernos liberados já concluíram esta passagem,
    // avança ciclicamente para o próximo na fila para a nova rodada
    const nextIdx = (currentIdx + 1) % subjectNbs.length;
    return subjectNbs[nextIdx] || currentNb;
  };

  const setCycleSubjectNotebooks = (
    cycleNumber: number,
    subjectId: string,
    notebookIds: string[]
  ) => {
    let targetSub: CycleSubjectItem | undefined;

    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== cycleNumber) return c;
        return {
          ...c,
          subjects: c.subjects.map((sub) => {
            if (sub.id !== subjectId) return sub;
            targetSub = { ...sub, selected_notebook_ids: notebookIds };
            return targetSub;
          }),
        };
      })
    );

    if (userId && isUUID(subjectId) && targetSub) {
      const blockMins = targetSub.block_minutes || 15;
      const meta = {
        code: targetSub.code || resolveSubjectCode(targetSub.name),
        assigned_notebooks: targetSub.assigned_notebooks || [],
        selected_notebook_ids: notebookIds,
        is_revision: Boolean(targetSub.is_revision),
        block_minutes: blockMins,
      };

      supabase
        .from('cycle_subjects')
        .update({ notes: JSON.stringify(meta) })
        .eq('id', subjectId)
        .then(({ error }) => {
          if (error) console.error('Erro ao salvar cadernos selecionados no Supabase:', error);
        });
    }
  };

  const toggleCycleSubjectNotebook = (
    cycleNumber: number,
    subjectId: string,
    notebookId: string
  ) => {
    const targetCycle = cycles.find((c) => c.cycle_number === cycleNumber);
    const targetSub = targetCycle?.subjects.find((s) => s.id === subjectId);
    if (!targetSub) return;

    const sCode = (targetSub.code || resolveSubjectCode(targetSub.name)).toUpperCase();
    const allSubjectNbs = catalogNotebooks.filter((nb) => nb.subject_code.toUpperCase() === sCode);
    const allNbIds = allSubjectNbs.map((nb) => nb.id);

    // Se ainda não havia seleção explícita, o padrão é todos selecionados
    const currentSelected = Array.isArray(targetSub.selected_notebook_ids)
      ? targetSub.selected_notebook_ids
      : allNbIds;

    let updatedSelected: string[];
    if (currentSelected.includes(notebookId)) {
      updatedSelected = currentSelected.filter((id) => id !== notebookId);
    } else {
      updatedSelected = [...currentSelected, notebookId];
    }

    setCycleSubjectNotebooks(cycleNumber, subjectId, updatedSelected);
  };

  const selectAllCycleSubjectNotebooks = (
    cycleNumber: number,
    subjectId: string,
    selectAll: boolean
  ) => {
    const targetCycle = cycles.find((c) => c.cycle_number === cycleNumber);
    const targetSub = targetCycle?.subjects.find((s) => s.id === subjectId);
    if (!targetSub) return;

    const sCode = (targetSub.code || resolveSubjectCode(targetSub.name)).toUpperCase();
    const allSubjectNbs = catalogNotebooks.filter((nb) => nb.subject_code.toUpperCase() === sCode);
    const updatedSelected = selectAll ? allSubjectNbs.map((nb) => nb.id) : [];

    setCycleSubjectNotebooks(cycleNumber, subjectId, updatedSelected);
  };

  const createCycle = (name: string, description = '') => {
    const nextNumber = cycles.length + 1;
    const tempId = `cycle-${Date.now()}`;
    const newCycle: StudyCycleConfig = {
      id: tempId,
      cycle_number: nextNumber,
      name: name.trim() || `Ciclo ${nextNumber}`,
      description,
      is_unlocked: false,
      is_completed: false,
      subjects: [],
    };

    setCycles((prev) => [...prev, newCycle]);

    if (userId) {
      supabase
        .from('study_cycles')
        .insert({
          user_id: userId,
          cycle_number: nextNumber,
          name: name.trim() || `Ciclo ${nextNumber}`,
          description,
          is_unlocked: false,
          is_completed: false,
        })
        .select('id')
        .single()
        .then(({ data }) => {
          if (data?.id) {
            setCycles((prev) =>
              prev.map((c) => (c.id === tempId ? { ...c, id: data.id } : c))
            );
          }
        });
    }
  };

  const resetStudySessions = (resetQuestions = false) => {
    const resetCycles = cycles.map((c) => ({
      ...c,
      is_completed: false,
      is_unlocked: c.cycle_number === 1,
      subjects: c.subjects.map((sub) => ({
        ...sub,
        studied_minutes: 0,
        assigned_notebooks: [],
        questions_solved: resetQuestions ? 0 : sub.questions_solved,
        questions_correct: resetQuestions ? 0 : sub.questions_correct,
      })),
    }));

    setCycles(resetCycles);

    const userStorage = getStorageKeys(userId);

    // Salva imediatamente no localStorage para que o celular e outras abas fiquem 100% limpos
    try {
      localStorage.setItem(userStorage.CYCLES, JSON.stringify(resetCycles));
      localStorage.setItem(userStorage.ACTIVE_CYCLE_NUM, '1');
    } catch {}

    if (resetQuestions) {
      setQuestionRecords([]);
      setCatalogNotebooks((prev) => {
        const resetNbs = prev.map((nb) => ({
          ...nb,
          questions_solved: 0,
          questions_correct: 0,
          is_completed: false,
        }));
        try {
          localStorage.setItem(userStorage.NOTEBOOKS, JSON.stringify(resetNbs));
        } catch {}
        return resetNbs;
      });
      try {
        localStorage.removeItem(userStorage.QUESTION_RECORDS);
      } catch {}
    }

    setActiveStudyCycleNumber(1);

    if (userId) {
      (async () => {
        try {
          await supabase.from('study_sessions').delete().eq('user_id', userId);
          if (resetQuestions) {
            await supabase.from('question_records').delete().eq('user_id', userId);
          }
          const { data: userSubs } = await supabase
            .from('cycle_subjects')
            .select('id, notes')
            .eq('user_id', userId);

          if (userSubs && userSubs.length > 0) {
            for (const sub of userSubs) {
              if (isUUID(sub.id)) {
                let meta: any = {};
                if (sub.notes) {
                  try {
                    meta = JSON.parse(sub.notes);
                  } catch {}
                }
                meta.assigned_notebooks = [];
                const updateData: any = {
                  studied_minutes: 0,
                  assigned_notebooks: [],
                  notes: JSON.stringify(meta),
                };
                if (resetQuestions) {
                  updateData.questions_solved = 0;
                  updateData.questions_correct = 0;
                }
                await supabase.from('cycle_subjects').update(updateData).eq('id', sub.id);
              }
            }
          }

          await supabase
            .from('study_cycles')
            .update({ is_completed: false })
            .eq('user_id', userId);

          await supabase
            .from('study_cycles')
            .update({ is_unlocked: false })
            .eq('user_id', userId)
            .gt('cycle_number', 1);

          await supabase
            .from('study_cycles')
            .update({ is_unlocked: true })
            .eq('user_id', userId)
            .eq('cycle_number', 1);
        } catch (e) {
          console.error('Erro ao resetar sessões no Supabase:', e);
        }
      })();
    }
  };

  const resetAllDefaults = () => {
    setCatalogSubjects(INITIAL_CATALOG_SUBJECTS);
    setCatalogNotebooks(INITIAL_NOTEBOOKS);
    setCycles(INITIAL_CYCLES_STATE);
    setActiveStudyCycleNumberState(1);
    setQuestionRecords([]);
    try {
      const userStorage = getStorageKeys(userId);
      localStorage.removeItem(userStorage.SUBJECTS);
      localStorage.removeItem(userStorage.NOTEBOOKS);
      localStorage.removeItem(userStorage.CYCLES);
      localStorage.removeItem(userStorage.ACTIVE_CYCLE_NUM);
      localStorage.removeItem(userStorage.QUESTION_RECORDS);
    } catch (e) {
      console.warn('Erro ao resetar storage:', e);
    }
  };

  return (
    <StudyContext.Provider
      value={{
        catalogSubjects,
        catalogNotebooks,
        cycles,
        activeStudyCycleNumber,
        setActiveStudyCycleNumber,
        activeCycle,
        activeCycleSubjects,
        soundEnabled,
        toggleSound,
        recordStudyTime,
        recordQuestions,
        questionRecords,
        addQuestionRecord,
        updateQuestionRecord,
        deleteQuestionRecord,
        unlockNextCycle,
        assignNotebookToBlock,
        getLastStudiedNotebookForSubject,
        getNextNotebookForSubject,
        addCatalogSubject,
        updateCatalogSubject,
        deleteCatalogSubject,
        toggleSubjectRevision,
        addCatalogNotebook,
        updateCatalogNotebook,
        updateNotebookQuestions,
        updateNotebookStats,
        getSubjectRetention,
        deleteCatalogNotebook,
        addSubjectToCycle,
        removeSubjectFromCycle,
        updateCycleSubjectBlocks,
        updateCycleSubjectTime,
        reorderCycleSubjects,
        toggleCycleSubjectNotebook,
        setCycleSubjectNotebooks,
        selectAllCycleSubjectNotebooks,
        createCycle,
        resetStudySessions,
        resetAllDefaults,
        // Modo de Estudo
        studyMode,
        setStudyMode,
        // Controle de Aprendizado
        learningRecords,
        recordLearningAccuracy,
        deleteLearningRecord,
        // Modo Evolução
        evolutionState,
        checkEvolutionMilestones,
        markNotificationAsRead,
        clearAllNotifications,
        getSubjectPhase,
        updateExamDetails,
        // Diálogo do Mentor & Chat
        subjectChatMessages,
        sendSubjectChatMessage,
        confirmTecAction,
        // Geração do Ciclo Inicial & Pós-Edital
        generateInitialContinuousCycle,
        generatePostEditalFullCycle,
        // Sessões e Estatísticas de Estudo (Dia, Semana, Mês, Total)
        studySessions,
        getSubjectStudyStats,
        resetActiveCycleBlocksForNewRound,
        resetSubjectRoundBlocks,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudyContext() {
  const context = useContext(StudyContext);
  if (!context) {
    throw new Error('useStudyContext deve ser usado dentro de um StudyProvider');
  }
  return context;
}
