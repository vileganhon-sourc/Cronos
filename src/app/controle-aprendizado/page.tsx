'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useStudyContext } from '@/context/StudyContext';
import { NotebookItem } from '@/data/initialNotebooks';
import { SubjectMentorChat, PHASE_CONFIG } from '@/components/chat/SubjectMentorChat';
import { SubjectMethodPhase } from '@/types/database';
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
  Zap,
  Filter,
  ArrowRight,
  BookOpen,
  Target,
  BarChart3,
  Lock,
  Unlock,
  Shield,
  MessageSquareText,
  Calendar,
  Compass,
} from 'lucide-react';
import { GenerateInitialCycleModal } from '@/components/modals/GenerateInitialCycleModal';

export default function ControleAprendizadoPage() {
  const formRef = useRef<HTMLDivElement>(null);
  const accuracyInputRef = useRef<HTMLInputElement>(null);

  const {
    catalogSubjects,
    catalogNotebooks,
    activeCycleSubjects,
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
    getSubjectPhase,
    updateExamDetails,
    questionRecords,
    subjectChatMessages,
    sendSubjectChatMessage,
    confirmTecAction,
    generateInitialContinuousCycle,
    generatePostEditalFullCycle,
  } = useStudyContext();

  const [isInitialCycleModalOpen, setIsInitialCycleModalOpen] = useState(false);
  const [mobileFocusTab, setMobileFocusTab] = useState<'mentor' | 'lancar' | 'esteira'>('mentor');

  // Executa checagem de marcos temporais
  useEffect(() => {
    checkEvolutionMilestones();
  }, [checkEvolutionMilestones]);

  // Modal e Estados de Reta Final (Modo Pós-Edital)
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [examDateInput, setExamDateInput] = useState(
    evolutionState.exam_date ? evolutionState.exam_date.slice(0, 10) : ''
  );
  const [examTargetInput, setExamTargetInput] = useState(
    evolutionState.exam_target_name || 'Concurso Alvo'
  );
  const [dailyGoalInput, setDailyGoalInput] = useState(
    String(evolutionState.daily_questions_goal || 60)
  );
  const [generateFullCycleOnSave, setGenerateFullCycleOnSave] = useState(true);

  useEffect(() => {
    if (evolutionState.exam_date) {
      setExamDateInput(evolutionState.exam_date.slice(0, 10));
    }
    if (evolutionState.exam_target_name) {
      setExamTargetInput(evolutionState.exam_target_name);
    }
    if (evolutionState.daily_questions_goal) {
      setDailyGoalInput(String(evolutionState.daily_questions_goal));
    }
  }, [evolutionState.exam_date, evolutionState.exam_target_name, evolutionState.daily_questions_goal]);

  const examCountdown = useMemo(() => {
    if (!evolutionState.exam_date) return null;
    const examDate = new Date(evolutionState.exam_date);
    const now = new Date();
    examDate.setHours(0, 0, 0, 0);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffTime = examDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return {
      days: diffDays,
      isExpired: diffDays < 0,
      formattedDate: new Date(evolutionState.exam_date).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }),
    };
  }, [evolutionState.exam_date]);

  const questionsSolvedToday = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    return questionRecords
      .filter((r) => r.created_at?.slice(0, 10) === todayStr)
      .reduce((sum, r) => sum + (r.solved || 0), 0);
  }, [questionRecords]);

  const visibleNotifications = useMemo(() => {
    return evolutionState.notifications.filter(
      (n) => n.id !== 'notif-welcome' && !n.title.toLowerCase().includes('modo evolução')
    );
  }, [evolutionState.notifications]);

  const handleSaveExamConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedGoal = parseInt(dailyGoalInput, 10);
    const targetName = examTargetInput.trim() || 'Concurso Alvo';
    updateExamDetails(
      examDateInput ? new Date(`${examDateInput}T12:00:00Z`).toISOString() : null,
      targetName,
      Number.isFinite(parsedGoal) && parsedGoal > 0 ? parsedGoal : 60
    );
    if (generateFullCycleOnSave) {
      await generatePostEditalFullCycle(targetName);
    }
    setIsExamModalOpen(false);
  };

  // Matérias ativas no Ciclo Contínuo (inicia com 3 prioritárias, expandindo até 6 conforme desempenho)
  const activeSubjects = useMemo(() => {
    if (activeCycleSubjects && activeCycleSubjects.length > 0) {
      return activeCycleSubjects.map((cs) => {
        const match = catalogSubjects.find(
          (s) => s.code.toUpperCase() === (cs.code || '').toUpperCase()
        );
        return {
          code: cs.code || match?.code || 'LP',
          name: cs.name || match?.name || 'Disciplina',
          color: cs.color || match?.color || '#8B5CF6',
          group: cs.subject_group || match?.group || 'Geral',
          selected_notebook_ids: cs.selected_notebook_ids || [],
        };
      });
    }
    return catalogSubjects.slice(0, 3).map((s) => ({
      ...s,
      selected_notebook_ids: [],
    }));
  }, [activeCycleSubjects, catalogSubjects]);

  // Estados do formulário de lançamento
  const [selectedSubjectCode, setSelectedSubjectCode] = useState<string>(
    activeSubjects[0]?.code || 'LP'
  );

  // Mantém a disciplina selecionada sincronizada com as matérias ativas
  useEffect(() => {
    if (activeSubjects.length > 0 && !activeSubjects.some((s) => s.code === selectedSubjectCode)) {
      setSelectedSubjectCode(activeSubjects[0].code);
    }
  }, [activeSubjects, selectedSubjectCode]);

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

  // Filtros da Esteira
  const [activePipelineTab, setActivePipelineTab] = useState<
    'todos' | 'em_estudo' | 'refazer_erros' | 'stand_by' | 'agrupados'
  >('todos');
  const [filterSubjectCode, setFilterSubjectCode] = useState<string>('TODAS');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Cadernos ativos no Ciclo Contínuo (apenas das disciplinas ativas e conforme o avanço sequencial do método)
  const cycleNotebooks = useMemo(() => {
    const activeSubjectCodes = new Set(activeSubjects.map((s) => s.code.toUpperCase()));

    return catalogNotebooks.filter((nb) => {
      const code = nb.subject_code.toUpperCase();
      if (!activeSubjectCodes.has(code)) return false;

      // No modo pós-edital, todos os cadernos das matérias ativas ficam visíveis
      if (studyMode === 'pos_edital') return true;

      const subjectConfig = activeSubjects.find((s) => s.code.toUpperCase() === code);
      const selectedIds = subjectConfig?.selected_notebook_ids || [];
      const unlockedCap = evolutionState.unlocked_notebooks_per_subject?.[code] || 5;

      // 1. Caderno explicitamente selecionado no ciclo contínuo
      if (selectedIds.includes(nb.id)) return true;

      // 2. Caderno resultante de agrupamento (CAAN - Maestria)
      if (nb.is_grouped) return true;

      // 3. Caderno com histórico de estudo ou pendência ativa
      if (
        (nb.pass_count || 0) > 0 ||
        nb.learning_status === 'refazer_erros' ||
        nb.learning_status === 'stand_by' ||
        typeof nb.accuracy_percentage === 'number'
      ) {
        return true;
      }

      // 4. Caderno dentro do limite sequencial desbloqueado pela esteira
      if (typeof nb.display_order === 'number' && nb.display_order <= unlockedCap) {
        return true;
      }

      return false;
    });
  }, [catalogNotebooks, activeSubjects, studyMode, evolutionState.unlocked_notebooks_per_subject]);

  // Contagem de erros pendentes restrita ao ciclo contínuo
  const refazerErrosCount = useMemo(() => {
    return cycleNotebooks.filter((nb) => nb.learning_status === 'refazer_erros').length;
  }, [cycleNotebooks]);

  // Cadernos da matéria selecionada para o formulário
  const availableSubjectNotebooks = useMemo(() => {
    return cycleNotebooks
      .filter((nb) => nb.subject_code === selectedSubjectCode)
      .sort((a, b) => a.display_order - b.display_order);
  }, [cycleNotebooks, selectedSubjectCode]);

  // Metadados da matéria ativa e sua fase metodológica
  const activeSubject = useMemo(() => {
    return (
      activeSubjects.find((s) => s.code === selectedSubjectCode) ||
      activeSubjects[0] || {
        code: 'LP',
        name: 'Língua Portuguesa',
        color: '#8B5CF6',
        group: 'Linguagem',
        selected_notebook_ids: [],
      }
    );
  }, [activeSubjects, selectedSubjectCode]);

  const activePhase: SubjectMethodPhase = useMemo(() => {
    return getSubjectPhase(selectedSubjectCode);
  }, [getSubjectPhase, selectedSubjectCode]);

  const activePhaseConfig = PHASE_CONFIG[activePhase] || PHASE_CONFIG.bereano;

  const activeUnlockedNotebooksCap = useMemo(() => {
    if (studyMode === 'pos_edital') return 30;
    return evolutionState.unlocked_notebooks_per_subject?.[selectedSubjectCode] || 5;
  }, [evolutionState.unlocked_notebooks_per_subject, selectedSubjectCode, studyMode]);

  // Linha do tempo dos marcos temporais (7, 15 e 30 dias)
  const auditTimeline = useMemo(() => {
    const start = new Date(evolutionState.study_start_date || new Date().toISOString());
    const now = new Date();
    const diffMs = now.getTime() - start.getTime();
    const daysElapsed = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)));

    const initialDone = Boolean(evolutionState.last_initial_check);
    const initialDaysLeft = Math.max(0, 7 - daysElapsed);

    const biweeklyDone = Boolean(evolutionState.last_biweekly_check);
    const biweeklyDaysLeft = Math.max(0, 15 - (daysElapsed % 15));

    const monthlyDone = Boolean(evolutionState.last_monthly_check);
    const monthlyDaysLeft = Math.max(0, 30 - (daysElapsed % 30));

    return {
      daysElapsed,
      initialDone,
      initialDaysLeft,
      biweeklyDone,
      biweeklyDaysLeft,
      monthlyDone,
      monthlyDaysLeft,
      unlockedSubjects: evolutionState.unlocked_subjects_count || 3,
    };
  }, [evolutionState]);

  // Sincroniza o caderno selecionado no form quando a matéria muda
  useEffect(() => {
    if (availableSubjectNotebooks.length > 0) {
      const currentExists = availableSubjectNotebooks.some((nb) => nb.id === selectedNotebookId);
      if (!currentExists) {
        // Prioriza cadernos que precisam refazer erros, ou primeiro em estudo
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

  // Seleciona um caderno diretamente da lista e foca no form de lançamento
  const handleQuickLaunchNotebook = (nb: NotebookItem) => {
    setSelectedSubjectCode(nb.subject_code);
    setSelectedNotebookId(nb.id);
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTimeout(() => {
      accuracyInputRef.current?.focus();
    }, 350);
  };

  // Cadernos filtrados para a Esteira Visual
  const displayedNotebooks = useMemo(() => {
    return cycleNotebooks.filter((nb) => {
      const matchSubject =
        filterSubjectCode === 'TODAS' || nb.subject_code === filterSubjectCode;
      const matchQuery =
        !searchQuery ||
        nb.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        nb.topics.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSubject && matchQuery;
    });
  }, [cycleNotebooks, filterSubjectCode, searchQuery]);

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

  // Lista da aba ativa na Esteira
  const currentTabNotebooks = useMemo(() => {
    switch (activePipelineTab) {
      case 'em_estudo':
        return emEstudoNotebooks;
      case 'refazer_erros':
        return refazerErrosNotebooks;
      case 'stand_by':
        return standByNotebooks;
      case 'agrupados':
        return groupedNotebooks;
      case 'todos':
      default:
        return displayedNotebooks;
    }
  }, [
    activePipelineTab,
    displayedNotebooks,
    emEstudoNotebooks,
    refazerErrosNotebooks,
    standByNotebooks,
    groupedNotebooks,
  ]);

  // Métricas Globais para os KPI Cards
  const stats = useMemo(() => {
    const total = cycleNotebooks.length;
    const emEstudo = cycleNotebooks.filter(
      (nb) => !nb.learning_status || nb.learning_status === 'em_estudo' || nb.learning_status === 'novo'
    ).length;
    const refazerErros = cycleNotebooks.filter((nb) => nb.learning_status === 'refazer_erros').length;
    const standBy = cycleNotebooks.filter((nb) => nb.learning_status === 'stand_by').length;
    const agrupados = cycleNotebooks.filter((nb) => (nb.group_level || 0) > 0).length;

    const evaluatedNotebooks = cycleNotebooks.filter((nb) => typeof nb.accuracy_percentage === 'number');
    const avgAccuracy = evaluatedNotebooks.length > 0
      ? Math.round(
          evaluatedNotebooks.reduce((acc, nb) => acc + (nb.accuracy_percentage || 0), 0) /
            evaluatedNotebooks.length
        )
      : null;

    return {
      total,
      emEstudo,
      refazerErros,
      standBy,
      agrupados,
      avgAccuracy,
    };
  }, [cycleNotebooks]);

  // Previsão da Diretriz Pedagógica Dinâmica conforme digitação no formulário
  const parsedAccuracyInput = parseFloat(accuracyInput.replace(',', '.'));
  const hasLivePreview = !isNaN(parsedAccuracyInput) && parsedAccuracyInput >= 0 && parsedAccuracyInput <= 100;

  return (
    <main className="min-h-screen bg-background pb-28 sm:pb-20">
      {/* Navbar Superior */}
      <Navbar
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 space-y-6">
        {/* ========================================================= */}
        {/* 1. BANNER PRINCIPAL & MODO DE ESTUDO                     */}
        {/* ========================================================= */}
        <div className="rounded-3xl border border-border bg-background-card p-5 sm:p-7 shadow-2xl relative overflow-hidden">
          <div className="absolute right-0 top-0 -mt-10 -mr-10 h-56 w-56 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary to-indigo-600 shadow-[0_0_20px_rgba(139,92,246,0.35)] shrink-0">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-wide">
                  Controle de Aprendizado
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
                  {studyMode === 'evolucao' ? (
                    <>
                      Você iniciou com <span className="text-amber-400 font-semibold">3 matérias</span> e <span className="text-amber-400 font-semibold">5 cadernos</span> disponíveis por disciplina. Realize as baterias de questões para desbloquear novas matérias e cadernos a cada 15 e 30 dias!
                    </>
                  ) : (
                    <>
                      <span className="text-orange-400 font-bold">Reta Final ativa:</span> Todas as matérias e os <span className="text-orange-400 font-semibold">30 cadernos</span> estão liberados sem travas temporais. Foco absoluto em resolução massiva e eliminação de erros!
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Alternador de Modo de Estudo e Ação da Reta Final */}
            <div className="flex items-center gap-2 self-start lg:self-center shrink-0 flex-wrap">
              {studyMode === 'pos_edital' && (
                <button
                  type="button"
                  onClick={() => setIsExamModalOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/40 px-3 py-1.5 text-xs font-bold text-orange-300 transition shadow-sm shrink-0"
                >
                  <Calendar className="h-3.5 w-3.5 text-orange-400" />
                  <span>{evolutionState.exam_date ? 'Ajustar Concurso' : 'Definir Data da Prova'}</span>
                </button>
              )}

              <div className="flex items-center gap-1 bg-background-card border border-border p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setStudyMode('evolucao')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    studyMode === 'evolucao'
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Sparkles className={`h-3.5 w-3.5 ${studyMode === 'evolucao' ? 'text-slate-950' : 'text-amber-400/80'}`} />
                  <span>Modo Evolução</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStudyMode('pos_edital');
                    if (!evolutionState.exam_date || activeSubjects.length < catalogSubjects.length) {
                      setIsExamModalOpen(true);
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    studyMode === 'pos_edital'
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Flame className={`h-3.5 w-3.5 ${studyMode === 'pos_edital' ? 'text-slate-950' : 'text-orange-400/80'}`} />
                  <span>Modo Pós-Edital</span>
                </button>
              </div>
            </div>
          </div>

          {/* Notificações do Modo de Estudo */}
          {visibleNotifications.length > 0 && (
            <div className="mt-5 border-t border-border/60 pt-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <Bell className="h-3.5 w-3.5" />
                  <span>
                    {studyMode === 'pos_edital'
                      ? 'Conquistas e Alertas da Reta Final'
                      : 'Conquistas e Alertas de Evolução'}
                  </span>
                </div>
                <button
                  onClick={clearAllNotifications}
                  className="text-[10px] text-slate-500 hover:text-slate-300 underline"
                >
                  Limpar avisos
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {visibleNotifications.slice(0, 4).map((n) => (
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

          {/* Barra Dinâmica: Marcos de Pré-Edital vs Reta Final */}
          {studyMode === 'evolucao' ? (
            <div className="mt-5 border-t border-border/60 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Marco 1: 7 Dias (Marco Inicial) */}
              <div className="rounded-2xl border border-border/80 bg-background/50 p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                    <Target className="h-3.5 w-3.5" />
                    <span>Marco Inicial (7 Dias)</span>
                  </span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      auditTimeline.initialDone
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {auditTimeline.initialDone ? 'Concluído' : `${auditTimeline.initialDaysLeft}d restantes`}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">
                  Auditoria Geral: Redimensiona ciclo para 3, 4, 5 ou 6 matérias e adiciona até +10 cadernos.
                </p>
              </div>

              {/* Marco 2: 15 Dias (Quinzenal) */}
              <div className="rounded-2xl border border-border/80 bg-background/50 p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-blue-300 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Marco Quinzenal (15d)</span>
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300">
                    {auditTimeline.biweeklyDaysLeft}d p/ análise
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">
                  Foco em cadernos: &gt;80% (+5 cad) ou &gt;90% (+10 cad) por disciplina na quinzena (teto 30).
                </p>
              </div>

              {/* Marco 3: 30 Dias (Mensal) */}
              <div className="rounded-2xl border border-border/80 bg-background/50 p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-purple-300 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Marco Mensal (30d)</span>
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300">
                    {auditTimeline.monthlyDaysLeft}d p/ expansão
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">
                  Expansão estrutural: até +2 matérias no ciclo por média &ge;80% e teto de cadernos (máx 6).
                </p>
              </div>

              {/* Marco 4: Autonomia do Aluno (Opção B) */}
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5" />
                    <span>Autonomia do Aluno</span>
                  </span>
                  <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                    {auditTimeline.unlockedSubjects} de 6 vagas
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">
                  Você escolhe livremente quais matérias ativam o seu tempo no ciclo de estudos!
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-5 border-t border-border/60 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Card 1 Pós-Edital: Contagem Regressiva da Prova */}
              <div className="rounded-2xl border border-orange-500/40 bg-orange-500/5 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-orange-400 flex items-center gap-1.5">
                    <Flame className="h-3.5 w-3.5 text-orange-400" />
                    <span>Contagem Regressiva</span>
                  </span>
                  {examCountdown ? (
                    <span
                      className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                        examCountdown.isExpired
                          ? 'bg-rose-500/20 text-rose-300'
                          : examCountdown.days <= 15
                          ? 'bg-orange-500/30 text-orange-300 animate-pulse'
                          : 'bg-orange-500/20 text-orange-300'
                      }`}
                    >
                      {examCountdown.isExpired
                        ? 'Prova Realizada'
                        : examCountdown.days === 0
                        ? 'É hoje!'
                        : `${examCountdown.days} dias`}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsExamModalOpen(true)}
                      className="text-[10px] font-bold text-amber-400 hover:underline"
                    >
                      Definir data
                    </button>
                  )}
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <p className="text-white font-medium truncate">
                    {evolutionState.exam_target_name || 'Concurso Alvo'}
                  </p>
                  {examCountdown && (
                    <span className="text-[10px] text-slate-400">{examCountdown.formattedDate}</span>
                  )}
                </div>
              </div>

              {/* Card 2 Pós-Edital: Meta Diária de Questões */}
              <div className="rounded-2xl border border-border/80 bg-background/50 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                    <Target className="h-3.5 w-3.5" />
                    <span>Meta de Questões/Dia</span>
                  </span>
                  <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                    {questionsSolvedToday} / {evolutionState.daily_questions_goal || 60}
                  </span>
                </div>
                <div className="w-full bg-border/60 rounded-full h-1.5 mt-1 overflow-hidden">
                  <div
                    className="bg-amber-500 h-1.5 rounded-full transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          (questionsSolvedToday / (evolutionState.daily_questions_goal || 60)) * 100
                        )
                      )}%`,
                    }}
                  />
                </div>
                <p className="text-[10px] text-slate-400 flex items-center justify-between">
                  <span>Ritmo de prova no TEC</span>
                  <span className="font-semibold text-slate-300">
                    {Math.min(
                      100,
                      Math.round(
                        (questionsSolvedToday / (evolutionState.daily_questions_goal || 60)) * 100
                      )
                    )}
                    %
                  </span>
                </p>
              </div>

              {/* Card 3 Pós-Edital: Radar de Erros */}
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-rose-300 flex items-center gap-1.5">
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Radar de Refazer Erros</span>
                  </span>
                  <span
                    className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                      refazerErrosCount > 0
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {refazerErrosCount} {refazerErrosCount === 1 ? 'caderno' : 'cadernos'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">
                  {refazerErrosCount > 0 ? (
                    <button
                      type="button"
                      onClick={() => setActivePipelineTab('refazer_erros')}
                      className="text-rose-300 hover:text-white underline font-semibold flex items-center gap-1"
                    >
                      <span>Priorizar cadernos de erros agora</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  ) : (
                    'Nenhum erro pendente de refação. Excelente!'
                  )}
                </p>
              </div>

              {/* Card 4 Pós-Edital: Grade 100% Desbloqueada */}
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-1.5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
                      <Unlock className="h-3.5 w-3.5" />
                      <span>Acesso Total à Grade</span>
                    </span>
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      30/30 Cadernos
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Zero carência temporal. Resolva questões de qualquer assunto livremente!
                  </p>
                </div>
                {activeSubjects.length < catalogSubjects.length ? (
                  <button
                    type="button"
                    onClick={() => generatePostEditalFullCycle(evolutionState.exam_target_name)}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 hover:text-white underline pt-1"
                  >
                    <span>Incluir todas as {catalogSubjects.length} matérias no ciclo</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                ) : (
                  <p className="text-[9px] font-medium text-emerald-400/90 pt-0.5">
                    ✓ Todas as {catalogSubjects.length} disciplinas ativas no ciclo
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* 2. KPI METRICS CARDS (VISÃO GERAL EXECUTIVA)               */}
        {/* ========================================================= */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {/* Card 1: Total de Cadernos */}
          <div className="rounded-2xl border border-border bg-background-card p-4 shadow-lg space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Cadernos Totais</span>
              <BookOpen className="h-4 w-4 text-slate-400" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-white">{stats.total}</div>
            <p className="text-[10px] text-slate-500">Mapeados no catálogo</p>
          </div>

          {/* Card 2: Em Estudo / Passagens */}
          <div className="rounded-2xl border border-blue-500/30 bg-blue-500/5 p-4 shadow-lg space-y-1">
            <div className="flex items-center justify-between text-blue-300 text-xs font-medium">
              <span>Em Estudo</span>
              <Clock className="h-4 w-4 text-blue-400" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-blue-100">{stats.emEstudo}</div>
            <p className="text-[10px] text-blue-300/70">1ª e 2ª+ Passagens</p>
          </div>

          {/* Card 3: Refazer Erros */}
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 shadow-lg space-y-1">
            <div className="flex items-center justify-between text-amber-300 text-xs font-medium">
              <span>Refazer Erros</span>
              <AlertTriangle className="h-4 w-4 text-amber-400" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-amber-100">{stats.refazerErros}</div>
            <p className="text-[10px] text-amber-300/70">Zerar erros até 100%</p>
          </div>

          {/* Card 4: Stand By */}
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 shadow-lg space-y-1">
            <div className="flex items-center justify-between text-emerald-300 text-xs font-medium">
              <span>Stand By</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-emerald-100">{stats.standBy}</div>
            <p className="text-[10px] text-emerald-300/70">Prontos para fusão</p>
          </div>

          {/* Card 5: Média de Acertos TEC */}
          <div className="col-span-2 sm:col-span-1 rounded-2xl border border-primary/30 bg-primary/5 p-4 shadow-lg space-y-1">
            <div className="flex items-center justify-between text-primary-light text-xs font-medium">
              <span>Média no TEC</span>
              <BarChart3 className="h-4 w-4 text-primary-light" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-white">
              {stats.avgAccuracy !== null ? `${stats.avgAccuracy}%` : '--'}
            </div>
            <p className="text-[10px] text-slate-400">
              {stats.agrupados} {stats.agrupados === 1 ? 'caderno agrupado' : 'cadernos agrupados'}
            </p>
          </div>
        </div>

        {/* ========================================================= */}
        {/* SEGMENTED CONTROL NO MOBILE (ABAS DE FOCO DO ALUNO)       */}
        {/* ========================================================= */}
        <div className="flex lg:hidden items-center p-1.5 rounded-2xl bg-background-elevated/95 border border-border sticky top-16 z-30 shadow-xl backdrop-blur-md gap-1">
          <button
            type="button"
            onClick={() => setMobileFocusTab('mentor')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-black transition ${
              mobileFocusTab === 'mentor'
                ? 'bg-primary text-white shadow-md shadow-primary/30 ring-1 ring-primary-light'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Compass className="h-4 w-4" />
            <span>1. Mentor</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileFocusTab('lancar')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-black transition ${
              mobileFocusTab === 'lancar'
                ? 'bg-primary text-white shadow-md shadow-primary/30 ring-1 ring-primary-light'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <TrendingUp className="h-4 w-4" />
            <span>2. Lançar Nota</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileFocusTab('esteira')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-black transition ${
              mobileFocusTab === 'esteira'
                ? 'bg-primary text-white shadow-md shadow-primary/30 ring-1 ring-primary-light'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>3. Cadernos</span>
          </button>
        </div>

        {/* ========================================================= */}
        {/* 3. SELETOR DE DISCIPLINAS & FASES METODOLÓGICAS          */}
        {/* ========================================================= */}
        <div className={`${mobileFocusTab === 'lancar' ? 'block' : 'hidden'} lg:block rounded-3xl border border-border bg-background-card p-5 sm:p-6 shadow-xl space-y-4`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-3">
            <div className="flex items-center gap-2.5">
              <Shield className="h-5 w-5 text-primary-light" />
              <div>
                <h2 className="text-base font-bold text-white">
                  Disciplinas & Fases do Aluno
                </h2>
                <p className="text-xs text-slate-400">
                  Evolução no Método do Ciclo Contínuo: 1ª Passagem → 2ª Passagem (Refinamento) → Agrupamento TEC → Maestria
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-bold text-slate-300 bg-background-elevated px-3 py-1 rounded-xl border border-border">
                {activeSubject.name}
              </span>
            </div>
          </div>

          {/* Grid de Disciplinas com Badges de Fase */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
            {activeSubjects.map((sub) => {
              const isSelected = selectedSubjectCode === sub.code;
              const subPhase = getSubjectPhase(sub.code);
              const phaseCfg = PHASE_CONFIG[subPhase] || PHASE_CONFIG.bereano;
              const unlockedCap = studyMode === 'pos_edital' ? 30 : (evolutionState.unlocked_notebooks_per_subject?.[sub.code] || 5);

              return (
                <button
                  key={sub.code}
                  type="button"
                  onClick={() => setSelectedSubjectCode(sub.code)}
                  className={`rounded-2xl border p-2.5 text-left transition flex flex-col justify-between gap-2 active:scale-95 relative overflow-hidden ${
                    isSelected
                      ? 'border-primary bg-primary/15 shadow-lg shadow-primary/20 ring-1 ring-primary-light'
                      : 'border-border/80 bg-background/50 hover:border-border-hover hover:bg-background-elevated/60'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-black text-white">{sub.code}</span>
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: sub.color || '#8B5CF6' }}
                    />
                  </div>

                  <div className="space-y-1">
                    <div
                      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-bold border ${phaseCfg.border} ${phaseCfg.bg} ${phaseCfg.color}`}
                    >
                      <span>{phaseCfg.icon}</span>
                      <span className="truncate">{phaseCfg.label}</span>
                    </div>

                    <p className="text-[10px] text-slate-400 font-mono">
                      {studyMode === 'pos_edital' ? (
                        <span className="text-orange-400 font-semibold">Livre (30)</span>
                      ) : (
                        `${unlockedCap}/30 cad`
                      )}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ========================================================= */}
        {/* 4. COCKPIT INTERATIVO: MENTOR CONVERSACIONAL & LANÇAMENTO */}
        {/* ========================================================= */}
        <div ref={formRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Coluna Esquerda: Diálogo Conversacional com o Mentor (7 colunas) */}
          <div className={`${mobileFocusTab === 'mentor' ? 'block' : 'hidden'} lg:block lg:col-span-7`}>
            <SubjectMentorChat
              subjectCode={selectedSubjectCode}
              subjectName={activeSubject.name}
              subjectColor={activeSubject.color}
              phase={activePhase}
              messages={subjectChatMessages}
              onConfirmTecAction={confirmTecAction}
              onOpenInitialCycleModal={() => setIsInitialCycleModalOpen(true)}
              activeCycleSubjectsCount={activeSubjects.length}
              catalogSubjectsCount={catalogSubjects.length}
              unresolvedErrorsCount={refazerErrosCount}
            />
          </div>

          {/* Coluna Direita: Lançamento de Desempenho TEC & Diretriz (5 colunas) */}
          <div className={`${mobileFocusTab === 'lancar' ? 'block' : 'hidden'} lg:block lg:col-span-5 rounded-3xl border border-border bg-background-card p-5 sm:p-6 shadow-xl space-y-4`}>
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary-light" />
                <div>
                  <h2 className="text-base font-bold text-white">Lançar Desempenho no TEC</h2>
                  <p className="text-[11px] text-slate-400">
                    {activeSubject.name} • {activeUnlockedNotebooksCap}/30 Cadernos Liberados
                  </p>
                </div>
              </div>
              <div
                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl border text-[11px] font-bold ${activePhaseConfig.border} ${activePhaseConfig.bg} ${activePhaseConfig.color}`}
              >
                <span>{activePhaseConfig.icon}</span>
                <span>Fase {activePhaseConfig.label}</span>
              </div>
            </div>

            <form onSubmit={handleRegisterAccuracy} className="space-y-4">
              {/* Seleção do Caderno */}
              <div>
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                  <span>Caderno de Questões (Fila Sequencial)</span>
                  <span className="text-[11px] text-slate-500 font-mono">
                    {availableSubjectNotebooks.length} no acervo
                  </span>
                </label>
                <select
                  value={selectedNotebookId}
                  onChange={(e) => setSelectedNotebookId(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3.5 py-3 text-xs sm:text-sm text-white focus:border-primary focus:outline-none cursor-pointer"
                >
                  {availableSubjectNotebooks.map((nb) => {
                    const passTag = ` [${nb.pass_count || 1}ª Passagem]`;
                    const levelTag = (nb.group_level || 0) > 0 ? ` [NÍVEL ${nb.group_level}]` : '';
                    const statusTag = nb.learning_status ? ` (${nb.learning_status.toUpperCase()})` : '';
                    const accTag = typeof nb.accuracy_percentage === 'number' ? ` - ${nb.accuracy_percentage}%` : '';
                    const isBeyondCap = nb.display_order > activeUnlockedNotebooksCap && !nb.group_level;
                    const lockPrefix = isBeyondCap ? '🔒 ' : '';
                    return (
                      <option key={nb.id} value={nb.id} className="bg-[#141029] text-white">
                        {lockPrefix}#{nb.display_order} {nb.name}
                        {passTag}
                        {levelTag}
                        {statusTag}
                        {accTag}
                      </option>
                    );
                  })}
                </select>

                {/* Banner Indicador do Caderno Ativo */}
                {targetNotebook && (
                  <div className="mt-2.5 rounded-xl border border-border/80 bg-background/60 p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-400">Passagem & Fase Atual:</span>
                      <span
                        className={`font-bold px-2 py-0.5 rounded-md text-[11px] ${
                          (targetNotebook.pass_count || 1) > 1
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-[0_0_8px_rgba(168,85,247,0.3)]'
                            : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                        }`}
                      >
                        {(targetNotebook.pass_count || 1) > 1
                          ? `🔁 ${targetNotebook.pass_count}ª Passagem`
                          : '1ª Passagem (Comentários TEC)'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 font-medium truncate">
                      {targetNotebook.topics}
                    </p>

                    {targetNotebook.learning_status === 'refazer_erros' && (
                      <p className="text-[11px] text-amber-300 font-medium pt-0.5">
                        ⚠️ Caderno em Refazer Erros: Zere os erros no TEC até atingir 100% para reiniciar para a próxima passagem ou liberar o Stand By.
                      </p>
                    )}

                    {targetNotebook.learning_status === 'stand_by' && (
                      <p className="text-[11px] text-emerald-300 font-medium pt-0.5">
                        ⭐ Caderno em Stand By: Pronto para agrupamento temático com outro caderno da matéria!
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Inserir Percentual de Acerto do TEC */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Percentual Obtido no TEC Concursos (%)
                  </label>
                  <span className="text-[11px] text-slate-500">Ex: 85, 92.5 ou 100</span>
                </div>
                <div className="relative mt-2">
                  <input
                    ref={accuracyInputRef}
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    placeholder="Digite o percentual de acerto..."
                    value={accuracyInput}
                    onChange={(e) => setAccuracyInput(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background pl-4 pr-12 py-3 text-base sm:text-lg font-bold text-white placeholder-slate-500 focus:border-primary focus:outline-none"
                    required
                  />
                  <span className="absolute right-4 top-3.5 font-bold text-primary-light text-base sm:text-lg">
                    %
                  </span>
                </div>

                {/* Atalhos Rápidos */}
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  {[100, 95, 90, 85, 80].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setAccuracyInput(String(pct))}
                      className="rounded-lg border border-border/80 bg-background-elevated/70 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-primary/50 hover:text-white transition active:scale-95"
                    >
                      {pct}%
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setAccuracyInput('100')}
                    className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/20 transition active:scale-95"
                  >
                    ✓ 100% (Zerou Erros)
                  </button>
                </div>
              </div>

              {/* Botão de Registro */}
              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-primary to-indigo-600 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-primary/30 transition hover:brightness-110 active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <span>Registrar Desempenho no TEC Concursos</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Resultado do Último Lançamento */}
            {lastFeedbackResult ? (
              <div className="space-y-3 pt-2 border-t border-border/60 animate-in fade-in zoom-in-95 duration-200">
                <div
                  className={`rounded-2xl border p-4 space-y-2 ${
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
                        {lastFeedbackResult.accuracy}% ({lastFeedbackResult.passNumber}ª Passagem)
                      </span>
                    </div>
                    <span className="rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-background/80 border border-border">
                      {lastFeedbackResult.status}
                    </span>
                  </div>

                  <p className="text-xs font-medium leading-relaxed text-white">
                    {lastFeedbackResult.feedback}
                  </p>
                </div>

                {/* Alerta de Fusão Gerada */}
                {lastFeedbackResult.mergedNotebook && (
                  <div className="rounded-2xl border border-indigo-500/50 bg-gradient-to-r from-indigo-950/60 to-purple-950/60 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                      <Sparkles className="h-4 w-4 text-amber-300 animate-pulse" />
                      <span>🧬 NOVO CADERNO AGRUPADO GERADO!</span>
                    </div>
                    <p className="text-xs font-bold text-white">
                      {lastFeedbackResult.mergedNotebook.name}
                    </p>
                    <p className="text-[11px] text-slate-300">
                      O Mentor registrou a instrução no chat ao lado. Realize o agrupamento no TEC e confirme no chat!
                    </p>
                  </div>
                )}
              </div>
            ) : hasLivePreview ? (
              <div className="rounded-2xl border border-primary/40 bg-primary/10 p-3.5 space-y-1.5 animate-in fade-in duration-150">
                <span className="text-xs font-bold text-primary-light flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-amber-300" />
                  <span>Prévia do Desfecho ({parsedAccuracyInput}%)</span>
                </span>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {parsedAccuracyInput < 90
                    ? `Ficará em REFAZER ERROS. Zere os erros no TEC até 100% e reinicie todo o caderno para a ${(targetNotebook?.pass_count || 1) + 1}ª passagem.`
                    : parsedAccuracyInput < 100
                    ? `Ficará em REFAZER ERROS rumo ao Stand By. Zere os erros no TEC até atingir 100% para habilitar o Stand By.`
                    : `Caderno atingiu 100%! Entrará imediatamente em STAND BY aguardando outro caderno da disciplina para agrupamento.`}
                </p>
              </div>
            ) : (
              <div className="pt-2 border-t border-border/60 text-xs text-slate-400 space-y-2">
                <p className="font-semibold text-slate-300">Fases do Aluno no Método do Ciclo Contínuo:</p>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-2">
                    <span className="font-bold text-amber-300">📜 1ª Passagem:</span> Leitura atenta dos comentários no TEC Concursos para extrair a teoria.
                  </div>
                  <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-2">
                    <span className="font-bold text-blue-300">🛡️ 2ª Passagem:</span> Repetições sequenciais e refinamento de erros até Stand By (≥90%).
                  </div>
                  <div className="rounded-xl border border-purple-500/20 bg-purple-500/5 p-2">
                    <span className="font-bold text-purple-300">⚔️ Agrupamento:</span> Agrupamento sucessivo de cadernos no TEC Concursos.
                  </div>
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-2">
                    <span className="font-bold text-emerald-300">👑 Maestria:</span> Caderno Mestre da disciplina para retenção contínua.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* 4. ESTEIRA DE APRENDIZADO & CADERNOS (PIPELINE VISUAL)     */}
        {/* ========================================================= */}
        <div className={`${mobileFocusTab === 'esteira' ? 'block' : 'hidden'} lg:block rounded-3xl border border-border bg-background-card p-5 sm:p-7 shadow-xl space-y-6`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/20 text-primary-light">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white">
                  Esteira de Cadernos & Agrupamentos de Maestria
                </h2>
                <p className="text-xs text-slate-400">
                  Acompanhe cadernos em estudo, correção de erros, stand by e cadernos agrupados
                </p>
              </div>
            </div>

            {/* Controles de Filtro & Busca */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <select
                value={filterSubjectCode}
                onChange={(e) => setFilterSubjectCode(e.target.value)}
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-bold text-white focus:border-primary focus:outline-none cursor-pointer"
              >
                <option value="TODAS">Todas as Disciplinas Ativas ({activeSubjects.length})</option>
                {activeSubjects.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} - {s.name}
                  </option>
                ))}
              </select>

              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Buscar caderno ou tópico..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="rounded-xl border border-border bg-background pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-primary focus:outline-none w-52 sm:w-60"
                />
              </div>
            </div>
          </div>

          {/* Abas da Esteira (Segmentação Ergonômica) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-border/50 text-xs">
            <button
              type="button"
              onClick={() => setActivePipelineTab('todos')}
              className={`rounded-xl px-3.5 py-2 font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                activePipelineTab === 'todos'
                  ? 'bg-primary text-white shadow-md shadow-primary/30'
                  : 'text-slate-400 hover:text-white hover:bg-background-elevated'
              }`}
            >
              <span>Todos os Cadernos</span>
              <span className="rounded-full bg-black/20 px-2 py-0.5 text-[10px] font-mono">
                {displayedNotebooks.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActivePipelineTab('em_estudo')}
              className={`rounded-xl px-3.5 py-2 font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                activePipelineTab === 'em_estudo'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-background-elevated'
              }`}
            >
              <Clock className="h-3.5 w-3.5 text-blue-400" />
              <span>Em Estudo / Passagem</span>
              <span className="rounded-full bg-black/20 px-2 py-0.5 text-[10px] font-mono">
                {emEstudoNotebooks.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActivePipelineTab('refazer_erros')}
              className={`rounded-xl px-3.5 py-2 font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                activePipelineTab === 'refazer_erros'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-background-elevated'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5 text-amber-300" />
              <span>Refazer Erros (&lt; 90%)</span>
              <span className="rounded-full bg-black/20 px-2 py-0.5 text-[10px] font-mono">
                {refazerErrosNotebooks.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActivePipelineTab('stand_by')}
              className={`rounded-xl px-3.5 py-2 font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                activePipelineTab === 'stand_by'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-background-elevated'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
              <span>Stand By / 100%</span>
              <span className="rounded-full bg-black/20 px-2 py-0.5 text-[10px] font-mono">
                {standByNotebooks.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActivePipelineTab('agrupados')}
              className={`rounded-xl px-3.5 py-2 font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                activePipelineTab === 'agrupados'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-background-elevated'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
              <span>Cadernos Agrupados</span>
              <span className="rounded-full bg-black/20 px-2 py-0.5 text-[10px] font-mono">
                {groupedNotebooks.length}
              </span>
            </button>
          </div>

          {/* Grade de Cadernos da Aba Ativa */}
          {currentTabNotebooks.length === 0 ? (
            <div className="text-center py-12 rounded-2xl border border-border/50 bg-background/30 space-y-2">
              <Layers className="h-8 w-8 text-slate-500 mx-auto" />
              <p className="text-sm font-semibold text-slate-300">Nenhum caderno encontrado nesta fase.</p>
              <p className="text-xs text-slate-500">Tente alterar os filtros ou pesquisar outro termo.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {currentTabNotebooks.map((nb) => {
                const isSecondPass = (nb.pass_count || 1) > 1;
                const hasHistory = nb.pass_history && nb.pass_history.length > 0;
                const isExpanded = expandedHistories[nb.id];
                const isSelectedInForm = selectedNotebookId === nb.id;

                const subjectMeta =
                  activeSubjects.find((s) => s.code === nb.subject_code) ||
                  catalogSubjects.find((s) => s.code === nb.subject_code);
                const subColor = subjectMeta?.color || '#8B5CF6';
                const subjectCap = studyMode === 'pos_edital' ? 30 : (evolutionState.unlocked_notebooks_per_subject?.[nb.subject_code] || 5);
                const isLocked = studyMode === 'pos_edital' ? false : (!nb.group_level && nb.display_order > subjectCap);

                return (
                  <div
                    key={nb.id}
                    className={`rounded-2xl border transition-all p-4.5 space-y-3 flex flex-col justify-between ${
                      isLocked
                        ? 'border-border/40 bg-background/25 opacity-75'
                        : isSelectedInForm
                        ? 'border-primary bg-primary/10 shadow-lg ring-1 ring-primary-light'
                        : 'border-border/80 bg-background/50 hover:border-border-hover'
                    }`}
                  >
                    <div>
                      {/* Topo do Card: Badge da Matéria + Passagem + Ordem Sequencial */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: subColor }}
                          />
                          <span className="font-mono text-xs font-black text-slate-200">
                            {nb.subject_code}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            #{nb.display_order}
                          </span>
                          {(nb.group_level || 0) > 0 && (
                            <span className="rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.2 text-[9px] font-bold">
                              NÍVEL {nb.group_level}
                            </span>
                          )}
                        </div>

                        {/* Badge de Passagem / Bloqueio */}
                        {isLocked ? (
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-border flex items-center gap-1">
                            <Lock className="h-3 w-3" /> Bloqueado
                          </span>
                        ) : (
                          <span
                            className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-md ${
                              isSecondPass
                                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-[0_0_8px_rgba(168,85,247,0.3)]'
                                : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                            }`}
                          >
                            {isSecondPass ? `🔁 ${nb.pass_count}ª Passagem` : '1ª Passagem'}
                          </span>
                        )}
                      </div>

                      {/* Nome do Caderno e Tópicos */}
                      <div className="mt-2.5 space-y-1">
                        <h3 className="text-sm font-bold text-white line-clamp-2 leading-snug">
                          {nb.name}
                        </h3>
                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                          {nb.topics}
                        </p>
                      </div>

                      {/* Desempenho e Status */}
                      <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t border-border/40">
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-400 text-[11px]">TEC:</span>
                          {typeof nb.accuracy_percentage === 'number' ? (
                            <span
                              className={`font-mono font-bold px-1.5 py-0.2 rounded text-[11px] ${
                                nb.accuracy_percentage >= 90
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              }`}
                            >
                              {nb.accuracy_percentage}%
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-500 font-mono">Não avaliado</span>
                          )}
                        </div>

                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                            isLocked
                              ? 'bg-slate-800 text-slate-400 border border-border'
                              : nb.learning_status === 'stand_by'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : nb.learning_status === 'refazer_erros'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : nb.learning_status === 'agrupado'
                              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                              : 'bg-slate-800 text-slate-300 border border-border'
                          }`}
                        >
                          {isLocked
                            ? 'Bloqueado'
                            : nb.learning_status === 'refazer_erros'
                            ? 'Zerar Erros'
                            : nb.learning_status || 'Em Estudo'}
                        </span>
                      </div>
                    </div>

                    {/* Ações do Card */}
                    <div className="pt-2 border-t border-border/40 space-y-2">
                      <div className="flex items-center gap-2">
                        {/* Botão de Lançar % Imediato ou Indicador de Bloqueio */}
                        {isLocked ? (
                          <div className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-background-elevated/40 border border-border/60 py-2 text-xs font-semibold text-slate-500">
                            <Lock className="h-3.5 w-3.5" />
                            <span>Libera com &gt; 80% nos marcos</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickLaunchNotebook(nb)}
                            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-primary/20 hover:bg-primary border border-primary/40 py-2 text-xs font-bold text-primary-light hover:text-white transition active:scale-95"
                          >
                            <Zap className="h-3.5 w-3.5" />
                            <span>Lançar Desempenho</span>
                          </button>
                        )}

                        {/* Botão de Histórico */}
                        {hasHistory && (
                          <button
                            type="button"
                            onClick={() => toggleHistory(nb.id)}
                            className="rounded-xl border border-border bg-background/60 p-2 text-slate-400 hover:text-white hover:bg-background-elevated transition"
                            title="Ver histórico de passagens"
                          >
                            <History className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      {/* Histórico Expansível do Caderno */}
                      {hasHistory && isExpanded && (
                        <div className="rounded-xl border border-border/60 bg-background/80 p-2.5 space-y-2 text-xs animate-in fade-in duration-150">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Histórico de Passagens:
                          </span>
                          <div className="space-y-1.5">
                            {nb.pass_history!.map((item, idx) => (
                              <div key={idx} className="border-l-2 border-primary/40 pl-2 text-[11px] space-y-0.5">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-primary-light">{item.stage_label}</span>
                                  <span className="font-mono text-slate-500 text-[10px]">
                                    {new Date(item.date).toLocaleDateString('pt-BR')}
                                  </span>
                                </div>
                                {item.feedback && (
                                  <p className="text-[10px] text-slate-400 leading-tight">
                                    {item.feedback}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* 5. HISTÓRICO DE LANÇAMENTOS DO TEC CONCURSOS              */}
        {/* ========================================================= */}
        <div className="rounded-3xl border border-border bg-background-card p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <RotateCcw className="h-4 w-4 text-primary-light" />
              <span>Histórico de Lançamentos do TEC Concursos</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono font-bold">
              {learningRecords.length} {learningRecords.length === 1 ? 'registro' : 'registros'}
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
                          className="py-3 px-3 font-medium text-slate-200 max-w-[200px] truncate"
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
                          {r.status_at_time === 'refazer_erros' ? 'Zerar Erros' : r.status_at_time}
                        </td>
                        <td
                          className="py-3 px-3 text-slate-400 text-[11px] max-w-[260px] truncate"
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

      {/* Modal: Configurar Reta Final / Prova (Modo Pós-Edital) */}
      {isExamModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl border border-border bg-background-card p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2 text-orange-400">
                <Flame className="h-5 w-5" />
                <h3 className="text-base font-bold text-white">Configurar Reta Final</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsExamModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-background-elevated transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveExamConfig} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nome do Concurso / Cargo
                </label>
                <input
                  type="text"
                  value={examTargetInput}
                  onChange={(e) => setExamTargetInput(e.target.value)}
                  placeholder="Ex: PC-SP Escrivão, PF Agente, Auditor..."
                  className="w-full rounded-xl border border-border bg-background-elevated px-3.5 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Data da Prova
                </label>
                <input
                  type="date"
                  value={examDateInput}
                  onChange={(e) => setExamDateInput(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background-elevated px-3.5 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Deixe em branco se a data ainda não foi publicada no edital.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Meta Diária de Questões
                </label>
                <input
                  type="number"
                  min="10"
                  max="500"
                  value={dailyGoalInput}
                  onChange={(e) => setDailyGoalInput(e.target.value)}
                  placeholder="60"
                  className="w-full rounded-xl border border-border bg-background-elevated px-3.5 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Recomendado para ritmo de prova no TEC Concursos (padrão 60/dia).
                </p>
              </div>

              {/* Opção Estratégica: Gerar Ciclo Contínuo com TODAS as disciplinas e cadernos */}
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 space-y-1.5">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={generateFullCycleOnSave}
                    onChange={(e) => setGenerateFullCycleOnSave(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-border text-amber-500 focus:ring-amber-500"
                  />
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-amber-300 block">
                      Criar Ciclo Contínuo com TODAS as {catalogSubjects.length} disciplinas do edital
                    </span>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Insere automaticamente todas as matérias cadastradas na rotação com 100% dos cadernos liberados para cobrir todo o conteúdo do edital antes da prova.
                    </p>
                  </div>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsExamModalOpen(false)}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-background-elevated transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-amber-500 hover:bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-md shadow-amber-500/30 transition"
                >
                  Salvar Reta Final
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Geração ou Reinício do Ciclo Inicial do Ciclo Contínuo (3 Matérias + 5 Cadernos Sequenciais) */}
      <GenerateInitialCycleModal
        isOpen={isInitialCycleModalOpen}
        onClose={() => setIsInitialCycleModalOpen(false)}
        onGenerate={(codes) => generateInitialContinuousCycle(codes)}
        catalogSubjects={catalogSubjects}
        catalogNotebooks={catalogNotebooks}
        isResetMode={activeCycleSubjects.length > 0}
      />

      {/* Rodapé com Copyright */}
      <Footer />
    </main>
  );
}
