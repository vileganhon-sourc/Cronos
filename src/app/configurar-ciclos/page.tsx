'use client';

import React, { useState, useMemo } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { QuestionsModal } from '@/components/modals/QuestionsModal';
import { INITIAL_NOTEBOOKS, NotebookItem } from '@/data/initialNotebooks';
import {
  BookOpen,
  Plus,
  Trash2,
  Lock,
  Unlock,
  ChevronDown,
  ChevronUp,
  Search,
  CheckCircle2,
  Sparkles,
  HelpCircle,
  FileText
} from 'lucide-react';

interface SubjectConfig {
  code: string;
  name: string;
  group: string;
  color: string;
  order: number;
}

const CYCLE_1_SUBJECTS: SubjectConfig[] = [
  {
    code: 'LP',
    name: 'Língua Portuguesa (LP)',
    group: 'Linguagem',
    color: '#8B5CF6',
    order: 1,
  },
  {
    code: 'DC',
    name: 'Direito Constitucional (DC)',
    group: 'Jurídico Constitucional',
    color: '#10B981',
    order: 2,
  },
  {
    code: 'DP',
    name: 'Direito Penal (DP)',
    group: 'Jurídico Substantivo',
    color: '#F43F5E',
    order: 3,
  },
  {
    code: 'RL',
    name: 'Raciocínio Lógico (RL)',
    group: 'Exatas / Lógica',
    color: '#06B6D4',
    order: 4,
  },
];

