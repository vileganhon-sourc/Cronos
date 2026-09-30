'use client';

import React, { useState, useMemo } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { QuestionsModal } from '@/components/modals/QuestionsModal';
import { RetentionBadge } from '@/components/ui/RetentionBadge';
import { useStudyContext, CatalogSubject } from '@/context/StudyContext';
import {
  BookOpen,
  Plus,
  Trash2,
  Search,
  FileText,
  X,
  Layers,
  Sparkles,
  HelpCircle,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Pencil,
  Check,
  CheckCircle2,
} from 'lucide-react';

export default function CadernosPage() {
  const [isQuestionsModalOpen, setIsQuestionsModalOpen] = useState(false);
  const [selectedSubjectIdForModal, setSelectedSubjectIdForModal] = useState<string>('');
  const [selectedNotebookIdForModal, setSelectedNotebookIdForModal] = useState<string>('');

  // Estado do Accordion (recolhido por padrão para simetria com Configurar Ciclos)
  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({});

  const toggleExpand = (code: string) => {
    setExpandedSubjects((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  const {
    catalogSubjects,
    catalogNotebooks,
    activeCycleSubjects,
    soundEnabled,
    toggleSound,
    getSubjectRetention,
    addCatalogSubject,
    updateCatalogSubject,
    deleteCatalogSubject,
    addCatalogNotebook,
    updateCatalogNotebook,
    updateNotebookQuestions,
    deleteCatalogNotebook,
    resetAllDefaults,
  } = useStudyContext();

  const openQuestionsModal = (subjectCode?: string, notebookId?: string) => {
    if (subjectCode) {
      const match = activeCycleSubjects.find(
        (s) => s.code?.toUpperCase() === subjectCode.toUpperCase()
      );
      setSelectedSubjectIdForModal(match ? match.id : '');
    } else {
      setSelectedSubjectIdForModal('');
    }
    setSelectedNotebookIdForModal(notebookId || '');
    setIsQuestionsModalOpen(true);
  };

  // Edição de Matéria
  const [editingSubjectCode, setEditingSubjectCode] = useState<string | null>(null);
  const [editingSubjectName, setEditingSubjectName] = useState('');

  const startEditSubject = (subject: CatalogSubject) => {
    setEditingSubjectCode(subject.code);
    setEditingSubjectName(subject.name);
  };

  const saveEditSubject = (code: string) => {
    if (editingSubjectName.trim()) {
      updateCatalogSubject(code, { name: editingSubjectName.trim() });
    }
    setEditingSubjectCode(null);
  };

  const cancelEditSubject = () => {
    setEditingSubjectCode(null);
  };

  // Edição de Caderno
  const [editingNotebookId, setEditingNotebookId] = useState<string | null>(null);
  const [editingNotebookName, setEditingNotebookName] = useState('');

  const startEditNotebook = (nb: { id: string; name: string }) => {
    setEditingNotebookId(nb.id);
    setEditingNotebookName(nb.name);
  };

  const saveEditNotebook = (id: string) => {
    if (editingNotebookName.trim()) {
      updateCatalogNotebook(id, { name: editingNotebookName.trim() });
    }
    setEditingNotebookId(null);
  };

  const cancelEditNotebook = () => {
    setEditingNotebookId(null);
  };

  // Busca
  const [searchQuery, setSearchQuery] = useState('');

  // Modais de Criação
  const [isAddSubjectModalOpen, setIsAddSubjectModalOpen] = useState(false);
  const [isAddNotebookModalOpen, setIsAddNotebookModalOpen] = useState(false);
  const [targetSubjectCodeForNotebook, setTargetSubjectCodeForNotebook] = useState<string>('LP');

  // Form de Matéria
  const [subjectName, setSubjectName] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [subjectGroup, setSubjectGroup] = useState('Jurídico');
  const [subjectColor, setSubjectColor] = useState('#8B5CF6');

  // Form de Caderno
  const [notebookName, setNotebookName] = useState('');
  const [notebookTopics, setNotebookTopics] = useState('');
  const [notebookQuestions, setNotebookQuestions] = useState(100);

  // Submissão de Matéria
  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectName.trim()) return;

    const code =
      subjectCode.trim().toUpperCase() ||
      subjectName
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 4)
        .toUpperCase();

    addCatalogSubject({
      code,
      name: subjectName.trim(),
      group: subjectGroup.trim() || 'Geral',
      color: subjectColor,
    });

    setSubjectName('');
    setSubjectCode('');
    setIsAddSubjectModalOpen(false);
  };

  // Submissão de Caderno
  const handleSaveNotebook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notebookName.trim()) return;

    addCatalogNotebook({
      subject_code: targetSubjectCodeForNotebook,
      name: notebookName.trim(),
      topics: notebookTopics.trim() || 'Tópicos gerais',
      questions_count: Number(notebookQuestions) || 100,
    });

    setNotebookName('');
    setNotebookTopics('');
    setNotebookQuestions(100);
    setIsAddNotebookModalOpen(false);
  };

  // Totais
  const totalQuestions = useMemo(
    () => catalogNotebooks.reduce((sum, nb) => sum + (nb.questions_count || 0), 0),
    [catalogNotebooks]
  );

  const totalSolved = useMemo(
    () => catalogNotebooks.reduce((sum, nb) => sum + (nb.questions_solved || 0), 0),
    [catalogNotebooks]
  );

  const totalCorrect = useMemo(
    () => catalogNotebooks.reduce((sum, nb) => sum + (nb.questions_correct || 0), 0),
    [catalogNotebooks]
  );

  // Disciplinas
  const visibleSubjects = catalogSubjects;

  return (
    <main className="min-h-screen bg-background pb-28 sm:pb-20">
      {/* Navbar Superior */}
      <Navbar
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onOpenQuestionsModal={() => openQuestionsModal()}
      />

      <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6 space-y-6">
        {/* ========================================================= */}
        {/* BANNER PRINCIPAL: Matérias e Cadernos                      */}
        {/* ========================================================= */}
        <div className="rounded-2xl border border-border bg-background-card p-5 sm:p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-primary-light" />
              <h1 className="text-base sm:text-lg font-bold text-white tracking-wide">
                Matérias e Cadernos
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsAddSubjectModalOpen(true)}
                className="flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-primary/30 transition hover:bg-primary-hover active:scale-95"
              >
                <Plus className="h-4 w-4" />
                <span>Incluir Matéria</span>
              </button>
            </div>
          </div>

          {/* Cards de Métricas do Acervo */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-border/60 pt-4">
            <div className="rounded-xl border border-border/70 bg-background/50 p-3 text-center sm:text-left">
              <p className="text-[11px] text-slate-400 font-medium">Disciplinas</p>
              <p className="text-sm sm:text-base font-bold text-white mt-0.5">
                {catalogSubjects.length} Matérias
              </p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/50 p-3 text-center sm:text-left">
              <p className="text-[11px] text-slate-400 font-medium">Cadernos</p>
              <p className="text-sm sm:text-base font-bold text-primary-light mt-0.5">
                {catalogNotebooks.length} Cadernos
              </p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/50 p-3 text-center sm:text-left">
              <p className="text-[11px] text-slate-400 font-medium">Questões no Acervo</p>
              <p className="text-sm sm:text-base font-bold text-emerald-400 mt-0.5">
                {totalQuestions.toLocaleString('pt-BR')} Questões
              </p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/50 p-3 text-center sm:text-left">
              <p className="text-[11px] text-slate-400 font-medium">Aproveitamento Geral</p>
              <div className="mt-1 flex items-center justify-center sm:justify-start">
                <RetentionBadge
                  solved={totalSolved}
                  correct={totalCorrect}
                  size="sm"
                  emptyLabel="0 resolv."
                />
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* BARRA DE BUSCA                                            */}
        {/* ========================================================= */}
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar caderno ou tópico..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-border bg-background-card pl-10 pr-4 py-2 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:border-primary focus:outline-none transition shadow-sm"
          />
        </div>

        {/* ========================================================= */}
        {/* LISTAGEM POR DISCIPLINA COM SEUS CADERNOS                 */}
        {/* ========================================================= */}
        <div className="space-y-4">
          {visibleSubjects.map((subject, index) => {
            const subjectNotebooks = catalogNotebooks.filter(
              (nb) => nb.subject_code === subject.code
            );

            const filteredNotebooks = subjectNotebooks.filter((nb) => {
              if (!searchQuery.trim()) return true;
              const q = searchQuery.toLowerCase();
              return nb.name.toLowerCase().includes(q) || nb.topics.toLowerCase().includes(q);
            });

            const subjectTotalQuestions = subjectNotebooks.reduce(
              (sum, nb) => sum + (nb.questions_count || 0),
              0
            );

            const retention = getSubjectRetention(subject.code);

            const isExpanded =
              expandedSubjects[subject.code] !== undefined
                ? expandedSubjects[subject.code]
                : !!searchQuery.trim() && filteredNotebooks.length > 0;

            return (
              <div
                key={subject.code}
                className="rounded-2xl border border-border bg-background/60 p-4 sm:p-5 transition hover:border-border-hover"
              >
                {/* Linha Principal da Matéria */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {/* Lado Esquerdo: Ordem, Dot, Nome e Quantidade de Cadernos */}
                  <div className="flex items-start sm:items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-background-elevated text-xs font-bold text-slate-300 shrink-0">
                      {index + 1}
                    </span>

                    <span
                      className="h-3.5 w-3.5 rounded-full shrink-0 mt-1 sm:mt-0"
                      style={{ backgroundColor: subject.color }}
                    />

                    <div>
                      {editingSubjectCode === subject.code ? (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <input
                            type="text"
                            value={editingSubjectName}
                            onChange={(e) => setEditingSubjectName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveEditSubject(subject.code);
                              if (e.key === 'Escape') cancelEditSubject();
                            }}
                            autoFocus
                            placeholder="Nome da Matéria"
                            className="rounded-lg border border-primary bg-background/95 px-2.5 py-1 text-xs sm:text-sm font-bold text-white focus:outline-none min-w-[200px]"
                          />
                          <button
                            onClick={() => saveEditSubject(subject.code)}
                            className="rounded-lg bg-emerald-600 px-2 py-1 text-xs font-bold text-white hover:bg-emerald-500 transition shadow-sm flex items-center gap-1"
                            title="Salvar"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Salvar</span>
                          </button>
                          <button
                            onClick={cancelEditSubject}
                            className="rounded-lg bg-background-elevated px-2 py-1 text-xs text-slate-400 hover:text-white transition"
                            title="Cancelar"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="text-sm sm:text-base font-bold text-white">{subject.name}</h2>
                          <RetentionBadge
                            solved={retention.solved}
                            correct={retention.correct}
                            size="xs"
                            emptyLabel="Sem resoluções"
                          />
                        </div>
                      )}
                      <p className="text-xs text-slate-400 mt-0.5">
                        <strong className="text-slate-200">
                          {subjectNotebooks.length} Cadernos
                        </strong>{' '}
                        ·{' '}
                        <span className="text-primary-light font-medium">
                          {subjectTotalQuestions.toLocaleString('pt-BR')} Questões
                        </span>
                        {retention.solved > 0 && (
                          <span className="text-slate-300 ml-1">
                            · {retention.solved} resolvidas ({retention.correct} acertos)
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Lado Direito: Ações + Accordion Toggle */}
                  <div className="flex items-center justify-between sm:justify-end gap-2.5 self-stretch sm:self-center border-t sm:border-t-0 border-border/50 pt-3 sm:pt-0">
                    <button
                      onClick={() => openQuestionsModal(subject.code)}
                      className="flex items-center gap-1.5 rounded-lg border border-border/80 bg-background-card px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-primary/50 hover:text-white transition shadow-sm"
                      title="Registrar questões desta disciplina"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-primary-light" />
                      <span className="hidden sm:inline">Registrar Questões</span>
                    </button>

                    <button
                      onClick={() => {
                        setTargetSubjectCodeForNotebook(subject.code);
                        setIsAddNotebookModalOpen(true);
                      }}
                      className="flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/20 px-3 py-1.5 text-xs font-semibold text-primary-light hover:bg-primary hover:text-white transition"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Cadastrar Caderno</span>
                    </button>

                    <button
                      onClick={() => {
                        if (editingSubjectCode === subject.code) {
                          cancelEditSubject();
                        } else {
                          startEditSubject(subject);
                        }
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-background-elevated transition"
                      title="Editar nome da matéria"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    <button
                      onClick={() => {
                        if (
                          confirm(
                            `Tem certeza que deseja excluir ${subject.name}? Todos os cadernos vinculados a ela serão removidos.`
                          )
                        ) {
                          deleteCatalogSubject(subject.code);
                        }
                      }}
                      className="rounded-lg p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 transition"
                      title="Excluir disciplina e seus cadernos"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>

                    {/* Alternar Expansão dos Cadernos (Accordion) */}
                    <button
                      onClick={() => toggleExpand(subject.code)}
                      className="rounded-lg border border-border bg-background-elevated/70 p-1.5 text-slate-400 hover:text-white transition"
                      title={isExpanded ? 'Recolher cadernos' : 'Ver cadernos'}
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Lista de Cadernos (Exibida apenas quando expandido) */}
                {isExpanded && (
                  <div className="mt-4 border-t border-border/50 pt-3">
                    <div className="max-h-96 overflow-y-auto pr-1 space-y-2">
                      {filteredNotebooks.length === 0 ? (
                        <p className="text-center py-6 text-xs text-slate-500">
                          Nenhum caderno encontrado para essa busca.
                        </p>
                      ) : (
                        filteredNotebooks.map((nb) => (
                          <div
                            key={nb.id}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-border/70 bg-background/50 p-3 hover:border-border-hover transition"
                          >
                            <div className="flex items-start gap-2.5 flex-1 min-w-0">
                              <span className="mt-0.5 rounded-md border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-primary-light shrink-0">
                                CA{String(nb.display_order).padStart(2, '0')}
                              </span>
                              {editingNotebookId === nb.id ? (
                                <div className="flex items-center gap-1.5 flex-1 mr-2">
                                  <input
                                    type="text"
                                    value={editingNotebookName}
                                    onChange={(e) => setEditingNotebookName(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') saveEditNotebook(nb.id);
                                      if (e.key === 'Escape') cancelEditNotebook();
                                    }}
                                    autoFocus
                                    placeholder="Nome do caderno"
                                    className="w-full rounded-lg border border-primary bg-background/95 px-2.5 py-1 text-xs font-semibold text-white focus:outline-none"
                                  />
                                  <button
                                    onClick={() => saveEditNotebook(nb.id)}
                                    className="flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-emerald-500 transition shrink-0"
                                    title="Salvar"
                                  >
                                    <Check className="h-3 w-3" />
                                    <span>Salvar</span>
                                  </button>
                                  <button
                                    onClick={cancelEditNotebook}
                                    className="rounded-md bg-background-elevated px-2 py-1 text-[11px] text-slate-400 hover:text-white transition shrink-0"
                                    title="Cancelar"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <p className="text-xs font-semibold text-slate-100 truncate">{nb.name}</p>
                                    <button
                                      onClick={() => startEditNotebook(nb)}
                                      className="opacity-60 hover:opacity-100 text-slate-400 hover:text-primary-light transition p-0.5 shrink-0"
                                      title="Editar nome do caderno"
                                    >
                                      <Pencil className="h-3 w-3" />
                                    </button>
                                  </div>
                                  <p className="text-[11px] text-slate-400 truncate">{nb.topics}</p>
                                  {nb.questions_solved && nb.questions_solved > 0 ? (
                                    <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                                      <p className="text-[10px] text-slate-400">
                                        <span className="text-slate-200 font-semibold">{nb.questions_solved}</span> de {nb.questions_count} resolvidas ·{' '}
                                        <span className="text-emerald-400 font-semibold">{nb.questions_correct || 0} acertos</span>
                                      </p>
                                      {(nb.is_completed || nb.questions_solved >= nb.questions_count) && (
                                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                          Zerado
                                        </span>
                                      )}
                                    </div>
                                  ) : null}
                                </div>
                              )}
                            </div>

                            {/* Campo para Quantidade de Questões, Aproveitamento e Ações */}
                            <div className="flex items-center gap-2 self-end sm:self-center shrink-0 flex-wrap sm:flex-nowrap">
                              {/* RetentionBadge do Caderno com Círculo Colorido */}
                              <RetentionBadge
                                solved={nb.questions_solved || 0}
                                correct={nb.questions_correct || 0}
                                size="xs"
                                emptyLabel="0 resolv."
                              />

                              {/* Botão de Registrar Questões neste Caderno */}
                              <button
                                onClick={() => openQuestionsModal(subject.code, nb.id)}
                                className="flex items-center gap-1 rounded-lg border border-border/80 bg-background-elevated/80 px-2 py-1 text-[11px] font-semibold text-slate-300 hover:text-white hover:border-primary/50 transition shadow-sm"
                                title="Registrar questões e acertos deste caderno"
                              >
                                <CheckCircle2 className="h-3 w-3 text-primary-light" />
                                <span className="hidden sm:inline">Registrar</span>
                              </button>

                              <div className="flex items-center gap-1.5 bg-background/80 border border-border/80 rounded-lg px-2.5 py-1">
                                <span className="text-[11px] text-slate-400 font-medium">Qtd:</span>
                                <input
                                  type="number"
                                  min="1"
                                  max="2000"
                                  value={nb.questions_count}
                                  onChange={(e) =>
                                    updateNotebookQuestions(nb.id, Number(e.target.value))
                                  }
                                  className="w-14 bg-transparent text-right font-mono text-xs font-bold text-primary-light focus:outline-none"
                                />
                                <span className="text-[10px] text-slate-500">questões</span>
                              </div>

                              <button
                                onClick={() => {
                                  if (editingNotebookId === nb.id) {
                                    cancelEditNotebook();
                                  } else {
                                    startEditNotebook(nb);
                                  }
                                }}
                                className="rounded-lg p-1.5 text-slate-500 hover:text-slate-300 transition"
                                title="Editar nome do caderno"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>

                              <button
                                onClick={() => deleteCatalogNotebook(nb.id)}
                                className="rounded-lg p-1.5 text-slate-500 hover:text-rose-400 transition"
                                title="Excluir este caderno"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Rodapé Informativo */}
        <div className="pt-4 border-t border-border/60 flex items-center justify-between text-xs text-slate-400">
          <span>Os cadernos cadastrados aqui ficam automaticamente disponíveis nos Ciclos de Estudo.</span>
          <button
            onClick={() => {
              if (confirm('Deseja restaurar todas as matérias e os 201 cadernos originais do edital?')) {
                resetAllDefaults();
              }
            }}
            className="flex items-center gap-1 text-primary-light hover:underline"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Restaurar acervo padrão do edital</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MODAL: NOVA MATÉRIA NO ACERVO                            */}
      {/* ========================================================= */}
      {isAddSubjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl border border-border bg-background-card p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h3 className="text-base font-bold text-white">Cadastrar Nova Disciplina</h3>
              <button
                onClick={() => setIsAddSubjectModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSubject} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase">
                  Nome da Disciplina
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Direito Administrativo (DA)"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-white focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase">
                    Código / Sigla
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: DA"
                    value={subjectCode}
                    onChange={(e) => setSubjectCode(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-white focus:border-primary focus:outline-none uppercase"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase">
                    Área Temática
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Jurídico Administrativo"
                    value={subjectGroup}
                    onChange={(e) => setSubjectGroup(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-white focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase mb-1 block">
                  Cor de Identificação
                </label>
                <div className="flex items-center gap-2.5">
                  {['#8B5CF6', '#10B981', '#F43F5E', '#06B6D4', '#F59E0B', '#3B82F6', '#EC4899', '#14B8A6'].map(
                    (color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSubjectColor(color)}
                        className={`h-7 w-7 rounded-full border-2 transition ${
                          subjectColor === color ? 'border-white scale-110 shadow-lg' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    )
                  )}
                </div>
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
                  Salvar Matéria
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: NOVO CADERNO NO ACERVO                             */}
      {/* ========================================================= */}
      {isAddNotebookModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl border border-border bg-background-card p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h3 className="text-base font-bold text-white">Cadastrar Novo Caderno de Questões</h3>
              <button
                onClick={() => setIsAddNotebookModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNotebook} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase">
                  Vincular à Disciplina
                </label>
                <select
                  value={targetSubjectCodeForNotebook}
                  onChange={(e) => setTargetSubjectCodeForNotebook(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-white focus:border-primary focus:outline-none"
                >
                  {catalogSubjects.map((s) => (
                    <option key={s.code} value={s.code} className="bg-background-card">
                      {s.name} ({s.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase">
                  Nome do Caderno
                </label>
                <input
                  type="text"
                  required
                  placeholder={`Ex: ${targetSubjectCodeForNotebook} - CA... - Assunto Principal`}
                  value={notebookName}
                  onChange={(e) => setNotebookName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-white focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase">
                  Tópicos Abrangidos
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Teoria Geral, Questões Inéditas, Jurisprudência..."
                  value={notebookTopics}
                  onChange={(e) => setNotebookTopics(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-white focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase">
                  Quantidade de Questões
                </label>
                <input
                  type="number"
                  min="1"
                  max="2000"
                  required
                  value={notebookQuestions}
                  onChange={(e) => setNotebookQuestions(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-white focus:border-primary focus:outline-none font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setIsAddNotebookModalOpen(false)}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white shadow hover:bg-primary-hover active:scale-95"
                >
                  Salvar Caderno
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Registro Rápido de Questões */}
      <QuestionsModal
        isOpen={isQuestionsModalOpen}
        onClose={() => setIsQuestionsModalOpen(false)}
        selectedSubjectId={selectedSubjectIdForModal}
        selectedNotebookId={selectedNotebookIdForModal}
      />
    </main>
  );
}
