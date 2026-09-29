'use client';

import React, { useState, useMemo } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { QuestionsModal } from '@/components/modals/QuestionsModal';
import { INITIAL_NOTEBOOKS, NotebookItem } from '@/data/initialNotebooks';
import {
  BookOpen,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Search,
  FileText,
  ArrowUp,
  ArrowDown,
  X,
  PlusCircle,
  Pencil
} from 'lucide-react';

interface SubjectItem {
  id: string;
  code: string;
  name: string;
  group: string;
  color: string;
  blocks: number; // múltiplos de 15m
}

interface CycleData {
  id: string;
  cycle_number: number;
  name: string;
  description: string;
  subjects: SubjectItem[];
}

const INITIAL_CYCLES_CONFIG: CycleData[] = [
  {
    id: 'cycle-1',
    cycle_number: 1,
    name: 'Ciclo 1: Base Essencial de Cadernos',
    description: 'Resolução massiva de cadernos estruturantes (Língua Portuguesa, Constitucional, Penal e Raciocínio Lógico).',
    subjects: [
      { id: 's1', code: 'LP', name: 'Língua Portuguesa (LP)', group: 'Linguagem', color: '#8B5CF6', blocks: 4 },
      { id: 's2', code: 'DC', name: 'Direito Constitucional (DC)', group: 'Jurídico Constitucional', color: '#10B981', blocks: 4 },
      { id: 's3', code: 'DP', name: 'Direito Penal (DP)', group: 'Jurídico Substantivo', color: '#F43F5E', blocks: 4 },
      { id: 's4', code: 'RL', name: 'Raciocínio Lógico (RL)', group: 'Exatas / Lógica', color: '#06B6D4', blocks: 3 },
    ],
  },
  {
    id: 'cycle-2',
    cycle_number: 2,
    name: 'Ciclo 2: Cadernos Processuais & Militar',
    description: 'Cadernos de Processo Penal, Direito Penal Militar, Processo Penal Militar e Informática.',
    subjects: [
      { id: 's5', code: 'DPP', name: 'Direito Processual Penal (DPP)', group: 'Jurídico Processual', color: '#818CF8', blocks: 4 },
      { id: 's6', code: 'DPM', name: 'Direito Penal Militar (DPM)', group: 'Jurídico Militar', color: '#F59E0B', blocks: 3 },
      { id: 's7', code: 'DPPM', name: 'Direito Processual Penal Militar (DPPM)', group: 'Jurídico Processual Militar', color: '#EF4444', blocks: 3 },
      { id: 's8', code: 'IN', name: 'Informática (IN)', group: 'Exatas / Tecnologia', color: '#06B6D4', blocks: 3 },
    ],
  },
  {
    id: 'cycle-3',
    cycle_number: 3,
    name: 'Ciclo 3: Especializado & TI',
    description: 'Aprofundamento em tópicos específicos e reta final.',
    subjects: [],
  },
];

