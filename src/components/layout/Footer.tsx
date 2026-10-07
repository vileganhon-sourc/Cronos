'use client';

import React from 'react';
import { APP_VERSION } from '@/lib/version';

export function Footer() {
  return (
    <footer className="w-full border-t border-border/40 bg-[#0c0919]/80 py-6 mt-12 pb-24 md:pb-6 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 sm:gap-2 text-xs text-slate-400">
          <span>&copy; 2026 <strong className="text-white font-semibold">Cronos</strong> <span className="font-mono text-primary-light text-[11px]">{APP_VERSION}</span></span>
          <span className="text-slate-600">•</span>
          <span>Desenvolvido por <strong className="text-slate-200 font-medium">Daniel Espíndola</strong>.</span>
        </div>
        <div className="text-[11px] text-slate-500 font-medium">
          Ciclos de Estudo Contínuo &bull; Alta Performance
        </div>
      </div>
    </footer>
  );
}
