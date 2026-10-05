'use client';

import React, { useState, useEffect } from 'react';
import { X, BookOpen, Check, Layers, CheckCircle2 } from 'lucide-react';
import { CycleSubject } from '@/types/database';
import { NotebookItem } from '@/data/initialNotebooks';

interface ChangeBlockNotebookModalProps {
  isOpen: boolean;
  onClose: () => void;
  subject: CycleSubject | null;
  blockIndex: number;
  currentAssignedCode?: string | null;
  notebooks: NotebookItem[];
  onSave: (blockIndex: number, notebookCode: string) => void;
  completedBlocks?: number;
}

export function ChangeBlockNotebookModal({
  isOpen,
  onClose,
  subject,
  blockIndex,
  currentAssignedCode,
  notebooks,
  onSave,
  completedBlocks,
}: ChangeBlockNotebookModalProps) {
  const [selectedCode, setSelectedCode] = useState<string>('');

  // Filtra cadernos da matéria selecionada (seguindo estritamente a regra do Ciclo Contínuo)
  const subjectNotebooks = React.useMemo(() => {
    if (!subject) return [];
    const sCode = (subject.code || '').toUpperCase();
    const nbs = notebooks
      .filter((nb) => nb.subject_code.toUpperCase() === sCode)
      .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

    if (Array.isArray(subject.selected_notebook_ids) && subject.selected_notebook_ids.length > 0) {
      const filtered = nbs.filter((nb) => subject.selected_notebook_ids!.includes(nb.id));
      if (filtered.length > 0) return filtered;
    }

    return nbs.slice(0, 5);
  }, [subject, notebooks]);

  useEffect(() => {
    if (isOpen) {
      setSelectedCode(currentAssignedCode || '');
    }
  }, [isOpen, currentAssignedCode]);

  if (!isOpen || !subject) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(blockIndex, selectedCode);
    onClose();
  };

  const blockMins = subject.block_minutes || 15;
  const effectiveCompletedBlocks =
    completedBlocks !== undefined
      ? completedBlocks
      : Math.floor((subject.studied_minutes || 0) / blockMins);
  const isFilled = blockIndex < effectiveCompletedBlocks;
  const isCurrent = blockIndex === effectiveCompletedBlocks;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-md rounded-3xl border border-border bg-[#141029] p-5 sm:p-6 shadow-2xl animate-in zoom-in-95 duration-150 max-h-[92vh] overflow-y-auto">
        {/* Header do Modal */}
        <div className="flex items-center justify-between border-b border-border/60 pb-3.5">
          <div className="flex items-center gap-2.5">
            <span
              className="h-3.5 w-3.5 rounded-full shrink-0"
              style={{ backgroundColor: subject.color }}
            />
            <div>
              <h3 className="text-base font-bold text-white">Alterar Caderno do Bloco</h3>
              <p className="text-xs text-slate-400">
                {subject.name} · <strong className="text-primary-light">Bloco {blockIndex + 1}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-background-elevated hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Informações do Bloco */}
        <div className="mt-4 rounded-2xl border border-border/70 bg-background/50 p-3.5 text-xs flex items-center justify-between">
          <span className="text-slate-400">Status do Bloco:</span>
          <span
            className={`font-semibold px-2 py-0.5 rounded-full text-[11px] ${
              isFilled
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : isCurrent
                ? 'bg-primary/20 text-primary-light border border-primary/30'
                : 'bg-slate-800 text-slate-400 border border-slate-700'
            }`}
          >
            {isFilled ? '✓ Bloco Concluído' : isCurrent ? '⏱ Em Andamento' : '⏳ Pendente'}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Caderno de Questões Estudado
            </label>
            <p className="text-[11px] text-slate-400 mb-2">
              Selecione o caderno correto que você resolveu neste bloco de estudo:
            </p>

            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {subjectNotebooks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-slate-400">
                  Nenhum caderno cadastrado para esta matéria.
                </div>
              ) : (
                subjectNotebooks.map((nb) => {
                  const caCode =
                    nb.name.match(/\b(CA\d+)\b/i)?.[1]?.toUpperCase() ||
                    `CA${String(nb.display_order).padStart(2, '0')}`;
                  const shortTitle =
                    nb.name.split(' - ').slice(2).join(' - ') || nb.topics || nb.name;
                  const isSelected = selectedCode.toUpperCase() === caCode.toUpperCase();
                  const solved = nb.questions_solved || 0;
                  const count = nb.questions_count || 100;
                  const isZerado = nb.is_completed || (count > 0 && solved >= count);

                  return (
                    <div
                      key={nb.id}
                      onClick={() => setSelectedCode(caCode)}
                      className={`flex items-center justify-between rounded-xl border p-2.5 transition cursor-pointer active:scale-[0.99] ${
                        isSelected
                          ? 'border-primary bg-primary/20 ring-1 ring-primary shadow-sm text-white'
                          : 'border-border/70 bg-background/60 hover:border-border hover:bg-background/80 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md ${
                            isSelected
                              ? 'bg-primary text-white'
                              : isZerado
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-background-elevated text-slate-300'
                          }`}
                        >
                          {caCode}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate text-slate-200">
                            {shortTitle}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {solved} de {count} questões {isZerado && '· (Zerado 🎉)'}
                          </p>
                        </div>
                      </div>

                      {isSelected && <Check className="h-4 w-4 text-primary-light shrink-0" />}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Botões */}
          <div className="flex items-center justify-between pt-3 border-t border-border/60">
            <button
              type="button"
              onClick={() => {
                setSelectedCode('');
                onSave(blockIndex, '');
                onClose();
              }}
              className="text-xs font-semibold text-rose-400 hover:text-rose-300 transition"
            >
              Limpar Caderno
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-border px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-background-elevated hover:text-white transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-lg shadow-primary/30 hover:bg-primary-hover active:scale-95 transition"
              >
                Salvar Caderno
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
