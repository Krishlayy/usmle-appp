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
            <circle cx="15" cy="15" r="11" stroke="#fff" strokeWidth="2" />
            <path d="M12.4 10.6v8.8L19.6 15z" fill="#fff" />
            <path d="M22.4 22.4 28 28" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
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
