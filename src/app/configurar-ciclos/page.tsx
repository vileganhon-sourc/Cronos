'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { EditSubjectModal } from '@/components/modals/EditSubjectModal';
import { useStudyContext, CatalogSubject } from '@/context/StudyContext';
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
  Pencil,
  Check,
  CheckSquare,
  Square,
  ListChecks,
  Sliders,
  Sparkles,
} from 'lucide-react';

export default function ConfigurarCiclosPage() {
  const {
    activeCycle,
    activeStudyCycleNumber,
    catalogSubjects,
    catalogNotebooks,
    soundEnabled,
    toggleSound,
    addSubjectToCycle,
    removeSubjectFromCycle,
    updateCycleSubjectTime,
    reorderCycleSubjects,
    toggleCycleSubjectNotebook,
    selectAllCycleSubjectNotebooks,
    updateCatalogSubject,
    evolutionState,
  } = useStudyContext();

  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({});
  const [searchQueries, setSearchQueries] = useState<Record<string, string>>({});

  // Modal de Edição Completa de Matéria
  const [selectedSubjectToEdit, setSelectedSubjectToEdit] = useState<CatalogSubject | null>(null);
  const [isEditSubjectModalOpen, setIsEditSubjectModalOpen] = useState(false);

  const handleOpenEditSubject = (subjectCode: string) => {
    const found = catalogSubjects.find((s) => s.code === subjectCode);
    if (found) {
      setSelectedSubjectToEdit(found);
      setIsEditSubjectModalOpen(true);
    }
  };

  // Modal de Inclusão de Matéria do Acervo na Fila Contínua
  const [isAddSubjectModalOpen, setIsAddSubjectModalOpen] = useState(false);
  const [selectedSubjectCodeToAdd, setSelectedSubjectCodeToAdd] = useState<string>('');
  const [selectedInitialBlocks, setSelectedInitialBlocks] = useState<number>(4);

  // Ciclo Ativo (Fila Única do Ciclo Contínuo)
  const currentCycle = activeCycle;
  const activeCycleNumber = activeStudyCycleNumber || activeCycle?.cycle_number || 1;

  // Limite pedagógico: novas vagas são desbloqueadas por rendimento (>=70% de acertos no TEC)
  const unlockedCap = evolutionState?.unlocked_subjects_count || 3;
  const currentSubjectsCount = currentCycle?.subjects?.length || 0;
  const canAddSubject = currentSubjectsCount < unlockedCap;

  // Matérias do catálogo que ainda NÃO estão na fila contínua
  const availableSubjectsForCycle = useMemo(() => {
    const currentCodes = new Set((currentCycle?.subjects || []).map((s) => s.code));
    return catalogSubjects.filter((s) => !currentCodes.has(s.code));
  }, [catalogSubjects, currentCycle?.subjects]);

  // Tempo total planejado para a rodada completa da esteira
  const totalCycleMinutes = useMemo(() => {
    return (currentCycle?.subjects || []).reduce(
      (acc, s) => acc + (s.total_minutes || s.blocks * (s.block_minutes || 15)),
      0
    );
  }, [currentCycle]);

  // Total de cadernos ativos selecionados na fila contínua
  const totalActiveNotebooks = useMemo(() => {
    return (currentCycle?.subjects || []).reduce((acc, s) => {
      const subjectNotebooks = catalogNotebooks.filter((nb) => nb.subject_code === s.code);
      const selectedIds = s.selected_notebook_ids ?? subjectNotebooks.slice(0, 5).map((nb) => nb.id);
      return acc + selectedIds.length;
    }, 0);
  }, [currentCycle, catalogNotebooks]);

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

  // Alterna expansão de cadernos
  const toggleExpand = (code: string) => {
    setExpandedSubjects((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  // Submissão da Inclusão da Matéria na Fila Contínua
  const handleConfirmAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAddSubject) return;

    const code = selectedSubjectCodeToAdd || availableSubjectsForCycle[0]?.code;
    if (!code) return;

    addSubjectToCycle(activeCycleNumber, code, selectedInitialBlocks);
    setSelectedSubjectCodeToAdd('');
    setSelectedInitialBlocks(4);
    setIsAddSubjectModalOpen(false);
  };

  return (
    <main className="min-h-screen bg-background pb-28 sm:pb-20">
      {/* Navbar Superior */}
      <Navbar
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />

      <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6 space-y-6">
        {/* ========================================================= */}
        {/* BANNER DO TOPO: Configurar Ciclo (Fila Contínua)          */}
        {/* ========================================================= */}
        <div className="rounded-2xl border border-border bg-background-card p-5 sm:p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sliders className="h-5 w-5 text-primary-light" />
                <h1 className="text-base sm:text-lg font-bold text-white tracking-wide">
                  Configurar Ciclo
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/20 text-primary-light border border-primary/30">
                  Fila Contínua
                </span>
              </div>
              <p className="text-xs text-slate-400 max-w-xl">
                Organize a ordem das matérias, ajuste a carga horária em blocos e selecione os cadernos integrantes da sua esteira contínua de estudos.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/"
                className="flex items-center gap-1.5 rounded-xl border border-border bg-background/60 px-3.5 py-2 text-xs font-semibold text-slate-300 transition hover:border-primary/50 hover:text-white active:scale-95"
              >
                <Clock className="h-3.5 w-3.5 text-primary-light" />
                <span>Voltar ao Estudo</span>
              </Link>
            </div>
          </div>

          {/* Métricas e Capacidade da Fila Contínua */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3 border-t border-border/60 pt-4">
            <div className="rounded-xl border border-border/70 bg-background/40 p-3">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Disciplinas na Fila
              </span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-mono text-base font-bold text-white">
                  {currentSubjectsCount}
                </span>
                <span className="text-xs text-slate-400">/ {unlockedCap} vagas liberadas</span>
              </div>
            </div>

            <div className="rounded-xl border border-border/70 bg-background/40 p-3">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Tempo da Rodada
              </span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-mono text-base font-bold text-emerald-400">
                  {formatMinutesToHours(totalCycleMinutes)}
                </span>
                <span className="text-xs text-slate-400">líquidos</span>
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 rounded-xl border border-border/70 bg-background/40 p-3">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Cadernos em Rotação
              </span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-mono text-base font-bold text-primary-light">
                  {totalActiveNotebooks}
                </span>
                <span className="text-xs text-slate-400">cadernos ativos</span>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* ELEMENTO CENTRAL: Disciplinas da Fila Contínua            */}
        {/* ========================================================= */}
        <div className="rounded-2xl border border-border bg-background-card p-5 sm:p-6 shadow-xl">
          {/* Header do Elemento com o botão "+ Adicionar Matéria" ou Aviso de Limite Pedagógico */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Disciplinas da Fila Contínua
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {currentSubjectsCount} de {unlockedCap} disciplinas ativas · Avanço sequencial
              </p>
            </div>

            {/* Ação de Adicionar Matéria (respeitando o limite pedagógico) */}
            {canAddSubject ? (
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
                <span>Adicionar Matéria ({currentSubjectsCount}/{unlockedCap})</span>
              </button>
            ) : (
              <div
                title="Novas vagas na fila contínua são liberadas conforme sua evolução pedagógica e taxa de acertos (70%+) no TEC Concursos"
                className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300"
              >
                <span className="font-mono font-bold text-emerald-400">{unlockedCap}/{unlockedCap} vagas</span>
                <span className="text-slate-600">•</span>
                <span className="text-[11px] text-slate-300">Limite Pedagógico Atingido</span>
              </div>
            )}
          </div>

          {/* Lista de Disciplinas da Fila Contínua */}
          <div className="mt-5 space-y-4">
            {!currentCycle || currentCycle.subjects.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/80 p-8 text-center text-xs text-slate-400 space-y-3">
                <p>Nenhuma disciplina incluída na fila contínua ainda.</p>
                {canAddSubject && (
                  <button
                    onClick={() => {
                      if (availableSubjectsForCycle.length > 0) {
                        setSelectedSubjectCodeToAdd(availableSubjectsForCycle[0].code);
                      }
                      setIsAddSubjectModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Incluir Matéria do Acervo</span>
                  </button>
                )}
              </div>
            ) : (
              currentCycle.subjects.map((subject, index) => {
                // Cadernos vinculados a esta matéria no catálogo central
                const subjectNotebooks = catalogNotebooks.filter(
                  (nb) => nb.subject_code === subject.code
                );

                // Cadernos selecionados para a esteira (padrão: 5 primeiros cadernos sequenciais do Ciclo Contínuo)
                const selectedNotebookIds =
                  subject.selected_notebook_ids ?? subjectNotebooks.slice(0, 5).map((nb) => nb.id);
                const activeNotebooksCount = subjectNotebooks.filter((nb) =>
                  selectedNotebookIds.includes(nb.id)
                ).length;
                const isAllSelected =
                  subjectNotebooks.length > 0 &&
                  activeNotebooksCount === subjectNotebooks.length;
                const isNoneSelected = activeNotebooksCount === 0;

                const activeQuestionsCount = subjectNotebooks
                  .filter((nb) => selectedNotebookIds.includes(nb.id))
                  .reduce((sum, nb) => sum + (nb.questions_count || 0), 0);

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

                // Opções de Tempo Total geradas estritamente a partir de múltiplos de blockMinutes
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
                            <p className="text-xs text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span>{subjectNotebooks.length} Cadernos no Acervo</span>
                              <span>·</span>
                              <span
                                className={`font-semibold ${
                                  activeNotebooksCount > 0 ? 'text-emerald-400' : 'text-amber-400'
                                }`}
                              >
                                {activeNotebooksCount} de {subjectNotebooks.length} na Fila Contínua
                              </span>
                              <span>·</span>
                              <span className="text-primary-light font-medium">
                                {activeQuestionsCount.toLocaleString('pt-BR')} Questões
                              </span>
                            </p>
                          </div>
                        </div>

                        {/* Lado Direito: Ações (Reordenar, Editar, Excluir, Accordion) */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => reorderCycleSubjects(activeCycleNumber, index, index - 1)}
                            disabled={index === 0}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-background-elevated hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition"
                            title="Subir matéria na esteira"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => reorderCycleSubjects(activeCycleNumber, index, index + 1)}
                            disabled={index === currentCycle.subjects.length - 1}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-background-elevated hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition"
                            title="Descer matéria na esteira"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>

                          <button
                            onClick={() => handleOpenEditSubject(subject.code)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-background-elevated hover:text-white transition"
                            title="Editar cadastro completo da matéria (cor, código, grupo)"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>

                          <button
                            onClick={() => removeSubjectFromCycle(activeCycleNumber, subject.id)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-950/40 hover:text-rose-400 transition"
                            title="Remover matéria da fila contínua"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>

                          <button
                            onClick={() => toggleExpand(subject.code)}
                            className="rounded-lg border border-border bg-background-elevated/70 p-1.5 text-slate-400 hover:text-white transition"
                            title={isExpanded ? 'Recolher cadernos' : 'Ver e selecionar cadernos da fila'}
                          >
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Barra Compacta de Atribuição de Tempo & Duração dos Blocos */}
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-border/70 bg-background/50 px-3.5 py-2">
                        {/* 1. Tempo Alocado */}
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
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* 2. Duração do Bloco */}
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

                        {/* 3. Quantidade de Blocos */}
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs text-slate-400 font-medium whitespace-nowrap">
                            Quantidade de Blocos:
                          </span>
                          <span className="font-mono text-xs sm:text-sm font-bold text-emerald-400">
                            {blocksCount}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Cadernos Vinculados a Esta Matéria e Seleção na Fila */}
                    {isExpanded && (
                      <div className="mt-4 border-t border-border/50 pt-3.5 space-y-3">
                        {/* Barra de Ações Rápidas de Seleção de Cadernos */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-border/70 bg-background/50 p-3">
                          <div className="flex items-center gap-2">
                            <ListChecks className="h-4 w-4 text-primary-light shrink-0" />
                            <div>
                              <p className="text-xs font-bold text-slate-100">
                                Cadernos Integrantes da Fila Contínua
                              </p>
                              <p className="text-[11px] text-slate-400">
                                Marque ou desmarque os cadernos que farão parte desta matéria na esteira:
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-start sm:self-center">
                            <button
                              type="button"
                              onClick={() => selectAllCycleSubjectNotebooks(activeCycleNumber, subject.id, true)}
                              disabled={isAllSelected}
                              className="flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary-light hover:bg-primary/20 disabled:opacity-30 disabled:cursor-not-allowed transition"
                              title="Marcar todos os cadernos para esta matéria"
                            >
                              <CheckSquare className="h-3.5 w-3.5" />
                              <span>Selecionar Todos</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => selectAllCycleSubjectNotebooks(activeCycleNumber, subject.id, false)}
                              disabled={isNoneSelected}
                              className="flex items-center gap-1.5 rounded-lg border border-border bg-background-elevated/70 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
                              title="Desmarcar todos os cadernos"
                            >
                              <Square className="h-3.5 w-3.5" />
                              <span>Desmarcar Todos</span>
                            </button>
                          </div>
                        </div>

                        {/* Barra de Busca e Atalho para Acervo */}
                        <div className="flex items-center justify-between gap-3">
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
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary-light hover:underline shrink-0"
                          >
                            <span>Gerenciar no Acervo</span>
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        </div>

                        {/* Lista de Cadernos com Seleção Interativa */}
                        <div className="max-h-80 overflow-y-auto pr-1 space-y-2">
                          {displayedNotebooks.length === 0 ? (
                            <p className="text-center py-4 text-xs text-slate-500">
                              Nenhum caderno encontrado para essa busca.
                            </p>
                          ) : (
                            displayedNotebooks.map((nb) => {
                              const isIncluded = selectedNotebookIds.includes(nb.id);
                              return (
                                <div
                                  key={nb.id}
                                  onClick={() => toggleCycleSubjectNotebook(activeCycleNumber, subject.id, nb.id)}
                                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3 cursor-pointer transition-all duration-150 select-none ${
                                    isIncluded
                                      ? 'border-primary/50 bg-primary/10 hover:border-primary hover:bg-primary/15 shadow-sm shadow-primary/5'
                                      : 'border-border/60 bg-background/30 hover:border-border hover:bg-background/50 opacity-60'
                                  }`}
                                >
                                  <div className="flex items-start gap-3 min-w-0">
                                    {/* Checkbox Interativo */}
                                    <div
                                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border transition ${
                                        isIncluded
                                          ? 'border-primary bg-primary text-white shadow-sm shadow-primary/30'
                                          : 'border-slate-600 bg-background-elevated/80 text-transparent'
                                      }`}
                                    >
                                      <Check
                                        className={`h-3.5 w-3.5 stroke-[3] ${
                                          isIncluded ? 'opacity-100' : 'opacity-0'
                                        }`}
                                      />
                                    </div>

                                    {/* Código do Caderno CA */}
                                    <span
                                      className={`mt-0.5 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold shrink-0 border ${
                                        isIncluded
                                          ? 'border-primary/40 bg-primary/20 text-primary-light'
                                          : 'border-slate-700 bg-slate-800/80 text-slate-400'
                                      }`}
                                    >
                                      CA{String(nb.display_order).padStart(2, '0')}
                                    </span>

                                    {/* Título e Tópicos */}
                                    <div className="min-w-0">
                                      <p
                                        className={`text-xs font-semibold ${
                                          isIncluded ? 'text-white' : 'text-slate-300'
                                        }`}
                                      >
                                        {nb.name}
                                      </p>
                                      <p className="text-[11px] text-slate-400 line-clamp-1">{nb.topics}</p>
                                    </div>
                                  </div>

                                  {/* Badge de Status e Contador de Questões */}
                                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                                    <span
                                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition ${
                                        isIncluded
                                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                          : 'bg-slate-800 text-slate-400 border-slate-700'
                                      }`}
                                    >
                                      {isIncluded ? 'Ativo na Fila' : 'Excluído da Fila'}
                                    </span>

                                    <div className="flex items-center gap-1.5 bg-background-elevated/80 border border-border/80 rounded-lg px-2.5 py-1">
                                      <span
                                        className={`font-mono text-xs font-bold ${
                                          isIncluded ? 'text-primary-light' : 'text-slate-400'
                                        }`}
                                      >
                                        {nb.questions_count}
                                      </span>
                                      <span className="text-[10px] text-slate-500">questões</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })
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
      {/* MODAL: ADICIONAR MATÉRIA À FILA CONTÍNUA                  */}
      {/* ========================================================= */}
      {isAddSubjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl border border-border bg-background-card p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">
                  Adicionar Matéria à Fila Contínua
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Vaga {currentSubjectsCount + 1} de {unlockedCap} liberada por rendimento pedagógico
                </p>
              </div>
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
                  Todas as matérias do seu acervo já estão incluídas na fila contínua!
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
                      Carga Horária Inicial:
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
                    Incluir na Fila Contínua
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal de Edição Completa da Matéria */}
      <EditSubjectModal
        isOpen={isEditSubjectModalOpen}
        onClose={() => {
          setIsEditSubjectModalOpen(false);
          setSelectedSubjectToEdit(null);
        }}
        subject={selectedSubjectToEdit}
        onSave={(code, data) => updateCatalogSubject(code, data)}
      />

      {/* Rodapé com Copyright */}
      <Footer />
    </main>
  );
}
