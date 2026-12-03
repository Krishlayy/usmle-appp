import { useState, useEffect, useRef } from 'react';

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export function TimerDisplay({ 
  initialTimeLeft, 
  initialElapsed, 
  isTimed, 
  onTimeUp,
  isPaused = false,
  type = 'combined',
  className = ''
}: { 
  initialTimeLeft: number | null, 
  initialElapsed: number, 
  isTimed: boolean, 
  onTimeUp: () => void,
  isPaused?: boolean,
  type?: 'elapsed' | 'remaining' | 'combined',
  className?: string
}) {
  // Wall-clock based so background-tab throttling or a slow render never loses seconds.
  // `accruedMs` holds time banked before the last pause; `resumedAt` marks the current run.
  const accruedMs = useRef(0);
  const resumedAt = useRef<number | null>(isPaused ? null : Date.now());
  const [, forceTick] = useState(0);

  const onTimeUpRef = useRef(onTimeUp);
  const firedRef = useRef(false);
  useEffect(() => { onTimeUpRef.current = onTimeUp; }, [onTimeUp]);

  useEffect(() => {
    if (isPaused) {
      if (resumedAt.current !== null) {
        accruedMs.current += Date.now() - resumedAt.current;
        resumedAt.current = null;
      }
      return;
    }
    if (resumedAt.current === null) resumedAt.current = Date.now();
    const id = setInterval(() => forceTick(t => t + 1), 250);
    return () => clearInterval(id);
  }, [isPaused]);

  const runMs = accruedMs.current + (resumedAt.current !== null ? Date.now() - resumedAt.current : 0);
  const runSec = Math.floor(runMs / 1000);
  const timeElapsed = initialElapsed + runSec;
  const timeLeft = initialTimeLeft === null ? null : Math.max(0, initialTimeLeft - runSec);

  useEffect(() => {
    if (isTimed && timeLeft !== null && timeLeft <= 0 && !firedRef.current) {
      firedRef.current = true;
      onTimeUpRef.current();
    }
  }, [isTimed, timeLeft]);
  if (type === 'elapsed') {
    return <span className={className}>{formatTime(timeElapsed)}</span>;
  }
  if (type === 'remaining') {
    return <span className={className}>{timeLeft !== null ? formatTime(timeLeft) : '--:--:--'}</span>;
  }

  let colorClass = "text-primary";
  if (isTimed && timeLeft !== null) {
    if (timeLeft < 60) colorClass = "text-red-600";
    else if (timeLeft < 300) colorClass = "text-amber-600";
  }

  return (
    <div className={`font-mono font-bold tracking-wider transition-colors duration-500 ${colorClass} ${className}`}>
      {isTimed ? (timeLeft !== null ? formatTime(timeLeft) : '--:--:--') : formatTime(timeElapsed)}
    </div>
  );
}

export function QuestionTimerDisplay({
  questionId,
  baseSeconds,
  isTicking,
  onCheckpoint,
  className = '',
}: {
  questionId: string;
  baseSeconds: number;
  isTicking: boolean;
  onCheckpoint: () => void;
  className?: string;
}) {
  const [localElapsed, setLocalElapsed] = useState(0);
  const onCheckpointRef = useRef(onCheckpoint);
  useEffect(() => { onCheckpointRef.current = onCheckpoint; }, [onCheckpoint]);

  useEffect(() => {
    setLocalElapsed(0);
    if (!isTicking) return;

    let ticks = 0;
    const interval = setInterval(() => {
      ticks += 1;
      setLocalElapsed(ticks);
      if (ticks % 10 === 0) {
        onCheckpointRef.current();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [questionId, baseSeconds, isTicking]);

  return <span className={className}>{formatTime(baseSeconds + localElapsed)}</span>;
}
