'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, Eye, EyeOff, RotateCw, BookOpen, Pencil, Sparkles, Clock, Flame } from 'lucide-react';
import { CycleSubject } from '@/types/database';
import { NotebookItem } from '@/data/initialNotebooks';
import { resolveSubjectCode, useStudyContext } from '@/context/StudyContext';
import { formatMinutesFriendly } from '@/lib/formatTime';
import { ChangeBlockNotebookModal } from '@/components/modals/ChangeBlockNotebookModal';
import { PHASE_CONFIG } from '@/components/chat/SubjectMentorChat';

interface ActiveCycleQueueProps {
  cycleName?: string;
  subjects: CycleSubject[];
  currentPointerId: string | null;
  onSelectSubject: (subject: CycleSubject) => void;
  hideCompleted: boolean;
  onToggleHideCompleted: () => void;
  cycles?: {
    id: string;
    cycle_number: number;
    name: string;
    is_unlocked?: boolean;
    is_completed?: boolean;
  }[];
  activeCycleNumber?: number;
  onSelectCycle?: (cycleNumber: number) => void;
  selectedNotebookCode?: string;
  notebooks?: NotebookItem[];
  getLastStudiedNotebookForSubject?: (
    subjectCode: string,
    currentCycleNumber?: number
  ) => string | null;
  onOpenInitialCycleModal?: () => void;
  onOpenAddSubjectModal?: () => void;
}

