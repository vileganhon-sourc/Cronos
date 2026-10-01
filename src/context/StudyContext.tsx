'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { INITIAL_NOTEBOOKS, NotebookItem } from '@/data/initialNotebooks';
import { CycleSubject } from '@/types/database';
import { soundEffects } from '@/lib/audio';
import { createClient } from '@/lib/supabase/client';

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

export const INITIAL_QUESTION_RECORDS: QuestionRecord[] = [
  {
    id: 'qr-1',
    cycle_number: 1,
    subject_id: 'cs-1',
    subject_code: 'LP',
    subject_name: 'Língua Portuguesa (LP)',
    notebook_id: 'nb-1',
    notebook_name: 'CA01 - LP - Interpretação e Compreensão de Textos',
    solved: 100,
    correct: 88,
    notes: 'Bateria inicial de questões FCC e FGV.',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'qr-2',
    cycle_number: 1,
    subject_id: 'cs-2',
    subject_code: 'DC',
    subject_name: 'Direito Constitucional (DC)',
    notebook_id: 'nb-2',
    notebook_name: 'CA01 - DC - Teoria da Constituição e Princípios Fundamentais',
    solved: 100,
    correct: 86,
    notes: 'Princípios fundamentais da CF/88.',
    created_at: new Date(Date.now() - 86400000).toISOString(),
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
    name: 'Ciclo 1: Base Essencial de Cadernos',
    description: 'Resolução massiva de cadernos estruturantes (Língua Portuguesa, Direito Administrativo, Constitucional, Penal e Raciocínio Lógico).',
    is_unlocked: true,
    is_completed: false,
    subjects: [
      { id: 'cs-1', code: 'LP', name: 'Língua Portuguesa (LP)', group: 'Linguagem', color: '#8B5CF6', blocks: 4, block_minutes: 15, total_minutes: 60, studied_minutes: 0, questions_solved: 0, questions_correct: 0, display_order: 1 },
      { id: 'cs-da', code: 'DA', name: 'Direito Administrativo (DA)', group: 'Jurídico Administrativo', color: '#F97316', blocks: 4, block_minutes: 15, total_minutes: 60, studied_minutes: 0, questions_solved: 0, questions_correct: 0, display_order: 2 },
      { id: 'cs-2', code: 'DC', name: 'Direito Constitucional (DC)', group: 'Jurídico Constitucional', color: '#10B981', blocks: 4, block_minutes: 15, total_minutes: 60, studied_minutes: 0, questions_solved: 0, questions_correct: 0, display_order: 3 },
      { id: 'cs-3', code: 'DP', name: 'Direito Penal (DP)', group: 'Jurídico Substantivo', color: '#F43F5E', blocks: 4, block_minutes: 15, total_minutes: 60, studied_minutes: 0, questions_solved: 0, questions_correct: 0, display_order: 4 },
      { id: 'cs-4', code: 'RL', name: 'Raciocínio Lógico (RL)', group: 'Exatas / Lógica', color: '#06B6D4', blocks: 3, block_minutes: 15, total_minutes: 45, studied_minutes: 0, questions_solved: 0, questions_correct: 0, display_order: 5 },
    ],
  },
  {
    id: 'cycle-2',
    cycle_number: 2,
    name: 'Ciclo 2: Cadernos Processuais & Militar',
    description: 'Cadernos de Processo Penal, Direito Penal Militar, Processo Penal Militar e Informática.',
    is_unlocked: false,
    is_completed: false,
    subjects: [
      { id: 'cs-5', code: 'DPP', name: 'Direito Processual Penal (DPP)', group: 'Jurídico Processual', color: '#818CF8', blocks: 4, block_minutes: 15, total_minutes: 60, studied_minutes: 0, questions_solved: 0, questions_correct: 0, display_order: 1 },
      { id: 'cs-6', code: 'DPM', name: 'Direito Penal Militar (DPM)', group: 'Jurídico Militar', color: '#F59E0B', blocks: 3, block_minutes: 15, total_minutes: 45, studied_minutes: 0, questions_solved: 0, questions_correct: 0, display_order: 2 },
      { id: 'cs-7', code: 'DPPM', name: 'Direito Processual Penal Militar (DPPM)', group: 'Jurídico Processual Militar', color: '#EF4444', blocks: 3, block_minutes: 15, total_minutes: 45, studied_minutes: 0, questions_solved: 0, questions_correct: 0, display_order: 3 },
      { id: 'cs-8', code: 'IN', name: 'Informática (IN)', group: 'Exatas / Tecnologia', color: '#14B8A6', blocks: 3, block_minutes: 15, total_minutes: 45, studied_minutes: 0, questions_solved: 0, questions_correct: 0, display_order: 4 },
    ],
  },
  {
    id: 'cycle-3',
    cycle_number: 3,
    name: 'Ciclo 3: Especializado & TI',
    description: 'Aprofundamento em tópicos específicos e reta final.',
    is_unlocked: false,
    is_completed: false,
    subjects: [],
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
  recordStudyTime: (cycleNumber: number, subjectId: string, minutes: number) => void;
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
  createCycle: (name: string, description?: string) => void;
  resetAllDefaults: () => void;
  questionRecords: QuestionRecord[];
  addQuestionRecord: (record: Omit<QuestionRecord, 'id' | 'created_at'>) => void;
  updateQuestionRecord: (id: string, data: Partial<QuestionRecord>) => void;
  deleteQuestionRecord: (id: string) => void;
}

const StudyContext = createContext<StudyContextType | undefined>(undefined);

const STORAGE_KEYS = {
  SUBJECTS: 'cronos_catalog_subjects_v1',
  NOTEBOOKS: 'cronos_catalog_notebooks_v1',
  CYCLES: 'cronos_cycles_v1',
  ACTIVE_CYCLE_NUM: 'cronos_active_study_cycle_num_v1',
  SOUND_ENABLED: 'cronos_sound_enabled_v1',
  QUESTION_RECORDS: 'cronos_question_records_v1',
};

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [userId, setUserId] = useState<string | null>(null);

  const [catalogSubjects, setCatalogSubjects] = useState<CatalogSubject[]>(INITIAL_CATALOG_SUBJECTS);
  const [catalogNotebooks, setCatalogNotebooks] = useState<NotebookItem[]>(INITIAL_NOTEBOOKS);
  const [cycles, setCycles] = useState<StudyCycleConfig[]>(INITIAL_CYCLES_STATE);
  const [activeStudyCycleNumber, setActiveStudyCycleNumberState] = useState<number>(1);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(true);
  const [questionRecords, setQuestionRecords] = useState<QuestionRecord[]>(INITIAL_QUESTION_RECORDS);
  const [isHydrated, setIsHydrated] = useState(false);

  const isUUID = useCallback((str?: string | null) => {
    return Boolean(str && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str));
  }, []);

  // Carrega dados completos do Supabase para o usuário logado
  const loadUserDataFromSupabase = useCallback(async (uid: string) => {
    try {
      // 1. Carrega ciclos e disciplinas da nuvem
      const { data: dbCycles } = await supabase
        .from('study_cycles')
        .select('*')
        .eq('user_id', uid)
        .order('cycle_number', { ascending: true });

      const { data: dbSubjects } = await supabase
        .from('cycle_subjects')
        .select('*')
        .eq('user_id', uid)
        .order('display_order', { ascending: true });

      let currentDbSubjects = dbSubjects || [];

      if (dbCycles && dbCycles.length > 0) {
        const cycle1 = dbCycles.find((c) => c.cycle_number === 1);
        const hasDA = currentDbSubjects.some(
          (s) => s.name?.includes('Direito Administrativo') || s.code === 'DA'
        );

        if (cycle1 && !hasDA) {
          try {
            const nextOrder =
              (currentDbSubjects.filter((s) => s.cycle_id === cycle1.id).length || 4) + 1;
            const { data: newDASub } = await supabase
              .from('cycle_subjects')
              .insert({
                user_id: uid,
                cycle_id: cycle1.id,
                name: 'Direito Administrativo (DA)',
                subject_group: 'Jurídico Administrativo',
                color: '#F97316',
                allocated_minutes: 60,
                studied_minutes: 0,
                display_order: nextOrder,
              })
              .select()
              .single();

            if (newDASub) {
              currentDbSubjects = [...currentDbSubjects, newDASub];
            }
          } catch (e) {
            console.warn('Erro ao auto-inserir DA no Supabase:', e);
          }
        }

        const assembledCycles: StudyCycleConfig[] = dbCycles.map((c) => {
          const subjectsForCycle = currentDbSubjects.filter((s) => s.cycle_id === c.id);
          const mappedSubjects: CycleSubjectItem[] = subjectsForCycle.map((s) => {
            const blockMins = s.block_minutes || 15;
            const blocks = s.blocks || Math.max(1, Math.round(s.allocated_minutes / blockMins));
            const code = s.code || s.name.match(/\(([^)]+)\)$/)?.[1] || 'MAT';

            return {
              id: s.id,
              code,
              name: s.name,
              group: s.subject_group,
              color: s.color || '#8B5CF6',
              blocks,
              block_minutes: blockMins,
              total_minutes: s.allocated_minutes,
              studied_minutes: s.studied_minutes || 0,
              questions_solved: s.questions_solved || 0,
              questions_correct: s.questions_correct || 0,
              display_order: s.display_order,
              assigned_notebooks: s.assigned_notebooks || [],
              is_revision: s.is_revision || false,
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
      }

      // 2. Carrega histórico de questões
      const { data: dbQuestions } = await supabase
        .from('question_records')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false });

      if (dbQuestions && dbQuestions.length > 0) {
        setQuestionRecords(dbQuestions);
      } else {
        // Migração suave: se o Supabase estiver sem questões mas o PC tiver registros locais, envia para a nuvem
        const savedQuestions = localStorage.getItem(STORAGE_KEYS.QUESTION_RECORDS);
        if (savedQuestions) {
          try {
            const localQ = JSON.parse(savedQuestions);
            if (Array.isArray(localQ) && localQ.length > 0) {
              const rowsToInsert = localQ.map((q: QuestionRecord) => ({
                user_id: uid,
                cycle_number: q.cycle_number || 1,
                subject_id: q.subject_id,
                subject_code: q.subject_code,
                subject_name: q.subject_name,
                notebook_id: q.notebook_id || null,
                notebook_name: q.notebook_name || null,
                solved: q.solved,
                correct: q.correct,
                notes: q.notes || null,
                created_at: q.created_at || new Date().toISOString(),
              }));
              await supabase.from('question_records').insert(rowsToInsert);
            }
          } catch (e) {
            console.warn('Fallback de migração local:', e);
          }
        }
      }

      // 3. Carrega configurações do usuário
      const { data: dbSettings } = await supabase
        .from('user_cycle_settings')
        .select('*')
        .eq('user_id', uid)
        .maybeSingle();

      if (dbSettings && typeof dbSettings.sound_enabled === 'boolean') {
        setSoundEnabledState(dbSettings.sound_enabled);
      }
    } catch (err) {
      console.error('Falha ao carregar dados do Supabase:', err);
    }
  }, [supabase]);

  // Monitora sessão e login no Supabase
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUserId(user.id);
        loadUserDataFromSupabase(user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const uid = session?.user?.id || null;
      setUserId(uid);
      if (uid) {
        loadUserDataFromSupabase(uid);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase, loadUserDataFromSupabase]);

  // Carrega do localStorage no browser (cache imediato)
  useEffect(() => {
    try {
      const savedSubs = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
      const savedNbs = localStorage.getItem(STORAGE_KEYS.NOTEBOOKS);
      const savedCycles = localStorage.getItem(STORAGE_KEYS.CYCLES);
      const savedActiveNum = localStorage.getItem(STORAGE_KEYS.ACTIVE_CYCLE_NUM);
      const savedSound = localStorage.getItem(STORAGE_KEYS.SOUND_ENABLED);
      const savedQuestions = localStorage.getItem(STORAGE_KEYS.QUESTION_RECORDS);

      if (savedSubs) {
        try {
          const parsed = JSON.parse(savedSubs);
          if (Array.isArray(parsed)) {
            const existingCodes = new Set(parsed.map((s: CatalogSubject) => s.code));
            const missing = INITIAL_CATALOG_SUBJECTS.filter((s) => !existingCodes.has(s.code));
            setCatalogSubjects([...parsed, ...missing]);
          } else {
            setCatalogSubjects(INITIAL_CATALOG_SUBJECTS);
          }
        } catch {
          setCatalogSubjects(INITIAL_CATALOG_SUBJECTS);
        }
      } else {
        setCatalogSubjects(INITIAL_CATALOG_SUBJECTS);
      }

      if (savedNbs) {
        try {
          const parsed = JSON.parse(savedNbs);
          if (Array.isArray(parsed)) {
            const existingIds = new Set(parsed.map((nb: NotebookItem) => nb.id));
            const missing = INITIAL_NOTEBOOKS.filter((nb) => !existingIds.has(nb.id));
            setCatalogNotebooks([...parsed, ...missing]);
          } else {
            setCatalogNotebooks(INITIAL_NOTEBOOKS);
          }
        } catch {
          setCatalogNotebooks(INITIAL_NOTEBOOKS);
        }
      } else {
        setCatalogNotebooks(INITIAL_NOTEBOOKS);
      }

      if (savedCycles) {
        try {
          const parsed = JSON.parse(savedCycles);
          if (Array.isArray(parsed)) {
            const updatedCycles = parsed.map((c: StudyCycleConfig) => {
              if (c.cycle_number === 1 && !c.subjects.some((s) => s.code === 'DA')) {
                return {
                  ...c,
                  subjects: [
                    ...c.subjects,
                    {
                      id: 'cs-da',
                      code: 'DA',
                      name: 'Direito Administrativo (DA)',
                      group: 'Jurídico Administrativo',
                      color: '#F97316',
                      blocks: 4,
                      block_minutes: 15,
                      total_minutes: 60,
                      studied_minutes: 0,
                      questions_solved: 0,
                      questions_correct: 0,
                      display_order: c.subjects.length + 1,
                    },
                  ],
                };
              }
              return c;
            });
            setCycles(updatedCycles);
          } else {
            setCycles(INITIAL_CYCLES_STATE);
          }
        } catch {
          setCycles(INITIAL_CYCLES_STATE);
        }
      } else {
        setCycles(INITIAL_CYCLES_STATE);
      }

      if (savedActiveNum) setActiveStudyCycleNumberState(Number(savedActiveNum) || 1);
      if (savedSound !== null) setSoundEnabledState(savedSound === 'true');
      if (savedQuestions) setQuestionRecords(JSON.parse(savedQuestions));
    } catch (e) {
      console.warn('Erro ao carregar dados do localStorage:', e);
    }
    setIsHydrated(true);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEYS.SOUND_ENABLED, String(next));
      } catch (e) {
        console.warn('Erro ao salvar preferência de som:', e);
      }
      if (next) {
        // Toca confirmação sonora imediata ao ligar
        soundEffects.playTestSound();
      }
      return next;
    });
  }, []);

  // Salva no localStorage quando alterado
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(catalogSubjects));
      localStorage.setItem(STORAGE_KEYS.NOTEBOOKS, JSON.stringify(catalogNotebooks));
      localStorage.setItem(STORAGE_KEYS.CYCLES, JSON.stringify(cycles));
      localStorage.setItem(STORAGE_KEYS.ACTIVE_CYCLE_NUM, String(activeStudyCycleNumber));
      localStorage.setItem(STORAGE_KEYS.QUESTION_RECORDS, JSON.stringify(questionRecords));
    } catch (e) {
      console.warn('Erro ao salvar no localStorage:', e);
    }
  }, [catalogSubjects, catalogNotebooks, cycles, activeStudyCycleNumber, questionRecords, isHydrated]);

  const setActiveStudyCycleNumber = (num: number) => {
    setActiveStudyCycleNumberState(num);
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_CYCLE_NUM, String(num));
    } catch (e) {
      console.warn('Erro ao salvar ciclo ativo:', e);
    }
  };

  // Ciclo Ativo atual de estudo
  const activeCycle = useMemo(() => {
    return cycles.find((c) => c.cycle_number === activeStudyCycleNumber) || cycles[0] || INITIAL_CYCLES_STATE[0];
  }, [cycles, activeStudyCycleNumber]);

  // Lista de matérias do ciclo ativo formatadas como CycleSubject para uso no Estudo Diário e Modais
  const activeCycleSubjects = useMemo<CycleSubject[]>(() => {
    if (!activeCycle || !activeCycle.subjects) return [];
    return activeCycle.subjects.map((sub, idx) => {
      const blockMins = sub.block_minutes || 15;
      const totalMins = sub.total_minutes || (sub.blocks * blockMins);
      return {
        id: sub.id,
        code: sub.code,
        user_id: 'default-user',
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
        created_at: new Date().toISOString(),
      };
    });
  }, [activeCycle]);

  // A. Ações de Matérias do Acervo
  const addCatalogSubject = (subject: CatalogSubject) => {
    setCatalogSubjects((prev) => {
      const exists = prev.some((s) => s.code.toUpperCase() === subject.code.toUpperCase());
      if (exists) return prev;
      return [...prev, { ...subject, code: subject.code.toUpperCase() }];
    });
  };

  const updateCatalogSubject = (code: string, data: Partial<CatalogSubject>) => {
    setCatalogSubjects((prev) =>
      prev.map((s) => (s.code === code ? { ...s, ...data } : s))
    );
    if (data.name !== undefined || data.group !== undefined || data.color !== undefined) {
      setCycles((prev) =>
        prev.map((c) => ({
          ...c,
          subjects: c.subjects.map((sub) =>
            sub.code === code
              ? {
                  ...sub,
                  name: data.name ?? sub.name,
                  group: data.group ?? sub.group,
                  color: data.color ?? sub.color,
                }
              : sub
          ),
        }))
      );
    }
  };

  const deleteCatalogSubject = (code: string) => {
    setCatalogSubjects((prev) => prev.filter((s) => s.code !== code));
    setCatalogNotebooks((prev) => prev.filter((n) => n.subject_code !== code));
    // Remove também de qualquer ciclo onde esteja inclusa
    setCycles((prev) =>
      prev.map((c) => ({
        ...c,
        subjects: c.subjects.filter((s) => s.code !== code),
      }))
    );
  };

  const toggleSubjectRevision = (subjectCode: string) => {
    const code = subjectCode.trim().toUpperCase();

    setCatalogSubjects((prev) =>
      prev.map((s) =>
        s.code.toUpperCase() === code ? { ...s, is_revision: !s.is_revision } : s
      )
    );

    setCycles((prev) =>
      prev.map((c) => ({
        ...c,
        subjects: c.subjects.map((sub) =>
          sub.code?.toUpperCase() === code
            ? { ...sub, is_revision: !sub.is_revision }
            : sub
        ),
      }))
    );
  };

  // B. Ações de Cadernos do Acervo
  const addCatalogNotebook = (data: Omit<NotebookItem, 'id' | 'display_order'>) => {
    setCatalogNotebooks((prev) => {
      const subjectNbs = prev.filter((n) => n.subject_code === data.subject_code);
      const newNb: NotebookItem = {
        id: `nb-${Date.now()}`,
        subject_code: data.subject_code,
        name: data.name,
        topics: data.topics,
        questions_count: Number(data.questions_count) || 100,
        display_order: subjectNbs.length + 1,
      };
      return [...prev, newNb];
    });
  };

  const updateCatalogNotebook = (id: string, data: Partial<NotebookItem>) => {
    setCatalogNotebooks((prev) =>
      prev.map((nb) => (nb.id === id ? { ...nb, ...data } : nb))
    );
  };

  const updateNotebookQuestions = (id: string, questionsCount: number) => {
    setCatalogNotebooks((prev) =>
      prev.map((nb) => (nb.id === id ? { ...nb, questions_count: Math.max(1, questionsCount) } : nb))
    );
  };

  const deleteCatalogNotebook = (id: string) => {
    setCatalogNotebooks((prev) => prev.filter((nb) => nb.id !== id));
  };

  // C. Ações de Configuração dos Ciclos
  const addSubjectToCycle = (cycleNumber: number, subjectCode: string, blocks = 4) => {
    const subjectInfo = catalogSubjects.find((s) => s.code === subjectCode);
    if (!subjectInfo) return;

    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== cycleNumber) return c;
        // Evita duplicar a mesma matéria no mesmo ciclo
        const alreadyInCycle = c.subjects.some((s) => s.code === subjectCode);
        if (alreadyInCycle) return c;

        const newCycleSub: CycleSubjectItem = {
          id: `cs-${Date.now()}`,
          code: subjectInfo.code,
          name: subjectInfo.name,
          group: subjectInfo.group,
          color: subjectInfo.color,
          blocks,
          block_minutes: 15,
          total_minutes: blocks * 15,
          studied_minutes: 0,
          questions_solved: 0,
          questions_correct: 0,
          display_order: c.subjects.length + 1,
        };

        return {
          ...c,
          subjects: [...c.subjects, newCycleSub],
        };
      })
    );
  };

  const removeSubjectFromCycle = (cycleNumber: number, subjectId: string) => {
    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== cycleNumber) return c;
        const remaining = c.subjects.filter((s) => s.id !== subjectId);
        return {
          ...c,
          subjects: remaining.map((s, idx) => ({ ...s, display_order: idx + 1 })),
        };
      })
    );
  };

  const updateCycleSubjectBlocks = (cycleNumber: number, subjectId: string, delta: number) => {
    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== cycleNumber) return c;
        return {
          ...c,
          subjects: c.subjects.map((sub) => {
            if (sub.id !== subjectId) return sub;
            const blockMins = sub.block_minutes || 15;
            const newBlocks = Math.max(1, Math.min(32, sub.blocks + delta));
            return {
              ...sub,
              blocks: newBlocks,
              block_minutes: blockMins,
              total_minutes: newBlocks * blockMins,
            };
          }),
        };
      })
    );
  };

  const updateCycleSubjectTime = (
    cycleNumber: number,
    subjectId: string,
    totalMinutes: number,
    blockMinutes: number
  ) => {
    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== cycleNumber) return c;
        return {
          ...c,
          subjects: c.subjects.map((sub) => {
            if (sub.id !== subjectId) return sub;
            const safeBlockMins = Math.max(1, blockMinutes || 15);
            // Divisão inteira estrita: número de blocos inteiro
            const blocks = Math.max(1, Math.round(totalMinutes / safeBlockMins));
            const safeTotalMins = blocks * safeBlockMins;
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
  };

  const reorderCycleSubjects = (cycleNumber: number, fromIndex: number, toIndex: number) => {
    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== cycleNumber) return c;
        if (fromIndex < 0 || toIndex < 0 || fromIndex >= c.subjects.length || toIndex >= c.subjects.length) {
          return c;
        }
        const updated = [...c.subjects];
        const [moved] = updated.splice(fromIndex, 1);
        updated.splice(toIndex, 0, moved);
        return {
          ...c,
          subjects: updated.map((s, idx) => ({ ...s, display_order: idx + 1 })),
        };
      })
    );
  };

  const recordStudyTime = (cycleNumber: number, subjectId: string, minutes: number) => {
    let newStudied = 0;
    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== cycleNumber) return c;
        return {
          ...c,
          subjects: c.subjects.map((sub) => {
            if (sub.id !== subjectId) return sub;
            newStudied = (sub.studied_minutes || 0) + minutes;
            return {
              ...sub,
              studied_minutes: newStudied,
            };
          }),
        };
      })
    );

    // Persistência em nuvem (Supabase)
    if (userId && isUUID(subjectId)) {
      supabase
        .from('cycle_subjects')
        .update({ studied_minutes: newStudied })
        .eq('id', subjectId)
        .then();

      const activeC = cycles.find((c) => c.cycle_number === cycleNumber);
      if (activeC && isUUID(activeC.id)) {
        supabase
          .from('study_sessions')
          .insert({
            user_id: userId,
            cycle_id: activeC.id,
            subject_id: subjectId,
            duration_seconds: minutes * 60,
            blocks_count: Math.max(1, Math.round(minutes / 15)),
            mode: 'countdown',
            completed_at: new Date().toISOString(),
          })
          .then();
      }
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
    const newRecord: QuestionRecord = {
      ...record,
      id: `qr-${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    setQuestionRecords((prev) => {
      const updated = [newRecord, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.QUESTION_RECORDS, JSON.stringify(updated));
      } catch (e) {
        console.warn('Erro ao salvar questionRecords:', e);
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
        .then();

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
      try {
        localStorage.setItem(STORAGE_KEYS.QUESTION_RECORDS, JSON.stringify(updated));
      } catch (e) {
        console.warn('Erro ao salvar questionRecords:', e);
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
      try {
        localStorage.setItem(STORAGE_KEYS.QUESTION_RECORDS, JSON.stringify(updated));
      } catch (e) {
        console.warn('Erro ao salvar questionRecords:', e);
      }
      if (userId && isUUID(id)) {
        supabase.from('question_records').delete().eq('id', id).then();
      }
      return updated;
    });
  };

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

  const assignNotebookToBlock = (
    cycleNumber: number,
    subjectId: string,
    blockIndex: number,
    notebookCode: string
  ) => {
    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== cycleNumber) return c;
        return {
          ...c,
          subjects: c.subjects.map((sub) => {
            if (sub.id !== subjectId) return sub;
            const currentAssignments = [...(sub.assigned_notebooks || [])];
            currentAssignments[blockIndex] = notebookCode;
            return {
              ...sub,
              assigned_notebooks: currentAssignments,
            };
          }),
        };
      })
    );
  };

  /**
   * Obtém o último caderno estudado de uma disciplina no ciclo atual ou em ciclos anteriores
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
        const sub = curCycle.subjects.find((s) => s.code?.toUpperCase() === code);
        if (sub && sub.assigned_notebooks && sub.assigned_notebooks.length > 0) {
          const blockMins = sub.block_minutes || 15;
          const completedBlocks = Math.floor((sub.studied_minutes || 0) / blockMins);
          // Do bloco atual/concluído para trás
          const startIdx = Math.min(completedBlocks, sub.assigned_notebooks.length - 1);
          for (let i = startIdx; i >= 0; i--) {
            if (sub.assigned_notebooks[i]) return sub.assigned_notebooks[i];
          }
          // Qualquer caderno atribuído registrado no ciclo atual
          for (let i = sub.assigned_notebooks.length - 1; i >= 0; i--) {
            if (sub.assigned_notebooks[i]) return sub.assigned_notebooks[i];
          }
        }
      }
    }

    // 2. Filtra ciclos anteriores ao atual, ordenados decrescente
    const candidateCycles = [...cycles]
      .filter((c) => (currentCycleNumber ? c.cycle_number < currentCycleNumber : true))
      .sort((a, b) => b.cycle_number - a.cycle_number);

    for (const c of candidateCycles) {
      const sub = c.subjects.find((s) => s.code?.toUpperCase() === code);
      if (!sub) continue;

      const blockMins = sub.block_minutes || 15;
      const completedBlocks = Math.floor((sub.studied_minutes || 0) / blockMins);

      // Se concluiu blocos e tem cadernos atribuídos
      if (completedBlocks > 0 && sub.assigned_notebooks && sub.assigned_notebooks.length > 0) {
        const lastIdx = Math.min(completedBlocks - 1, sub.assigned_notebooks.length - 1);
        const assigned = sub.assigned_notebooks[lastIdx];
        if (assigned) return assigned;
      }

      // Se tiver cadernos atribuídos registrados
      if (sub.assigned_notebooks && sub.assigned_notebooks.length > 0) {
        for (let i = sub.assigned_notebooks.length - 1; i >= 0; i--) {
          if (sub.assigned_notebooks[i]) return sub.assigned_notebooks[i];
        }
      }
    }

    // 3. Fallback: verifica no catálogo de cadernos qual foi o último com questões resolvidas ou concluído
    const subjectNbs = catalogNotebooks
      .filter((nb) => nb.subject_code.toUpperCase() === code)
      .sort((a, b) => a.display_order - b.display_order);

    for (let i = subjectNbs.length - 1; i >= 0; i--) {
      const nb = subjectNbs[i];
      if ((nb.questions_solved || 0) > 0 || nb.is_completed) {
        const match = nb.name.match(/\b(CA\d+)\b/i);
        return match ? match[1].toUpperCase() : `CA${String(nb.display_order).padStart(2, '0')}`;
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
    const subjectNbs = catalogNotebooks
      .filter((nb) => nb.subject_code.toUpperCase() === code)
      .sort((a, b) => a.display_order - b.display_order);

    if (subjectNbs.length === 0) return null;

    const lastCode = getLastStudiedNotebookForSubject(code, currentCycleNumber);
    if (!lastCode) {
      // Se nenhum caderno foi estudado, procura o primeiro não zerado
      const firstPending = subjectNbs.find(
        (nb) => !nb.is_completed && (nb.questions_solved || 0) < (nb.questions_count || 1)
      );
      return firstPending || subjectNbs[0];
    }

    // Localiza o caderno no catálogo correspondente ao lastCode
    const currentIdx = subjectNbs.findIndex((nb) => {
      const match = nb.name.match(/\b(CA\d+)\b/i);
      const nbCode = match ? match[1].toUpperCase() : `CA${String(nb.display_order).padStart(2, '0')}`;
      return nbCode === lastCode.toUpperCase();
    });

    if (currentIdx === -1) {
      const firstPending = subjectNbs.find(
        (nb) => !nb.is_completed && (nb.questions_solved || 0) < (nb.questions_count || 1)
      );
      return firstPending || subjectNbs[0];
    }

    const currentNb = subjectNbs[currentIdx];
    const isZerado =
      currentNb.is_completed ||
      (currentNb.questions_count > 0 && (currentNb.questions_solved || 0) >= currentNb.questions_count);

    // REGRA DE CONTINUIDADE:
    // Se o caderno atual NÃO foi zerado ainda, CONTINUA nele no próximo bloco!
    if (!isZerado) {
      return currentNb;
    }

    // Se o caderno atual FOI zerado, procura o próximo caderno pendente na ordem a partir dele
    for (let i = currentIdx + 1; i < subjectNbs.length; i++) {
      const nextNb = subjectNbs[i];
      const nextZerado =
        nextNb.is_completed ||
        (nextNb.questions_count > 0 && (nextNb.questions_solved || 0) >= nextNb.questions_count);
      if (!nextZerado) {
        return nextNb;
      }
    }

    // Se todos a partir de currentIdx estiverem zerados, busca algum anterior que não esteja zerado
    for (let i = 0; i < currentIdx; i++) {
      const prevNb = subjectNbs[i];
      const prevZerado =
        prevNb.is_completed ||
        (prevNb.questions_count > 0 && (prevNb.questions_solved || 0) >= prevNb.questions_count);
      if (!prevZerado) {
        return prevNb;
      }
    }

    // Se absolutamente TODOS os cadernos da matéria estão zerados, retorna o atual
    return currentNb;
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

  const resetAllDefaults = () => {
    setCatalogSubjects(INITIAL_CATALOG_SUBJECTS);
    setCatalogNotebooks(INITIAL_NOTEBOOKS);
    setCycles(INITIAL_CYCLES_STATE);
    setActiveStudyCycleNumberState(1);
    setQuestionRecords(INITIAL_QUESTION_RECORDS);
    try {
      localStorage.removeItem(STORAGE_KEYS.SUBJECTS);
      localStorage.removeItem(STORAGE_KEYS.NOTEBOOKS);
      localStorage.removeItem(STORAGE_KEYS.CYCLES);
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_CYCLE_NUM);
      localStorage.removeItem(STORAGE_KEYS.QUESTION_RECORDS);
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
        createCycle,
        resetAllDefaults,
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
