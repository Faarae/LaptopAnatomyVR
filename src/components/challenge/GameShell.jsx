import React, { useState, useEffect } from 'react';
import { ArrowLeft, Volume2, VolumeX, Info } from 'lucide-react';
import { isSfxMuted, toggleSfxMuted, subscribeSfxMute } from '../../utils/soundEffects';

/**
 * GameShell — Clean Focused Challenge Workspace Bar
 */
export default function GameShell({
  title = 'Challenge',
  score = 0,
  scoreDelta = 0,
  currentStep = 1,
  totalSteps = 4,
  hintText = '',
  onBackToHub,
  children,
}) {
  const [showHint, setShowHint] = useState(false);
  const [showDelta, setShowDelta] = useState(false);
  const [displayScore, setDisplayScore] = useState(score);
  const [sfxMuted, setSfxMutedState] = useState(() => isSfxMuted());

  useEffect(() => {
    return subscribeSfxMute((muted) => setSfxMutedState(muted));
  }, []);

  useEffect(() => {
    if (displayScore === score) return;
    const diff = score - displayScore;
    const step = Math.max(1, Math.ceil(Math.abs(diff) / 14));
    const timer = setInterval(() => {
      setDisplayScore((prev) => {
        if (prev < score) return Math.min(score, prev + step);
        if (prev > score) return Math.max(score, prev - step);
        clearInterval(timer);
        return score;
      });
    }, 20);
    return () => clearInterval(timer);
  }, [score, displayScore]);

  useEffect(() => {
    if (scoreDelta > 0) {
      setShowDelta(true);
      const timer = setTimeout(() => setShowDelta(false), 1200);
      return () => clearTimeout(timer);
    }
  }, [scoreDelta, score]);

  const progressPct = Math.min(100, Math.round((currentStep / Math.max(totalSteps, 1)) * 100));

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col justify-between select-none relative animate-fade-slide-up">
      {/* 1. CLEAN ACTIVITY TOP BAR */}
      <div className="rounded-2xl bg-white border border-slate-200/90 px-4 py-3 mb-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        {/* Left: Back to Challenge Zone */}
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 active:scale-95 transition-all text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Challenge</span>
        </button>

        {/* Center: Title & Progress Bar */}
        <div className="flex items-center gap-3">
          <span className="font-display text-sm font-bold text-slate-900">
            {title}
          </span>
          <div className="w-24 sm:w-32 h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-xs font-mono text-slate-500">
            {currentStep}/{totalSteps}
          </span>
        </div>

        {/* Right: Score, Hint & Audio */}
        <div className="flex items-center gap-2">
          <div className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-800 font-mono text-xs font-bold">
            <span>{displayScore} XP</span>
            {showDelta && (
              <div className="absolute -bottom-7 right-0 text-[11px] font-mono font-bold text-emerald-700 bg-white px-2 py-0.5 rounded-lg border border-emerald-300 shadow-sm animate-bounce">
                +{scoreDelta} XP
              </div>
            )}
          </div>

          {hintText && (
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold active:scale-95 transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                showHint
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>Petunjuk</span>
            </button>
          )}

          <button
            type="button"
            data-no-sfx="true"
            onClick={() => setSfxMutedState(toggleSfxMuted())}
            title={sfxMuted ? 'Aktifkan Suara' : 'Matikan Suara'}
            className={`p-2 rounded-xl border transition-all active:scale-95 cursor-pointer ${
              sfxMuted
                ? 'bg-slate-100 border-slate-200 text-slate-400'
                : 'bg-white border-slate-200 text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            {sfxMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 2. HINT CARD */}
      {showHint && hintText && (
        <div className="w-full max-w-2xl mx-auto mb-4 animate-fade-slide-up">
          <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs sm:text-sm font-sans text-slate-700 leading-relaxed">
            <strong className="text-emerald-800 font-semibold mr-1.5">Petunjuk:</strong>
            {hintText}
          </div>
        </div>
      )}

      {/* 3. MAIN CHALLENGE VIEWPORT */}
      <div className="w-full flex-1">{children}</div>
    </div>
  );
}
