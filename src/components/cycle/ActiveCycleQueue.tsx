'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, Eye, EyeOff, Lock, RotateCw, RotateCcw, BookOpen, Pencil, Sparkles, Plus, Clock, Sliders } from 'lucide-react';
import { CycleSubject } from '@/types/database';
import { NotebookItem } from '@/data/initialNotebooks';
import { resolveSubjectCode, useStudyContext } from '@/context/StudyContext';
import { formatMinutesFriendly } from '@/lib/formatTime';
import { ChangeBlockNotebookModal } from '@/components/modals/ChangeBlockNotebookModal';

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
  const { assignNotebookToBlock, activeStudyCycleNumber, getSubjectStudyStats, evolutionState, catalogSubjects } = useStudyContext();

  // Estado para Modal de Alteração de Caderno do Bloco
  const [editingBlock, setEditingBlock] = useState<{
    subject: CycleSubject;
    blockIndex: number;
    currentCode?: string | null;
  } | null>(null);

  // Filtro de matérias concluídas (HU-08)
  const filteredSubjects = subjects.filter((s) => {
    if (hideCompleted && s.studied_minutes >= s.allocated_minutes) {
      return false;
    }
    return true;
  });

  const totalSubjects = subjects.length;

  // Regra de Negócio: O ciclo é considerado iniciado quando possui minutos estudados e ainda não foi 100% concluído.
  const isCurrentCycleCompleted =
    subjects.length > 0 &&
    subjects.every((s) => s.studied_minutes >= s.allocated_minutes);
  const isCurrentCycleStarted =
    subjects.some((s) => s.studied_minutes > 0) && !isCurrentCycleCompleted;

  const handleSaveBlockNotebook = (blockIndex: number, notebookCode: string) => {
    if (!editingBlock) return;
    const targetCycleNum = activeCycleNumber || activeStudyCycleNumber;
    assignNotebookToBlock(targetCycleNum, editingBlock.subject.id, blockIndex, notebookCode);
    setEditingBlock(null);
  };

  return (
    <div className="w-full rounded-2xl border border-border bg-background-card p-4 sm:p-6 shadow-xl transition-all">
      {/* Topo do Elemento: Título 'Fila do Ciclo Contínuo' com Ações */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border/60">
        <div className="flex items-center gap-2">
          <RotateCw className="h-5 w-5 text-primary-light shrink-0" />
          <h2 className="text-base sm:text-lg font-bold tracking-wide text-slate-100">
            Fila do Ciclo Contínuo
          </h2>
          {totalSubjects > 0 && (
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/20 text-primary-light border border-primary/30">
              {totalSubjects} {totalSubjects === 1 ? 'matéria ativa' : 'matérias ativas'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Adição de Matéria por Desempenho (Opção A) */}
          {totalSubjects > 0 && onOpenAddSubjectModal && (
            totalSubjects < (evolutionState?.unlocked_subjects_count || 3) ? (
              <button
                type="button"
                onClick={onOpenAddSubjectModal}
                title="Adicionar nova matéria liberada por desempenho à fila"
                className="flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/25 hover:border-emerald-500/60 active:scale-95 shadow-sm shadow-emerald-500/20"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Adicionar Matéria ({totalSubjects}/{evolutionState?.unlocked_subjects_count || 3})</span>
                <span className="sm:hidden">+ Matéria ({totalSubjects}/{evolutionState?.unlocked_subjects_count || 3})</span>
              </button>
            ) : (
              <span
                title="Novas vagas são desbloqueadas conforme sua taxa de acertos e evolução no TEC Concursos"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 bg-background/50 border border-border/60"
              >
                <span className="font-mono text-emerald-400 font-bold">{totalSubjects}/{evolutionState?.unlocked_subjects_count || 3}</span>
                <span>vagas</span>
                <span className="text-slate-600">•</span>
                <span className="text-[10px] text-slate-400">Expansão por Desempenho</span>
              </span>
            )
          )}

          {onOpenInitialCycleModal && (
            <button
              onClick={onOpenInitialCycleModal}
              title={
                totalSubjects > 0
                  ? 'Reiniciar Ciclo Inicial (3 Matérias)'
                  : 'Configurar 3 matérias iniciais do Ciclo Contínuo'
              }
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                totalSubjects > 0
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 hover:border-amber-500/60'
                  : 'border-primary/30 bg-primary/10 text-primary-light hover:bg-primary/20 hover:border-primary/50'
              }`}
            >
              {totalSubjects > 0 ? (
                <RotateCcw className="h-3.5 w-3.5 text-amber-300" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {totalSubjects > 0 ? 'Reiniciar Ciclo Inicial' : '3 Matérias Iniciais'}
              </span>
            </button>
          )}

          {/* Link direto para Configurar Ciclos */}
          <Link
            href="/configurar-ciclos"
            title="Ajustar ordem das matérias, tempos e cadernos do ciclo"
            className="flex items-center gap-1.5 rounded-xl border border-border/80 bg-background/60 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-primary/50 hover:text-white active:scale-95"
          >
            <Sliders className="h-3.5 w-3.5 text-primary-light" />
            <span className="hidden sm:inline">Configurar Ciclo</span>
            <span className="sm:hidden">Ajustar</span>
          </Link>

          {/* Toggle Ocultar Concluídas (HU-08) */}
          <button
            onClick={onToggleHideCompleted}
            className="flex items-center gap-1.5 rounded-xl border border-border bg-background/60 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-border-hover hover:text-white active:scale-95"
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
        </div>
      </div>

      {/* Dica de interação */}
      <div className="my-3 text-[11px] text-slate-400 flex items-center justify-between">
        <span>Toque na matéria para selecionar no cronômetro</span>
        <span className="hidden sm:inline-block text-primary-light">Dica: clique nos blocos concluídos para trocar o caderno</span>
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
                  Fila do Ciclo Contínuo Vazia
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
            const blockMins = subject.block_minutes || 15;
            const totalBlocks =
              subject.blocks || Math.max(1, Math.round(subject.allocated_minutes / blockMins));
            const completedBlocks = Math.min(
              totalBlocks,
              Math.floor(subject.studied_minutes / blockMins)
            );
            const percent =
              subject.allocated_minutes > 0
                ? Math.min(
                    100,
                    Math.round((subject.studied_minutes / subject.allocated_minutes) * 100)
                  )
                : 0;

            // Formatação de minutos para horas e minutos
            const formatDuration = (mins: number) => {
              const h = Math.floor(mins / 60);
              const m = mins % 60;
              if (h > 0 && m > 0) return `${h}h ${m}m`;
              if (h > 0) return `${h}h`;
              return `${m}m`;
            };

            const sCode = subject.code || resolveSubjectCode(subject.name, subject.display_order);
            const subStats = getSubjectStudyStats
              ? getSubjectStudyStats(subject.id, sCode)
              : { todayMinutes: 0, weekMinutes: 0, monthMinutes: 0, totalMinutes: 0 };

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
                        {subject.is_revision && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Revisar
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex items-center gap-2.5 text-xs text-slate-300 flex-wrap">
                        <span>
                          {formatDuration(subject.studied_minutes)} de{' '}
                          {formatDuration(subject.allocated_minutes)} ·{' '}
                          <strong className="text-emerald-400 font-bold">{percent}%</strong>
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
                        {Array.from({ length: totalBlocks }).map((_, idx) => {
                          const isFilled = idx < completedBlocks;
                          const isCurrent = isPointer && idx === completedBlocks;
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
                                    ? `Bloco ${idx + 1}: ${assignedCode} (Clique para alterar o caderno)`
                                    : `Bloco ${idx + 1} Concluído (Clique para alterar o caderno)`
                                  : isCurrent
                                  ? `Bloco ${idx + 1} (Em andamento - selecione o caderno no cronômetro)`
                                  : `Bloco ${idx + 1} (Pendente)`
                              }
                              className={`group/blk relative h-7 sm:h-8 min-w-[42px] px-2 rounded-xl border flex items-center justify-center gap-1 text-xs font-mono font-bold transition-all select-none ${
                                isFilled
                                  ? 'border-primary bg-primary text-white shadow-[0_0_10px_rgba(139,92,246,0.35)] hover:brightness-110 cursor-pointer active:scale-95'
                                  : isCurrent
                                  ? 'border-primary/60 bg-primary/20 text-primary-light ring-1 ring-primary/40 shadow-[0_0_12px_rgba(139,92,246,0.2)] cursor-default opacity-90'
                                  : 'border-border/50 bg-background/40 text-slate-500 cursor-not-allowed opacity-50'
                              }`}
                            >
                              {isFilled && <Check className="h-3.5 w-3.5 stroke-[3] shrink-0" />}
                              <span>{assignedCode || `B${idx + 1}`}</span>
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
      />
    </div>
  );
}