export default function ConfigurarCiclosPage() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isQuestionsModalOpen, setIsQuestionsModalOpen] = useState(false);

  // Estado dos Cadernos Carregados
  const [notebooks, setNotebooks] = useState<NotebookItem[]>(INITIAL_NOTEBOOKS);

  // Estados dos formulários de cadastro por disciplina
  const [openForms, setOpenForms] = useState<Record<string, boolean>>({});
  const [newNotebookForms, setNewNotebookForms] = useState<
    Record<string, { name: string; topics: string; questions_count: number }>
  >({});

  // Estados de expansão/recolhimento das listas
  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({
    LP: true,
    DC: true,
    DP: true,
    RL: true,
  });

  // Busca por disciplina
  const [searchQueries, setSearchQueries] = useState<Record<string, string>>({});

  // Alterna expansão
  const toggleExpand = (code: string) => {
    setExpandedSubjects((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  // Alterna exibição do formulário de novo caderno
  const toggleForm = (code: string) => {
    setOpenForms((prev) => ({ ...prev, [code]: !prev[code] }));
    if (!newNotebookForms[code]) {
      setNewNotebookForms((prev) => ({
        ...prev,
        [code]: { name: '', topics: '', questions_count: 100 },
      }));
    }
  };

  // Atualiza quantidade de questões de um caderno
  const handleUpdateQuestionsCount = (id: string, count: number) => {
    setNotebooks((prev) =>
      prev.map((nb) => (nb.id === id ? { ...nb, questions_count: Math.max(1, count) } : nb))
    );
  };

  // Exclui caderno
  const handleDeleteNotebook = (id: string) => {
    setNotebooks((prev) => prev.filter((nb) => nb.id !== id));
  };

  // Cadastra novo caderno na disciplina
  const handleAddNotebook = (code: string, e: React.FormEvent) => {
    e.preventDefault();
    const form = newNotebookForms[code];
    if (!form || !form.name.trim()) return;

    const nextOrder =
      notebooks.filter((nb) => nb.subject_code === code).length + 1;

    const newNb: NotebookItem = {
      id: `nb-custom-${Date.now()}`,
      subject_code: code,
      name: form.name.trim(),
      topics: form.topics.trim() || 'Tópicos gerais',
      questions_count: Number(form.questions_count) || 100,
      display_order: nextOrder,
    };

    setNotebooks((prev) => [...prev, newNb]);

    // Limpa formulário
    setNewNotebookForms((prev) => ({
      ...prev,
      [code]: { name: '', topics: '', questions_count: 100 },
    }));
    setOpenForms((prev) => ({ ...prev, [code]: false }));
  };

  // Totais do Ciclo 1
  const cycle1Notebooks = useMemo(
    () => notebooks.filter((nb) => ['LP', 'DC', 'DP', 'RL'].includes(nb.subject_code)),
    [notebooks]
  );

  const totalQuestionsCiclo1 = useMemo(
    () => cycle1Notebooks.reduce((sum, nb) => sum + (nb.questions_count || 0), 0),
    [cycle1Notebooks]
  );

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
        {/* BANNER DO TOPO: Gestão dos Ciclos de Estudos (3 Ciclos)    */}
        {/* ========================================================= */}
        <div className="rounded-2xl border border-border bg-background-card p-5 sm:p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary-light" />
                <h1 className="text-base sm:text-lg font-bold text-white tracking-wide">
                  Gestão dos Ciclos de Estudos (3 Ciclos)
                </h1>
              </div>
              <p className="mt-1 text-xs text-slate-400 max-w-xl">
                Cada ciclo possui seu próprio conjunto de matérias. O próximo ciclo só é liberado
                na tela principal quando 100% de todos os blocos do ciclo atual forem cumpridos.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button className="flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-primary/30 transition hover:bg-primary-hover active:scale-95">
                <Plus className="h-4 w-4" />
                <span>Adicionar Matéria ao Ciclo 1</span>
              </button>
              <button className="flex items-center gap-1.5 rounded-xl border border-border bg-background/60 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-border-hover hover:text-white">
                <span>Criar Novo Ciclo</span>
              </button>
            </div>
          </div>

          {/* Abas dos Ciclos */}
          <div className="mt-5 flex items-center gap-2 border-t border-border/60 pt-4">
            <button className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-md shadow-primary/30">
              <span>Ciclo 1: Na Tela</span>
            </button>
            <button
              disabled
              className="flex items-center gap-1.5 rounded-xl border border-border/80 bg-background/40 px-4 py-2 text-xs font-medium text-slate-500 cursor-not-allowed"
            >
              <Lock className="h-3.5 w-3.5 text-amber-500/70" />
              <span>Ciclo 2: Processuais & Militar</span>
            </button>
            <button
              disabled
              className="flex items-center gap-1.5 rounded-xl border border-border/80 bg-background/40 px-4 py-2 text-xs font-medium text-slate-500 cursor-not-allowed"
            >
              <Lock className="h-3.5 w-3.5 text-amber-500/70" />
              <span>Ciclo 3: Especializado & TI</span>
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* CARD DO CICLO 1: Informações e Metas                      */}
        {/* ========================================================= */}
        <div className="rounded-2xl border border-border bg-background-elevated/40 p-5 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">
                  Ciclo 1: Base Essencial de Cadernos
                </h2>
                <span className="flex items-center gap-1 rounded-full border border-primary/40 bg-primary/20 px-2.5 py-0.5 text-[10px] font-bold text-primary-light">
                  <Unlock className="h-3 w-3" />
                  Desbloqueado
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Resolução massiva de cadernos estruturantes (Língua Portuguesa, Constitucional,
                Penal e Raciocínio Lógico).
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-xl bg-purple-950/80 border border-primary/50 px-3 py-1.5 text-xs font-semibold text-primary-light">
                <CheckCircle2 className="h-3.5 w-3.5 text-primary-light" />
                Ciclo Ativo na Tela Principal
              </span>
            </div>
          </div>

          {/* Mini Estatísticas do Ciclo 1 */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 border-t border-border/60 pt-3">
            <div className="rounded-xl border border-border/70 bg-background/50 p-2.5">
              <p className="text-[11px] text-slate-400 font-medium">Cadernos Cadastrados</p>
              <p className="text-sm font-bold text-white mt-0.5">
                {cycle1Notebooks.length} Cadernos
              </p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/50 p-2.5">
              <p className="text-[11px] text-slate-400 font-medium">Questões na Base</p>
              <p className="text-sm font-bold text-primary-light mt-0.5">
                {totalQuestionsCiclo1.toLocaleString('pt-BR')} Questões
              </p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/50 p-2.5 col-span-2 sm:col-span-1">
              <p className="text-[11px] text-slate-400 font-medium">Carga Estimada</p>
              <p className="text-sm font-bold text-slate-200 mt-0.5">
                3h 45m (15 blocos de 15m)
              </p>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* ELEMENTO CENTRAL: DISCIPLINAS E CADERNOS DO CICLO 1        */}
        {/* ========================================================= */}
        <div className="rounded-2xl border border-border bg-background-card p-5 sm:p-6 shadow-xl">
          <div className="border-b border-border/60 pb-3">
            <h2 className="text-sm sm:text-base font-bold uppercase tracking-wider text-slate-100">
              DISCIPLINAS DO CICLO 1: BASE ESSENCIAL DE CADERNOS (4 MATÉRIAS)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Disciplinas e seus respectivos cadernos de questões vinculados à rotação contínua.
            </p>
          </div>

          <div className="mt-5 space-y-6">
            {CYCLE_1_SUBJECTS.map((subject) => {
              const subjectNotebooks = notebooks.filter(
                (nb) => nb.subject_code === subject.code
              );

              const totalSubjectQuestions = subjectNotebooks.reduce(
                (sum, nb) => sum + (nb.questions_count || 0),
                0
              );

              const isExpanded = !!expandedSubjects[subject.code];
              const isFormOpen = !!openForms[subject.code];
              const query = (searchQueries[subject.code] || '').toLowerCase();

              const displayedNotebooks = subjectNotebooks.filter((nb) => {
                if (!query) return true;
                return (
                  nb.name.toLowerCase().includes(query) ||
                  nb.topics.toLowerCase().includes(query)
                );
              });

              return (
                <div
                  key={subject.code}
                  className="rounded-2xl border border-border bg-background/60 p-4 sm:p-5 transition hover:border-border-hover"
                >
                  {/* Cabeçalho da Disciplina */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start sm:items-center gap-3">
                      <span
                        className="mt-1 sm:mt-0 h-4 w-4 rounded-full shrink-0 shadow-[0_0_8px_rgba(139,92,246,0.4)]"
                        style={{ backgroundColor: subject.color }}
                      />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-bold text-white">
                            {subject.name}
                          </h3>
                          <span className="rounded-md border border-border bg-background-elevated px-2 py-0.5 text-[11px] font-medium text-slate-300">
                            {subject.group}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          <strong className="text-slate-200">
                            {subjectNotebooks.length} Cadernos de Questões
                          </strong>{' '}
                          ({subject.code} - CA01 a CA
                          {String(subjectNotebooks.length).padStart(2, '0')}) ·{' '}
                          <span className="text-primary-light font-medium">
                            {totalSubjectQuestions.toLocaleString('pt-BR')} Questões
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Ações da Disciplina */}
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => toggleForm(subject.code)}
                        className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                          isFormOpen
                            ? 'border-primary bg-primary text-white'
                            : 'border-border bg-background-elevated/70 text-slate-200 hover:border-border-hover hover:text-white'
                        }`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Cadastrar Caderno</span>
                      </button>

                      <button
                        onClick={() => toggleExpand(subject.code)}
                        className="flex items-center gap-1 rounded-xl border border-border bg-background-elevated/70 px-2.5 py-1.5 text-xs font-medium text-slate-400 hover:text-white transition"
                        title={isExpanded ? 'Recolher cadernos' : 'Expandir cadernos'}
                      >
                        {isExpanded ? (
                          <>
                            <span className="hidden sm:inline">Recolher</span>
                            <ChevronUp className="h-4 w-4" />
                          </>
                        ) : (
                          <>
                            <span className="hidden sm:inline">Ver Cadernos</span>
                            <ChevronDown className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* FORMULÁRIO DE CADASTRO DO CADERNO (Abaixo do texto da disciplina) */}
                  {isFormOpen && (
                    <form
                      onSubmit={(e) => handleAddNotebook(subject.code, e)}
                      className="mt-4 rounded-xl border border-primary/50 bg-[#17122A] p-4 shadow-lg animate-in fade-in duration-150"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold text-primary-light uppercase tracking-wider mb-3">
                        <FileText className="h-4 w-4" />
                        <span>Cadastrar Novo Caderno em {subject.name}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {/* Nome do Caderno */}
                        <div className="sm:col-span-1">
                          <label className="text-[11px] font-semibold text-slate-400 uppercase">
                            Nome do Caderno
                          </label>
                          <input
                            type="text"
                            required
                            placeholder={`Ex: ${subject.code} - CA${String(
                              subjectNotebooks.length + 1
                            ).padStart(2, '0')} - Revisão`}
                            value={newNotebookForms[subject.code]?.name || ''}
                            onChange={(e) =>
                              setNewNotebookForms((prev) => ({
                                ...prev,
                                [subject.code]: {
                                  ...prev[subject.code],
                                  name: e.target.value,
                                },
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-primary focus:outline-none"
                          />
                        </div>

                        {/* Tópicos Abrangidos */}
                        <div className="sm:col-span-1">
                          <label className="text-[11px] font-semibold text-slate-400 uppercase">
                            Tópicos Abrangidos
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Ex: Teoria Geral, Questões Inéditas..."
                            value={newNotebookForms[subject.code]?.topics || ''}
                            onChange={(e) =>
                              setNewNotebookForms((prev) => ({
                                ...prev,
                                [subject.code]: {
                                  ...prev[subject.code],
                                  topics: e.target.value,
                                },
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-primary focus:outline-none"
                          />
                        </div>

                        {/* Campo para Quantidade de Questões */}
                        <div className="sm:col-span-1">
                          <label className="text-[11px] font-semibold text-slate-400 uppercase">
                            Quantidade de Questões
                          </label>
                          <div className="mt-1 flex items-center gap-2">
                            <input
                              type="number"
                              min="1"
                              max="1000"
                              required
                              value={newNotebookForms[subject.code]?.questions_count || 100}
                              onChange={(e) =>
                                setNewNotebookForms((prev) => ({
                                  ...prev,
                                  [subject.code]: {
                                    ...prev[subject.code],
                                    questions_count: Number(e.target.value),
                                  },
                                }))
                              }
                              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-white focus:border-primary focus:outline-none font-mono"
                            />
                            <button
                              type="submit"
                              className="shrink-0 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white shadow hover:bg-primary-hover active:scale-95"
                            >
                              Salvar
                            </button>
                          </div>
                        </div>
                      </div>
                    </form>
                  )}

                  {/* LISTA DE CADERNOS DA DISCIPLINA */}
                  {isExpanded && (
                    <div className="mt-4 border-t border-border/50 pt-3">
                      {/* Busca rápida nos cadernos da disciplina */}
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <div className="relative w-full max-w-xs">
                          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                          <input
                            type="text"
                            placeholder="Buscar caderno ou tópico..."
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
                        <span className="text-[11px] text-slate-500 font-medium">
                          {displayedNotebooks.length} de {subjectNotebooks.length} cadernos
                        </span>
                      </div>

                      {/* Lista de Cadernos com campo de quantidade de questões */}
                      <div className="max-h-96 overflow-y-auto pr-1 space-y-2">
                        {displayedNotebooks.map((notebook) => (
                          <div
                            key={notebook.id}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-border/70 bg-background/40 p-3 hover:border-border-hover transition"
                          >
                            <div className="flex items-start gap-2.5">
                              <span className="mt-0.5 rounded-md border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-primary-light shrink-0">
                                CA
                                {String(notebook.display_order).padStart(2, '0')}
                              </span>
                              <div>
                                <p className="text-xs font-semibold text-slate-100">
                                  {notebook.name}
                                </p>
                                <p className="text-[11px] text-slate-400">
                                  {notebook.topics}
                                </p>
                              </div>
                            </div>

                            {/* Campo para Quantidade de Questões + Ação */}
                            <div className="flex items-center gap-2.5 self-end sm:self-center">
                              <div className="flex items-center gap-1.5 bg-background/80 border border-border/80 rounded-lg px-2.5 py-1">
                                <span className="text-[11px] text-slate-400 font-medium">
                                  Qtd:
                                </span>
                                <input
                                  type="number"
                                  min="1"
                                  max="1000"
                                  value={notebook.questions_count}
                                  onChange={(e) =>
                                    handleUpdateQuestionsCount(
                                      notebook.id,
                                      Number(e.target.value)
                                    )
                                  }
                                  className="w-14 bg-transparent text-right font-mono text-xs font-bold text-primary-light focus:outline-none focus:ring-0"
                                />
                                <span className="text-[10px] text-slate-500">questões</span>
                              </div>

                              <button
                                onClick={() => handleDeleteNotebook(notebook.id)}
                                className="rounded-lg p-1.5 text-slate-500 hover:text-rose-400 transition"
                                title="Excluir caderno"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-border/60 flex items-center justify-between text-xs text-slate-400">
            <span>Metodologia: Estudo contínuo baseado na resolução massiva de cadernos.</span>
            <button
              onClick={() => setNotebooks(INITIAL_NOTEBOOKS)}
              className="text-primary-light hover:underline"
            >
              Restaurar cadernos padrão do edital
            </button>
          </div>
        </div>
      </div>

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
