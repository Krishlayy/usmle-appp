import { ImageResponse } from 'next/og';

export const alt = 'MicroQBank: board preparation, made memorable.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 80,
          background: 'radial-gradient(circle at 80% 40%, #12384a 0%, #05080c 62%)',
          color: '#fff',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 34, fontWeight: 600 }}>
          <svg width="52" height="52" viewBox="0 0 32 32" fill="none">
            <path d="M24.6 22.2A11 11 0 1 1 26 15" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M13 10.8v8.4a.6.6 0 0 0 .9.5l6.9-4.2a.6.6 0 0 0 0-1l-6.9-4.2a.6.6 0 0 0-.9.5Z" fill="#fff" />
            <path d="M21.2 21.2 26.4 26.4" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="28" cy="28" r="2" fill="#fff" />
          </svg>
          MicroQBank
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 92, lineHeight: 1.04, letterSpacing: -2, fontFamily: 'serif' }}>
          <span>Board preparation,</span>
          <span style={{ color: '#b8dbe5', fontStyle: 'italic' }}>made memorable.</span>
        </div>
        <div style={{ fontSize: 28, color: 'rgba(255,255,255,0.55)' }}>USMLE Step 1 question banks with video mnemonics</div>
      </div>
    ),
    size,
  );
}
