'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { QuestionsModal } from '@/components/modals/QuestionsModal';
import { useStudyContext } from '@/context/StudyContext';
import { NotebookItem } from '@/data/initialNotebooks';
import {
  GraduationCap,
  Sparkles,
  Layers,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RotateCcw,
  Search,
  TrendingUp,
  Award,
  Bell,
  X,
  Flame,
  Trash2,
  ChevronDown,
  ChevronUp,
  History,
  Check,
} from 'lucide-react';

export default function ControleAprendizadoPage() {
  const [isQuestionsModalOpen, setIsQuestionsModalOpen] = useState(false);

  const {
    catalogSubjects,
    catalogNotebooks,
    soundEnabled,
    toggleSound,
    studyMode,
    setStudyMode,
    learningRecords,
    recordLearningAccuracy,
    deleteLearningRecord,
    evolutionState,
    markNotificationAsRead,
    clearAllNotifications,
    checkEvolutionMilestones,
  } = useStudyContext();

  // Executa checagem de marcos temporais
  useEffect(() => {
    checkEvolutionMilestones();
  }, [checkEvolutionMilestones]);

  // Estados do formulário de lançamento
  const [selectedSubjectCode, setSelectedSubjectCode] = useState<string>(
    catalogSubjects[0]?.code || 'LP'
  );
  const [selectedNotebookId, setSelectedNotebookId] = useState<string>('');
  const [accuracyInput, setAccuracyInput] = useState<string>('');
  const [expandedHistories, setExpandedHistories] = useState<Record<string, boolean>>({});
  const [lastFeedbackResult, setLastFeedbackResult] = useState<{
    feedback: string;
    status: string;
    accuracy: number;
    passNumber: number;
    mergedNotebook?: NotebookItem;
  } | null>(null);

  // Filtro de busca na esteira
  const [filterSubjectCode, setFilterSubjectCode] = useState<string>('TODAS');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Cadernos da matéria selecionada para o formulário
  const availableSubjectNotebooks = useMemo(() => {
    return catalogNotebooks
      .filter((nb) => nb.subject_code === selectedSubjectCode)
      .sort((a, b) => a.display_order - b.display_order);
  }, [catalogNotebooks, selectedSubjectCode]);

  // Sincroniza o caderno selecionado no form quando a matéria muda
  useEffect(() => {
    if (availableSubjectNotebooks.length > 0) {
      const currentExists = availableSubjectNotebooks.some((nb) => nb.id === selectedNotebookId);
      if (!currentExists) {
        const pending = availableSubjectNotebooks.find(
          (nb) => nb.learning_status === 'refazer_erros' || nb.learning_status === 'em_estudo'
        );
        setSelectedNotebookId(pending?.id || availableSubjectNotebooks[0].id);
      }
    } else {
      setSelectedNotebookId('');
    }
  }, [availableSubjectNotebooks, selectedNotebookId]);

  const targetNotebook = useMemo(() => {
    return catalogNotebooks.find((nb) => nb.id === selectedNotebookId);
  }, [catalogNotebooks, selectedNotebookId]);

  const toggleHistory = (nbId: string) => {
    setExpandedHistories((prev) => ({ ...prev, [nbId]: !prev[nbId] }));
  };

  // Submissão do lançamento de % do TEC
  const handleRegisterAccuracy = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNum = parseFloat(accuracyInput.replace(',', '.'));
    if (isNaN(cleanNum) || cleanNum < 0 || cleanNum > 100) {
      alert('Por favor, insira um percentual válido entre 0% e 100%.');
      return;
    }
    if (!selectedNotebookId) {
      alert('Selecione um caderno de questões.');
      return;
    }

    const res = recordLearningAccuracy(selectedSubjectCode, selectedNotebookId, cleanNum);
    setLastFeedbackResult({
      feedback: res.feedback,
      status: res.status,
      accuracy: cleanNum,
      passNumber: res.passNumber || targetNotebook?.pass_count || 1,
      mergedNotebook: res.generatedMergedNotebook,
    });
    setAccuracyInput('');
  };

  // Cadernos filtrados para a Esteira Visual
  const displayedNotebooks = useMemo(() => {
    return catalogNotebooks.filter((nb) => {
      const matchSubject =
        filterSubjectCode === 'TODAS' || nb.subject_code === filterSubjectCode;
      const matchQuery =
        !searchQuery ||
        nb.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        nb.topics.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSubject && matchQuery;
    });
  }, [catalogNotebooks, filterSubjectCode, searchQuery]);

  // Separação por status da esteira
  const standByNotebooks = useMemo(
    () => displayedNotebooks.filter((nb) => nb.learning_status === 'stand_by'),
    [displayedNotebooks]
  );
  const groupedNotebooks = useMemo(
    () => displayedNotebooks.filter((nb) => (nb.group_level || 0) > 0),
    [displayedNotebooks]
  );
  const refazerErrosNotebooks = useMemo(
    () => displayedNotebooks.filter((nb) => nb.learning_status === 'refazer_erros'),
    [displayedNotebooks]
  );
  const emEstudoNotebooks = useMemo(
    () =>
      displayedNotebooks.filter(
        (nb) =>
          !nb.learning_status ||
          nb.learning_status === 'em_estudo' ||
          nb.learning_status === 'novo'
      ),
    [displayedNotebooks]
  );

  return (
    <main className="min-h-screen bg-background pb-28 sm:pb-20">
      {/* Navbar Superior */}
      <Navbar
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onOpenQuestionsModal={() => setIsQuestionsModalOpen(true)}
      />

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 space-y-6">
        {/* ========================================================= */}
        {/* 1. BANNER PRINCIPAL: Controle de Aprendizado              */}
        {/* ========================================================= */}
        <div className="rounded-3xl border border-border bg-background-card p-5 sm:p-7 shadow-2xl relative overflow-hidden">
          <div className="absolute right-0 top-0 -mt-10 -mr-10 h-48 w-48 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary to-indigo-600 shadow-[0_0_20px_rgba(139,92,246,0.35)] shrink-0">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg sm:text-2xl font-black text-white tracking-wide">
                    Controle de Aprendizado
                  </h1>
                  <span className="rounded-full border border-primary/40 bg-primary/20 px-2.5 py-0.5 text-[11px] font-bold text-primary-light">
                    TEC Concursos
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Registre os percentuais de acerto das baterias do TEC, gerencie passagens consecutivas (1ª, 2ª, 3ª... até a maestria) e acompanhe a fusão de cadernos em Stand By.
                </p>
              </div>
            </div>

            {/* Alternador de Modo de Estudo */}
            <div className="flex items-center gap-2 rounded-2xl border border-border/80 bg-background/60 p-1.5 self-start lg:self-center shrink-0">
              <button
                type="button"
                onClick={() => setStudyMode('evolucao')}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  studyMode === 'evolucao'
                    ? 'bg-gradient-to-r from-primary to-indigo-600 text-white shadow-md shadow-primary/30 ring-1 ring-primary-light'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>Modo Evolução</span>
              </button>

              <button
                type="button"
                onClick={() => setStudyMode('pos_edital')}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  studyMode === 'pos_edital'
                    ? 'bg-primary text-white shadow-md shadow-primary/30 ring-1 ring-primary-light'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Flame className="h-3.5 w-3.5 text-orange-400" />
                <span>Modo Pós-Edital</span>
              </button>
            </div>
          </div>

          {/* Notificações do Modo Evolução */}
          {evolutionState.notifications.length > 0 && (
            <div className="mt-5 border-t border-border/60 pt-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <Bell className="h-3.5 w-3.5" />
                  <span>Conquistas e Alertas de Evolução</span>
                </div>
                <button
                  onClick={clearAllNotifications}
                  className="text-[10px] text-slate-500 hover:text-slate-300 underline"
                >
                  Limpar avisos
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {evolutionState.notifications.slice(0, 4).map((n) => (
                  <div
                    key={n.id}
                    className="flex items-start justify-between gap-2.5 rounded-xl border border-primary/30 bg-primary/10 p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">{n.title}</p>
                      <p className="text-[11px] text-slate-300 mt-0.5">{n.message}</p>
                      {n.reward_text && (
                        <span className="mt-1.5 inline-block rounded bg-primary/20 px-2 py-0.5 text-[10px] font-bold text-primary-light">
                          {n.reward_text}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => markNotificationAsRead(n.id)}
                      className="text-slate-400 hover:text-white p-0.5"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* 2. FORMULÁRIO DE LANÇAMENTO & FEEDBACK IMEDIATO           */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Card Esquerdo: Lançamento do % TEC (5 colunas) */}
          <div className="lg:col-span-5 rounded-3xl border border-border bg-background-card p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-border/60 pb-3">
              <TrendingUp className="h-4 w-4 text-primary-light" />
              <h2 className="text-base font-bold text-white">Lançar Desempenho do TEC</h2>
            </div>

            <form onSubmit={handleRegisterAccuracy} className="space-y-4">
              {/* 1. Selecionar Disciplina */}
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  1. Disciplina
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 mt-1.5">
                  {catalogSubjects.map((sub) => {
                    const isSelected = selectedSubjectCode === sub.code;
                    return (
                      <button
                        key={sub.code}
                        type="button"
                        onClick={() => setSelectedSubjectCode(sub.code)}
                        className={`rounded-xl border py-2 text-xs font-bold transition active:scale-95 ${
                          isSelected
                            ? 'border-primary bg-primary text-white shadow-md shadow-primary/30'
                            : 'border-border bg-background/50 text-slate-400 hover:border-border-hover hover:text-slate-200'
                        }`}
                      >
                        {sub.code}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Selecionar Caderno da Matéria */}
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  2. Caderno de Questões
                </label>
                <select
                  value={selectedNotebookId}
                  onChange={(e) => setSelectedNotebookId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-xs sm:text-sm text-white focus:border-primary focus:outline-none cursor-pointer"
                >
                  {availableSubjectNotebooks.map((nb) => {
                    const passTag = ` [${nb.pass_count || 1}ª Passagem]`;
                    const levelTag = (nb.group_level || 0) > 0 ? ` [NÍVEL ${nb.group_level}]` : '';
                    const statusTag = nb.learning_status ? ` (${nb.learning_status.toUpperCase()})` : '';
                    const accTag = nb.accuracy_percentage ? ` - ${nb.accuracy_percentage}%` : '';
                    return (
                      <option key={nb.id} value={nb.id} className="bg-[#141029] text-white">
                        {nb.name}
                        {passTag}
                        {levelTag}
                        {statusTag}
                        {accTag}
                      </option>
                    );
                  })}
                </select>

                {/* Banner Indicador de Passagem e Fase do Caderno Selecionado */}
                {targetNotebook && (
                  <div className="mt-2 rounded-xl border border-border/80 bg-background/60 p-2.5 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-400">Passagem Atual:</span>
                      <span
                        className={`font-bold px-2 py-0.5 rounded-md text-[11px] ${
                          (targetNotebook.pass_count || 1) > 1
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-[0_0_8px_rgba(168,85,247,0.3)]'
                            : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                        }`}
                      >
                        {(targetNotebook.pass_count || 1) > 1
                          ? `🔁 ${targetNotebook.pass_count}ª Passagem (Caderno Reiniciado)`
                          : '1ª Passagem (Bateria Inicial)'}
                      </span>
                    </div>

                    {targetNotebook.current_stage === 'second_pass_pending' && (
                      <p className="text-[11px] text-emerald-300 font-medium pt-1">
                        ✨ Caderno zerado do zero no TEC! Lance aqui o percentual obtido na {targetNotebook.pass_count || 2}ª passagem completa.
                      </p>
                    )}

                    {targetNotebook.current_stage === 'clearing_errors' && (
                      <p className="text-[11px] text-amber-300 font-medium pt-1">
                        ⚠️ Fase: Zerando erros no TEC até atingir 100%. Ao atingir 100%, o caderno será totalmente reiniciado para a {(targetNotebook.pass_count || 1) + 1}ª passagem.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* 3. Inserir Percentual de Acerto do TEC */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    3. Percentual no TEC Concursos (%)
                  </label>
                  <span className="text-[11px] text-slate-500">Ex: 85, 92.5 ou 100</span>
                </div>
                <div className="relative mt-1.5">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    placeholder="Digite o % de acerto obtido..."
                    value={accuracyInput}
                    onChange={(e) => setAccuracyInput(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background pl-4 pr-12 py-3 text-base sm:text-lg font-bold text-white placeholder-slate-500 focus:border-primary focus:outline-none"
                    required
                  />
                  <span className="absolute right-4 top-3.5 font-bold text-primary-light text-base sm:text-lg">
                    %
                  </span>
                </div>

                {/* Botões de Atalho Rápido */}
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  {[100, 95, 90, 85, 80].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setAccuracyInput(String(pct))}
                      className="rounded-lg border border-border/80 bg-background-elevated/70 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-primary/50 hover:text-white transition"
                    >
                      {pct}%
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setAccuracyInput('100')}
                    className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/20 transition"
                  >
                    ✓ 100% (Erros Zerados)
                  </button>
                </div>
              </div>

              {/* Botão de Registro */}
              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-primary to-indigo-600 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-primary/30 transition hover:brightness-110 active:scale-98"
              >
                Registrar Desempenho do TEC
              </button>
            </form>
          </div>

          {/* Card Direito: Caixa de Diretriz & Orientações Pedagógicas (7 colunas) */}
          <div className="lg:col-span-7 rounded-3xl border border-border bg-background-card p-5 sm:p-6 shadow-xl flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 border-b border-border/60 pb-3">
                <Award className="h-4 w-4 text-amber-300" />
                <h2 className="text-base font-bold text-white">Diretriz de Aprendizado Cronos</h2>
              </div>

              {/* Exibição do Resultado Imediato ou Regras Gerais */}
              {lastFeedbackResult ? (
                <div className="mt-4 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                  <div
                    className={`rounded-2xl border p-4.5 space-y-2 ${
                      lastFeedbackResult.accuracy >= 100
                        ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'
                        : lastFeedbackResult.accuracy >= 90
                        ? 'border-primary/50 bg-primary/15 text-purple-200'
                        : 'border-amber-500/50 bg-amber-500/10 text-amber-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-sm">
                        {lastFeedbackResult.accuracy >= 100 ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                        ) : (
                          <AlertTriangle className="h-5 w-5 text-amber-400" />
                        )}
                        <span>
                          Resultado: {lastFeedbackResult.accuracy}% no TEC ({lastFeedbackResult.passNumber}ª Passagem)
                        </span>
                      </div>
                      <span className="rounded-lg px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider bg-background/80 border border-border">
                        {lastFeedbackResult.status}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm font-medium leading-relaxed mt-2 text-white">
                      {lastFeedbackResult.feedback}
                    </p>
                  </div>

                  {/* Alerta especial de Fusão Gerada */}
                  {lastFeedbackResult.mergedNotebook && (
                    <div className="rounded-2xl border border-indigo-500/50 bg-gradient-to-r from-indigo-950/60 to-purple-950/60 p-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                        <Sparkles className="h-4 w-4 text-amber-300 animate-pulse" />
                        <span>🧬 NOVO CADERNO AGRUPADO GERADO!</span>
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-white">
                        {lastFeedbackResult.mergedNotebook.name}
                      </p>
                      <p className="text-[11px] text-slate-300">
                        {lastFeedbackResult.mergedNotebook.topics}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-4 space-y-3 text-xs text-slate-300">
                  <p className="text-slate-400">
                    O sistema analisa o percentual do TEC Concursos e aplica a metodologia de maestria:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 space-y-1.5">
                      <span className="font-bold text-amber-300 flex items-center gap-1.5 text-xs">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Abaixo de 90% (Menor que 90%)
                      </span>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        Deve zerar as questões erradas no TEC até atingir 100% e, depois disso, <strong>zerar todo o caderno e refazê-lo integralmente na próxima passagem (1ª, 2ª, 3ª... até atingir &ge; 90%)</strong>.
                      </p>
                    </div>

                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 space-y-1.5">
                      <span className="font-bold text-emerald-300 flex items-center gap-1.5 text-xs">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Acima de 90% (Maior ou igual a 90%)
                      </span>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        Deve zerar as questões erradas até 100% e colocar o caderno em <strong>Stand By</strong>. Dois cadernos em Stand By geram um <strong>Caderno Agrupado Nível 1</strong>.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Informações do Caderno Selecionado */}
            {targetNotebook && (
              <div className="border-t border-border/60 pt-3 flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-primary-light">
                    {targetNotebook.subject_code}
                  </span>
                  <span className="text-white font-semibold truncate max-w-[280px]">
                    {targetNotebook.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      (targetNotebook.pass_count || 1) > 1
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                        : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                    }`}
                  >
                    {targetNotebook.pass_count || 1}ª Passagem
                  </span>
                  {targetNotebook.accuracy_percentage && (
                    <span className="font-mono font-bold text-white bg-primary/20 px-2 py-0.5 rounded-md">
                      {targetNotebook.accuracy_percentage}% TEC
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* 3. ESTEIRA DE APRENDIZADO & CADERNOS AGRUPADOS (PIPELINE) */}
        {/* ========================================================= */}
        <div className="rounded-3xl border border-border bg-background-card p-5 sm:p-7 shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
            <div className="flex items-center gap-2.5">
              <Layers className="h-5 w-5 text-primary-light" />
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white">
                  Esteira de Cadernos & Agrupamentos de Maestria
                </h2>
                <p className="text-xs text-slate-400">
                  Acompanhe os cadernos em estudo (1ª e 2ª Passagem), correção de erros, stand by e cadernos agrupados (Níveis 1, 2, 3...)
                </p>
              </div>
            </div>

            {/* Filtros da Esteira */}
            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={filterSubjectCode}
                onChange={(e) => setFilterSubjectCode(e.target.value)}
                className="rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-bold text-white focus:border-primary focus:outline-none cursor-pointer"
              >
                <option value="TODAS">Todas as Disciplinas</option>
                {catalogSubjects.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} - {s.name}
                  </option>
                ))}
              </select>

              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Buscar caderno..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="rounded-xl border border-border bg-background pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Grade com os 4 Quadrantes da Esteira */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* 1. Em Estudo / Pendente */}
            <div className="rounded-2xl border border-border/80 bg-background/40 p-4 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-border/50 pb-2">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>Em Estudo / Passagem</span>
                  </span>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                    {emEstudoNotebooks.length}
                  </span>
                </div>

                <div className="mt-3 space-y-2 max-h-80 overflow-y-auto pr-1">
                  {emEstudoNotebooks.length === 0 ? (
                    <p className="text-center py-6 text-[11px] text-slate-500">
                      Nenhum caderno nesta fase.
                    </p>
                  ) : (
                    emEstudoNotebooks.map((nb) => {
                      const isSecondPass = (nb.pass_count || 1) > 1;
                      const hasHistory = nb.pass_history && nb.pass_history.length > 0;
                      const isExpanded = expandedHistories[nb.id];

                      return (
                        <div
                          key={nb.id}
                          className="rounded-xl border border-border/60 bg-background/80 p-2.5 hover:border-primary/60 transition space-y-1.5"
                        >
                          <div
                            onClick={() => {
                              setSelectedSubjectCode(nb.subject_code);
                              setSelectedNotebookId(nb.id);
                            }}
                            className="cursor-pointer"
                          >
                            <div className="flex items-center justify-between text-xs gap-1">
                              <span className="font-bold text-white truncate max-w-[150px]">
                                {nb.name}
                              </span>
                              <span
                                className={`font-mono text-[9px] font-bold px-1.5 py-0.2 rounded ${
                                  isSecondPass
                                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                                    : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                                }`}
                              >
                                {isSecondPass ? `🔁 ${nb.pass_count}ª Pass` : '1ª Pass'}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 truncate mt-0.5">{nb.topics}</p>
                          </div>

                          {/* Histórico Expansível */}
                          {hasHistory && (
                            <div className="border-t border-border/40 pt-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleHistory(nb.id);
                                }}
                                className="flex items-center justify-between w-full text-[10px] font-semibold text-slate-400 hover:text-slate-200"
                              >
                                <span className="flex items-center gap-1">
                                  <History className="h-3 w-3" />
                                  Histórico de Passagens ({nb.pass_history!.length})
                                </span>
                                {isExpanded ? (
                                  <ChevronUp className="h-3 w-3" />
                                ) : (
                                  <ChevronDown className="h-3 w-3" />
                                )}
                              </button>

                              {isExpanded && (
                                <div className="mt-1.5 space-y-1 pl-1 border-l-2 border-primary/30">
                                  {nb.pass_history!.map((item, idx) => (
                                    <div key={idx} className="text-[10px] text-slate-300">
                                      <div className="flex items-center justify-between">
                                        <span className="font-bold text-primary-light">
                                          {item.stage_label}
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* 2. Refazer Erros (< 90% ou < 100%) */}
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-amber-500/30 pb-2">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                    <span>Refazer Erros (Até 100%)</span>
                  </span>
                  <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                    {refazerErrosNotebooks.length}
                  </span>
                </div>

                <div className="mt-3 space-y-2 max-h-80 overflow-y-auto pr-1">
                  {refazerErrosNotebooks.length === 0 ? (
                    <p className="text-center py-6 text-[11px] text-slate-500">
                      Nenhum caderno com erros pendentes.
                    </p>
                  ) : (
                    refazerErrosNotebooks.map((nb) => {
                      const isSecondPass = (nb.pass_count || 1) > 1;
                      const hasHistory = nb.pass_history && nb.pass_history.length > 0;
                      const isExpanded = expandedHistories[nb.id];

                      return (
                        <div
                          key={nb.id}
                          className="rounded-xl border border-amber-500/40 bg-background/80 p-2.5 hover:border-amber-400 transition space-y-1.5"
                        >
                          <div
                            onClick={() => {
                              setSelectedSubjectCode(nb.subject_code);
                              setSelectedNotebookId(nb.id);
                            }}
                            className="cursor-pointer"
                          >
                            <div className="flex items-center justify-between text-xs gap-1">
                              <span className="font-bold text-white truncate max-w-[140px]">
                                {nb.name}
                              </span>
                              <div className="flex items-center gap-1 shrink-0">
                                <span className="font-mono text-[9px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 px-1 rounded">
                                  {nb.pass_count || 1}ª Pass
                                </span>
                                <span className="font-mono text-[10px] font-bold text-amber-300">
                                  {nb.accuracy_percentage}%
                                </span>
                              </div>
                            </div>
                            <p className="text-[10px] text-slate-300 line-clamp-1 mt-0.5">
                              {nb.last_feedback}
                            </p>
                          </div>

                          {/* Histórico Expansível */}
                          {hasHistory && (
                            <div className="border-t border-border/40 pt-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleHistory(nb.id);
                                }}
                                className="flex items-center justify-between w-full text-[10px] font-semibold text-slate-400 hover:text-slate-200"
                              >
                                <span className="flex items-center gap-1">
                                  <History className="h-3 w-3" />
                                  Histórico ({nb.pass_history!.length})
                                </span>
                                {isExpanded ? (
                                  <ChevronUp className="h-3 w-3" />
                                ) : (
                                  <ChevronDown className="h-3 w-3" />
                                )}
                              </button>

                              {isExpanded && (
                                <div className="mt-1.5 space-y-1 pl-1 border-l-2 border-amber-500/40">
                                  {nb.pass_history!.map((item, idx) => (
                                    <div key={idx} className="text-[10px] text-slate-300">
                                      <span className="font-bold text-amber-300">
                                        {item.stage_label}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* 3. Stand By (100% - Aguardando Par) */}
            <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-4 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-indigo-500/30 pb-2">
                  <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Em Stand By (100%)</span>
                  </span>
                  <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                    {standByNotebooks.length}
                  </span>
                </div>

                <div className="mt-3 space-y-2 max-h-80 overflow-y-auto pr-1">
                  {standByNotebooks.length === 0 ? (
                    <p className="text-center py-6 text-[11px] text-slate-500">
                      Nenhum caderno aguardando par.
                    </p>
                  ) : (
                    standByNotebooks.map((nb) => {
                      const isSecondPass = (nb.pass_count || 1) > 1;
                      return (
                        <div
                          key={nb.id}
                          onClick={() => {
                            setSelectedSubjectCode(nb.subject_code);
                            setSelectedNotebookId(nb.id);
                          }}
                          className="rounded-xl border border-indigo-500/40 bg-background/80 p-2.5 hover:border-indigo-400 cursor-pointer transition space-y-1"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-white truncate max-w-[150px]">
                              {nb.name}
                            </span>
                            <span className="font-mono text-[9px] font-bold bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded">
                              {isSecondPass ? `${nb.pass_count}ª Pass` : '1ª Pass'}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400">
                            Aguardando 2º caderno em Stand By de {nb.subject_code} para fusão.
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* 4. Cadernos Agrupados (Nível 1, 2, 3...) */}
            <div className="rounded-2xl border border-primary/40 bg-primary/10 p-4 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-primary/40 pb-2">
                  <span className="text-xs font-bold text-primary-light flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                    <span>Cadernos Agrupados</span>
                  </span>
                  <span className="rounded-full bg-primary/30 px-2 py-0.5 text-[10px] font-bold text-white">
                    {groupedNotebooks.length}
                  </span>
                </div>

                <div className="mt-3 space-y-2 max-h-80 overflow-y-auto pr-1">
                  {groupedNotebooks.length === 0 ? (
                    <p className="text-center py-6 text-[11px] text-slate-500">
                      Nenhum caderno agrupado gerado ainda. Obtenha 100% em 2 cadernos em Stand By!
                    </p>
                  ) : (
                    groupedNotebooks.map((nb) => (
                      <div
                        key={nb.id}
                        onClick={() => {
                          setSelectedSubjectCode(nb.subject_code);
                          setSelectedNotebookId(nb.id);
                        }}
                        className="rounded-xl border border-primary/50 bg-gradient-to-tr from-[#141029] to-[#201740] p-2.5 hover:border-primary cursor-pointer transition shadow-md shadow-primary/10"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-white truncate max-w-[150px]">
                            {nb.name}
                          </span>
                          <span className="rounded-md bg-amber-500/20 border border-amber-500/40 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-300">
                            NÍVEL {nb.group_level || 1}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-300 mt-1 line-clamp-1">{nb.topics}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 4. HISTÓRICO DE LANÇAMENTOS DO TEC CONCURSOS              */}
        {/* ========================================================= */}
        <div className="rounded-3xl border border-border bg-background-card p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <RotateCcw className="h-4 w-4 text-primary-light" />
              <span>Histórico de Lançamentos do TEC Concursos</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono font-bold">
              {learningRecords.length} registros
            </span>
          </div>

          <div className="overflow-x-auto">
            {learningRecords.length === 0 ? (
              <p className="text-center py-8 text-xs text-slate-500">
                Nenhum lançamento de percentual do TEC registrado ainda.
              </p>
            ) : (
              <table className="w-full text-left text-xs text-slate-300 border-collapse">
                <thead>
                  <tr className="border-b border-border/60 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="py-2.5 px-3">Data</th>
                    <th className="py-2.5 px-3">Disciplina</th>
                    <th className="py-2.5 px-3">Caderno</th>
                    <th className="py-2.5 px-3 text-center">Passagem</th>
                    <th className="py-2.5 px-3 text-center">% no TEC</th>
                    <th className="py-2.5 px-3">Status Resultante</th>
                    <th className="py-2.5 px-3">Diretriz Gerada</th>
                    <th className="py-2.5 px-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {learningRecords.map((r) => {
                    const dateStr = new Date(r.created_at).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    });
                    const passNum = r.pass_number || 1;

                    return (
                      <tr key={r.id} className="hover:bg-background/40 transition">
                        <td className="py-3 px-3 whitespace-nowrap text-slate-400 text-[11px]">
                          {dateStr}
                        </td>
                        <td className="py-3 px-3 font-bold text-white whitespace-nowrap">
                          {r.subject_code}
                        </td>
                        <td
                          className="py-3 px-3 font-medium text-slate-200 max-w-[180px] truncate"
                          title={r.notebook_name}
                        >
                          {r.notebook_name}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-md ${
                              passNum > 1
                                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                                : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                            }`}
                          >
                            {passNum > 1 ? `🔁 ${passNum}ª Pass` : '1ª Pass'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`font-mono text-xs font-bold px-2 py-0.5 rounded-lg ${
                              r.accuracy_percentage >= 90
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            }`}
                          >
                            {r.accuracy_percentage}%
                          </span>
                        </td>
                        <td className="py-3 px-3 uppercase text-[10px] font-bold text-slate-300">
                          {r.status_at_time}
                        </td>
                        <td
                          className="py-3 px-3 text-slate-400 text-[11px] max-w-[240px] truncate"
                          title={r.feedback_message}
                        >
                          {r.feedback_message}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => deleteLearningRecord(r.id)}
                            className="text-slate-500 hover:text-rose-400 p-1 transition"
                            title="Excluir lançamento"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Registro Rápido de Questões */}
      <QuestionsModal
        isOpen={isQuestionsModalOpen}
        onClose={() => setIsQuestionsModalOpen(false)}
      />

      {/* Rodapé com Copyright */}
      <Footer />
    </main>
  );
}
