import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';

import './globals.css';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });

const title = 'Scope — Credenciales verificables. Trayectorias que se entienden.';
const description =
  'Proyecto Final de Ingeniería Informática (UADE, 2026) de Adriel Pasik. Scope combina credenciales educativas verificables con análisis de evidencia formativa: recorré cómo funciona, de la emisión al análisis de un objetivo laboral.';

const ogImage = {
  url: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/og.png`,
  width: 1200,
  height: 630,
  alt: 'Scope: credenciales verificables y análisis de evidencia formativa. Proyecto Final de Ingeniería Informática, UADE 2026.'
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://scopeedu.technology'),
  alternates: { canonical: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/` },
  title,
  description,
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/brand/scope-logo-invertido-96.png` },
  openGraph: { title, description, type: 'website', locale: 'es_AR', siteName: 'Scope', images: [ogImage] },
  twitter: { card: 'summary_large_image', title, description, images: [ogImage] }
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#eef2f5' },
    { media: '(prefers-color-scheme: dark)', color: '#0a1424' }
  ]
};

// Fija el tema antes del primer pintado (misma lógica que la app original).
const THEME_SCRIPT = `(function(){var p='system';try{var s=localStorage.getItem('scope-landing-theme');if(s==='light'||s==='dark')p=s}catch(e){}var d=p==='system'?matchMedia('(prefers-color-scheme: dark)').matches:p==='dark';document.documentElement.dataset.theme=d?'dark':'light';document.documentElement.classList.add('js')})()`;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="es-AR" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-svh bg-canvas font-sans antialiased">{children}</body>
    </html>
  );
}
