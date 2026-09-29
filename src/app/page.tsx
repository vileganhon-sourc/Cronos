'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { StudyTimer } from '@/components/timer/StudyTimer';
import { ActiveCycleQueue } from '@/components/cycle/ActiveCycleQueue';
import { QuestionsModal } from '@/components/modals/QuestionsModal';
import { CycleCompletedModal } from '@/components/modals/CycleCompletedModal';
import { StudyCycle, CycleSubject, UserCycleSettings } from '@/types/database';
import { createClient } from '@/lib/supabase/client';
import { soundEffects } from '@/lib/audio';

// Dados estruturais padrão (Base Essencial de Cadernos dos mockups)
const INITIAL_CYCLES: StudyCycle[] = [
  {
    id: 'cycle-1',
    user_id: 'default-user',
    cycle_number: 1,
    name: 'Base Essencial de Cadernos',
    description: 'Resolução massiva de cadernos estruturantes (Língua Portuguesa, Constitucional, Penal e Raciocínio Lógico).',
    is_unlocked: true,
    is_completed: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'cycle-2',
    user_id: 'default-user',
    cycle_number: 2,
    name: 'Cadernos Processuais & Militar',
    description: 'Avanço nas matérias de Direito Processual Penal e Direito Penal Militar.',
    is_unlocked: false,
    is_completed: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const INITIAL_SUBJECTS: CycleSubject[] = [
  {
    id: 'sub-1',
    user_id: 'default-user',
    cycle_id: 'cycle-1',
    name: 'Língua Portuguesa (LP)',
    subject_group: 'Linguagem',
    color: '#8B5CF6', // Roxo Neon
    allocated_minutes: 60, // 4 blocos de 15m
    studied_minutes: 0,
    display_order: 1,
    questions_solved: 0,
    questions_correct: 0,
    created_at: new Date().toISOString(),
  },
  {
    id: 'sub-2',
    user_id: 'default-user',
    cycle_id: 'cycle-1',
    name: 'Direito Constitucional (DC)',
    subject_group: 'Jurídico Constitucional',
    color: '#10B981', // Verde Esmeralda
    allocated_minutes: 60, // 4 blocos de 15m
    studied_minutes: 0,
    display_order: 2,
    questions_solved: 0,
    questions_correct: 0,
    created_at: new Date().toISOString(),
  },
  {
    id: 'sub-3',
    user_id: 'default-user',
    cycle_id: 'cycle-1',
    name: 'Direito Penal (DP)',
    subject_group: 'Jurídico Substantivo',
    color: '#F43F5E', // Rosa / Coral
    allocated_minutes: 60, // 4 blocos de 15m
    studied_minutes: 0,
    display_order: 3,
    questions_solved: 0,
    questions_correct: 0,
    created_at: new Date().toISOString(),
  },
  {
    id: 'sub-4',
    user_id: 'default-user',
    cycle_id: 'cycle-1',
    name: 'Raciocínio Lógico (RL)',
    subject_group: 'Exatas / Lógica',
    color: '#06B6D4', // Ciano
    allocated_minutes: 45, // 3 blocos de 15m
    studied_minutes: 0,
    display_order: 4,
    questions_solved: 0,
    questions_correct: 0,
    created_at: new Date().toISOString(),
  },
];

export default function Home() {
  const [cycles, setCycles] = useState<StudyCycle[]>(INITIAL_CYCLES);
  const [activeCycle, setActiveCycle] = useState<StudyCycle | null>(INITIAL_CYCLES[0]);
  const [subjects, setSubjects] = useState<CycleSubject[]>(INITIAL_SUBJECTS);
  const [currentPointerId, setCurrentPointerId] = useState<string | null>('sub-1');

  // Configurações do Usuário
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [hideCompleted, setHideCompleted] = useState<boolean>(false);

  // Modais
  const [isQuestionsModalOpen, setIsQuestionsModalOpen] = useState<boolean>(false);
  const [isVictoryModalOpen, setIsVictoryModalOpen] = useState<boolean>(false);

  // Matéria selecionada atualmente no cronômetro
  const currentSubject = subjects.find((s) => s.id === currentPointerId) || subjects[0] || null;

  // Supabase client
  const supabase = createClient();

  // Carrega dados do Supabase ou mantém os padrões locais
  useEffect(() => {
    async function loadData() {
      try {
        const { data: cyclesData } = await supabase
          .from('study_cycles')
          .select('*')
          .order('cycle_number', { ascending: true });

        if (cyclesData && cyclesData.length > 0) {
          setCycles(cyclesData);
          const unlockedCycle = cyclesData.find((c) => c.is_unlocked && !c.is_completed) || cyclesData[0];
          setActiveCycle(unlockedCycle);

          const { data: subjectsData } = await supabase
            .from('cycle_subjects')
            .select('*')
            .eq('cycle_id', unlockedCycle.id)
            .order('display_order', { ascending: true });

          if (subjectsData && subjectsData.length > 0) {
            setSubjects(subjectsData);
            setCurrentPointerId(subjectsData[0].id);
          }
        }
      } catch (err) {
        console.info('Usando dados de inicialização local.');
      }
    }

    loadData();
  }, [supabase]);

  // Avança o ponteiro do ciclo para a próxima matéria pendente (HU-07: Fila Circular)
  const advancePointer = useCallback((currentId: string, currentSubjectList: CycleSubject[]) => {
    const currentIndex = currentSubjectList.findIndex((s) => s.id === currentId);
    if (currentIndex === -1) return;

    // Procura a próxima matéria com blocos pendentes na ordem
    for (let i = 1; i <= currentSubjectList.length; i++) {
      const nextIdx = (currentIndex + i) % currentSubjectList.length;
      const candidate = currentSubjectList[nextIdx];
      if (candidate.studied_minutes < candidate.allocated_minutes) {
        setCurrentPointerId(candidate.id);
        return;
      }
    }

    // Se todas foram concluídas, mantém no último ou zera
    setCurrentPointerId(currentSubjectList[currentIndex]?.id || null);
  }, []);

  // Manipulador de Conclusão de Bloco (HU-05 & HU-07)
  const handleCompleteBlock = (
    durationSeconds: number,
    blocksCount: number,
    mode: 'countdown' | 'stopwatch'
  ) => {
    if (!currentSubject || !activeCycle) return;

    const minutesStudied = Math.round(durationSeconds / 60);

    // Atualiza estado das matérias
    const updatedSubjects = subjects.map((sub) => {
      if (sub.id === currentSubject.id) {
        return {
          ...sub,
          studied_minutes: sub.studied_minutes + minutesStudied,
        };
      }
      return sub;
    });

    setSubjects(updatedSubjects);

    // Gravação no Supabase (se conectado)
    (async () => {
      try {
        await supabase.from('study_sessions').insert({
          cycle_id: activeCycle.id,
          subject_id: currentSubject.id,
          duration_seconds: durationSeconds,
          blocks_count: blocksCount,
          mode,
          completed_at: new Date().toISOString(),
        });
      } catch (e) {
        console.warn('Fallback para persistência local:', e);
      }
    })();

    // Verifica se todas as matérias do ciclo atual atingiram 100% (HU-09 & HU-10)
    const isCycleFullyCompleted = updatedSubjects.every(
      (sub) => sub.studied_minutes >= sub.allocated_minutes
    );

    if (isCycleFullyCompleted) {
      if (soundEnabled) {
        soundEffects.playCycleVictory();
      }
      setIsVictoryModalOpen(true);
    } else {
      // Avança para a próxima matéria da fila (HU-07)
      advancePointer(currentSubject.id, updatedSubjects);
    }
  };

  // Registro de Questões (HU-11)
  const handleSaveQuestions = (
    subjectId: string,
    solved: number,
    correct: number,
    notes?: string
  ) => {
    setSubjects((prev) =>
      prev.map((sub) => {
        if (sub.id === subjectId) {
          return {
            ...sub,
            questions_solved: sub.questions_solved + solved,
            questions_correct: sub.questions_correct + correct,
          };
        }
        return sub;
      })
    );

    if (activeCycle) {
      (async () => {
        try {
          await supabase.from('study_sessions').insert({
            cycle_id: activeCycle.id,
            subject_id: subjectId,
            duration_seconds: 0,
            blocks_count: 0,
            mode: 'countdown',
            questions_solved: solved,
            questions_correct: correct,
            notes: notes || null,
            completed_at: new Date().toISOString(),
          });
        } catch (e) {
          console.warn('Fallback para persistência local:', e);
        }
      })();
    }
  };

  // Avanço para o Próximo Ciclo Desbloqueado (HU-10)
  const handleAdvanceToNextCycle = () => {
    setIsVictoryModalOpen(false);
    const nextCycle = cycles.find((c) => c.cycle_number === (activeCycle?.cycle_number || 1) + 1);
    if (nextCycle) {
      setCycles((prev) =>
        prev.map((c) => (c.id === nextCycle.id ? { ...c, is_unlocked: true } : c))
      );
      setActiveCycle({ ...nextCycle, is_unlocked: true });
    }
  };

  return (
    <main className="min-h-screen bg-background pb-16">
      {/* Top Navbar */}
      <Navbar
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
        onOpenQuestionsModal={() => setIsQuestionsModalOpen(true)}
      />

      {/* Conteúdo Central Vertical Mobile-First (Cronômetro no topo, Ciclo abaixo) */}
      <div className="mx-auto max-w-2xl px-4 pt-6 sm:px-6 space-y-6">
        {/* ELEMENTO 1: Cronômetro de Estudo Líquido */}
        <section aria-label="Cronômetro">
          <StudyTimer
            currentSubject={currentSubject}
            allSubjects={subjects}
            onSelectSubject={(subject) => setCurrentPointerId(subject.id)}
            onCompleteBlock={handleCompleteBlock}
            soundEnabled={soundEnabled}
          />
        </section>

        {/* ELEMENTO 2: Fila do Ciclo Ativo */}
        <section aria-label="Ciclo Ativo">
          <ActiveCycleQueue
            cycleName={activeCycle ? `Ciclo #${activeCycle.cycle_number}: ${activeCycle.name}` : undefined}
            subjects={subjects}
            currentPointerId={currentPointerId}
            onSelectSubject={(subject) => setCurrentPointerId(subject.id)}
            hideCompleted={hideCompleted}
            onToggleHideCompleted={() => setHideCompleted(!hideCompleted)}
          />
        </section>
      </div>

      {/* Modal de Registro Rápido de Questões (HU-11) */}
      <QuestionsModal
        isOpen={isQuestionsModalOpen}
        onClose={() => setIsQuestionsModalOpen(false)}
        subjects={subjects}
        selectedSubjectId={currentSubject?.id}
        onSave={handleSaveQuestions}
      />

      {/* Modal de Conclusão e Celebração do Ciclo (HU-10) */}
      <CycleCompletedModal
        isOpen={isVictoryModalOpen}
        cycle={activeCycle}
        onAdvanceToNextCycle={handleAdvanceToNextCycle}
      />
    </main>
  );
}
