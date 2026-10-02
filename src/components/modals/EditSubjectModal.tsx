'use client';

import React, { useState, useEffect } from 'react';
import { X, Check, Sparkles, BookOpen, Palette, Tag, ShieldCheck } from 'lucide-react';
import { CatalogSubject } from '@/context/StudyContext';

interface EditSubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  subject: CatalogSubject | null;
  onSave: (code: string, data: Partial<CatalogSubject>) => void;
}

const PRESET_COLORS = [
  { label: 'Roxo Elétrico', value: '#8B5CF6' },
  { label: 'Verde Esmeralda', value: '#10B981' },
  { label: 'Laranja Radiante', value: '#F97316' },
  { label: 'Rosa Pink', value: '#F43F5E' },
  { label: 'Azul Ciano', value: '#06B6D4' },
  { label: 'Índigo Real', value: '#818CF8' },
  { label: 'Âmbar Dourado', value: '#F59E0B' },
  { label: 'Vermelho Carmim', value: '#EF4444' },
  { label: 'Teal Oceano', value: '#14B8A6' },
  { label: 'Azul Celeste', value: '#3B82F6' },
  { label: 'Violeta Neon', value: '#A855F7' },
  { label: 'Limão Vivo', value: '#84CC16' },
];

const PRESET_GROUPS = [
  'Linguagem',
  'Jurídico Constitucional',
  'Jurídico Administrativo',
  'Jurídico Substantivo',
  'Jurídico Processual',
  'Jurídico Militar',
  'Jurídico Processual Militar',
  'Exatas / Lógica',
  'Exatas / Tecnologia',
  'Conhecimentos Específicos',
  'Geral',
];

export function EditSubjectModal({
  isOpen,
  onClose,
  subject,
  onSave,
}: EditSubjectModalProps) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [group, setGroup] = useState('Geral');
  const [color, setColor] = useState('#8B5CF6');
  const [isRevision, setIsRevision] = useState(false);

  useEffect(() => {
    if (subject && isOpen) {
      setName(subject.name || '');
      setCode(subject.code || '');
      setGroup(subject.group || 'Geral');
      setColor(subject.color || '#8B5CF6');
      setIsRevision(Boolean(subject.is_revision));
    }
  }, [subject, isOpen]);

  if (!isOpen || !subject) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const formattedCode = code.trim().toUpperCase() || subject.code;

    onSave(subject.code, {
      name: name.trim(),
      code: formattedCode,
      group: group.trim() || 'Geral',
      color: color,
      is_revision: isRevision,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-[#141029] p-5 sm:p-6 shadow-2xl animate-in zoom-in-95 duration-150 max-h-[92vh] overflow-y-auto">
        {/* Header do Modal */}
        <div className="flex items-center justify-between border-b border-border/60 pb-3.5">
          <div className="flex items-center gap-2.5">
            <span
              className="h-4 w-4 rounded-full shrink-0 shadow-[0_0_10px_currentColor]"
              style={{ backgroundColor: color, color: color }}
            />
            <div>
              <h3 className="text-base font-bold text-white">Editar Cadastro da Matéria</h3>
              <p className="text-xs text-slate-400">
                Altere nome, código, grupo temático e status de revisão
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

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Nome da Matéria */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Nome da Disciplina
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Direito Administrativo (DA)"
              className="mt-1.5 w-full rounded-xl border border-border bg-background/80 px-3.5 py-2.5 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              required
            />
          </div>

          {/* Código e Grupo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Código Curto */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Código Curto (Sigla)
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Ex: DA"
                maxLength={6}
                className="mt-1.5 w-full font-mono font-bold rounded-xl border border-border bg-background/80 px-3.5 py-2.5 text-sm text-primary-light uppercase focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
            </div>

            {/* Grupo / Área */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Grupo / Área
              </label>
              <input
                type="text"
                list="group-presets"
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                placeholder="Ex: Jurídico Administrativo"
                className="mt-1.5 w-full rounded-xl border border-border bg-background/80 px-3.5 py-2.5 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <datalist id="group-presets">
                {PRESET_GROUPS.map((g) => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Seletor de Cores Harmônicas */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Palette className="h-3.5 w-3.5 text-primary-light" />
                <span>Cor Temática</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-6 w-8 rounded cursor-pointer border-0 bg-transparent"
                />
                <span className="text-[11px] font-mono text-slate-400">{color}</span>
              </div>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 pt-1">
              {PRESET_COLORS.map((preset) => {
                const isSelected = color.toUpperCase() === preset.value.toUpperCase();
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setColor(preset.value)}
                    title={preset.label}
                    className={`flex items-center justify-center h-8 rounded-xl border transition active:scale-95 ${
                      isSelected
                        ? 'ring-2 ring-white border-white scale-105 shadow-md'
                        : 'border-border/60 hover:border-white/50'
                    }`}
                    style={{ backgroundColor: preset.value }}
                  >
                    {isSelected && <Check className="h-4 w-4 text-white drop-shadow" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toggle de Matéria de Revisão */}
          <div className="flex items-center justify-between rounded-2xl border border-border/80 bg-background/50 p-3.5">
            <div className="flex items-center gap-2.5">
              <Tag className="h-4 w-4 text-amber-400" />
              <div>
                <span className="text-xs font-bold text-slate-200">Matéria de Revisão</span>
                <p className="text-[11px] text-slate-400">
                  Exibe o badge visual de revisão no cronômetro e no ciclo
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsRevision(!isRevision)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isRevision ? 'bg-amber-500' : 'bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isRevision ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Ações */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border/60">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-background-elevated hover:text-white transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-primary/30 hover:bg-primary-hover active:scale-95 transition"
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
