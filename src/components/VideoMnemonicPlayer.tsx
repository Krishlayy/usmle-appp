'use client';

import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { videoSrc, fallbackVideoSrc, localVideoSrc } from '@/lib/videoUrl';
import { getVideoMnemonicData, VideoBeat } from '@/lib/videoMnemonicsData';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  Layout,
  FileText,
  X,
  Copy,
  Check,
  CheckCircle2,
  Clock,
  BookOpen,
  ExternalLink,
  PictureInPicture,
  ChevronRight,
  Tv,
} from 'lucide-react';

interface VideoMnemonicPlayerProps {
  videoUrl: string;
  title?: string;
  userEmail?: string;
  className?: string;
  mnemonicTitle?: string;
  mnemonicExplanation?: string;
  questionRange?: string;
}

export function VideoMnemonicPlayer({
  videoUrl,
  title = 'High-Yield Video Mnemonic',
  userEmail = 'Verified Candidate',
  className = '',
  mnemonicTitle,
  mnemonicExplanation,
  questionRange,
}: VideoMnemonicPlayerProps) {
  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState<number>(1);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [sourceIdx, setSourceIdx] = useState(0);

  // Layout & PiP states
  const [isPipMode, setIsPipMode] = useState(false);
  const [showScriptInline, setShowScriptInline] = useState(true);
  const [isStudioModalOpen, setIsStudioModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'beats' | 'anchors' | 'summary'>('beats');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const scriptScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset PiP when videoUrl changes (switching questions)
  useEffect(() => {
    setIsPipMode(false);
    setIsStudioModalOpen(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setSourceIdx(0);
    setLoadFailed(false);
  }, [videoUrl]);

  // Retrieve structured metadata for this video
  const meta = useMemo(() => getVideoMnemonicData(videoUrl), [videoUrl]);

  // Candidate URLs with primary CDN, fallback CDN, and local
  const candidateUrls = useMemo(() => {
    if (!videoUrl || !videoUrl.trim()) return [];
    const primary = videoSrc(videoUrl);
    const fallback = fallbackVideoSrc(videoUrl);
    const local = localVideoSrc(videoUrl);
    const list: string[] = [];
    if (primary) list.push(primary);
    if (fallback && !list.includes(fallback)) list.push(fallback);
    if (local && !list.includes(local)) list.push(local);
    return list;
  }, [videoUrl]);

  const currentSourceUrl = candidateUrls[sourceIdx] || candidateUrls[0];
  const displayTitle = mnemonicTitle || meta?.title || title;

  // Active video reference
  const getActiveVideo = useCallback(() => {
    if (isStudioModalOpen && modalVideoRef.current) return modalVideoRef.current;
    return videoRef.current;
  }, [isStudioModalOpen]);

  // Auto-hide controls timer
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 2500);
    }
  };

  // Keyboard accessibility
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === ' ' || e.key === 'k') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        skipSeconds(-5);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        skipSeconds(5);
      } else if (e.key === 'm') {
        e.preventDefault();
        toggleMute();
      } else if (e.key === 'Escape') {
        if (isStudioModalOpen) setIsStudioModalOpen(false);
        else if (isPipMode) setIsPipMode(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isStudioModalOpen, isPipMode]);

  // Lock body scroll when Studio Modal is open
  useEffect(() => {
    if (!isStudioModalOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isStudioModalOpen]);

  if (!videoUrl || !videoUrl.trim() || candidateUrls.length === 0) return null;

  // Playback control functions
  const togglePlay = () => {
    const v = getActiveVideo();
    if (!v) return;
    if (v.paused) {
      v.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = getActiveVideo();
    if (!v) return;
    v.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    const v = getActiveVideo();
    if (v) {
      v.volume = val;
      if (val === 0) {
        v.muted = true;
        setIsMuted(true);
      } else if (isMuted) {
        v.muted = false;
        setIsMuted(false);
      }
    }
  };

  const changeSpeed = () => {
    const speeds = [1, 1.25, 1.5, 2];
    const curIdx = speeds.indexOf(playbackSpeed);
    const next = speeds[(curIdx + 1) % speeds.length];
    setPlaybackSpeed(next);
    if (videoRef.current) videoRef.current.playbackRate = next;
    if (modalVideoRef.current) modalVideoRef.current.playbackRate = next;
  };

  const skipSeconds = (sec: number) => {
    const v = getActiveVideo();
    if (!v) return;
    const target = Math.max(0, Math.min(v.currentTime + sec, duration));
    v.currentTime = target;
    setCurrentTime(target);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setCurrentTime(val);
    const v = getActiveVideo();
    if (v) {
      v.currentTime = val;
    }
  };

  const seekToBeat = (startSec: number) => {
    const v = getActiveVideo();
    if (v) {
      v.currentTime = startSec;
      setCurrentTime(startSec);
      if (v.paused) {
        v.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    }
  };

  const toggleFullscreen = () => {
    const container = isStudioModalOpen ? modalVideoRef.current : videoRef.current;
    if (!container) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      container.requestFullscreen?.() || (container as any).webkitRequestFullscreen?.();
    }
  };

  // Toggle browser Native OS PiP
  const handleNativePip = async () => {
    try {
      const v = getActiveVideo();
      if (!v) return;
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await v.requestPictureInPicture();
      }
    } catch (err) {
      console.error('Error with native PiP:', err);
    }
  };

  // Activate floating PiP mode to read script simultaneously
  const openScriptInPipMode = () => {
    setIsPipMode(true);
    // If paused, keep paused; if playing, continue playing seamlessly
  };

  const handleTimeUpdate = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    if (isScrubbing) return;
    const target = e.currentTarget;
    setCurrentTime(target.currentTime);
  };

  const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const target = e.currentTarget;
    setDuration(target.duration || 0);
  };

  const handleVideoError = () => {
    if (sourceIdx < candidateUrls.length - 1) {
      setSourceIdx(sourceIdx + 1);
      const v = getActiveVideo();
      if (v) {
        v.load();
        v.play().catch(() => {});
      }
    } else {
      setLoadFailed(true);
    }
  };

  const formatTime = (timeInSec: number): string => {
    const mins = Math.floor(timeInSec / 60);
    const secs = Math.floor(timeInSec % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Active beat detection
  const currentBeatIndex = meta?.beats.findIndex(
    (b) => currentTime >= b.startSec && (b.endSec === 0 || currentTime <= b.endSec + 0.5)
  ) ?? -1;

  const currentBeat = meta?.beats[currentBeatIndex];

  // Filter beats if user searches
  const filteredBeats = useMemo(() => {
    if (!meta?.beats) return [];
    if (!searchQuery.trim()) return meta.beats;
    const q = searchQuery.toLowerCase();
    return meta.beats.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.onScreen?.toLowerCase().includes(q) ||
        b.narration?.toLowerCase().includes(q) ||
        b.firstAidLink?.toLowerCase().includes(q)
    );
  }, [meta?.beats, searchQuery]);

  const handleCopyCompanion = () => {
    let text = `${displayTitle}\n`;
    if (meta?.topics) text += `Topics: ${meta.topics}\n\n`;
    if (meta?.idea) text += `Clinical Idea:\n${meta.idea}\n\n`;
    if (meta?.beats) {
      text += `Beat-by-Beat Clinical Walkthrough:\n`;
      meta.beats.forEach((b) => {
        text += `\n[${b.timeTag}] ${b.title}\n`;
        if (b.narration) text += `Audio Narration: ${b.narration}\n`;
        if (b.onScreen) text += `On Screen: ${b.onScreen}\n`;
        if (b.firstAidLink) text += `First Aid Board Link: ${b.firstAidLink}\n`;
      });
    }
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  // Open Studio modal
  const openStudioModal = () => {
    const active = getActiveVideo();
    const curTime = active?.currentTime || currentTime;
    const wasPlaying = isPlaying;
    setIsStudioModalOpen(true);
    setTimeout(() => {
      if (modalVideoRef.current) {
        modalVideoRef.current.currentTime = curTime;
        if (wasPlaying) {
          modalVideoRef.current.play().catch(() => {});
        }
      }
    }, 50);
  };

  const closeStudioModal = () => {
    const curTime = modalVideoRef.current?.currentTime || currentTime;
    const wasPlaying = !modalVideoRef.current?.paused;
    setIsStudioModalOpen(false);
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = curTime;
        if (wasPlaying) {
          videoRef.current.play().catch(() => {});
        }
      }
    }, 50);
  };

  // RENDER THE SCRIPT COMPANION COMPONENT
  const renderScriptCompanion = (isModal: boolean) => {
    return (
      <div className="flex flex-col h-full bg-white select-text overflow-hidden">
        {/* Companion Sub-Header with Tabs & Actions */}
        <div className="flex items-center justify-between border-b border-zinc-200/80 px-4 py-2.5 bg-zinc-50/80 shrink-0">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('beats')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'beats'
                  ? 'bg-zinc-900 text-white shadow-2xs'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/60'
              }`}
            >
              Beat Walkthrough {meta?.beats && `(${meta.beats.length})`}
            </button>
            {meta?.visualAnchors && meta.visualAnchors.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('anchors')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'anchors'
                    ? 'bg-zinc-900 text-white shadow-2xs'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/60'
                }`}
              >
                Visual Anchors
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('summary')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'summary'
                  ? 'bg-zinc-900 text-white shadow-2xs'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/60'
              }`}
            >
              Concept Overview
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyCompanion}
              className="h-7 px-2.5 rounded-md border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700 text-[11px] font-medium flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
              title="Copy companion text to clipboard"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3 text-zinc-400" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            {isModal && (
              <button
                type="button"
                onClick={closeStudioModal}
                className="grid h-7 w-7 place-items-center rounded-md text-zinc-500 hover:bg-zinc-200 hover:text-zinc-800 transition-colors cursor-pointer"
                title="Close Studio (Esc)"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Script Area */}
        <div ref={scriptScrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeTab === 'beats' && (
            <div className="space-y-3">
              {meta?.topics && (
                <div className="rounded-lg border border-teal-200/80 bg-teal-50/50 p-3 text-xs leading-relaxed text-teal-950">
                  <span className="font-semibold text-teal-900 block mb-0.5">Core Topics Covered:</span>
                  <p className="text-zinc-700">{meta.topics}</p>
                </div>
              )}

              {filteredBeats.map((beat, idx) => {
                const isActive = currentBeatIndex === idx;

                return (
                  <div
                    key={beat.id}
                    onClick={() => seekToBeat(beat.startSec)}
                    className={`rounded-xl border p-3.5 transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'border-teal-500 bg-teal-50/40 shadow-xs ring-1 ring-teal-500/30'
                        : 'border-zinc-200/80 bg-white hover:border-zinc-300 hover:bg-zinc-50/50'
                    }`}
                  >
                    {/* Beat Header: Timestamp chip & Title */}
                    <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-zinc-100">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[10.5px] font-semibold transition-colors ${
                            isActive
                              ? 'bg-teal-600 text-white'
                              : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                          }`}
                        >
                          <Clock className="h-2.5 w-2.5" />
                          {beat.timeTag || formatTime(beat.startSec)}
                        </span>
                        <h5 className="font-semibold text-xs text-zinc-900">{beat.title}</h5>
                      </div>
                      {isActive && (
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-teal-700 animate-pulse">
                          Now Playing in Video
                        </span>
                      )}
                    </div>

                    {/* Beat Content */}
                    <div className="space-y-2 text-xs leading-relaxed text-zinc-700">
                      {beat.narration && (
                        <div className="p-2 rounded-md bg-zinc-50 border border-zinc-100">
                          <span className="font-semibold text-zinc-900 block text-[11px] mb-0.5">
                            Audio Narration:
                          </span>
                          <p className="italic text-zinc-800 font-serif">{beat.narration}</p>
                        </div>
                      )}

                      {beat.onScreen && (
                        <div>
                          <span className="font-semibold text-zinc-900 text-[11px]">Visual Action: </span>
                          <span>{beat.onScreen}</span>
                        </div>
                      )}

                      {beat.firstAidLink && (
                        <div className="p-2 rounded-md bg-amber-50/60 border border-amber-200/70 text-amber-950">
                          <span className="font-bold text-[11px] block mb-0.5 text-amber-900">
                            First Aid Board Connection:
                          </span>
                          <p className="text-zinc-800">{beat.firstAidLink}</p>
                        </div>
                      )}

                      {beat.paragraphs.map((p, pIdx) => (
                        <p key={pIdx} className="text-zinc-600">
                          {p}
                        </p>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'anchors' && meta?.visualAnchors && (
            <div className="space-y-2.5">
              <p className="text-xs text-zinc-500 font-medium">
                High-yield mental pegs designed to anchor Step 1 histology questions under exam pressure:
              </p>
              <div className="space-y-2">
                {meta.visualAnchors.map((anchor, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 rounded-lg border border-zinc-200 bg-zinc-50/70 p-3 text-xs text-zinc-800"
                  >
                    <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                    <span className="font-medium leading-relaxed">{anchor}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'summary' && (
            <div className="space-y-4 text-xs leading-relaxed text-zinc-700">
              {meta?.idea && (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4">
                  <h5 className="font-semibold text-zinc-900 text-xs mb-2">Narrative Framework</h5>
                  <p className="text-zinc-700 whitespace-pre-line leading-relaxed">{meta.idea}</p>
                </div>
              )}

              {mnemonicExplanation && (
                <div
                  className="prose prose-zinc max-w-none text-xs leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: mnemonicExplanation }}
                />
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`relative flex flex-col gap-3 ${className}`}>
      {/* ============================================================ */}
      {/* 1. PRIMARY INLINE CARD                                       */}
      {/* ============================================================ */}
      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#0c0e14] shadow-xl">
        {/* Sleek Minimalist Studio Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/90 px-4 py-3 bg-[#0f121d]">
          <div className="flex items-center gap-2.5">
            <div className="grid h-7 w-7 place-items-center rounded-lg bg-teal-500/15 text-teal-400 border border-teal-500/20">
              <BookOpen className="h-3.5 w-3.5" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-zinc-100 tracking-tight leading-none">
                {displayTitle}
              </h4>
              <p className="font-mono text-[10px] text-zinc-400 mt-1">
                USMLE High-Yield Video Mnemonic {questionRange && `• ${questionRange}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* If in PiP mode, show button to dock video back */}
            {isPipMode ? (
              <button
                type="button"
                onClick={() => setIsPipMode(false)}
                className="h-7 px-2.5 rounded-lg border border-teal-500/40 bg-teal-500/20 text-teal-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer hover:bg-teal-500/30"
                title="Dock floating video back into player"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Dock Video Back</span>
              </button>
            ) : (
              <>
                {/* Button to open Script in PiP Mode (User Request!) */}
                <button
                  type="button"
                  onClick={openScriptInPipMode}
                  className="h-7 px-2.5 rounded-lg border border-teal-500/40 bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Watch video in floating PiP while reading script"
                >
                  <PictureInPicture className="h-3.5 w-3.5" />
                  <span>Script &amp; PiP</span>
                </button>

                {/* Button to toggle inline side-by-side view */}
                <button
                  type="button"
                  onClick={() => setShowScriptInline(!showScriptInline)}
                  className={`h-7 px-2.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                    showScriptInline
                      ? 'border-zinc-700 bg-zinc-800 text-zinc-200'
                      : 'border-zinc-700 bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700 hover:text-white'
                  }`}
                  title="Toggle side-by-side script companion"
                >
                  <Layout className="h-3.5 w-3.5" />
                  <span>{showScriptInline ? 'Side-by-Side' : 'Expand Video'}</span>
                </button>
              </>
            )}

            {/* Cinema Studio Pop-up Modal Button */}
            <button
              type="button"
              onClick={openStudioModal}
              className="h-7 px-2.5 rounded-lg border border-zinc-700 bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 hover:text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Open full cinema studio modal"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cinema Studio</span>
            </button>
          </div>
        </div>

        {/* WORKSPACE AREA */}
        {isPipMode ? (
          /* When in PiP mode: The entire primary card is dedicated to the full Script Companion! */
          <div className="w-full h-[520px] overflow-hidden flex flex-col bg-white">
            <div className="bg-teal-50 border-b border-teal-200/80 px-4 py-2 flex items-center justify-between text-xs text-teal-900">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-teal-600 animate-pulse"></span>
                <span className="font-semibold">Simultaneous PiP Active:</span>
                <span className="text-teal-800">
                  Video is playing in the floating mini-player in the bottom corner. Click any beat below to seek.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsPipMode(false)}
                className="font-medium underline hover:text-teal-950 cursor-pointer"
              >
                Dock video back
              </button>
            </div>
            <div className="flex-1 overflow-hidden">{renderScriptCompanion(false)}</div>
          </div>
        ) : (
          /* Normal Inline Mode: Either Side-by-Side (Video + Script) or Video Alone */
          <div
            className={`w-full ${
              showScriptInline
                ? 'grid grid-cols-1 lg:grid-cols-12 min-h-[460px] max-h-[580px]'
                : 'aspect-video max-h-[520px]'
            }`}
          >
            {/* Inline Video Column */}
            <div
              className={`w-full h-full relative ${
                showScriptInline ? 'lg:col-span-7 border-b lg:border-b-0 lg:border-r border-zinc-800' : 'w-full'
              }`}
            >
              {/* THE MASTER VIDEO ELEMENT (Stays alive and plays) */}
              <div
                className="group relative w-full h-full bg-[#07090e] select-none flex items-center justify-center overflow-hidden"
                onMouseMove={handleMouseMove}
                onMouseLeave={() => isPlaying && setShowControls(false)}
              >
                <video
                  ref={videoRef}
                  src={currentSourceUrl}
                  playsInline
                  preload="metadata"
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  onEnded={() => setIsPlaying(false)}
                  onError={handleVideoError}
                  onClick={togglePlay}
                  className="w-full h-full object-contain cursor-pointer"
                />

                {/* Center Play Indicator */}
                {!isPlaying && (
                  <div
                    onClick={togglePlay}
                    className="absolute inset-0 flex items-center justify-center bg-black/35 backdrop-blur-[1px] cursor-pointer transition-all duration-200"
                  >
                    <div className="grid h-16 w-16 place-items-center rounded-full bg-white/95 text-zinc-900 shadow-xl shadow-black/40 hover:scale-105 active:scale-95 transition-transform duration-150">
                      <Play className="h-7 w-7 fill-current translate-x-0.5 text-zinc-900" />
                    </div>
                  </div>
                )}

                {/* Error / Offline Fallback */}
                {loadFailed && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/95 p-6 text-center text-zinc-300 z-30">
                    <p className="text-sm font-semibold text-white mb-2">Video Mnemonic Offline</p>
                    <p className="text-xs text-zinc-400 max-w-sm mb-4 leading-relaxed">
                      The high-yield video could not be loaded from the primary stream. You can still read the full synchronized companion.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setLoadFailed(false);
                        setSourceIdx(0);
                        videoRef.current?.load();
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-900 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                    >
                      Retry Connection
                    </button>
                  </div>
                )}

                {/* Controls Bar */}
                <div
                  className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 via-black/70 to-transparent pt-8 pb-3 px-4 transition-opacity duration-200 ${
                    showControls || !isPlaying ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  {/* Timeline Bar */}
                  <div className="relative mb-2.5 flex items-center group/timeline">
                    <input
                      type="range"
                      min={0}
                      max={duration || 100}
                      step={0.1}
                      value={currentTime}
                      onChange={handleSeek}
                      onMouseDown={() => setIsScrubbing(true)}
                      onMouseUp={() => setIsScrubbing(false)}
                      className="w-full h-1 group-hover/timeline:h-2 rounded-full appearance-none bg-white/20 accent-teal-400 hover:accent-teal-300 cursor-pointer transition-all duration-150"
                    />
                  </div>

                  {/* Controls Bar Row */}
                  <div className="flex items-center justify-between text-white text-xs">
                    {/* Left: Play, Skip 5s, Volume, Time */}
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={togglePlay}
                        className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/15 transition-colors cursor-pointer text-white"
                        title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
                      >
                        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current translate-x-0.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => skipSeconds(-5)}
                        className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/15 transition-colors cursor-pointer text-zinc-300 hover:text-white"
                        title="Rewind 5s (←)"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => skipSeconds(5)}
                        className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/15 transition-colors cursor-pointer text-zinc-300 hover:text-white"
                        title="Forward 5s (→)"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                      </button>

                      {/* Volume Slider */}
                      <div className="group/vol flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={toggleMute}
                          className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/15 transition-colors cursor-pointer text-zinc-300 hover:text-white"
                          title={isMuted ? 'Unmute (M)' : 'Mute (M)'}
                        >
                          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                        </button>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={isMuted ? 0 : volume}
                          onChange={handleVolumeChange}
                          className="w-0 group-hover/vol:w-16 h-1 rounded-full appearance-none bg-white/30 accent-white transition-all duration-200 cursor-pointer"
                          title="Volume"
                        />
                      </div>

                      {/* Time code */}
                      <span className="font-mono text-[11px] text-zinc-400 tracking-tight ml-1">
                        <span className="text-white font-medium">{formatTime(currentTime)}</span>
                        <span className="mx-1 text-zinc-600">/</span>
                        <span>{formatTime(duration)}</span>
                      </span>
                    </div>

                    {/* Right: Speed, PiP Mode Button, Script Button, Fullscreen */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={changeSpeed}
                        className="h-7 px-2 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-mono font-medium text-zinc-200 transition-colors cursor-pointer"
                        title="Playback Speed"
                      >
                        {playbackSpeed}x
                      </button>

                      {/* PiP Mode Trigger (Opens script while floating video in PiP) */}
                      <button
                        type="button"
                        onClick={openScriptInPipMode}
                        className="h-7 px-2.5 rounded-md bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white flex items-center gap-1.5 text-[11px] font-medium transition-colors cursor-pointer"
                        title="Open Script in PiP Mode"
                      >
                        <PictureInPicture className="h-3.5 w-3.5" />
                        <span>PiP</span>
                      </button>

                      <button
                        type="button"
                        onClick={toggleFullscreen}
                        className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/15 transition-colors cursor-pointer text-zinc-300 hover:text-white"
                        title="Toggle Fullscreen"
                      >
                        <Maximize className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Inline Synchronized Script Column */}
            {showScriptInline && (
              <div className="lg:col-span-5 h-[340px] lg:h-full overflow-hidden">
                {renderScriptCompanion(false)}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* 2. FLOATING PiP MINI-PLAYER (WHEN PiP MODE IS ACTIVE)        */}
      {/* ============================================================ */}
      {isPipMode &&
        mounted &&
        createPortal(
          <div className="fixed bottom-5 right-5 z-[9999] w-80 sm:w-96 rounded-2xl border border-zinc-700 bg-zinc-950 shadow-2xl overflow-hidden ring-1 ring-white/15 animate-in slide-in-from-bottom-5 duration-200">
            {/* PiP Mini Header Bar */}
            <div className="flex items-center justify-between bg-zinc-900 px-3 py-2 border-b border-zinc-800 text-white">
              <div className="flex items-center gap-2 min-w-0">
                <span className="grid h-5 w-5 place-items-center rounded bg-teal-500/20 text-teal-400 shrink-0">
                  <Tv className="h-3 w-3" />
                </span>
                <div className="truncate">
                  <p className="text-[11px] font-semibold text-zinc-200 truncate leading-none">
                    {displayTitle}
                  </p>
                  {currentBeat && (
                    <p className="text-[10px] text-teal-400 font-mono truncate mt-0.5">
                      {currentBeat.title}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0 ml-2">
                <button
                  type="button"
                  onClick={handleNativePip}
                  className="grid h-6 w-6 place-items-center rounded hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  title="Pop out to Native OS Picture-in-Picture"
                >
                  <PictureInPicture className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPipMode(false)}
                  className="grid h-6 w-6 place-items-center rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors cursor-pointer px-1.5 py-0.5 text-[11px] font-semibold"
                  title="Dock back to main container"
                >
                  <Maximize2 className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* Video Canvas inside PiP */}
            <div className="relative aspect-video w-full bg-black">
              <video
                src={currentSourceUrl}
                playsInline
                autoPlay
                preload="metadata"
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={(e) => {
                  e.currentTarget.currentTime = currentTime;
                  if (isPlaying) e.currentTarget.play().catch(() => {});
                }}
                onEnded={() => setIsPlaying(false)}
                onClick={togglePlay}
                ref={(el) => {
                  if (el && Math.abs(el.currentTime - currentTime) > 1) {
                    el.currentTime = currentTime;
                  }
                }}
                className="w-full h-full object-contain cursor-pointer"
              />

              {/* Minimal PiP Play/Pause Flash Overlay */}
              {!isPlaying && (
                <div
                  onClick={togglePlay}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 cursor-pointer"
                >
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-white/90 text-zinc-900 shadow-md">
                    <Play className="h-5 w-5 fill-current translate-x-0.5 text-zinc-900" />
                  </div>
                </div>
              )}

              {/* PiP Bottom Micro-Controls Bar */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-2 text-white">
                <div className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="p-1 hover:text-teal-400 transition-colors cursor-pointer"
                    >
                      {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => skipSeconds(-5)}
                      className="p-1 hover:text-teal-400 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => skipSeconds(5)}
                      className="p-1 hover:text-teal-400 transition-colors cursor-pointer"
                    >
                      <RotateCw className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="p-1 hover:text-teal-400 transition-colors cursor-pointer"
                    >
                      {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>

                  <span className="font-mono text-[10px] text-zinc-400">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* ============================================================ */}
      {/* 3. FULL CINEMA STUDIO MODAL (SIMULTANEOUS DUAL PANE)         */}
      {/* ============================================================ */}
      {isStudioModalOpen &&
        mounted &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-150"
            onClick={closeStudioModal}
          >
            <div
              className="relative w-full max-w-7xl h-[92vh] flex flex-col rounded-2xl border border-zinc-800 bg-[#0c0e14] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Studio Header */}
              <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3 bg-[#0f121d] shrink-0">
                <div className="flex items-center gap-3">
                  <div className="grid h-8 w-8 place-items-center rounded-lg bg-teal-500/20 text-teal-400 border border-teal-500/30">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white tracking-tight leading-tight">
                      {displayTitle}
                    </h3>
                    <p className="font-mono text-[10.5px] text-zinc-400 mt-0.5">
                      Simultaneous Video &amp; Interactive Script Companion {questionRange && `• ${questionRange}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline-block font-mono text-[11px] text-zinc-500 mr-2">
                    Click any beat on the right to jump in the video
                  </span>
                  <button
                    type="button"
                    onClick={closeStudioModal}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-zinc-700 bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700 transition-colors cursor-pointer"
                    title="Exit Cinema Studio (Esc)"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Studio Dual Workspace */}
              <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
                {/* Left: Video Player */}
                <div className="lg:col-span-7 h-[300px] sm:h-[400px] lg:h-full border-b lg:border-b-0 lg:border-r border-zinc-800 overflow-hidden relative bg-black">
                  <video
                    ref={modalVideoRef}
                    src={currentSourceUrl}
                    playsInline
                    preload="metadata"
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onEnded={() => setIsPlaying(false)}
                    onError={handleVideoError}
                    onClick={togglePlay}
                    className="w-full h-full object-contain cursor-pointer"
                  />
                  {!isPlaying && (
                    <div
                      onClick={togglePlay}
                      className="absolute inset-0 flex items-center justify-center bg-black/35 cursor-pointer"
                    >
                      <div className="grid h-16 w-16 place-items-center rounded-full bg-white/95 text-zinc-900 shadow-xl">
                        <Play className="h-7 w-7 fill-current translate-x-0.5" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Right: Synchronized Interactive Script */}
                <div className="lg:col-span-5 h-full overflow-hidden">
                  {renderScriptCompanion(true)}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
