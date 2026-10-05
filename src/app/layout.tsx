import type { Metadata } from 'next';
import './globals.css';
import { StudyProvider } from '@/context/StudyContext';
import { LaunchScreen } from '@/components/layout/LaunchScreen';

export const metadata: Metadata = {
  title: 'Cronos - Ciclos de Estudo Contínuo',
  description: 'Sistema de estudo por ciclos com blocos líquidos de 15 minutos, gamificação e analytics para concurseiros.',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon.png', type: 'image/png' },
    ],
    apple: [
      { url: '/icon-192.png' },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="min-h-screen bg-background text-slate-100 antialiased selection:bg-primary selection:text-white">
        <LaunchScreen />
        <StudyProvider>{children}</StudyProvider>
      </body>
    </html>
  );
}
