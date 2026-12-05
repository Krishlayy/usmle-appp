import { useState, useEffect, useRef } from 'react';

const formatTime = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};

/** Re-render ~4x/second; every value shown is derived from the wall clock, never from counting ticks. */
function useNow(active: boolean) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setTick((t) => t + 1), 250);
    return () => clearInterval(id);
  }, [active]);
  return Date.now();
}

/**
 * Block timer. Counts up continuously (`elapsed`) and, for timed blocks, can show the time left (`remaining`).
 * Wall-clock based: survives tab throttling, remounts and layout switches. Freezes only while `isPaused`.
 */
export function TimerDisplay({
  initialTimeLeft,
  initialElapsed,
  isTimed,
  onTimeUp,
  isPaused = false,
  type = 'elapsed',
  className = '',
}: {
  initialTimeLeft: number | null;
  initialElapsed: number;
  isTimed: boolean;
  onTimeUp: () => void;
  isPaused?: boolean;
  type?: 'elapsed' | 'remaining' | 'combined';
  className?: string;
}) {
  const accruedMs = useRef(initialElapsed * 1000);
  const resumedAt = useRef<number | null>(isPaused ? null : Date.now());
  const firedRef = useRef(false);
  const onTimeUpRef = useRef(onTimeUp);
  useEffect(() => { onTimeUpRef.current = onTimeUp; }, [onTimeUp]);

  useEffect(() => {
    if (isPaused && resumedAt.current !== null) {
      accruedMs.current += Date.now() - resumedAt.current;
      resumedAt.current = null;
    } else if (!isPaused && resumedAt.current === null) {
      resumedAt.current = Date.now();
    }
  }, [isPaused]);

  const now = useNow(!isPaused);
  const elapsed = Math.floor((accruedMs.current + (resumedAt.current !== null ? now - resumedAt.current : 0)) / 1000);
  const remaining = isTimed && initialTimeLeft !== null ? Math.max(0, initialTimeLeft - (elapsed - initialElapsed)) : null;

  useEffect(() => {
    if (remaining === 0 && !firedRef.current) {
      firedRef.current = true;
      onTimeUpRef.current();
    }
  }, [remaining]);

  const text =
    type === 'remaining' && remaining !== null
      ? formatTime(remaining)
      : type === 'combined' && remaining !== null
        ? `${formatTime(elapsed)} / ${formatTime(remaining)}`
        : formatTime(elapsed);

  // Countdown urgency: amber under 10 min, red and pulsing under 5 min.
  const urgency =
    type === 'remaining' && remaining !== null
      ? remaining <= 300 ? 'text-red-500 animate-pulse' : remaining <= 600 ? 'text-amber-500' : ''
      : '';

  return <span className={`tabular-nums ${className} ${urgency}`} suppressHydrationWarning>{text}</span>;
}

/**
 * Per-question timer. Counts up while this question is on screen and the block is not paused.
 * `getSeconds` returns the question's committed time plus its still-open interval, so the value is
 * always correct after navigation, pause/resume or reload. `onCheckpoint` banks time every 10 s.
 */
export function QuestionTimerDisplay({
  getSeconds,
  isTicking,
  onCheckpoint,
  className = '',
}: {
  getSeconds: () => number;
  isTicking: boolean;
  onCheckpoint: () => void;
  className?: string;
}) {
  useNow(isTicking);
  const checkpointRef = useRef(onCheckpoint);
  useEffect(() => { checkpointRef.current = onCheckpoint; }, [onCheckpoint]);
  useEffect(() => {
    if (!isTicking) return;
    const id = setInterval(() => checkpointRef.current(), 10000);
    return () => clearInterval(id);
  }, [isTicking]);
  return <span className={`tabular-nums ${className}`} suppressHydrationWarning>{formatTime(getSeconds())}</span>;
}
