'use client';

import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, HelpCircle } from 'lucide-react';
import { CycleSubject } from '@/types/database';
import { useStudyContext } from '@/context/StudyContext';

interface QuestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects?: CycleSubject[];
  selectedSubjectId?: string;
  onSave?: (subjectId: string, solved: number, correct: number, notes?: string) => void;
}

export function QuestionsModal({
  isOpen,
  onClose,
  subjects: propSubjects,
  selectedSubjectId,
  onSave,
}: QuestionsModalProps) {
  const { activeCycleSubjects, activeStudyCycleNumber, recordQuestions } = useStudyContext();

  const subjects = (propSubjects && propSubjects.length > 0) ? propSubjects : activeCycleSubjects;

  const [subjectId, setSubjectId] = useState<string>('');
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
        } else if (!subjectId || !subjects.some((s) => s.id === subjectId)) {
          setSubjectId(subjects[0].id);
        }
      }
    }
  }, [isOpen, selectedSubjectId, subjects]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId) return;

    const sNum = Number(solved);
    const cNum = Number(correct);
    if (!solved || isNaN(sNum) || sNum <= 0) return;
    if (correct === '' || isNaN(cNum) || cNum < 0) return;

    recordQuestions(activeStudyCycleNumber, subjectId, sNum, cNum);

    if (onSave) {
      onSave(subjectId, sNum, cNum, notes);
    }
    setSolved('');
    setCorrect('');
    setNotes('');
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

          {/* Taxa de Acerto Automática */}
          <div className="flex items-center justify-between rounded-xl border border-border/80 bg-background/50 px-3.5 py-2.5 text-xs">
            <span className="text-slate-400">Aproveitamento / Retenção:</span>
            <span
              className={`font-mono text-sm font-bold ${
                percentage >= 80
                  ? 'text-emerald-400'
                  : percentage >= 60
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }`}
            >
              {solvedNum > 0 ? `${percentage}%` : '—'}
            </span>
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
