import './globals.scss';
import type { Metadata } from 'next';
import { I18nProvider } from '@/i18n/translator';

export const metadata: Metadata = {
  title: 'Next.js App',
  description: 'A minimal Next.js app',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <I18nProvider>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