export default function ConfigurarCiclosPage() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isQuestionsModalOpen, setIsQuestionsModalOpen] = useState(false);

  // Ciclos e seleção
  const [cycles, setCycles] = useState<CycleData[]>(INITIAL_CYCLES_CONFIG);
  const [activeCycleNumber, setActiveCycleNumber] = useState<number>(1);

  // Cadernos carregados
  const [notebooks, setNotebooks] = useState<NotebookItem[]>(INITIAL_NOTEBOOKS);

  // Controle de formulários e visibilidade
  const [openNotebookForms, setOpenNotebookForms] = useState<Record<string, boolean>>({});
  const [newNotebookInputs, setNewNotebookInputs] = useState<
    Record<string, { name: string; topics: string; questions_count: number }>
  >({});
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

  // Modal de Adicionar Matéria
  const [isAddSubjectModalOpen, setIsAddSubjectModalOpen] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectCode, setNewSubjectCode] = useState('');
  const [newSubjectGroup, setNewSubjectGroup] = useState('Jurídico');
  const [newSubjectColor, setNewSubjectColor] = useState('#8B5CF6');
  const [newSubjectBlocks, setNewSubjectBlocks] = useState(4);

  // Ciclo atualmente sendo configurado
  const currentCycle = useMemo(
    () => cycles.find((c) => c.cycle_number === activeCycleNumber) || cycles[0],
    [cycles, activeCycleNumber]
  );

  // Formata duração em horas e minutos baseado nos blocos de 15m
  const formatDuration = (blocks: number) => {
    const mins = blocks * 15;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h > 0 && m > 0) return `${h}h ${m}m`;
    if (h > 0) return `${h}h`;
    return `${m}m`;
  };

  // Ajusta a quantidade de blocos de estudo da matéria (+ ou -)
  const handleUpdateSubjectBlocks = (subjectId: string, delta: number) => {
    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== activeCycleNumber) return c;
        return {
          ...c,
          subjects: c.subjects.map((sub) => {
            if (sub.id !== subjectId) return sub;
            const newBlocks = Math.max(1, Math.min(24, sub.blocks + delta));
            return { ...sub, blocks: newBlocks };
          }),
        };
      })
    );
  };

  // Reordenação de matérias (Mover para cima)
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== activeCycleNumber) return c;
        const newSubjects = [...c.subjects];
        const temp = newSubjects[index - 1];
        newSubjects[index - 1] = newSubjects[index];
        newSubjects[index] = temp;
        return { ...c, subjects: newSubjects };
      })
    );
  };

  // Reordenação de matérias (Mover para baixo)
  const handleMoveDown = (index: number) => {
    if (index === currentCycle.subjects.length - 1) return;
    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== activeCycleNumber) return c;
        const newSubjects = [...c.subjects];
        const temp = newSubjects[index + 1];
        newSubjects[index + 1] = newSubjects[index];
        newSubjects[index] = temp;
        return { ...c, subjects: newSubjects };
      })
    );
  };

  // Excluir matéria do ciclo
  const handleDeleteSubject = (subjectId: string) => {
    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== activeCycleNumber) return c;
        return {
          ...c,
          subjects: c.subjects.filter((sub) => sub.id !== subjectId),
        };
      })
    );
  };

  // Salvar nova matéria no ciclo
  const handleSaveNewSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;

    const generatedCode =
      newSubjectCode.trim().toUpperCase() ||
      newSubjectName
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 4)
        .toUpperCase();

    const newSub: SubjectItem = {
      id: `sub-${Date.now()}`,
      code: generatedCode,
      name: newSubjectName.trim(),
      group: newSubjectGroup.trim() || 'Geral',
      color: newSubjectColor,
      blocks: newSubjectBlocks,
    };

    setCycles((prev) =>
      prev.map((c) => {
        if (c.cycle_number !== activeCycleNumber) return c;
        return {
          ...c,
          subjects: [...c.subjects, newSub],
        };
      })
    );

    // Reseta form
    setNewSubjectName('');
    setNewSubjectCode('');
    setNewSubjectBlocks(4);
    setIsAddSubjectModalOpen(false);
  };

  // Alterna expansão da matéria
  const toggleExpand = (code: string) => {
    setExpandedSubjects((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  // Alterna formulário de novo caderno na matéria
  const toggleNotebookForm = (code: string) => {
    setOpenNotebookForms((prev) => ({ ...prev, [code]: !prev[code] }));
    if (!newNotebookInputs[code]) {
      setNewNotebookInputs((prev) => ({
        ...prev,
        [code]: { name: '', topics: '', questions_count: 100 },
      }));
    }
  };

  // Atualiza quantidade de questões do caderno
  const handleUpdateQuestionsCount = (id: string, count: number) => {
    setNotebooks((prev) =>
      prev.map((nb) => (nb.id === id ? { ...nb, questions_count: Math.max(1, count) } : nb))
    );
  };

  // Excluir caderno
  const handleDeleteNotebook = (id: string) => {
    setNotebooks((prev) => prev.filter((nb) => nb.id !== id));
  };

  // Cadastra novo caderno
  const handleAddNotebook = (code: string, e: React.FormEvent) => {
    e.preventDefault();
    const form = newNotebookInputs[code];
    if (!form || !form.name.trim()) return;

    const subjectNotebooks = notebooks.filter((nb) => nb.subject_code === code);
    const nextOrder = subjectNotebooks.length + 1;

    const newNb: NotebookItem = {
      id: `nb-custom-${Date.now()}`,
      subject_code: code,
      name: form.name.trim(),
      topics: form.topics.trim() || 'Tópicos gerais',
      questions_count: Number(form.questions_count) || 100,
      display_order: nextOrder,
    };

    setNotebooks((prev) => [...prev, newNb]);

    setNewNotebookInputs((prev) => ({
      ...prev,
      [code]: { name: '', topics: '', questions_count: 100 },
    }));
    setOpenNotebookForms((prev) => ({ ...prev, [code]: false }));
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
        {/* BANNER DO TOPO: Gestão dos Ciclos de Estudos (Navegáveis) */}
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
                Configure os ciclos, a carga horária de cada matéria em blocos de 15 minutos e os
                respectivos cadernos de questões.
              </p>
            </div>

            <button
              onClick={() => {
                const nextNumber = cycles.length + 1;
                setCycles((prev) => [
                  ...prev,
                  {
                    id: `cycle-${nextNumber}`,
                    cycle_number: nextNumber,
                    name: `Ciclo ${nextNumber}: Novo Planejamento`,
                    description: 'Ciclo personalizado.',
                    subjects: [],
                  },
                ]);
              }}
              className="flex items-center gap-1.5 rounded-xl border border-border bg-background/60 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-border-hover hover:text-white shrink-0 self-start sm:self-center"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Criar Novo Ciclo</span>
            </button>
          </div>

          {/* Abas dos Ciclos (TODAS NAVEGÁVEIS para configuração) */}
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
        {/* ELEMENTO CENTRAL: DISCIPLINAS DO CICLO                     */}
        {/* ========================================================= */}
        <div className="rounded-2xl border border-border bg-background-card p-5 sm:p-6 shadow-xl">
          {/* Header do Elemento com o botão "+ Adicionar Matéria" */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
            <div>
              <h2 className="text-base font-bold uppercase tracking-wider text-slate-100">
                Disciplinas do Ciclo
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {currentCycle.name} · {currentCycle.subjects.length} matérias cadastradas
              </p>
            </div>

            {/* Botão Adicionar Matéria posicionado aqui */}
            <button
              onClick={() => setIsAddSubjectModalOpen(true)}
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
                <p>Nenhuma disciplina adicionada a este ciclo ainda.</p>
                <button
                  onClick={() => setIsAddSubjectModalOpen(true)}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Adicionar Primeira Matéria</span>
                </button>
              </div>
            ) : (
              currentCycle.subjects.map((subject, index) => {
                const subjectNotebooks = notebooks.filter(
                  (nb) => nb.subject_code === subject.code
                );

                const totalSubjectQuestions = subjectNotebooks.reduce(
                  (sum, nb) => sum + (nb.questions_count || 0),
                  0
                );

                const isExpanded = !!expandedSubjects[subject.code];
                const isFormOpen = !!openNotebookForms[subject.code];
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
                    key={subject.id}
                    className="rounded-2xl border border-border bg-background/60 p-4 sm:p-5 transition hover:border-border-hover"
                  >
                    {/* Linha Principal da Matéria */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      {/* Lado Esquerdo: Número de Ordem, Dot, Nome e Cadernos */}
                      <div className="flex items-start sm:items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-background-elevated text-xs font-bold text-slate-300 shrink-0">
                          {index + 1}
                        </span>

                        <span
                          className="h-3.5 w-3.5 rounded-full shrink-0 mt-1 sm:mt-0"
                          style={{ backgroundColor: subject.color }}
                        />

                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm sm:text-base font-bold text-white">
                              {subject.name}
                            </h3>
                            <span className="rounded-md border border-border bg-background-elevated px-2 py-0.5 text-[11px] font-medium text-slate-300">
                              {subject.group}
                            </span>
                          </div>

                          <p className="text-xs text-slate-400 mt-0.5">
                            {subjectNotebooks.length} Cadernos de Questões ({subject.code} - CA01 a CA
                            {String(subjectNotebooks.length).padStart(2, '0')}) ·{' '}
                            <span className="text-primary-light font-medium">
                              {totalSubjectQuestions.toLocaleString('pt-BR')} Questões
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Lado Direito: Stepper de Tempo (Blocos 15m), Setas de Ordem e Ações */}
                      <div className="flex items-center justify-between lg:justify-end gap-3 self-stretch lg:self-center border-t lg:border-t-0 border-border/50 pt-3 lg:pt-0">
                        {/* Seletor de Carga Horária em Blocos de 15 Minutos */}
                        <div className="flex items-center gap-3 bg-background/80 border border-border/80 rounded-xl px-3 py-1.5">
                          <div className="text-right">
                            <p className="font-mono text-xs font-bold text-primary-light">
                              {formatDuration(subject.blocks)}
                            </p>
                            <p className="text-[10px] text-slate-500 font-medium">
                              {subject.blocks} {subject.blocks === 1 ? 'bloco' : 'blocos'} (15m)
                            </p>
                          </div>

                          {/* Stepper [ - ] [ 4 ] [ + ] */}
                          <div className="flex items-center rounded-lg border border-border bg-background-elevated/80 p-0.5">
                            <button
                              onClick={() => handleUpdateSubjectBlocks(subject.id, -1)}
                              disabled={subject.blocks <= 1}
                              className="flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-background hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
                              title="Diminuir 15 minutos"
                            >
                              -
                            </button>
                            <span className="w-6 text-center font-mono text-xs font-bold text-white">
                              {subject.blocks}
                            </span>
                            <button
                              onClick={() => handleUpdateSubjectBlocks(subject.id, 1)}
                              disabled={subject.blocks >= 24}
                              className="flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-background hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
                              title="Aumentar 15 minutos"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* Setas de Reordenação da Fila [ ↑ ] [ ↓ ] */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleMoveUp(index)}
                            disabled={index === 0}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-background-elevated hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition"
                            title="Subir na fila"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleMoveDown(index)}
                            disabled={index === currentCycle.subjects.length - 1}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-background-elevated hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition"
                            title="Descer na fila"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Botão de Excluir Matéria */}
                        <button
                          onClick={() => handleDeleteSubject(subject.id)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-950/40 hover:text-rose-400 transition"
                          title="Excluir matéria deste ciclo"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>

                        {/* Alternar Expansão de Cadernos */}
                        <button
                          onClick={() => toggleExpand(subject.code)}
                          className="rounded-lg border border-border bg-background-elevated/70 p-1.5 text-slate-400 hover:text-white transition"
                          title={isExpanded ? 'Recolher cadernos' : 'Expandir cadernos'}
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* ========================================================= */}
                    {/* CADASTRO DE CADERNOS (Abaixo do texto da disciplina)      */}
                    {/* ========================================================= */}
                    {isExpanded && (
                      <div className="mt-4 border-t border-border/50 pt-4">
                        <div className="flex items-center justify-between gap-3 mb-3">
                          <div className="relative w-full max-w-xs">
                            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                            <input
                              type="text"
                              placeholder={`Buscar caderno em ${subject.code}...`}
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

                          <button
                            onClick={() => toggleNotebookForm(subject.code)}
                            className="flex items-center gap-1.5 rounded-lg border border-primary/50 bg-primary/20 px-3 py-1.5 text-xs font-semibold text-primary-light hover:bg-primary hover:text-white transition"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Cadastrar Caderno</span>
                          </button>
                        </div>

                        {/* Formulário de Novo Caderno */}
                        {isFormOpen && (
                          <form
                            onSubmit={(e) => handleAddNotebook(subject.code, e)}
                            className="mb-4 rounded-xl border border-primary/50 bg-[#17122A] p-4 shadow-lg animate-in fade-in duration-150"
                          >
                            <div className="flex items-center justify-between mb-3">
                              <span className="flex items-center gap-1.5 text-xs font-bold text-primary-light uppercase">
                                <FileText className="h-4 w-4" />
                                Cadastrar Caderno em {subject.name}
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleNotebookForm(subject.code)}
                                className="text-slate-400 hover:text-white"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div>
                                <label className="text-[11px] font-semibold text-slate-400 uppercase">
                                  Nome do Caderno
                                </label>
                                <input
                                  type="text"
                                  required
                                  placeholder={`Ex: ${subject.code} - CA${String(
                                    subjectNotebooks.length + 1
                                  ).padStart(2, '0')} - Tópico`}
                                  value={newNotebookInputs[subject.code]?.name || ''}
                                  onChange={(e) =>
                                    setNewNotebookInputs((prev) => ({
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

                              <div>
                                <label className="text-[11px] font-semibold text-slate-400 uppercase">
                                  Tópicos Abrangidos
                                </label>
                                <input
                                  type="text"
                                  required
                                  placeholder="Ex: Teoria, Jurisprudência, Exercícios..."
                                  value={newNotebookInputs[subject.code]?.topics || ''}
                                  onChange={(e) =>
                                    setNewNotebookInputs((prev) => ({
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

                              <div>
                                <label className="text-[11px] font-semibold text-slate-400 uppercase">
                                  Quantidade de Questões
                                </label>
                                <div className="mt-1 flex items-center gap-2">
                                  <input
                                    type="number"
                                    min="1"
                                    max="1000"
                                    required
                                    value={newNotebookInputs[subject.code]?.questions_count || 100}
                                    onChange={(e) =>
                                      setNewNotebookInputs((prev) => ({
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

                        {/* Lista de Cadernos da Disciplina */}
                        <div className="max-h-80 overflow-y-auto pr-1 space-y-2">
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
                                    <p className="text-xs font-semibold text-slate-100">
                                      {nb.name}
                                    </p>
                                    <p className="text-[11px] text-slate-400">
                                      {nb.topics}
                                    </p>
                                  </div>
                                </div>

                                {/* Campo interativo para Quantidade de Questões */}
                                <div className="flex items-center gap-2.5 self-end sm:self-center">
                                  <div className="flex items-center gap-1.5 bg-background/80 border border-border/80 rounded-lg px-2.5 py-1">
                                    <span className="text-[11px] text-slate-400 font-medium">
                                      Qtd:
                                    </span>
                                    <input
                                      type="number"
                                      min="1"
                                      max="1000"
                                      value={nb.questions_count}
                                      onChange={(e) =>
                                        handleUpdateQuestionsCount(
                                          nb.id,
                                          Number(e.target.value)
                                        )
                                      }
                                      className="w-14 bg-transparent text-right font-mono text-xs font-bold text-primary-light focus:outline-none focus:ring-0"
                                    />
                                    <span className="text-[10px] text-slate-500">questões</span>
                                  </div>

                                  <button
                                    onClick={() => handleDeleteNotebook(nb.id)}
                                    className="rounded-lg p-1.5 text-slate-500 hover:text-rose-400 transition"
                                    title="Excluir caderno"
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
              })
            )}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MODAL: ADICIONAR MATÉRIA                                  */}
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

            <form onSubmit={handleSaveNewSubject} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase">
                  Nome da Disciplina
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Direito Administrativo (DA)"
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background/80 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none"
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
                    value={newSubjectCode}
                    onChange={(e) => setNewSubjectCode(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background/80 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none uppercase"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase">
                    Área Temática
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Jurídico Administrativo"
                    value={newSubjectGroup}
                    onChange={(e) => setNewSubjectGroup(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background/80 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Seletor de Carga Horária Inicial (Blocos de 15m) */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-400 uppercase">
                    Carga Horária Inicial:
                  </span>
                  <span className="font-bold text-primary-light">
                    {formatDuration(newSubjectBlocks)} ({newSubjectBlocks} blocos de 15m)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {[2, 3, 4, 6, 8].map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setNewSubjectBlocks(b)}
                      className={`flex-1 rounded-lg border py-1.5 text-xs font-bold transition ${
                        newSubjectBlocks === b
                          ? 'border-primary bg-primary/20 text-primary-light'
                          : 'border-border bg-background/50 text-slate-400 hover:text-white'
                      }`}
                    >
                      {formatDuration(b)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Seletor de Cor */}
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase mb-1 block">
                  Cor de Identificação
                </label>
                <div className="flex items-center gap-2.5">
                  {['#8B5CF6', '#10B981', '#F43F5E', '#06B6D4', '#F59E0B', '#3B82F6', '#EC4899'].map(
                    (color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setNewSubjectColor(color)}
                        className={`h-7 w-7 rounded-full border-2 transition ${
                          newSubjectColor === color
                            ? 'border-white scale-110 shadow-lg'
                            : 'border-transparent hover:scale-105'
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
                  className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white shadow-md shadow-primary/30 hover:bg-primary-hover active:scale-95"
                >
                  Adicionar Matéria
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
        subjects={[]}
        onSave={() => {}}
      />
    </main>
  );
}
