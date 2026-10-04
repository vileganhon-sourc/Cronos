'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { StudyTimer } from '@/components/timer/StudyTimer';
import { ActiveCycleQueue } from '@/components/cycle/ActiveCycleQueue';
import { QuestionsModal } from '@/components/modals/QuestionsModal';
import { AddSubjectToContinuousCycleModal } from '@/components/modals/AddSubjectToContinuousCycleModal';
import { GenerateInitialCycleModal } from '@/components/modals/GenerateInitialCycleModal';
import { Footer } from '@/components/layout/Footer';
import { CycleSubject } from '@/types/database';
import { createClient } from '@/lib/supabase/client';
import { soundEffects } from '@/lib/audio';
import { useStudyContext, resolveSubjectCode } from '@/context/StudyContext';

export default function Home() {
  const {
    cycles: studyCycles,
    activeStudyCycleNumber,
    setActiveStudyCycleNumber,
    activeCycle,
    activeCycleSubjects,
    catalogSubjects,
    catalogNotebooks,
    soundEnabled,
    toggleSound,
    recordStudyTime,
    recordQuestions,
    assignNotebookToBlock,
    getLastStudiedNotebookForSubject,
    getNextNotebookForSubject,
    generateInitialContinuousCycle,
    addSubjectToCycle,
    evolutionState,
    resetActiveCycleBlocksForNewRound,
  } = useStudyContext();

  const [currentPointerId, setCurrentPointerId] = useState<string | null>(null);
  const [selectedNotebookId, setSelectedNotebookId] = useState<string>('');

  // Configurações do Usuário
  const [hideCompleted, setHideCompleted] = useState<boolean>(false);

  // Modais
  const [isQuestionsModalOpen, setIsQuestionsModalOpen] = useState<boolean>(false);
  const [isAddSubjectModalOpen, setIsAddSubjectModalOpen] = useState<boolean>(false);
  const [isInitialCycleModalOpen, setIsInitialCycleModalOpen] = useState<boolean>(false);

  // Garante que o Ciclo Contínuo ativo permaneça sempre válido (Ciclo 1)
  useEffect(() => {
    if (activeStudyCycleNumber !== 1) {
      const cycle1 = studyCycles.find((c) => c.cycle_number === 1);
      if (cycle1 && cycle1.subjects.length > 0 && activeCycleSubjects.length === 0) {
        setActiveStudyCycleNumber(1);
      }
    }
  }, [activeStudyCycleNumber, studyCycles, activeCycleSubjects.length, setActiveStudyCycleNumber]);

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

  // Caderno atualmente selecionado ou o próximo sugerido da matéria
  const currentNotebook = useMemo(() => {
    if (!currentSubject) return null;
    if (selectedNotebookId) {
      const found = catalogNotebooks.find((n) => n.id === selectedNotebookId);
      if (found) return found;
    }
    const sCode = currentSubject.code || resolveSubjectCode(currentSubject.name, currentSubject.display_order);
    return getNextNotebookForSubject(sCode, activeStudyCycleNumber);
  }, [currentSubject, selectedNotebookId, catalogNotebooks, getNextNotebookForSubject, activeStudyCycleNumber]);

  const currentNotebookCode = useMemo(() => {
    if (!currentNotebook) return undefined;
    return (
      currentNotebook.name.match(/\b(CA\d+)\b/i)?.[1]?.toUpperCase() ||
      `CA${String(currentNotebook.display_order).padStart(2, '0')}`
    );
  }, [currentNotebook]);

  // Atribuição automática do caderno escolhido ao bloco em sequência da matéria
  useEffect(() => {
    if (!currentSubject || !activeStudyCycleNumber) return;

    const nb = currentNotebook;
    if (!nb) return;

    const match = nb.name.match(/\b(CA\d+)\b/i);
    const code = match ? match[1].toUpperCase() : `CA${String(nb.display_order).padStart(2, '0')}`;

    const blockMins = currentSubject.block_minutes || 15;
    const completedBlocks = Math.floor((currentSubject.studied_minutes || 0) / blockMins);
    const totalBlocks =
      currentSubject.blocks ||
      Math.max(1, Math.round((currentSubject.allocated_minutes || 60) / blockMins));

    // Se já concluiu todos os blocos desta matéria, não há próximo bloco a atribuir
    if (completedBlocks >= totalBlocks) return;

    const currentBlockIndex = completedBlocks;
    const existing = currentSubject.assigned_notebooks?.[currentBlockIndex];

    if (existing !== code) {
      assignNotebookToBlock(activeStudyCycleNumber, currentSubject.id, currentBlockIndex, code);
    }
  }, [
    currentSubject?.id,
    currentSubject?.studied_minutes,
    currentSubject?.block_minutes,
    currentSubject?.blocks,
    currentSubject?.allocated_minutes,
    currentSubject?.assigned_notebooks,
    currentNotebook,
    activeStudyCycleNumber,
    assignNotebookToBlock,
  ]);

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
    const newSubjectStudied = currentSubject.studied_minutes + minutesStudied;
    const isSubjectCompleted = newSubjectStudied >= currentSubject.allocated_minutes;

    const targetCode = currentNotebookCode || (currentNotebook ? `CA${String(currentNotebook.display_order).padStart(2, '0')}` : undefined);

    // Atualiza estado no StudyContext e persiste com segurança no Supabase
    recordStudyTime(activeStudyCycleNumber, currentSubject.id, minutesStudied, targetCode);

    // Verifica se todas as matérias do ciclo atual atingiram 100% (HU-09 & HU-10)
    const isCycleFullyCompleted = activeCycleSubjects.every((sub) => {
      const studied = sub.id === currentSubject.id ? newSubjectStudied : sub.studied_minutes;
      return studied >= sub.allocated_minutes;
    });

    if (isCycleFullyCompleted && activeCycleSubjects.length > 0) {
      if (soundEnabled) {
        soundEffects.playSubjectComplete();
      }
      // Ciclo Contínuo: Reseta os blocos para a nova volta imediatamente, sem modal de celebração
      resetActiveCycleBlocksForNewRound(activeStudyCycleNumber);
      if (activeCycleSubjects.length > 0) {
        setCurrentPointerId(activeCycleSubjects[0].id);
      }
    } else {
      if (isSubjectCompleted && soundEnabled) {
        soundEffects.playSubjectComplete();
      }
      // Avança para a próxima matéria da fila (HU-07)
      const simulatedSubjects = activeCycleSubjects.map((sub) => {
        if (sub.id === currentSubject.id) {
          return { ...sub, studied_minutes: newSubjectStudied };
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
    notes?: string,
    notebookId?: string
  ) => {
    // QuestionsModal já chama addQuestionRecord, mantendo StudyContext sincronizado
    if (activeCycle) {
      (async () => {
        try {
          const isUUID = (str: string) =>
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
          if (!isUUID(activeCycle.id) || !isUUID(subjectId)) return;
          const { data: { session } } = await supabase.auth.getSession();
          if (!session?.user) return;

          await supabase.from('study_sessions').insert({
            user_id: session.user.id,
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

  return (
    <main className="min-h-screen bg-background pb-28 sm:pb-16">
      {/* Top Navbar */}
      <Navbar
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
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

        {/* ELEMENTO 2: Fila do Ciclo Contínuo */}
        <section aria-label="Fila do Ciclo Contínuo">
          <ActiveCycleQueue
            cycleName="Fila do Ciclo Contínuo"
            subjects={activeCycleSubjects}
            currentPointerId={currentPointerId}
            onSelectSubject={(subject) => setCurrentPointerId(subject.id)}
            hideCompleted={hideCompleted}
            onToggleHideCompleted={() => setHideCompleted(!hideCompleted)}
            cycles={studyCycles}
            activeCycleNumber={activeStudyCycleNumber}
            onSelectCycle={(cycleNum) => setActiveStudyCycleNumber(cycleNum)}
            selectedNotebookCode={currentNotebookCode}
            notebooks={catalogNotebooks}
            getLastStudiedNotebookForSubject={getLastStudiedNotebookForSubject}
            onOpenInitialCycleModal={() => setIsInitialCycleModalOpen(true)}
            onOpenAddSubjectModal={() => setIsAddSubjectModalOpen(true)}
          />
        </section>
      </div>

      {/* Modal de Registro Rápido de Questões (HU-11) */}
      <QuestionsModal
        isOpen={isQuestionsModalOpen}
        onClose={() => setIsQuestionsModalOpen(false)}
        subjects={activeCycleSubjects}
        selectedSubjectId={currentSubject?.id}
        selectedNotebookId={selectedNotebookId}
        onSave={handleSaveQuestions}
      />

      {/* Modal de Adição de Matéria ao Ciclo Contínuo (Desbloqueio por Desempenho) */}
      <AddSubjectToContinuousCycleModal
        isOpen={isAddSubjectModalOpen}
        onClose={() => setIsAddSubjectModalOpen(false)}
        onAddSubject={(subjectCode, blocksCount) => {
          addSubjectToCycle(activeStudyCycleNumber, subjectCode, blocksCount);
        }}
        catalogSubjects={catalogSubjects}
        activeSubjectCodes={activeCycleSubjects.map(
          (s) => s.code || resolveSubjectCode(s.name, s.display_order)
        )}
        maxAllowed={evolutionState?.unlocked_subjects_count || 3}
      />

      {/* Modal de Configuração ou Reinício das 3 Matérias Iniciais (Método do Ciclo Contínuo) */}
      <GenerateInitialCycleModal
        isOpen={isInitialCycleModalOpen}
        onClose={() => setIsInitialCycleModalOpen(false)}
        onGenerate={generateInitialContinuousCycle}
        catalogSubjects={catalogSubjects}
        catalogNotebooks={catalogNotebooks}
        isResetMode={activeCycleSubjects.length > 0}
      />

      {/* Rodapé da Aplicação com Copyright */}
      <Footer />
    </main>
  );
}
