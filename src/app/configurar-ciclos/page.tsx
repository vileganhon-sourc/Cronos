'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { QuestionsModal } from '@/components/modals/QuestionsModal';
import { useStudyContext } from '@/context/StudyContext';
import {
  BookOpen,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Search,
  ArrowUp,
  ArrowDown,
  X,
  ExternalLink,
  Layers,
  Clock,
} from 'lucide-react';

export default function ConfigurarCiclosPage() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isQuestionsModalOpen, setIsQuestionsModalOpen] = useState(false);

  const {
    catalogSubjects,
    catalogNotebooks,
    cycles,
    addSubjectToCycle,
    removeSubjectFromCycle,
    updateCycleSubjectBlocks,
    updateCycleSubjectTime,
    reorderCycleSubjects,
    createCycle,
  } = useStudyContext();

  const [activeCycleNumber, setActiveCycleNumber] = useState<number>(1);
  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({
    LP: true,
    DC: true,
    DP: true,
    RL: true,
    DPP: true,
    DPM: true,
    DPPM: true,
    IN: true,
  });
  const [searchQueries, setSearchQueries] = useState<Record<string, string>>({});

  // Modal de Inclusão de Matéria do Acervo no Ciclo
  const [isAddSubjectModalOpen, setIsAddSubjectModalOpen] = useState(false);
  const [selectedSubjectCodeToAdd, setSelectedSubjectCodeToAdd] = useState<string>('');
  const [selectedInitialBlocks, setSelectedInitialBlocks] = useState<number>(4);

  // Ciclo ativo selecionado
  const currentCycle = useMemo(
    () => cycles.find((c) => c.cycle_number === activeCycleNumber) || cycles[0],
    [cycles, activeCycleNumber]
  );

  // Matérias do catálogo que ainda NÃO estão neste ciclo
  const availableSubjectsForCycle = useMemo(() => {
    const currentCodes = new Set(currentCycle.subjects.map((s) => s.code));
    return catalogSubjects.filter((s) => !currentCodes.has(s.code));
  }, [catalogSubjects, currentCycle.subjects]);

  // Opções de Duração dos Blocos (em minutos)
  const BLOCK_DURATION_OPTIONS = [15, 20, 25, 30, 45, 50, 60, 90];

  // Formata minutos em formato amigável (ex: 1h 30m, 2h, 45m)
  const formatMinutesToHours = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h > 0 && m > 0) return `${h}h ${m}m`;
    if (h > 0) return `${h}h`;
    return `${m}m`;
  };

  // Compatibilidade com modal
  const formatDuration = (blocks: number) => formatMinutesToHours(blocks * 15);

  // Alteração da Duração do Bloco (garante divisão inteira ajustando para o múltiplo mais próximo)
  const handleBlockDurationChange = (subjectId: string, currentTotal: number, newBlockMins: number) => {
    const currentBlocks = Math.max(1, Math.round(currentTotal / newBlockMins));
    const newTotal = currentBlocks * newBlockMins;
    updateCycleSubjectTime(activeCycleNumber, subjectId, newTotal, newBlockMins);
  };

  // Alteração do Tempo Total Alocado
  const handleTotalTimeChange = (subjectId: string, newTotalMins: number, currentBlockMins: number) => {
    updateCycleSubjectTime(activeCycleNumber, subjectId, newTotalMins, currentBlockMins);
  };

  // Stepper Rápido de Blocos (+ / -)
  const handleStepBlocks = (subjectId: string, currentBlocks: number, currentBlockMins: number, delta: number) => {
    const newBlocks = Math.max(1, Math.min(32, currentBlocks + delta));
    const newTotal = newBlocks * currentBlockMins;
    updateCycleSubjectTime(activeCycleNumber, subjectId, newTotal, currentBlockMins);
  };

  // Alterna expansão de cadernos
  const toggleExpand = (code: string) => {
    setExpandedSubjects((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  // Submissão da Inclusão da Matéria no Ciclo
  const handleConfirmAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const code = selectedSubjectCodeToAdd || availableSubjectsForCycle[0]?.code;
    if (!code) return;

    addSubjectToCycle(activeCycleNumber, code, selectedInitialBlocks);
    setSelectedSubjectCodeToAdd('');
    setSelectedInitialBlocks(4);
    setIsAddSubjectModalOpen(false);
  };

  return (
    <main className="min-h-screen bg-background pb-20">
      {/* Navbar Superior */}
      <Navbar
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
        onOpenQuestionsModal={() => setIsQuestionsModalOpen(true)}
      />

      <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6 space-y-6">
        {/* ========================================================= */}
        {/* BANNER DO TOPO: Configurar Ciclos                         */}
        {/* ========================================================= */}
        <div className="rounded-2xl border border-border bg-background-card p-5 sm:p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary-light" />
              <h1 className="text-base sm:text-lg font-bold text-white tracking-wide">
                Configurar Ciclos
              </h1>
            </div>

            <button
              onClick={() => {
                const nextNumber = cycles.length + 1;
                createCycle(`Ciclo ${nextNumber}: Novo Planejamento`);
                setActiveCycleNumber(nextNumber);
              }}
              className="flex items-center gap-1.5 rounded-xl border border-border bg-background/60 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-border-hover hover:text-white shrink-0 self-start sm:self-center"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Criar Novo Ciclo</span>
            </button>
          </div>

          {/* Abas dos Ciclos (Navegáveis livremente para planejamento) */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
            {cycles.map((c) => {
              const isSelected = c.cycle_number === activeCycleNumber;
              return (
                <button
                  key={c.id}
                  onClick={() => setActiveCycleNumber(c.cycle_number)}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition active:scale-95 ${
                    isSelected
                      ? 'bg-primary text-white shadow-md shadow-primary/30 ring-1 ring-primary-light'
                      : 'border border-border bg-background/50 text-slate-400 hover:border-border-hover hover:text-slate-200'
                  }`}
                >
                  <span>Ciclo {c.cycle_number}</span>
                  {c.cycle_number === 1 && (
                    <span className="rounded-md bg-purple-950 px-1.5 py-0.5 text-[10px] text-primary-light">
                      Na Tela
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ========================================================= */}
        {/* ELEMENTO CENTRAL: Disciplinas do Ciclo                     */}
        {/* ========================================================= */}
        <div className="rounded-2xl border border-border bg-background-card p-5 sm:p-6 shadow-xl">
          {/* Header do Elemento com o botão "+ Adicionar Matéria" */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
            <h2 className="text-base font-bold text-slate-100">
              Disciplinas do Ciclo
            </h2>

            {/* Botão Adicionar Matéria */}
            <button
              onClick={() => {
                if (availableSubjectsForCycle.length > 0) {
                  setSelectedSubjectCodeToAdd(availableSubjectsForCycle[0].code);
                }
                setIsAddSubjectModalOpen(true);
              }}
              className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-md shadow-primary/30 transition hover:bg-primary-hover active:scale-95"
            >
              <Plus className="h-4 w-4" />
              <span>Adicionar Matéria</span>
            </button>
          </div>

          {/* Lista de Disciplinas do Ciclo */}
          <div className="mt-5 space-y-4">
            {currentCycle.subjects.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/80 p-8 text-center text-xs text-slate-400">
                <p>Nenhuma disciplina incluída neste ciclo ainda.</p>
                <button
                  onClick={() => {
                    if (availableSubjectsForCycle.length > 0) {
                      setSelectedSubjectCodeToAdd(availableSubjectsForCycle[0].code);
                    }
                    setIsAddSubjectModalOpen(true);
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Incluir Matéria do Acervo</span>
                </button>
              </div>
            ) : (
              currentCycle.subjects.map((subject, index) => {
                // Cadernos vinculados a esta matéria no catálogo central
                const subjectNotebooks = catalogNotebooks.filter(
                  (nb) => nb.subject_code === subject.code
                );

                const totalSubjectQuestions = subjectNotebooks.reduce(
                  (sum, nb) => sum + (nb.questions_count || 0),
                  0
                );

                const isExpanded = !!expandedSubjects[subject.code];
                const query = (searchQueries[subject.code] || '').toLowerCase();

                const displayedNotebooks = subjectNotebooks.filter((nb) => {
                  if (!query) return true;
                  return (
                    nb.name.toLowerCase().includes(query) ||
                    nb.topics.toLowerCase().includes(query)
                  );
                });

                const blockMinutes = subject.block_minutes || 15;
                const totalMinutes = subject.total_minutes || (subject.blocks * blockMinutes);
                const blocksCount = Math.max(1, Math.round(totalMinutes / blockMinutes));

                // Opções de Tempo Total geradas estritamente a partir de múltiplos de blockMinutes (divisão inteira garantida)
                const validTotalOptions = Array.from({ length: 20 }, (_, i) => {
                  const count = i + 1;
                  const mins = count * blockMinutes;
                  return {
                    blocks: count,
                    minutes: mins,
                    label: formatMinutesToHours(mins),
                  };
                });

                return (
                  <div
                    key={subject.id}
                    className="rounded-2xl border border-border bg-background/60 p-4 sm:p-5 transition hover:border-border-hover"
                  >
                    {/* Linha Principal da Matéria */}
                    <div className="flex flex-col gap-3.5">
                      {/* Topo do Card: Informações da Matéria e Ações da Fila */}
                      <div className="flex items-center justify-between gap-3">
                        {/* Lado Esquerdo: Ordem, Dot, Nome e Quantidade de Cadernos */}
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-background-elevated text-xs font-bold text-slate-300 shrink-0">
                            {index + 1}
                          </span>

                          <span
                            className="h-3.5 w-3.5 rounded-full shrink-0"
                            style={{ backgroundColor: subject.color }}
                          />

                          <div className="min-w-0">
                            <h3 className="text-sm sm:text-base font-bold text-white truncate">
                              {subject.name}
                            </h3>
                            <p className="text-xs text-slate-400 mt-0.5">
                              {subjectNotebooks.length} Cadernos de Questões vinculados ·{' '}
                              <span className="text-primary-light font-medium">
                                {totalSubjectQuestions.toLocaleString('pt-BR')} Questões
                              </span>
                            </p>
                          </div>
                        </div>

                        {/* Lado Direito: Ações (Reordenar, Excluir, Accordion) */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => reorderCycleSubjects(activeCycleNumber, index, index - 1)}
                            disabled={index === 0}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-background-elevated hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition"
                            title="Subir matéria na rotação"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => reorderCycleSubjects(activeCycleNumber, index, index + 1)}
                            disabled={index === currentCycle.subjects.length - 1}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-background-elevated hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition"
                            title="Descer matéria na rotação"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>

                          <button
                            onClick={() => removeSubjectFromCycle(activeCycleNumber, subject.id)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-950/40 hover:text-rose-400 transition"
                            title="Remover matéria deste ciclo"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>

                          <button
                            onClick={() => toggleExpand(subject.code)}
                            className="rounded-lg border border-border bg-background-elevated/70 p-1.5 text-slate-400 hover:text-white transition"
                            title={isExpanded ? 'Recolher cadernos' : 'Ver cadernos vinculados'}
                          >
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Painel Moderno de Atribuição de Tempo & Duração dos Blocos (Divisão Inteira Garantida) */}
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/50 p-3 sm:px-4 sm:py-2.5 shadow-inner">
                        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
                          {/* 1. Escolha do Tempo Total Alocado */}
                          <div className="flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5 text-primary-light shrink-0" />
                            <span className="text-xs text-slate-400 font-medium whitespace-nowrap">
                              Tempo Alocado:
                            </span>
                            <select
                              value={totalMinutes}
                              onChange={(e) =>
                                handleTotalTimeChange(subject.id, Number(e.target.value), blockMinutes)
                              }
                              className="rounded-lg border border-border bg-background-elevated px-2.5 py-1 text-xs font-bold text-white focus:border-primary focus:outline-none cursor-pointer"
                            >
                              {validTotalOptions.map((opt) => (
                                <option key={opt.minutes} value={opt.minutes} className="bg-slate-900 text-white">
                                  {opt.label} ({opt.blocks} {opt.blocks === 1 ? 'bloco' : 'blocos'})
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* 2. Escolha da Duração dos Blocos */}
                          <div className="flex items-center gap-2">
                            <Layers className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span className="text-xs text-slate-400 font-medium whitespace-nowrap">
                              Duração do Bloco:
                            </span>
                            <select
                              value={blockMinutes}
                              onChange={(e) =>
                                handleBlockDurationChange(subject.id, totalMinutes, Number(e.target.value))
                              }
                              className="rounded-lg border border-border bg-background-elevated px-2.5 py-1 text-xs font-bold text-slate-200 focus:border-primary focus:outline-none cursor-pointer"
                            >
                              {BLOCK_DURATION_OPTIONS.map((m) => (
                                <option key={m} value={m} className="bg-slate-900 text-white">
                                  {m} min
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* 3. Indicador de Divisão Inteira + Stepper [ - ] [ + ] */}
                        <div className="flex items-center gap-2.5 self-end sm:self-center">
                          <div className="flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1">
                            <span className="font-mono text-xs font-bold text-primary-light">
                              {blocksCount} {blocksCount === 1 ? 'bloco' : 'blocos'} de {blockMinutes}m
                            </span>
                            <span className="text-[10px] text-emerald-400 font-semibold">
                              (= {formatMinutesToHours(totalMinutes)})
                            </span>
                          </div>

                          <div className="flex items-center rounded-lg border border-border bg-background-elevated/80 p-0.5">
                            <button
                              onClick={() => handleStepBlocks(subject.id, blocksCount, blockMinutes, -1)}
                              disabled={blocksCount <= 1}
                              className="flex h-6 w-6 items-center justify-center rounded text-xs font-bold text-slate-400 hover:bg-background hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
                              title="Diminuir 1 bloco"
                            >
                              -
                            </button>
                            <button
                              onClick={() => handleStepBlocks(subject.id, blocksCount, blockMinutes, 1)}
                              disabled={blocksCount >= 32}
                              className="flex h-6 w-6 items-center justify-center rounded text-xs font-bold text-slate-400 hover:bg-background hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
                              title="Aumentar 1 bloco"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Cadernos Vinculados a Esta Matéria */}
                    {isExpanded && (
                      <div className="mt-4 border-t border-border/50 pt-3">
                        <div className="flex items-center justify-between gap-3 mb-3">
                          <div className="relative w-full max-w-xs">
                            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                            <input
                              type="text"
                              placeholder={`Filtrar cadernos de ${subject.code}...`}
                              value={searchQueries[subject.code] || ''}
                              onChange={(e) =>
                                setSearchQueries((prev) => ({
                                  ...prev,
                                  [subject.code]: e.target.value,
                                }))
                              }
                              className="w-full rounded-lg border border-border/80 bg-background/80 pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-primary focus:outline-none"
                            />
                          </div>

                          <Link
                            href="/cadernos"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary-light hover:underline"
                          >
                            <span>Gerenciar no Acervo</span>
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        </div>

                        <div className="max-h-72 overflow-y-auto pr-1 space-y-2">
                          {displayedNotebooks.length === 0 ? (
                            <p className="text-center py-4 text-xs text-slate-500">
                              Nenhum caderno encontrado para essa busca.
                            </p>
                          ) : (
                            displayedNotebooks.map((nb) => (
                              <div
                                key={nb.id}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-border/70 bg-background/40 p-3 hover:border-border-hover transition"
                              >
                                <div className="flex items-start gap-2.5">
                                  <span className="mt-0.5 rounded-md border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-primary-light shrink-0">
                                    CA{String(nb.display_order).padStart(2, '0')}
                                  </span>
                                  <div>
                                    <p className="text-xs font-semibold text-slate-100">{nb.name}</p>
                                    <p className="text-[11px] text-slate-400">{nb.topics}</p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 bg-background/80 border border-border/80 rounded-lg px-2.5 py-1 self-end sm:self-center">
                                  <span className="font-mono text-xs font-bold text-primary-light">
                                    {nb.questions_count}
                                  </span>
                                  <span className="text-[10px] text-slate-500">questões</span>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MODAL: ADICIONAR MATÉRIA DO ACERVO AO CICLO               */}
      {/* ========================================================= */}
      {isAddSubjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl border border-border bg-background-card p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h3 className="text-base font-bold text-white">
                Adicionar Matéria ao Ciclo {activeCycleNumber}
              </h3>
              <button
                onClick={() => setIsAddSubjectModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {availableSubjectsForCycle.length === 0 ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-xs text-slate-300">
                  Todas as matérias do seu acervo já estão incluídas neste ciclo!
                </p>
                <Link
                  href="/cadernos"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary-hover"
                >
                  <Plus className="h-4 w-4" />
                  <span>Cadastrar Nova Matéria no Acervo</span>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleConfirmAddSubject} className="mt-4 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase">
                    Selecionar Matéria do Acervo
                  </label>
                  <select
                    value={selectedSubjectCodeToAdd || availableSubjectsForCycle[0]?.code}
                    onChange={(e) => setSelectedSubjectCodeToAdd(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-white focus:border-primary focus:outline-none"
                  >
                    {availableSubjectsForCycle.map((s) => {
                      const nbCount = catalogNotebooks.filter(
                        (n) => n.subject_code === s.code
                      ).length;
                      return (
                        <option key={s.code} value={s.code} className="bg-background-card">
                          {s.name} ({nbCount} cadernos cadastrados)
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Carga Horária Inicial (em blocos de 15m) */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-400 uppercase">
                      Carga Horária no Ciclo:
                    </span>
                    <span className="font-bold text-primary-light">
                      {formatDuration(selectedInitialBlocks)} ({selectedInitialBlocks} blocos de 15m)
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {[2, 3, 4, 6, 8].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setSelectedInitialBlocks(b)}
                        className={`flex-1 rounded-lg border py-1.5 text-xs font-bold transition ${
                          selectedInitialBlocks === b
                            ? 'border-primary bg-primary/20 text-primary-light'
                            : 'border-border bg-background/50 text-slate-400 hover:text-white'
                        }`}
                      >
                        {formatDuration(b)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-border/80 bg-background/40 p-3 text-xs text-slate-400 flex items-center justify-between">
                  <span>Quer cadastrar uma matéria inédita?</span>
                  <Link
                    href="/cadernos"
                    className="text-primary-light font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    <span>Ir para Acervo</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/60">
                  <button
                    type="button"
                    onClick={() => setIsAddSubjectModalOpen(false)}
                    className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white shadow hover:bg-primary-hover active:scale-95"
                  >
                    Incluir Matéria no Ciclo
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal de Registro Rápido de Questões */}
      <QuestionsModal
        isOpen={isQuestionsModalOpen}
        onClose={() => setIsQuestionsModalOpen(false)}
        subjects={[]}
        onSave={() => {}}
      />
    </main>
  );
}
