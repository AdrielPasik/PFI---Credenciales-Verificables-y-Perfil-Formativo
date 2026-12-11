import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { ImageResponse } from 'next/og';

import data from '@/data/landing-data.json';

export const dynamic = 'force-static';
export const alt = 'Scope: credenciales verificables y análisis de evidencia formativa. Proyecto Final de Ingeniería Informática, UADE 2026.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const credential = data.featuredCredential;
const summary = data.reasoning.stateSummary;

/** Inter estática para la imagen (Satori no lee woff2). Si no hay red en el build, cae a la fuente por defecto. */
async function inter(weight: 500 | 700, text: string) {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=Inter:wght@${weight}&text=${encodeURIComponent(text)}`)
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    return await (await fetch(url)).arrayBuffer();
  } catch {
    return null;
  }
}

export default async function OpenGraphImage() {
  const logo = await readFile(path.join(process.cwd(), 'public/brand/Logo Scope Invertido.png'));
  const logoSrc = `data:image/png;base64,${logo.toString('base64')}`;

  const strings = [
    'PROYECTO FINAL · INGENIERÍA INFORMÁTICA · UADE 2026',
    'Credenciales verificables.',
    'Trayectorias que se entienden.',
    'Emisión firmada, verificación pública y análisis de evidencia frente a objetivos laborales.',
    'Adriel Pasik',
    'Scope',
    credential.title,
    credential.issuerName,
    'Verificada · 11 dic 2026',
    'Registrada en Base Sepolia',
    `${data.objective.title}`,
    `${summary.supportedCount} de ${data.reasoning.results.length} requisitos respaldados`,
    'Huella canon_v2',
    data.historicalVerification.canonicalHash.slice(0, 18) + '…',
    'Emisor Titular Verificador IA'
  ].join('');
  const [medium, bold] = await Promise.all([inter(500, strings), inter(700, strings)]);
  const fonts = [
    ...(medium ? [{ name: 'Inter', data: medium, weight: 500 as const, style: 'normal' as const }] : []),
    ...(bold ? [{ name: 'Inter', data: bold, weight: 700 as const, style: 'normal' as const }] : [])
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          fontFamily: 'Inter',
          color: '#ffffff',
          background: 'radial-gradient(circle at 78% 18%, #1f5f6e 0%, #12304a 38%, #0a1424 78%)',
          position: 'relative'
        }}
      >
        {/* Retícula sutil, como la superficie ambiental del producto. */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)',
            backgroundSize: '28px 28px'
          }}
        />

        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '56px 0 56px 72px', width: 660 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoSrc} width={60} height={60} alt="" style={{ objectFit: 'contain' }} />
            <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: -1 }}>Scope</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 15, fontWeight: 500, letterSpacing: 2.2, color: '#a7e3e4' }}>
              PROYECTO FINAL · INGENIERÍA INFORMÁTICA · UADE 2026
            </span>
            <span style={{ marginTop: 20, fontSize: 52, fontWeight: 700, lineHeight: 1.04, letterSpacing: -2 }}>Credenciales verificables.</span>
            <span style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.04, letterSpacing: -2, color: '#8fd5d9' }}>Trayectorias que se entienden.</span>
            <span style={{ marginTop: 22, fontSize: 21, fontWeight: 500, lineHeight: 1.45, color: 'rgba(226,236,244,0.82)', maxWidth: 560 }}>
              Emisión firmada, verificación pública y análisis de evidencia frente a objetivos laborales.
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 19, fontWeight: 500, color: 'rgba(226,236,244,0.75)' }}>
            <span style={{ color: '#ffffff', fontWeight: 700 }}>Adriel Pasik</span>
            <span style={{ display: 'flex', width: 5, height: 5, borderRadius: 5, background: '#8fd5d9' }} />
            <span>Emisor · Titular · Verificador · IA</span>
          </div>
        </div>

        {/* Pieza de producto: la credencial real del recorrido. */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 18, paddingRight: 64, flex: 1 }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              background: '#ffffff',
              color: '#0f1d2e',
              borderRadius: 22,
              padding: '28px 30px',
              boxShadow: '0 30px 60px rgba(0,0,0,0.35)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', fontSize: 15, fontWeight: 700, color: '#0f7a52', background: '#dff5ea', padding: '6px 12px', borderRadius: 999 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" style={{ marginRight: 6 }}>
                  <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#0f7a52" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Verificada · 11 dic 2026
              </span>
              <span style={{ fontSize: 15, fontWeight: 500, color: '#5b6b7d' }}>Curso · {credential.hours} h</span>
            </div>
            <span style={{ marginTop: 20, fontSize: 27, fontWeight: 700, lineHeight: 1.2, letterSpacing: -0.6 }}>{credential.title}</span>
            <span style={{ marginTop: 8, fontSize: 17, fontWeight: 500, color: '#5b6b7d' }}>{credential.issuerName}</span>
            <div style={{ display: 'flex', flexDirection: 'column', marginTop: 20, padding: '12px 14px', borderRadius: 12, background: '#eef3f6' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#24727e', letterSpacing: 1 }}>HUELLA CANON_V2</span>
              <span style={{ marginTop: 4, fontSize: 17, fontWeight: 500, color: '#24394f' }}>
                {data.historicalVerification.canonicalHash.slice(0, 18)}…
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderRadius: 18,
              padding: '18px 22px',
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.18)'
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 14, fontWeight: 500, color: '#a7e3e4', letterSpacing: 1 }}>OBJETIVO LABORAL</span>
              <span style={{ marginTop: 4, fontSize: 21, fontWeight: 700 }}>{data.objective.title}</span>
            </div>
            <span style={{ fontSize: 17, fontWeight: 500, color: 'rgba(226,236,244,0.85)', maxWidth: 190, textAlign: 'right' }}>
              {summary.supportedCount} de {data.reasoning.results.length} requisitos respaldados
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined }
  );
}
