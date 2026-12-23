import type { Metadata, Viewport } from 'next';
import { Source_Sans_3, Source_Serif_4 } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const display = Source_Serif_4({ subsets: ['latin'], axes: ['opsz'], variable: '--font-serif', display: 'swap' });
const body = Source_Sans_3({ subsets: ['latin'], variable: '--font-texto', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? 'http://localhost:3000'),
  title: { default: 'ASUNT · Acción Social de la Universidad Nacional de Tucumán', template: '%s · ASUNT' },
  description: 'La obra social de la comunidad de la Universidad Nacional de Tucumán: afiliaciones, autorizaciones, centros médicos, farmacias y planes.',
  openGraph: { locale: 'es_AR', type: 'website', siteName: 'ASUNT' },
};
export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 };

/** Se ejecuta antes de pintar: respeta la preferencia guardada o la del sistema. */
const MOTION_SCRIPT = `try{var m=localStorage.getItem('asunt-movimiento')}catch(e){}document.documentElement.dataset.motion=m||(matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'on')`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
