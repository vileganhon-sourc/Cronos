'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { StudyTimer } from '@/components/timer/StudyTimer';
import { ActiveCycleQueue } from '@/components/cycle/ActiveCycleQueue';
import { AddSubjectToContinuousCycleModal } from '@/components/modals/AddSubjectToContinuousCycleModal';
import { GenerateInitialCycleModal } from '@/components/modals/GenerateInitialCycleModal';
import { BlockCompletedModal } from '@/components/modals/BlockCompletedModal';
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
    assignNotebookToBlock,
    getLastStudiedNotebookForSubject,
    getNextNotebookForSubject,
    generateInitialContinuousCycle,
    addSubjectToCycle,
    evolutionState,
    resetActiveCycleBlocksForNewRound,
    subjectChatMessages,
    getSubjectStudyStats,
  } = useStudyContext();

  const router = useRouter();
  const [currentPointerId, setCurrentPointerId] = useState<string | null>(null);
  const [selectedNotebookId, setSelectedNotebookId] = useState<string>('');

  // Configurações do Usuário
  const [hideCompleted, setHideCompleted] = useState<boolean>(false);

  // Modais
  const [isAddSubjectModalOpen, setIsAddSubjectModalOpen] = useState<boolean>(false);
  const [isInitialCycleModalOpen, setIsInitialCycleModalOpen] = useState<boolean>(false);
  const [completedBlockModalData, setCompletedBlockModalData] = useState<{
    subject: CycleSubject;
    notebookCode?: string;
    notebookTitle?: string;
    durationMinutes: number;
    totalStudiedMinutes: number;
    allocatedMinutes: number;
    isExtraBlock: boolean;
  } | null>(null);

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
        // Encontra a primeira matéria com blocos pendentes hoje
        const firstPending =
          activeCycleSubjects.find((s) => {
            const sCode = s.code || resolveSubjectCode(s.name, s.display_order);
            const stats = getSubjectStudyStats ? getSubjectStudyStats(s.id, sCode) : { todayMinutes: 0 };
            return stats.todayMinutes < s.allocated_minutes;
          }) ||
          activeCycleSubjects[0];
        setCurrentPointerId(firstPending.id);
      }
    } else {
      setCurrentPointerId(null);
    }
  }, [activeCycleSubjects, currentPointerId, getSubjectStudyStats]);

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

  // Notificações e Ações do Mentor do Método
  const pendingTecActions = useMemo(() => {
    return (subjectChatMessages || []).filter(
      (m) => m.metadata?.tec_action_required && !m.metadata?.tec_action_completed
    );
  }, [subjectChatMessages]);

  const unreadNotifs = useMemo(() => {
    return (evolutionState?.notifications || []).filter((n) => !n.read);
  }, [evolutionState?.notifications]);

  // Atribuição automática do caderno escolhido ao bloco em sequência da matéria
  useEffect(() => {
    if (!currentSubject || !activeStudyCycleNumber) return;

    const nb = currentNotebook;
    if (!nb) return;

    const match = nb.name.match(/\b(CA\d+)\b/i);
    const code = match ? match[1].toUpperCase() : `CA${String(nb.display_order).padStart(2, '0')}`;

    const blockMins = currentSubject.block_minutes || 15;
    const sCode = currentSubject.code || resolveSubjectCode(currentSubject.name, currentSubject.display_order);
    const subStats = getSubjectStudyStats ? getSubjectStudyStats(currentSubject.id, sCode) : { todayMinutes: 0 };
    const completedBlocks = Math.floor((subStats.todayMinutes || 0) / blockMins);
    const currentBlockIndex = completedBlocks;
    const existing = currentSubject.assigned_notebooks?.[currentBlockIndex];

    if (existing !== code) {
      assignNotebookToBlock(activeStudyCycleNumber, currentSubject.id, currentBlockIndex, code);
    }
  }, [
    currentSubject?.id,
    currentSubject?.block_minutes,
    currentSubject?.blocks,
    currentSubject?.allocated_minutes,
    currentSubject?.assigned_notebooks,
    currentNotebook,
    activeStudyCycleNumber,
    assignNotebookToBlock,
    getSubjectStudyStats,
  ]);

  // Supabase client
  const supabase = createClient();

  // Avança o ponteiro do ciclo para a próxima matéria pendente (HU-07: Fila Circular)
  const advancePointer = useCallback((currentId: string, currentSubjectList: CycleSubject[]) => {
    const currentIndex = currentSubjectList.findIndex((s) => s.id === currentId);
    if (currentIndex === -1) return;

    // Procura a próxima matéria com blocos pendentes hoje na ordem
    for (let i = 1; i <= currentSubjectList.length; i++) {
      const nextIdx = (currentIndex + i) % currentSubjectList.length;
      const candidate = currentSubjectList[nextIdx];
      const sCode = candidate.code || resolveSubjectCode(candidate.name, candidate.display_order);
      const stats = getSubjectStudyStats ? getSubjectStudyStats(candidate.id, sCode) : { todayMinutes: 0 };
      if (stats.todayMinutes < candidate.allocated_minutes) {
        setCurrentPointerId(candidate.id);
        return;
      }
    }

    // Se todas foram concluídas hoje, mantém no último ou zera
    setCurrentPointerId(currentSubjectList[currentIndex]?.id || null);
  }, [getSubjectStudyStats]);

  // Manipulador de Conclusão de Bloco (HU-05 & HU-07)
  const handleCompleteBlock = (
    durationSeconds: number,
    blocksCount: number,
    mode: 'countdown' | 'stopwatch'
  ) => {
    if (!currentSubject || !activeCycle) return;

    const minutesStudied = Math.round(durationSeconds / 60);
    const sCode = currentSubject.code || resolveSubjectCode(currentSubject.name, currentSubject.display_order);
    const subStats = getSubjectStudyStats
      ? getSubjectStudyStats(currentSubject.id, sCode)
      : { todayMinutes: 0, weekMinutes: 0, monthMinutes: 0, totalMinutes: 0 };
    const currentTodayStudied = subStats.todayMinutes || 0;
    const newTodayStudied = currentTodayStudied + minutesStudied;
    const isSubjectCompleted = newTodayStudied >= currentSubject.allocated_minutes;
    const isExtra = currentTodayStudied >= currentSubject.allocated_minutes;

    const targetCode = currentNotebookCode || (currentNotebook ? `CA${String(currentNotebook.display_order).padStart(2, '0')}` : undefined);
    const targetTitle = currentNotebook
      ? (currentNotebook.name.split(' - ').slice(2).join(' - ') || currentNotebook.topics || currentNotebook.name)
      : undefined;

    setCompletedBlockModalData({
      subject: currentSubject,
      notebookCode: targetCode,
      notebookTitle: targetTitle,
      durationMinutes: minutesStudied,
      totalStudiedMinutes: newTodayStudied,
      allocatedMinutes: currentSubject.allocated_minutes,
      isExtraBlock: isExtra,
    });

    // Atualiza estado no StudyContext e persiste com segurança no Supabase
    recordStudyTime(activeStudyCycleNumber, currentSubject.id, minutesStudied, targetCode);

    // Verifica se todas as matérias do ciclo atual atingiram 100% da meta diária hoje
    const isCycleFullyCompleted = activeCycleSubjects.every((sub) => {
      const code = sub.code || resolveSubjectCode(sub.name, sub.display_order);
      const stats = getSubjectStudyStats ? getSubjectStudyStats(sub.id, code) : { todayMinutes: 0 };
      const studiedToday = sub.id === currentSubject.id ? newTodayStudied : stats.todayMinutes;
      return studiedToday >= sub.allocated_minutes;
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
      advancePointer(currentSubject.id, activeCycleSubjects);
    }
  };

  return (
    <main className="min-h-screen bg-background pb-28 sm:pb-16">
      {/* Top Navbar */}
      <Navbar
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />

      {/* Conteúdo Central Vertical Mobile-First (Cronômetro no topo, Ciclo abaixo) */}
      <div className="mx-auto max-w-2xl px-4 pt-6 sm:px-6 space-y-6">
        {/* Banner de Orientações do Mentor e Marcos Metodológicos */}
        {(pendingTecActions.length > 0 || unreadNotifs.length > 0) && (
          <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/15 via-background-card to-amber-500/10 p-4 shadow-lg flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">
                  {pendingTecActions.length > 0
                    ? `${pendingTecActions.length} Orientação(ões) do Mentor no TEC Concursos!`
                    : `${unreadNotifs.length} Novo(s) aviso(s) do Método do Ciclo Contínuo!`}
                </p>
                <p className="text-[11px] text-slate-300 truncate">
                  {pendingTecActions[0]?.message || unreadNotifs[0]?.title || 'Confira seu progresso e orientações pedagógicas.'}
                </p>
              </div>
            </div>
            <Link
              href="/controle-aprendizado"
              className="shrink-0 flex items-center gap-1.5 rounded-xl bg-amber-500/25 px-3 py-1.5 text-xs font-bold text-amber-200 border border-amber-500/40 hover:bg-amber-500/35 transition active:scale-95"
            >
              <span>Ver</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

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

        {/* ELEMENTO 2: Ciclo Contínuo */}
        <section aria-label="Ciclo Contínuo">
          <ActiveCycleQueue
            cycleName="Ciclo Contínuo"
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

      {/* Modal Celebratório de Conclusão de Bloco (Segundo Plano / Mobile / Retorno) */}
      <BlockCompletedModal
        isOpen={Boolean(completedBlockModalData)}
        onClose={() => setCompletedBlockModalData(null)}
        subject={completedBlockModalData?.subject || null}
        notebookCode={completedBlockModalData?.notebookCode}
        notebookTitle={completedBlockModalData?.notebookTitle}
        durationMinutes={completedBlockModalData?.durationMinutes}
        totalStudiedMinutes={completedBlockModalData?.totalStudiedMinutes}
        allocatedMinutes={completedBlockModalData?.allocatedMinutes}
        isExtraBlock={completedBlockModalData?.isExtraBlock}
        onContinue={() => setCompletedBlockModalData(null)}
        onOpenQuestions={() => router.push('/controle-aprendizado')}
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
