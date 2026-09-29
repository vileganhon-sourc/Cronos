'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { StudyTimer } from '@/components/timer/StudyTimer';
import { ActiveCycleQueue } from '@/components/cycle/ActiveCycleQueue';
import { QuestionsModal } from '@/components/modals/QuestionsModal';
import { CycleCompletedModal } from '@/components/modals/CycleCompletedModal';
import { CycleSubject } from '@/types/database';
import { createClient } from '@/lib/supabase/client';
import { soundEffects } from '@/lib/audio';
import { useStudyContext } from '@/context/StudyContext';

export default function Home() {
  const {
    cycles: studyCycles,
    activeStudyCycleNumber,
    setActiveStudyCycleNumber,
    activeCycle,
    activeCycleSubjects,
    recordStudyTime,
    recordQuestions,
    unlockNextCycle,
  } = useStudyContext();

  const [currentPointerId, setCurrentPointerId] = useState<string | null>(null);
  const [selectedNotebookId, setSelectedNotebookId] = useState<string>('');

  // Configurações do Usuário
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [hideCompleted, setHideCompleted] = useState<boolean>(false);

  // Modais
  const [isQuestionsModalOpen, setIsQuestionsModalOpen] = useState<boolean>(false);
  const [isVictoryModalOpen, setIsVictoryModalOpen] = useState<boolean>(false);

  // Sincroniza o ponteiro com a lista de matérias do ciclo ativo
  useEffect(() => {
    if (activeCycleSubjects.length > 0) {
      const exists = activeCycleSubjects.some((s) => s.id === currentPointerId);
      if (!exists) {
        // Encontra a primeira matéria com blocos pendentes
        const firstPending =
          activeCycleSubjects.find((s) => s.studied_minutes < s.allocated_minutes) ||
          activeCycleSubjects[0];
        setCurrentPointerId(firstPending.id);
      }
    } else {
      setCurrentPointerId(null);
    }
  }, [activeCycleSubjects, currentPointerId]);

  // Matéria selecionada atualmente no cronômetro
  const currentSubject =
    activeCycleSubjects.find((s) => s.id === currentPointerId) ||
    activeCycleSubjects[0] ||
    null;

  // Supabase client
  const supabase = createClient();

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

    // Atualiza estado no StudyContext
    recordStudyTime(activeStudyCycleNumber, currentSubject.id, minutesStudied);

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
    const isCycleFullyCompleted = activeCycleSubjects.every((sub) => {
      const studied = sub.id === currentSubject.id ? sub.studied_minutes + minutesStudied : sub.studied_minutes;
      return studied >= sub.allocated_minutes;
    });

    if (isCycleFullyCompleted && activeCycleSubjects.length > 0) {
      if (soundEnabled) {
        soundEffects.playCycleVictory();
      }
      setIsVictoryModalOpen(true);
    } else {
      // Avança para a próxima matéria da fila (HU-07)
      const simulatedSubjects = activeCycleSubjects.map((sub) => {
        if (sub.id === currentSubject.id) {
          return { ...sub, studied_minutes: sub.studied_minutes + minutesStudied };
        }
        return sub;
      });
      advancePointer(currentSubject.id, simulatedSubjects);
    }
  };

  // Registro de Questões (HU-11)
  const handleSaveQuestions = (
    subjectId: string,
    solved: number,
    correct: number,
    notes?: string
  ) => {
    recordQuestions(activeStudyCycleNumber, subjectId, solved, correct);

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
    unlockNextCycle(activeStudyCycleNumber);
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
            allSubjects={activeCycleSubjects}
            onSelectSubject={(subject) => setCurrentPointerId(subject.id)}
            selectedNotebookId={selectedNotebookId}
            onSelectNotebook={setSelectedNotebookId}
            onCompleteBlock={handleCompleteBlock}
            soundEnabled={soundEnabled}
          />
        </section>

        {/* ELEMENTO 2: Fila do Ciclo Ativo */}
        <section aria-label="Ciclo Ativo">
          <ActiveCycleQueue
            cycleName={
              activeCycle
                ? activeCycle.name.toLowerCase().startsWith('ciclo')
                  ? activeCycle.name
                  : `Ciclo ${activeCycle.cycle_number}: ${activeCycle.name}`
                : undefined
            }
            subjects={activeCycleSubjects}
            currentPointerId={currentPointerId}
            onSelectSubject={(subject) => setCurrentPointerId(subject.id)}
            hideCompleted={hideCompleted}
            onToggleHideCompleted={() => setHideCompleted(!hideCompleted)}
            cycles={studyCycles}
            activeCycleNumber={activeStudyCycleNumber}
            onSelectCycle={(cycleNum) => setActiveStudyCycleNumber(cycleNum)}
          />
        </section>
      </div>

      {/* Modal de Registro Rápido de Questões (HU-11) */}
      <QuestionsModal
        isOpen={isQuestionsModalOpen}
        onClose={() => setIsQuestionsModalOpen(false)}
        subjects={activeCycleSubjects}
        selectedSubjectId={currentSubject?.id}
        onSave={handleSaveQuestions}
      />

      {/* Modal de Conclusão e Celebração do Ciclo (HU-10) */}
      <CycleCompletedModal
        isOpen={isVictoryModalOpen}
        cycle={
          activeCycle
            ? {
                id: activeCycle.id,
                user_id: 'default-user',
                cycle_number: activeCycle.cycle_number,
                name: activeCycle.name,
                description: activeCycle.description,
                is_unlocked: true,
                is_completed: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              }
            : null
        }
        onAdvanceToNextCycle={handleAdvanceToNextCycle}
      />
    </main>
  );
}
