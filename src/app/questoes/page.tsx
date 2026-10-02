'use client';

import React, { useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useStudyContext } from '@/context/StudyContext';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

function QuestoesContent() {
  const router = useRouter();
  const { soundEnabled, toggleSound } = useStudyContext();

  useEffect(() => {
    router.replace('/controle-aprendizado');
  }, [router]);

  return (
    <main className="min-h-screen bg-background pb-28 sm:pb-20">
      <Navbar
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />
      <div className="mx-auto max-w-xl px-4 pt-20 text-center space-y-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/20 text-primary-light ring-1 ring-primary/40 shadow-[0_0_20px_rgba(139,92,246,0.3)]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-black text-white">Redirecionando para Controle de Aprendizado...</h1>
        <p className="text-sm text-slate-400">
          O registro de questões foi aprimorado para o novo sistema inteligente com integração direta do TEC Concursos.
        </p>
        <div>
          <Link
            href="/controle-aprendizado"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-lg hover:bg-primary-hover transition"
          >
            <span>Acessar agora</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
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
