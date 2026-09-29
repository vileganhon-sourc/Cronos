'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_NOTEBOOKS, NotebookItem } from '@/data/initialNotebooks';

export interface CatalogSubject {
  code: string;
  name: string;
  group: string;
  color: string;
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
}

export interface StudyCycleConfig {
  id: string;
  cycle_number: number;
  name: string;
  description: string;
  subjects: CycleSubjectItem[];
}

export const INITIAL_CATALOG_SUBJECTS: CatalogSubject[] = [
  { code: 'LP', name: 'Língua Portuguesa (LP)', group: 'Linguagem', color: '#8B5CF6' },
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
    description: 'Resolução massiva de cadernos estruturantes (Língua Portuguesa, Constitucional, Penal e Raciocínio Lógico).',
    subjects: [
      { id: 'cs-1', code: 'LP', name: 'Língua Portuguesa (LP)', group: 'Linguagem', color: '#8B5CF6', blocks: 4, display_order: 1 },
      { id: 'cs-2', code: 'DC', name: 'Direito Constitucional (DC)', group: 'Jurídico Constitucional', color: '#10B981', blocks: 4, display_order: 2 },
      { id: 'cs-3', code: 'DP', name: 'Direito Penal (DP)', group: 'Jurídico Substantivo', color: '#F43F5E', blocks: 4, display_order: 3 },
      { id: 'cs-4', code: 'RL', name: 'Raciocínio Lógico (RL)', group: 'Exatas / Lógica', color: '#06B6D4', blocks: 3, display_order: 4 },
    ],
  },
  {
    id: 'cycle-2',
    cycle_number: 2,
    name: 'Ciclo 2: Cadernos Processuais & Militar',
    description: 'Cadernos de Processo Penal, Direito Penal Militar, Processo Penal Militar e Informática.',
    subjects: [
      { id: 'cs-5', code: 'DPP', name: 'Direito Processual Penal (DPP)', group: 'Jurídico Processual', color: '#818CF8', blocks: 4, display_order: 1 },
      { id: 'cs-6', code: 'DPM', name: 'Direito Penal Militar (DPM)', group: 'Jurídico Militar', color: '#F59E0B', blocks: 3, display_order: 2 },
      { id: 'cs-7', code: 'DPPM', name: 'Direito Processual Penal Militar (DPPM)', group: 'Jurídico Processual Militar', color: '#EF4444', blocks: 3, display_order: 3 },
      { id: 'cs-8', code: 'IN', name: 'Informática (IN)', group: 'Exatas / Tecnologia', color: '#14B8A6', blocks: 3, display_order: 4 },
    ],
  },
  {
    id: 'cycle-3',
    cycle_number: 3,
    name: 'Ciclo 3: Especializado & TI',
    description: 'Aprofundamento em tópicos específicos e reta final.',
    subjects: [],
  },
];

interface StudyContextType {
  catalogSubjects: CatalogSubject[];
  catalogNotebooks: NotebookItem[];
  cycles: StudyCycleConfig[];
  // Gerenciamento do Acervo
  addCatalogSubject: (subject: CatalogSubject) => void;
  updateCatalogSubject: (code: string, data: Partial<CatalogSubject>) => void;
  deleteCatalogSubject: (code: string) => void;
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
}

const StudyContext = createContext<StudyContextType | undefined>(undefined);

const STORAGE_KEYS = {
  SUBJECTS: 'cronos_catalog_subjects_v1',
  NOTEBOOKS: 'cronos_catalog_notebooks_v1',
  CYCLES: 'cronos_cycles_v1',
};

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [catalogSubjects, setCatalogSubjects] = useState<CatalogSubject[]>(INITIAL_CATALOG_SUBJECTS);
  const [catalogNotebooks, setCatalogNotebooks] = useState<NotebookItem[]>(INITIAL_NOTEBOOKS);
  const [cycles, setCycles] = useState<StudyCycleConfig[]>(INITIAL_CYCLES_STATE);
  const [isHydrated, setIsHydrated] = useState(false);

  // Carrega do localStorage no browser
  useEffect(() => {
    try {
      const savedSubs = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
      const savedNbs = localStorage.getItem(STORAGE_KEYS.NOTEBOOKS);
      const savedCycles = localStorage.getItem(STORAGE_KEYS.CYCLES);

      if (savedSubs) setCatalogSubjects(JSON.parse(savedSubs));
      if (savedNbs) setCatalogNotebooks(JSON.parse(savedNbs));
      if (savedCycles) setCycles(JSON.parse(savedCycles));
    } catch (e) {
      console.warn('Erro ao carregar dados do localStorage:', e);
    }
    setIsHydrated(true);
  }, []);

  // Salva no localStorage quando alterado
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(catalogSubjects));
      localStorage.setItem(STORAGE_KEYS.NOTEBOOKS, JSON.stringify(catalogNotebooks));
      localStorage.setItem(STORAGE_KEYS.CYCLES, JSON.stringify(cycles));
    } catch (e) {
      console.warn('Erro ao salvar no localStorage:', e);
    }
  }, [catalogSubjects, catalogNotebooks, cycles, isHydrated]);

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

  const createCycle = (name: string, description = '') => {
    setCycles((prev) => {
      const nextNumber = prev.length + 1;
      return [
        ...prev,
        {
          id: `cycle-${Date.now()}`,
          cycle_number: nextNumber,
          name: name.trim() || `Ciclo ${nextNumber}`,
          description,
          subjects: [],
        },
      ];
    });
  };

  const resetAllDefaults = () => {
    setCatalogSubjects(INITIAL_CATALOG_SUBJECTS);
    setCatalogNotebooks(INITIAL_NOTEBOOKS);
    setCycles(INITIAL_CYCLES_STATE);
    try {
      localStorage.removeItem(STORAGE_KEYS.SUBJECTS);
      localStorage.removeItem(STORAGE_KEYS.NOTEBOOKS);
      localStorage.removeItem(STORAGE_KEYS.CYCLES);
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
        addCatalogSubject,
        updateCatalogSubject,
        deleteCatalogSubject,
        addCatalogNotebook,
        updateCatalogNotebook,
        updateNotebookQuestions,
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
