'use client';

import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, HelpCircle } from 'lucide-react';
import { CycleSubject } from '@/types/database';
import { useStudyContext, resolveSubjectCode } from '@/context/StudyContext';

interface QuestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects?: CycleSubject[];
  selectedSubjectId?: string;
  selectedNotebookId?: string;
  onSave?: (
    subjectId: string,
    solved: number,
    correct: number,
    notes?: string,
    notebookId?: string
  ) => void;
}

export function QuestionsModal({
  isOpen,
  onClose,
  subjects: propSubjects,
  selectedSubjectId,
  selectedNotebookId,
  onSave,
}: QuestionsModalProps) {
  const {
    activeCycleSubjects,
    activeStudyCycleNumber,
    catalogNotebooks,
    addQuestionRecord,
    cycles,
    questionRecords,
  } = useStudyContext();

  const baseSubjects = propSubjects && propSubjects.length > 0 ? propSubjects : activeCycleSubjects;

  // Filtra apenas matérias iniciadas
  const initiatedSubjects = baseSubjects.filter((s) => {
    if (selectedSubjectId && s.id === selectedSubjectId) return true;
    const code = (s.code || resolveSubjectCode(s.name)).toUpperCase();
    const hasStudied = (s.studied_minutes || 0) > 0;
    const hasQuestions =
      (s.questions_solved || 0) > 0 ||
      questionRecords.some((r) => r.subject_code?.toUpperCase() === code);
    return hasStudied || hasQuestions;
  });

  const subjects = initiatedSubjects.length > 0 ? initiatedSubjects : baseSubjects;

  const [subjectId, setSubjectId] = useState<string>('');
  const [notebookId, setNotebookId] = useState<string>('');
  const [solved, setSolved] = useState<string>('');
  const [correct, setCorrect] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  // Sincroniza e reseta o formulário sempre que o modal abre
  useEffect(() => {
    if (isOpen) {
      setSolved('');
      setCorrect('');
      setNotes('');
      if (subjects.length > 0) {
        if (selectedSubjectId && subjects.some((s) => s.id === selectedSubjectId)) {
          setSubjectId(selectedSubjectId);
        } else {
          setSubjectId((prev) => (prev && subjects.some((s) => s.id === prev) ? prev : subjects[0].id));
        }
      }
      if (selectedNotebookId) {
        setNotebookId(selectedNotebookId);
      } else {
        setNotebookId('');
      }
    }
  }, [isOpen, selectedSubjectId, selectedNotebookId, subjects]);

  // Encontra o código da matéria selecionada para filtrar os cadernos
  const selectedSubject = subjects.find((s) => s.id === subjectId);
  const subjectCode = selectedSubject?.code || selectedSubject?.name.match(/\(([A-Z]+)\)/)?.[1] || '';

  // Cadernos iniciados da matéria selecionada
  const assignedCodes = new Set<string>();
  cycles.forEach((c) => {
    c.subjects.forEach((s) => {
      const code = (s.code || resolveSubjectCode(s.name)).toUpperCase();
      if (code === subjectCode.toUpperCase() && s.assigned_notebooks) {
        s.assigned_notebooks.forEach((ac) => {
          if (ac) assignedCodes.add(ac.toUpperCase());
        });
      }
    });
  });

  const relevantNotebooks = catalogNotebooks.filter((nb) => {
    if (subjectCode && nb.subject_code.toUpperCase() !== subjectCode.toUpperCase()) return false;
    if (selectedNotebookId && nb.id === selectedNotebookId) return true;
    if ((nb.questions_solved || 0) > 0) return true;
    if (
      questionRecords.some(
        (r) => r.notebook_id === nb.id || (r.notebook_name && r.notebook_name.includes(nb.name))
      )
    )
      return true;
    const match = nb.name.match(/\b(CA\d+)\b/i);
    const caCode = match ? match[1].toUpperCase() : `CA${String(nb.display_order).padStart(2, '0')}`;
    if (assignedCodes.has(caCode)) return true;
    return false;
  });

  // Fallback: se nenhum caderno foi filtrado, exibe os 5 primeiros cadernos sequenciais da matéria (regra do Ciclo Contínuo)
  const displayNotebooks =
    relevantNotebooks.length > 0
      ? relevantNotebooks
      : catalogNotebooks
          .filter(
            (nb) => !subjectCode || nb.subject_code.toUpperCase() === subjectCode.toUpperCase()
          )
          .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
          .slice(0, 5);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId) return;

    const sNum = Number(solved);
    const cNum = Number(correct);
    if (!solved || isNaN(sNum) || sNum <= 0) return;
    if (correct === '' || isNaN(cNum) || cNum < 0) return;

    const sCode = subjectCode || selectedSubject?.code || 'GERAL';
    const sName = selectedSubject?.name || sCode;
    const nb = catalogNotebooks.find((n) => n.id === notebookId);

    addQuestionRecord({
      cycle_number: activeStudyCycleNumber,
      subject_id: subjectId,
      subject_code: sCode,
      subject_name: sName,
      notebook_id: notebookId || undefined,
      notebook_name: nb ? nb.name : undefined,
      solved: sNum,
      correct: cNum,
      notes: notes.trim() || undefined,
    });

    if (onSave) {
      onSave(subjectId, sNum, cNum, notes, notebookId || undefined);
    }
    setSolved('');
    setCorrect('');
    setNotes('');
    setNotebookId('');
    onClose();
  };

  const solvedNum = Number(solved) || 0;
  const correctNum = Number(correct) || 0;
  const percentage = solvedNum > 0 ? Math.round((correctNum / solvedNum) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-border bg-background-card p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-primary-light" />
            <h3 className="text-base font-bold text-white">Registrar Questões</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-4 space-y-4">
          {/* Selecionar Matéria */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Disciplina
            </label>
            {subjects.length === 0 ? (
              <div className="mt-1 rounded-xl border border-dashed border-border/80 bg-background/50 p-3 text-xs text-amber-400">
                Nenhuma matéria cadastrada no ciclo atual. Adicione matérias em Configurar Ciclos.
              </div>
            ) : (
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background/80 px-3 py-2 text-sm text-slate-200 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id} className="bg-background-card">
                    {s.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Selecionar Caderno (Opcional) */}
          {displayNotebooks.length > 0 && (
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Caderno de Questões (Opcional)
              </label>
              <select
                value={notebookId}
                onChange={(e) => setNotebookId(e.target.value)}
                style={{
                  color:
                    displayNotebooks.find((nb) => nb.id === notebookId && (nb.is_completed || (nb.questions_count > 0 && (nb.questions_solved || 0) >= nb.questions_count)))
                      ? '#34D399'
                      : '#E2E8F0',
                }}
                className="mt-1 w-full rounded-xl border border-border bg-background/80 px-3 py-2 text-xs sm:text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary truncate transition-colors"
              >
                <option value="" className="bg-background-card">
                  Geral da disciplina (sem caderno específico)
                </option>
                {displayNotebooks.map((nb) => {
                  const caCode =
                    nb.name.match(/\b(CA\d+)\b/i)?.[1] ||
                    `CA${String(nb.display_order).padStart(2, '0')}`;
                  const shortTitle =
                    nb.name.split(' - ').slice(2).join(' - ') || nb.topics || nb.name;
                  const solvedCount = nb.questions_solved || 0;
                  const totalCount = nb.questions_count || 100;
                  const isZerado = nb.is_completed || (totalCount > 0 && solvedCount >= totalCount);

                  return (
                    <option
                      key={nb.id}
                      value={nb.id}
                      className={`bg-background-card ${
                        isZerado ? 'text-emerald-400 font-medium' : 'text-slate-200'
                      }`}
                      style={{ color: isZerado ? '#34D399' : '#E2E8F0' }}
                    >
                      {caCode} - {shortTitle}
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          {/* Quantidade de Questões e Acertos */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Resolvidas
              </label>
              <input
                type="number"
                min="1"
                placeholder="0"
                value={solved}
                onChange={(e) => {
                  const val = e.target.value;
                  setSolved(val);
                  if (val !== '' && Number(correct) > Number(val)) {
                    setCorrect(val);
                  }
                }}
                className="mt-1 w-full rounded-xl border border-border bg-background/80 px-3 py-2 text-sm text-white placeholder-slate-600 focus:border-primary focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Acertos
              </label>
              <input
                type="number"
                min="0"
                max={solved !== '' ? Number(solved) : undefined}
                placeholder="0"
                value={correct}
                onChange={(e) => setCorrect(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background/80 px-3 py-2 text-sm text-white placeholder-slate-600 focus:border-primary focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Aproveitamento / Retenção com Círculo Colorido Simétrico */}
          <div className="flex items-center justify-between rounded-xl border border-border/80 bg-background/50 px-3.5 py-2.5 text-xs">
            <span className="text-slate-400 font-medium">Aproveitamento / Retenção:</span>
            {solvedNum > 0 ? (
              <span
                className={`inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm font-bold ${
                  percentage >= 80
                    ? 'text-emerald-400'
                    : percentage >= 60
                    ? 'text-amber-400'
                    : 'text-rose-400'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    percentage >= 80
                      ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.7)]'
                      : percentage >= 60
                      ? 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.7)]'
                      : 'bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.7)]'
                  }`}
                />
                <span>{percentage}%</span>
                <span className="font-sans font-normal text-[11px] opacity-75">
                  {percentage >= 80
                    ? '(Excelente)'
                    : percentage >= 60
                    ? '(Atenção)'
                    : '(Gargalo)'}
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-500">
                <span className="h-2 w-2 rounded-full bg-slate-600" />
                <span>—</span>
              </span>
            )}
          </div>

          {/* Anotações */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Observações (Opcional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: Errei por falta de atenção na exceção do art. 5º..."
              rows={2}
              className="mt-1 w-full rounded-xl border border-border bg-background/80 p-2.5 text-xs text-white placeholder-slate-500 focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-300 hover:border-border-hover hover:text-white"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!subjectId || subjects.length === 0 || !solved || Number(solved) <= 0 || correct === ''}
              className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white shadow-md shadow-primary/30 hover:bg-primary-hover active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Salvar Registro
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
