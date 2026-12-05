'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MAX_SECURITY_VIOLATIONS, type ViolationType } from '@/lib/security';

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

const isEditable = (t: EventTarget | null) => {
  const el = t as HTMLElement | null;
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
};

/** Minimum gap between two reported violations: one real action often fires several events. */
const REPORT_GAP_MS = 3000;

export function TestSecurityOverlay({
  userEmail,
  userIp,
  sessionId,
  enforce = true,
  children,
}: {
  userEmail: string;
  userIp: string;
  sessionId?: string;
  /** False for staff: the watermark stays, nothing is counted or blocked. */
  enforce?: boolean;
  children: React.ReactNode;
}) {
  const [violationCount, setViolationCount] = useState(0);
  const [showViolationWarning, setShowViolationWarning] = useState(false);
  const [realIp, setRealIp] = useState(userIp);
  const [stamp, setStamp] = useState('');
  const [obscured, setObscured] = useState(false);
  const lastReportRef = useRef(0);

  useEffect(() => {
    setStamp(new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC');
    // Fetch real IP if server didn't catch it or if it's local
    if (userIp === 'Unknown IP' || !userIp || userIp === '::1' || userIp === '1' || userIp === '127.0.0.1') {
      fetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout(4000) })
        .then(res => res.json())
        .then(data => { if (data.ip) setRealIp(data.ip); })
        .catch(() => setRealIp('Local Environment'));
    }
  }, [userIp]);

  const report = useCallback(
    async (type: ViolationType) => {
      const now = Date.now();
      if (now - lastReportRef.current < REPORT_GAP_MS) return;
      lastReportRef.current = now;
      try {
        const res = await fetch('/api/security/violation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type, sessionId }),
          keepalive: true,
        });
        if (res.status === 403) {
          window.location.replace('/blocked');
          return;
        }
        if (!res.ok) return;
        const data = await res.json();
        if (data.staff) return;
        if (data.blocked) {
          window.location.replace('/blocked');
          return;
        }
        setViolationCount(data.violations);
        setShowViolationWarning(true);
      } catch {
        /* offline: nothing to count against the learner */
      }
    },
    [sessionId]
  );

  useEffect(() => {
    if (!enforce) return;

    const block = (e: Event) => e.preventDefault();

    const onCopyCutPaste = (type: 'copy' | 'cut' | 'paste') => (e: Event) => {
      // Notes and other inputs keep normal clipboard behaviour; question text never does.
      if (isEditable(e.target)) return;
      e.preventDefault();
      void report(type);
    };
    const onCopy = onCopyCutPaste('copy');
    const onCut = onCopyCutPaste('cut');
    const onPaste = onCopyCutPaste('paste');

    const onContextMenu = (e: Event) => {
      if (isEditable(e.target)) return;
      e.preventDefault();
      void report('context_menu');
    };
    const onDragStart = (e: Event) => {
      e.preventDefault();
      void report('drag');
    };
    const onBeforePrint = () => void report('print');

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      let type: ViolationType | null = null;

      // Cmd is a normal modifier on macOS; only the Windows key counts as an OS interruption.
      if ((e.key === 'Meta' || e.key === 'OS') && /Windows/i.test(navigator.userAgent)) type = 'os_key';
      else if (e.key === 'F12' || (mod && e.shiftKey && ['i', 'j', 'c'].includes(k))) type = 'devtools_key';
      else if (mod && k === 'p') type = 'print';
      else if (mod && (k === 's' || k === 'u')) type = 'save_or_source_key';
      else if (mod && e.shiftKey && k === 's') type = 'screenshot_key';
      else if (e.metaKey && e.shiftKey && ['3', '4', '5'].includes(e.key)) type = 'screenshot_key';

      if (type) {
        e.preventDefault();
        void report(type);
      }
    };
    // Browsers only deliver PrintScreen on keyup.
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'PrintScreen') {
        navigator.clipboard?.writeText('').catch(() => {});
        void report('screenshot_key');
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        setObscured(true);
        void report('tab_hidden');
      } else if (document.hasFocus()) {
        setObscured(false);
      }
    };
    const onBlur = () => {
      setObscured(true);
      void report('window_blur');
    };
    const onFocus = () => setObscured(false);

    document.addEventListener('copy', onCopy);
    document.addEventListener('cut', onCut);
    document.addEventListener('paste', onPaste);
    document.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('dragstart', onDragStart);
    document.addEventListener('drop', block);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('beforeprint', onBeforePrint);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    return () => {
      document.removeEventListener('copy', onCopy);
      document.removeEventListener('cut', onCut);
      document.removeEventListener('paste', onPaste);
      document.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('dragstart', onDragStart);
      document.removeEventListener('drop', block);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
    };
  }, [enforce, report]);

  const svgWatermark = `<svg xmlns='http://www.w3.org/2000/svg' version='1.1' height='350px' width='850px'>
    <g transform='rotate(-35 425 175)' fill='#9ca3af' font-family='system-ui, sans-serif' font-weight='600' opacity='0.14' text-anchor='middle'>
      <text x='50%' y='38%' font-size='26'>${escapeXml(userEmail)}</text>
      <text x='50%' y='53%' font-size='22'>IP: ${escapeXml(realIp)}</text>
      <text x='50%' y='68%' font-size='18'>${escapeXml(stamp)}</text>
    </g>
  </svg>`;

  const bgUrl = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgWatermark)}")`;

  return (
    <div className="relative w-full h-full min-h-screen">
      <style>{`
        @keyframes driftWatermark {
          from { background-position: 0 0; }
          to { background-position: 850px 350px; }
        }
        @media print { html, body { display: none !important; } }
      `}</style>

      {/* Floating Diagonal Grid Watermark */}
      <div
        className="pointer-events-none fixed inset-0 z-[9999] mix-blend-multiply"
        style={{
          backgroundImage: bgUrl,
          animation: 'driftWatermark 40s linear infinite'
        }}
      />

      {/* Content is hidden whenever the exam window is not the focused one. */}
      {enforce && obscured && !showViolationWarning && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-white text-center" role="alert">
          <p className="max-w-sm px-6 font-medium text-slate-700">
            Exam content is hidden while this window is not in focus. Click here to return to your block.
          </p>
        </div>
      )}

      {showViolationWarning && (
        <div className="fixed inset-0 bg-black/80 z-[10000] flex items-center justify-center p-4" role="alertdialog" aria-modal="true">
          <div className="bg-white rounded-lg p-8 max-w-md w-full shadow-2xl text-center border-2 border-red-600">
            <h2 className="text-2xl font-bold text-red-600 mb-2">Security Violation Detected</h2>
            <div className="inline-block bg-red-100 text-red-800 px-4 py-1 rounded-md font-bold mb-4 tracking-wide">
              VIOLATION {violationCount} OF {MAX_SECURITY_VIOLATIONS}
            </div>
            <p className="text-slate-700 mb-6 font-medium">
              You performed a prohibited action: copying, printing, screenshots, opening developer tools, or leaving the exam window.
            </p>
            <p className="text-slate-600 text-sm mb-6 bg-slate-100 p-3 rounded">
              Your IP Address (<strong>{realIp}</strong>) and Email (<strong>{userEmail}</strong>) have been logged. <br/><br/>
              <strong className="text-red-600">
                {MAX_SECURITY_VIOLATIONS - violationCount} more and your account will be locked.
              </strong>
            </p>
            <button
              onClick={() => { setShowViolationWarning(false); setObscured(false); }}
              className="bg-red-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-red-700 w-full transition-colors"
            >
              I Understand & Will Not Repeat
            </button>
          </div>
        </div>
      )}

      {children}
    </div>
  );
}