export function ActiveCycleQueue({
  cycleName,
  subjects,
  currentPointerId,
  onSelectSubject,
  hideCompleted,
  onToggleHideCompleted,
  cycles,
  activeCycleNumber,
  onSelectCycle,
  selectedNotebookCode,
  notebooks = [],
  getLastStudiedNotebookForSubject,
  onOpenInitialCycleModal,
  onOpenAddSubjectModal,
}: ActiveCycleQueueProps) {
  const {
    assignNotebookToBlock,
    activeStudyCycleNumber,
    getSubjectStudyStats,
    evolutionState,
    catalogSubjects,
    resetSubjectRoundBlocks,
    resetActiveCycleBlocksForNewRound,
  } = useStudyContext();

  const targetCycleNum = activeCycleNumber || activeStudyCycleNumber || 1;

  // Estado para Modal de Alteração de Caderno do Bloco
  const [editingBlock, setEditingBlock] = useState<{
    subject: CycleSubject;
    blockIndex: number;
    currentCode?: string | null;
  } | null>(null);

  // Filtro de matérias concluídas na volta (HU-08)
  const filteredSubjects = subjects.filter((s) => {
    if (hideCompleted && (s.studied_minutes || 0) >= s.allocated_minutes) {
      return false;
    }
    return true;
  });

  const totalSubjects = subjects.length;

  // Regra de Negócio: A volta é considerada concluída quando todas as matérias atingiram a meta da volta
  const isCurrentCycleCompleted =
    subjects.length > 0 &&
    subjects.every((s) => (s.studied_minutes || 0) >= s.allocated_minutes);
  const isCurrentCycleStarted =
    subjects.some((s) => (s.studied_minutes || 0) > 0) && !isCurrentCycleCompleted;

  const handleSaveBlockNotebook = (blockIndex: number, notebookCode: string) => {
    if (!editingBlock) return;
    assignNotebookToBlock(targetCycleNum, editingBlock.subject.id, blockIndex, notebookCode);
    setEditingBlock(null);
  };

  const handleResetCurrentCycle = () => {
    if (window.confirm('Deseja reiniciar os blocos desta volta para todas as matérias do ciclo? (Seu histórico de horas totais não será apagado)')) {
      resetActiveCycleBlocksForNewRound(targetCycleNum);
    }
  };

  return (
    <div className="w-full rounded-2xl border border-border bg-background-card p-4 sm:p-6 shadow-xl transition-all">
      {/* Topo do Elemento: Título 'Ciclo Contínuo' com Ações Essenciais */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-border/60">
        <div className="flex items-center gap-2.5">
          <RotateCw className="h-5 w-5 text-primary-light shrink-0" />
          <h2 className="text-base sm:text-lg font-bold tracking-wide text-slate-100">
            Ciclo Contínuo
          </h2>
          {totalSubjects > 0 && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary/20 text-primary-light border border-primary/30">
              {totalSubjects} {totalSubjects === 1 ? 'matéria' : 'matérias'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Botão Reiniciar Volta do Ciclo */}
          {totalSubjects > 0 && (
            <button
              onClick={handleResetCurrentCycle}
              title="Reiniciar os blocos da volta atual (mantém horas totais salvas)"
              className="flex items-center gap-1.5 rounded-xl border border-border/80 bg-background/60 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-primary/50 hover:text-white active:scale-95"
            >
              <RotateCw className="h-3.5 w-3.5 text-primary-light" />
              <span className="hidden sm:inline">Reiniciar Volta</span>
              <span className="sm:hidden">Reiniciar</span>
            </button>
          )}

          {/* Toggle Ocultar Concluídas (HU-08) */}
          {totalSubjects > 0 && (
            <button
              onClick={onToggleHideCompleted}
              className="flex items-center gap-1.5 rounded-xl border border-border/80 bg-background/60 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-border-hover hover:text-white active:scale-95"
            >
              {hideCompleted ? (
                <>
                  <Eye className="h-3.5 w-3.5 text-slate-400" />
                  <span>Mostrar Concluídas</span>
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                  <span>Ocultar Concluídas</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Lista de Cards de Matérias */}
      <div className="flex flex-col gap-3.5">
        {filteredSubjects.length === 0 ? (
          totalSubjects === 0 ? (
            <div className="py-10 px-4 sm:px-6 rounded-2xl border border-dashed border-border/80 bg-background/40 flex flex-col items-center justify-center text-center space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/20 text-primary-light ring-1 ring-primary/40 shadow-inner">
                <Sparkles className="h-6 w-6 text-primary-light" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <h3 className="text-base font-bold text-white">
                  Ciclo Contínuo Vazio
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Abençoado, para iniciar sua preparação sem sobrecarga, o Método do Ciclo Contínuo inicia com <strong className="text-white font-semibold">3 disciplinas prioritárias</strong> e 5 cadernos sequenciais para cada uma.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {onOpenInitialCycleModal && (
                  <button
                    type="button"
                    onClick={onOpenInitialCycleModal}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-hover px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-primary/25 ring-1 ring-primary-light transition hover:opacity-95 active:scale-95"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>🚀 Escolher 3 Matérias Iniciais</span>
                  </button>
                )}
                <a
                  href="/cadernos"
                  className="flex items-center gap-2 rounded-xl border border-border bg-background-card px-4 py-2.5 text-xs font-bold text-slate-200 transition hover:border-border-hover hover:text-white active:scale-95"
                >
                  <BookOpen className="h-4 w-4 text-primary-light" />
                  <span>Cadastrar Matérias e Cadernos</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-sm text-slate-400">
              Todas as matérias da fila foram concluídas! Parabéns pelo empenho, abençoado! 🎉
            </div>
          )
        ) : (
          filteredSubjects.map((subject) => {
            const isPointer = subject.id === currentPointerId;
            const sCode = subject.code || resolveSubjectCode(subject.name, subject.display_order);
            const subStats = getSubjectStudyStats
              ? getSubjectStudyStats(subject.id, sCode)
              : { todayMinutes: 0, weekMinutes: 0, monthMinutes: 0, totalMinutes: 0 };

            // O progresso da volta e os blocos são estritamente da volta ativa do ciclo
            const roundMinutes = subject.studied_minutes || 0;
            const blockMins = subject.block_minutes || 15;
            const targetBlocks =
              subject.blocks || Math.max(1, Math.round(subject.allocated_minutes / blockMins));
            const completedBlocks = Math.floor(roundMinutes / blockMins);
            const totalDisplayBlocks = Math.max(targetBlocks, completedBlocks + (isPointer ? 1 : 0));
            const percent =
              subject.allocated_minutes > 0
                ? Math.round((roundMinutes / subject.allocated_minutes) * 100)
                : 0;
            const isTargetAchieved = roundMinutes >= subject.allocated_minutes;

            // Identidade da matéria no Método
            const subPhase = evolutionState?.subject_phases?.[sCode] || 'bereano';
            const phaseCfg = PHASE_CONFIG[subPhase] || PHASE_CONFIG.bereano;

            // Formatação de minutos para horas e minutos
            const formatDuration = (mins: number) => {
              const h = Math.floor(mins / 60);
              const m = mins % 60;
              if (h > 0 && m > 0) return `${h}h ${m}m`;
              if (h > 0) return `${h}h`;
              return `${m}m`;
            };

            // Determina o último caderno estudado daquela disciplina (apenas se houver blocos concluídos neste ciclo ou anteriores)
            let lastStudiedCode: string | null = null;
            if (completedBlocks > 0) {
              lastStudiedCode =
                subject.assigned_notebooks?.[completedBlocks - 1] ||
                (getLastStudiedNotebookForSubject && sCode ? getLastStudiedNotebookForSubject(sCode, activeCycleNumber) : null);
            } else if (getLastStudiedNotebookForSubject && sCode) {
              lastStudiedCode = getLastStudiedNotebookForSubject(sCode, activeCycleNumber);
            }

            const matchingNb = lastStudiedCode && notebooks
              ? notebooks.find(
                  (n) =>
                    (!sCode || n.subject_code === sCode) &&
                    (n.name.includes(lastStudiedCode) || `CA${String(n.display_order).padStart(2, '0')}` === lastStudiedCode)
                )
              : null;

            const topic = matchingNb
              ? matchingNb.name.split(' - ').slice(2).join(' - ') || matchingNb.topics || matchingNb.name
              : '';

            return (
              <div
                key={subject.id}
                onClick={() => onSelectSubject(subject)}
                className={`relative rounded-2xl border p-4 sm:p-5 transition-all duration-200 cursor-pointer ${
                  isPointer
                    ? 'border-primary bg-background-elevated/90 shadow-[0_0_20px_rgba(139,92,246,0.2)] ring-1 ring-primary/60'
                    : 'border-border bg-background/60 hover:border-border-hover hover:bg-background/80'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                  {/* Informações da Matéria */}
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className="mt-1 h-3.5 w-3.5 rounded-full shrink-0 shadow-sm"
                      style={{ backgroundColor: subject.color }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                          {subject.name}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${phaseCfg.border} ${phaseCfg.bg} ${phaseCfg.color} inline-flex items-center gap-1 shrink-0`}
                          title={phaseCfg.desc}
                        >
                          <span>{phaseCfg.icon}</span>
                          <span>{phaseCfg.label}</span>
                        </span>
                        {subject.is_revision && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Revisar
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex items-center gap-2.5 text-xs text-slate-300 flex-wrap">
                        <span className="flex items-center gap-1.5 flex-wrap">
                          <span>
                            {formatDuration(roundMinutes)} de{' '}
                            {formatDuration(subject.allocated_minutes)}
                          </span>
                          <span className="text-slate-500">·</span>
                          <strong className="text-emerald-400 font-bold">{percent}%</strong>
                          {isTargetAchieved && (
                            <>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 inline-flex items-center gap-1">
                                <Sparkles className="h-3 w-3 text-emerald-400" />
                                {roundMinutes > subject.allocated_minutes
                                  ? `+${formatDuration(roundMinutes - subject.allocated_minutes)} Bônus`
                                  : 'Meta Batida! 🎯'}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  resetSubjectRoundBlocks(targetCycleNum, subject.id);
                                }}
                                title="Reiniciar os blocos desta matéria na volta atual (mantém horas totais salvas)"
                                className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/20 text-primary-light border border-primary/40 inline-flex items-center gap-1 hover:bg-primary/30 active:scale-95 transition"
                              >
                                <RotateCw className="h-2.5 w-2.5" />
                                <span>Nova Volta</span>
                              </button>
                            </>
                          )}
                        </span>
                        <span className="text-slate-600 hidden sm:inline">•</span>
                        <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5 flex-wrap">
                          <span>Hoje: <strong className="text-emerald-400 font-bold">{formatMinutesFriendly(subStats.todayMinutes)}</strong></span>
                          <span>·</span>
                          <span>Sem: <strong className="text-primary-light font-bold">{formatMinutesFriendly(subStats.weekMinutes)}</strong></span>
                          <span>·</span>
                          <span>Total: <strong className="text-amber-300 font-bold">{formatMinutesFriendly(subStats.totalMinutes)}</strong></span>
                        </span>
                      </div>

                      {/* Visualizador de Blocos com Cadernos Atribuídos (CLICÁVEIS APENAS PARA BLOCOS CONCLUÍDOS) */}
                      <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                        {Array.from({ length: totalDisplayBlocks }).map((_, idx) => {
                          const isFilled = idx < completedBlocks;
                          const isCurrent = isPointer && idx === completedBlocks;
                          const isExtra = idx >= targetBlocks;
                          const assignedCode =
                            subject.assigned_notebooks?.[idx] ||
                            (isCurrent && selectedNotebookCode ? selectedNotebookCode : null);

                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={!isFilled}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!isFilled) return;
                                setEditingBlock({
                                  subject,
                                  blockIndex: idx,
                                  currentCode: assignedCode,
                                });
                              }}
                              title={
                                isFilled
                                  ? assignedCode
                                    ? `${isExtra ? '⚡ Bloco Bônus' : 'Bloco'} ${idx + 1}: ${assignedCode} (Clique para alterar o caderno)`
                                    : `${isExtra ? '⚡ Bloco Bônus' : 'Bloco'} ${idx + 1} Concluído (Clique para alterar o caderno)`
                                  : isCurrent
                                  ? `${isExtra ? '⚡ Bloco Bônus' : 'Bloco'} ${idx + 1} (Em andamento - selecione o caderno no cronômetro)`
                                  : `Bloco ${idx + 1} (Pendente)`
                              }
                              className={`group/blk relative h-7 sm:h-8 min-w-[42px] px-2 rounded-xl border flex items-center justify-center gap-1 text-xs font-mono font-bold transition-all select-none ${
                                isFilled
                                  ? isExtra
                                    ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.25)] hover:brightness-110 cursor-pointer active:scale-95'
                                    : 'border-primary bg-primary text-white shadow-[0_0_10px_rgba(139,92,246,0.35)] hover:brightness-110 cursor-pointer active:scale-95'
                                  : isCurrent
                                  ? isExtra
                                    ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.2)] cursor-default opacity-90 animate-pulse'
                                    : 'border-primary/60 bg-primary/20 text-primary-light ring-1 ring-primary/40 shadow-[0_0_12px_rgba(139,92,246,0.2)] cursor-default opacity-90'
                                  : 'border-border/50 bg-background/40 text-slate-500 cursor-not-allowed opacity-50'
                              }`}
                            >
                              {isFilled && <Check className="h-3.5 w-3.5 stroke-[3] shrink-0" />}
                              <span>{assignedCode || (isExtra ? `+${idx - targetBlocks + 1}` : `B${idx + 1}`)}</span>
                              {isFilled && (
                                <span className="hidden group-hover/blk:inline-block ml-0.5 opacity-80">
                                  <Pencil className="h-2.5 w-2.5" />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Último Caderno Estudado */}
                  <div className="flex flex-col items-start sm:items-end justify-center self-start sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-border/40 w-full sm:w-auto">
                    <span className="text-[11px] font-medium text-slate-400">
                      Último caderno estudado
                    </span>
                    <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                      {lastStudiedCode ? (
                        <>
                          <span className="rounded-lg border border-primary/50 bg-primary/25 px-2.5 py-0.5 font-mono text-xs font-bold text-primary-light shadow-[0_0_10px_rgba(139,92,246,0.3)] flex items-center gap-1">
                            <span>{lastStudiedCode}</span>
                            {matchingNb?.pass_count && matchingNb.pass_count > 1 && (
                              <span className="bg-purple-500/30 text-purple-200 text-[9px] px-1 py-0.2 rounded border border-purple-400/40">
                                🔁 {matchingNb.pass_count}ª Pass
                              </span>
                            )}
                          </span>
                          {topic && (
                            <span
                              className="max-w-[180px] sm:max-w-[220px] truncate text-xs font-medium text-slate-200"
                              title={topic}
                            >
                              {topic}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-xs font-mono text-slate-500">—</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal de Alteração de Caderno do Bloco */}
      <ChangeBlockNotebookModal
        isOpen={Boolean(editingBlock)}
        onClose={() => setEditingBlock(null)}
        subject={editingBlock?.subject || null}
        blockIndex={editingBlock?.blockIndex || 0}
        currentAssignedCode={editingBlock?.currentCode}
        notebooks={notebooks}
        onSave={handleSaveBlockNotebook}
        completedBlocks={
          editingBlock?.subject
            ? Math.floor(
                (editingBlock.subject.studied_minutes || 0) /
                (editingBlock.subject.block_minutes || 15)
              )
            : undefined
        }
      />
    </div>
  );
}
