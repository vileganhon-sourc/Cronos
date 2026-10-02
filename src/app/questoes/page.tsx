'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useStudyContext, QuestionRecord, resolveSubjectCode } from '@/context/StudyContext';
import { RetentionBadge } from '@/components/ui/RetentionBadge';
import {
  CheckCircle2,
  BookOpen,
  Calendar,
  Pencil,
  Trash2,
  Search,
  Filter,
  TrendingUp,
  FileText,
  RotateCcw,
  Sparkles,
  HelpCircle,
  X,
} from 'lucide-react';

function QuestoesContent() {
  const searchParams = useSearchParams();
  const initialSubjectParam = searchParams.get('subject') || '';
  const initialNotebookParam = searchParams.get('notebook') || '';

  const {
    catalogSubjects,
    catalogNotebooks,
    cycles,
    activeStudyCycleNumber,
    activeCycleSubjects,
    questionRecords,
    addQuestionRecord,
    updateQuestionRecord,
    deleteQuestionRecord,
    soundEnabled,
    toggleSound,
  } = useStudyContext();

  // Estados do formulário
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [subjectId, setSubjectId] = useState<string>('');
  const [notebookId, setNotebookId] = useState<string>('');
  const [solved, setSolved] = useState<string>('');
  const [correct, setCorrect] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [formFeedback, setFormFeedback] = useState<string | null>(null);

  // Estados do filtro da lista de histórico
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');

  // Matérias iniciadas (com minutos estudados no ciclo, questões resolvidas ou histórico de questões)
  const initiatedSubjects = useMemo(() => {
    return catalogSubjects.filter((sub) => {
      const code = sub.code.toUpperCase();
      // 1. Minutos estudados em qualquer matéria nos ciclos
      const hasStudied = cycles.some((c) =>
        c.subjects.some(
          (s) =>
            (s.code || resolveSubjectCode(s.name)).toUpperCase() === code &&
            (s.studied_minutes || 0) > 0
        )
      );
      if (hasStudied) return true;

      // 2. Histórico de questões registradas
      const hasQuestions = questionRecords.some(
        (r) => r.subject_code?.toUpperCase() === code && (r.solved || 0) > 0
      );
      if (hasQuestions) return true;

      // 3. Cadernos da matéria com questões resolvidas
      const hasNbQuestions = catalogNotebooks.some(
        (nb) => nb.subject_code?.toUpperCase() === code && (nb.questions_solved || 0) > 0
      );
      if (hasNbQuestions) return true;

      // 4. Se estiver em modo de edição e este for o registro editado
      if (editingRecordId) {
        const editingRec = questionRecords.find((r) => r.id === editingRecordId);
        if (editingRec && editingRec.subject_code?.toUpperCase() === code) return true;
      }

      return false;
    });
  }, [catalogSubjects, cycles, questionRecords, catalogNotebooks, editingRecordId]);

  // Lista de matérias para seleção no formulário (apenas iniciadas)
  const selectableSubjects = useMemo(() => {
    if (initiatedSubjects.length > 0) return initiatedSubjects;
    // Fallback: se nenhuma matéria tiver sido iniciada ainda, oferece matérias do ciclo ativo
    const activeCodes = new Set(
      activeCycleSubjects.map((s) => (s.code || resolveSubjectCode(s.name)).toUpperCase())
    );
    const fromActive = catalogSubjects.filter((s) => activeCodes.has(s.code.toUpperCase()));
    return fromActive.length > 0 ? fromActive : catalogSubjects;
  }, [initiatedSubjects, activeCycleSubjects, catalogSubjects]);

  // Inicializa matéria padrão com a primeira matéria iniciada
  useEffect(() => {
    if (selectableSubjects.length > 0) {
      const exists = selectableSubjects.some(
        (s) => s.code.toUpperCase() === subjectId.toUpperCase()
      );
      if (!subjectId || !exists) {
        if (initialSubjectParam) {
          const match = selectableSubjects.find(
            (s) => s.code.toUpperCase() === initialSubjectParam.toUpperCase()
          );
          if (match) setSubjectId(match.code);
          else setSubjectId(selectableSubjects[0].code);
        } else {
          setSubjectId(selectableSubjects[0].code);
        }
      }
    }
  }, [selectableSubjects, initialSubjectParam, subjectId]);

  // Inicializa caderno se vier por query param
  useEffect(() => {
    if (initialNotebookParam && !notebookId) {
      setNotebookId(initialNotebookParam);
    }
  }, [initialNotebookParam, notebookId]);

  // Cadernos iniciados da matéria atualmente selecionada no formulário
  const relevantNotebooks = useMemo(() => {
    if (!subjectId) return [];
    const sCode = subjectId.toUpperCase();

    // Códigos de cadernos atribuídos a blocos da matéria em qualquer ciclo (ex: CA01, CA05, etc.)
    const assignedCodes = new Set<string>();
    cycles.forEach((c) => {
      c.subjects.forEach((s) => {
        const code = (s.code || resolveSubjectCode(s.name)).toUpperCase();
        if (code === sCode && s.assigned_notebooks) {
          s.assigned_notebooks.forEach((ac) => {
            if (ac) assignedCodes.add(ac.toUpperCase());
          });
        }
      });
    });

    const editingRec = editingRecordId
      ? questionRecords.find((r) => r.id === editingRecordId)
      : null;

    return catalogNotebooks
      .filter((nb) => {
        if (nb.subject_code.toUpperCase() !== sCode) return false;

        // 1. Possui questões resolvidas
        if ((nb.questions_solved || 0) > 0) return true;

        // 2. Presente em algum registro histórico de questões
        const hasHistory = questionRecords.some(
          (r) => r.notebook_id === nb.id || (r.notebook_name && r.notebook_name.includes(nb.name))
        );
        if (hasHistory) return true;

        // 3. Foi atribuído a algum bloco da matéria no ciclo
        const match = nb.name.match(/\b(CA\d+)\b/i);
        const caCode = match ? match[1].toUpperCase() : `CA${String(nb.display_order).padStart(2, '0')}`;
        if (assignedCodes.has(caCode)) return true;

        // 4. Caderno do registro sendo editado
        if (editingRec && (editingRec.notebook_id === nb.id || editingRec.notebook_name === nb.name)) {
          return true;
        }

        return false;
      })
      .sort((a, b) => a.display_order - b.display_order);
  }, [catalogNotebooks, subjectId, cycles, questionRecords, editingRecordId]);

  // Matéria selecionada
  const selectedSubject = useMemo(() => {
    return catalogSubjects.find((s) => s.code.toUpperCase() === subjectId.toUpperCase());
  }, [catalogSubjects, subjectId]);

  // Aproveitamento calculado em tempo real para o formulário
  const formAccuracy = useMemo(() => {
    const s = Number(solved);
    const c = Number(correct);
    if (!s || s <= 0 || isNaN(s) || isNaN(c)) return null;
    return Math.round((Math.min(s, Math.max(0, c)) / s) * 100);
  }, [solved, correct]);

  // Métricas agregadas do histórico
  const historyMetrics = useMemo(() => {
    const totalSolved = questionRecords.reduce((sum, r) => sum + r.solved, 0);
    const totalCorrect = questionRecords.reduce((sum, r) => sum + r.correct, 0);
    const accuracy = totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : 0;
    return {
      totalRecords: questionRecords.length,
      totalSolved,
      totalCorrect,
      accuracy,
    };
  }, [questionRecords]);

  // Filtragem dos registros históricos
  const filteredRecords = useMemo(() => {
    return questionRecords.filter((rec) => {
      const matchSubject = subjectFilter === 'all' || rec.subject_code.toUpperCase() === subjectFilter.toUpperCase();
      const matchSearch =
        !searchFilter ||
        rec.subject_name.toLowerCase().includes(searchFilter.toLowerCase()) ||
        (rec.notebook_name && rec.notebook_name.toLowerCase().includes(searchFilter.toLowerCase())) ||
        (rec.notes && rec.notes.toLowerCase().includes(searchFilter.toLowerCase()));
      return matchSubject && matchSearch;
    });
  }, [questionRecords, subjectFilter, searchFilter]);

  // Submissão do Formulário (Criação ou Edição)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sNum = Number(solved);
    const cNum = Number(correct);

    if (!subjectId || isNaN(sNum) || sNum <= 0 || isNaN(cNum) || cNum < 0) {
      setFormFeedback('Preencha a quantidade de resoluções e acertos válidos.');
      return;
    }

    if (cNum > sNum) {
      setFormFeedback('O número de acertos não pode ser maior que o de questões resolvidas.');
      return;
    }

    const sub = catalogSubjects.find((s) => s.code.toUpperCase() === subjectId.toUpperCase());
    const nb = catalogNotebooks.find((n) => n.id === notebookId);

    // Encontra ID da matéria no ciclo atual (ou primeiro correspondente)
    const cycleSub = activeCycleSubjects.find(
      (s) => s.code?.toUpperCase() === subjectId.toUpperCase()
    );
    const subCycleId = cycleSub ? cycleSub.id : `cs-${subjectId}`;

    if (editingRecordId) {
      // Modo Edição
      updateQuestionRecord(editingRecordId, {
        subject_id: subCycleId,
        subject_code: subjectId,
        subject_name: sub ? sub.name : subjectId,
        notebook_id: notebookId || undefined,
        notebook_name: nb ? nb.name : undefined,
        solved: sNum,
        correct: cNum,
        notes: notes.trim() || undefined,
      });
      setFormFeedback('Registro de questões atualizado com sucesso!');
      setEditingRecordId(null);
    } else {
      // Modo Criação
      addQuestionRecord({
        cycle_number: activeStudyCycleNumber,
        subject_id: subCycleId,
        subject_code: subjectId,
        subject_name: sub ? sub.name : subjectId,
        notebook_id: notebookId || undefined,
        notebook_name: nb ? nb.name : undefined,
        solved: sNum,
        correct: cNum,
        notes: notes.trim() || undefined,
      });
      setFormFeedback('Novas questões registradas com sucesso!');
    }

    // Limpa campos numéricos e notas
    setSolved('');
    setCorrect('');
    setNotes('');

    // Remove feedback após 3 segundos
    setTimeout(() => setFormFeedback(null), 3000);
  };

  // Carrega registro para edição
  const handleStartEdit = (record: QuestionRecord) => {
    setEditingRecordId(record.id);
    setSubjectId(record.subject_code);
    setNotebookId(record.notebook_id || '');
    setSolved(String(record.solved));
    setCorrect(String(record.correct));
    setNotes(record.notes || '');
    setFormFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cancela edição
  const handleCancelEdit = () => {
    setEditingRecordId(null);
    setSolved('');
    setCorrect('');
    setNotes('');
    setFormFeedback(null);
  };

  // Exclusão de registro com confirmação
  const handleDelete = (record: QuestionRecord) => {
    if (
      confirm(
        `Deseja realmente excluir este registro de ${record.solved} questões de ${record.subject_name}? Os totais do acervo serão recalculados automaticamente.`
      )
    ) {
      deleteQuestionRecord(record.id);
    }
  };

  return (
    <main className="min-h-screen bg-background pb-28 sm:pb-20">
      <Navbar
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />

      <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6 space-y-6">
        {/* ========================================================= */}
        {/* CABEÇALHO DA TELA                                         */}
        {/* ========================================================= */}
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
              Registrar questões
              <CheckCircle2 className="h-6 w-6 text-emerald-400 inline-block" />
            </h1>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Cadastre novas resoluções de questões, gerencie o histórico e edite registros anteriores.
          </p>
        </div>

        {/* ========================================================= */}
        {/* MINI-CARDS DE RESUMO DO HISTÓRICO                         */}
        {/* ========================================================= */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5">
          <div className="rounded-xl border border-border/80 bg-background-card p-3.5 flex flex-col justify-between shadow-sm">
            <span className="text-xs text-slate-400 font-semibold">Total resolvidas</span>
            <p className="text-lg sm:text-xl font-extrabold text-white mt-1">
              {historyMetrics.totalSolved.toLocaleString('pt-BR')}
            </p>
          </div>

          <div className="rounded-xl border border-border/80 bg-background-card p-3.5 flex flex-col justify-between shadow-sm">
            <span className="text-xs text-slate-400 font-semibold">Total de acertos</span>
            <p className="text-lg sm:text-xl font-extrabold text-emerald-400 mt-1">
              {historyMetrics.totalCorrect.toLocaleString('pt-BR')}
            </p>
          </div>

          <div className="rounded-xl border border-border/80 bg-background-card p-3.5 flex flex-col justify-between shadow-sm">
            <span className="text-xs text-slate-400 font-semibold">Retenção média</span>
            {historyMetrics.totalSolved > 0 ? (
              <p
                className={`text-lg sm:text-xl font-extrabold mt-1 transition-all ${
                  historyMetrics.accuracy >= 85
                    ? 'text-emerald-300 drop-shadow-[0_0_12px_rgba(52,211,153,0.95)]'
                    : historyMetrics.accuracy >= 70
                    ? 'text-teal-300 drop-shadow-[0_0_8px_rgba(45,212,191,0.75)]'
                    : historyMetrics.accuracy >= 50
                    ? 'text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]'
                    : 'text-rose-400 drop-shadow-[0_0_4px_rgba(251,113,133,0.4)]'
                }`}
                style={{
                  textShadow:
                    historyMetrics.accuracy >= 85
                      ? '0 0 14px rgba(52, 211, 153, 0.85), 0 0 26px rgba(52, 211, 153, 0.45)'
                      : historyMetrics.accuracy >= 70
                      ? '0 0 10px rgba(45, 212, 191, 0.75), 0 0 20px rgba(45, 212, 191, 0.35)'
                      : historyMetrics.accuracy >= 50
                      ? '0 0 8px rgba(251, 191, 36, 0.6)'
                      : '0 0 5px rgba(251, 113, 133, 0.4)',
                }}
              >
                {historyMetrics.accuracy}%
              </p>
            ) : (
              <p className="text-lg sm:text-xl font-extrabold text-slate-500 mt-1">
                —
              </p>
            )}
          </div>

          <div className="rounded-xl border border-border/80 bg-background-card p-3.5 flex flex-col justify-between shadow-sm">
            <span className="text-xs text-slate-400 font-semibold">Registros salvos</span>
            <p className="text-lg sm:text-xl font-extrabold text-purple-400 mt-1">
              {historyMetrics.totalRecords}
            </p>
          </div>
        </div>

        {/* ========================================================= */}
        {/* CARD 1: FORMULÁRIO DE REGISTRO E EDIÇÃO                   */}
        {/* ========================================================= */}
        <div className="rounded-2xl border border-border bg-background-card p-5 sm:p-6 shadow-xl relative">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-white">
                {editingRecordId ? 'Editar registro de questões' : 'Novo registro de questões'}
              </h2>
              {editingRecordId && (
                <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                  Modo edição
                </span>
              )}
            </div>

            {editingRecordId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition"
              >
                <X className="h-4 w-4" />
                <span>Cancelar</span>
              </button>
            )}
          </div>

          {formFeedback && (
            <div className="mt-4 rounded-xl border border-primary/40 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary-light">
              {formFeedback}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Matéria */}
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1.5">
                  Matéria
                </label>
                <div className="relative">
                  <select
                    value={subjectId}
                    onChange={(e) => {
                      setSubjectId(e.target.value);
                      setNotebookId('');
                    }}
                    required
                    className="w-full appearance-none rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs sm:text-sm text-white focus:border-primary focus:outline-none cursor-pointer"
                  >
                    {selectableSubjects.map((sub) => (
                      <option key={sub.code} value={sub.code}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Caderno */}
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1.5">
                  Caderno (opcional)
                </label>
                <select
                  value={notebookId}
                  onChange={(e) => setNotebookId(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs sm:text-sm text-white focus:border-primary focus:outline-none cursor-pointer"
                >
                  <option value="">Nenhum / caderno geral da matéria</option>
                  {relevantNotebooks.map((nb) => {
                    const caCode =
                      nb.name.match(/\b(CA\d+)\b/i)?.[1] ||
                      `CA${String(nb.display_order).padStart(2, '0')}`;
                    const title =
                      nb.name.split(' - ').slice(2).join(' - ') || nb.topics || nb.name;
                    return (
                      <option key={nb.id} value={nb.id}>
                        {caCode} - {title}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Questões Resolvidas e Acertos */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1.5">
                  Questões resolvidas
                </label>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  required
                  placeholder="Ex: 20"
                  value={solved}
                  onChange={(e) => setSolved(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-mono text-white focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1.5">
                  Total de acertos
                </label>
                <input
                  type="number"
                  min="0"
                  max={solved ? Number(solved) : 1000}
                  required
                  placeholder="Ex: 17"
                  value={correct}
                  onChange={(e) => setCorrect(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-mono text-white focus:border-primary focus:outline-none"
                />
              </div>

              {/* Aproveitamento em Tempo Real */}
              <div className="rounded-xl border border-border/70 bg-background/60 p-2.5 flex flex-col justify-center">
                <span className="text-[11px] text-slate-400 font-semibold">Aproveitamento</span>
                <div className="mt-1 flex items-center gap-2">
                  {formAccuracy !== null ? (
                    <>
                      <span className="text-lg font-black text-white">
                        {formAccuracy}%
                      </span>
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          formAccuracy >= 80
                            ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                            : formAccuracy >= 60
                            ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]'
                            : 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.8)]'
                        }`}
                      />
                      <span className="text-xs text-slate-400">
                        {formAccuracy >= 80 ? 'Excelente' : formAccuracy >= 60 ? 'Atenção' : 'Gargalo'}
                      </span>
                    </>
                  ) : (
                    <span className="text-xs text-slate-500">Informe os valores</span>
                  )}
                </div>
              </div>
            </div>

            {/* Observações / Notas */}
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1.5">
                Observações / anotações (opcional)
              </label>
              <input
                type="text"
                placeholder="Ex: Foco em crase e concordância verbal banca FCC."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none"
              />
            </div>

            {/* Botão de Envio */}
            <div className="flex items-center justify-end gap-3 pt-2">
              {editingRecordId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white transition"
                >
                  Cancelar
                </button>
              )}
              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-primary/30 transition hover:bg-primary-hover active:scale-95"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{editingRecordId ? 'Salvar alterações' : 'Registrar questões'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* ========================================================= */}
        {/* CARD 2: HISTÓRICO DE QUESTÕES REGISTRADAS                 */}
        {/* ========================================================= */}
        <div className="rounded-2xl border border-border bg-background-card p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Histórico de registros
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Gerencie, edite ou exclua baterias de questões registradas anteriormente.
              </p>
            </div>

            {/* Filtros de Busca e Matéria */}
            <div className="flex items-center gap-2">
              <div className="relative w-44 sm:w-52">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Buscar histórico..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background/80 pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-primary focus:outline-none"
                />
              </div>

              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="rounded-xl border border-border bg-background px-2.5 py-1.5 text-xs text-white focus:border-primary focus:outline-none cursor-pointer"
              >
                <option value="all">Todas as matérias</option>
                {selectableSubjects.map((sub) => (
                  <option key={sub.code} value={sub.code}>
                    {sub.code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Lista de Registros */}
          {filteredRecords.length === 0 ? (
            <div className="py-12 text-center text-slate-500 space-y-2">
              <HelpCircle className="h-8 w-8 mx-auto opacity-40 text-slate-400" />
              <p className="text-xs sm:text-sm">Nenhum registro de questões encontrado para este filtro.</p>
              <p className="text-[11px] text-slate-500">Utilize o formulário acima para registrar sua primeira bateria de questões.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredRecords.map((rec) => {
                const pct = rec.solved > 0 ? Math.round((rec.correct / rec.solved) * 100) : 0;
                const dateObj = new Date(rec.created_at);
                const formattedDate = !isNaN(dateObj.getTime())
                  ? dateObj.toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '';

                return (
                  <div
                    key={rec.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/50 p-3.5 hover:border-border-hover transition"
                  >
                    {/* Lado Esquerdo: Info da Matéria, Caderno e Notas */}
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="rounded-md border border-primary/40 bg-primary/10 px-2 py-0.5 text-[10px] font-mono font-bold text-primary-light">
                          {rec.subject_code}
                        </span>
                        <h3 className="text-xs sm:text-sm font-bold text-white truncate">
                          {rec.subject_name}
                        </h3>
                        <span className="text-[10px] text-slate-500">
                          · {formattedDate}
                        </span>
                      </div>

                      {rec.notebook_name && (
                        <p className="text-xs text-slate-400 flex items-center gap-1.5 truncate">
                          <BookOpen className="h-3 w-3 text-slate-500 shrink-0" />
                          <span>{rec.notebook_name}</span>
                        </p>
                      )}

                      {rec.notes && (
                        <p className="text-[11px] text-slate-400 italic flex items-center gap-1.5">
                          <FileText className="h-3 w-3 text-slate-500 shrink-0" />
                          <span>{rec.notes}</span>
                        </p>
                      )}
                    </div>

                    {/* Lado Direito: Desempenho e Botões de Ação */}
                    <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                      {/* Retenção */}
                      <div className="flex items-center gap-2">
                        <RetentionBadge
                          solved={rec.solved}
                          correct={rec.correct}
                          size="sm"
                        />
                      </div>

                      {/* Botão Editar */}
                      <button
                        onClick={() => handleStartEdit(rec)}
                        className="rounded-lg border border-border/80 bg-background-card p-1.5 text-slate-400 hover:text-white hover:border-primary/50 transition shadow-sm"
                        title="Editar este registro"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      {/* Botão Excluir */}
                      <button
                        onClick={() => handleDelete(rec)}
                        className="rounded-lg border border-border/80 bg-background-card p-1.5 text-slate-400 hover:text-rose-400 hover:border-rose-500/50 transition shadow-sm"
                        title="Excluir este registro"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Rodapé com Copyright */}
      <Footer />
    </main>
  );
}

export default function QuestoesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <QuestoesContent />
    </Suspense>
  );
}
