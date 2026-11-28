import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';

/**
 * MissionCompleteModal — Modern Educational Game Reward Screen
 * Shows Final Score, XP Earned, Accuracy, Correct/Wrong, Time, Max Combo,
 * Newly Unlocked Achievements, Level Progress, and 3 Action Buttons.
 */
export default function MissionCompleteModal({
  title = 'Challenge Selesai!',
  score = 0,
  xpEarned = 0,
  xpAdded = 0,
  accuracy = '100%',
  correctCount = null,
  wrongCount = null,
  timeSpent = '00:45',
  maxCombo = 0,
  newlyUnlocked = [],
  levelInfo = null,
  totalXp = 0,
  nextGameTitle = 'Challenge Berikutnya',
  onPlayAgain,
  onBackToHub,
  onNextChallenge,
}) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const [animatedXp, setAnimatedXp] = useState(0);

  useEffect(() => {
    let curS = 0;
    let curX = 0;
    const stepS = Math.max(1, Math.ceil(score / 28));
    const stepX = Math.max(1, Math.ceil(xpEarned / 28));
    const timer = setInterval(() => {
      curS = Math.min(score, curS + stepS);
      curX = Math.min(xpEarned, curX + stepX);
      setAnimatedScore(curS);
      setAnimatedXp(curX);
      if (curS >= score && curX >= xpEarned) {
        clearInterval(timer);
      }
    }, 24);
    return () => clearInterval(timer);
  }, [score, xpEarned]);

  const parsedAcc = parseInt(String(accuracy).replace(/[^0-9]/g, ''), 10) || 0;
  const showConfetti = parsedAcc >= 80 || newlyUnlocked.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 shadow-2xl text-center select-none overflow-hidden my-auto">
        {/* Subtle celebratory confetti dots on high accuracy / new achievement */}
        {showConfetti && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 overflow-hidden opacity-75">
            <span className="absolute left-[12%] top-3 w-2 h-2 rounded-full bg-emerald-400 animate-bounce" />
            <span className="absolute left-[28%] top-6 w-2 h-2 rounded-xs bg-amber-400 animate-ping" />
            <span className="absolute right-[26%] top-4 w-2 h-2 rounded-full bg-violet-400 animate-bounce" />
            <span className="absolute right-[14%] top-7 w-2 h-2 rounded-xs bg-emerald-500 animate-ping" />
          </div>
        )}

        {/* Reward Icon */}
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-3 shadow-xs">
          <Trophy className="w-8 h-8" />
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Hasil Permainan</span>
        </span>

        <h2 className="text-2xl font-bold font-display text-slate-900 tracking-tight">
          {title}
        </h2>

        {/* Primary Score & XP Banner */}
        <div className="grid grid-cols-2 gap-3 my-5">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-sans text-slate-500 block">Skor Akhir</span>
            <span className="text-2xl font-mono font-bold text-slate-900">
              {animatedScore}
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-[11px] font-sans text-amber-800 block">XP Diperoleh</span>
            <span className="text-2xl font-mono font-bold text-amber-700">
              +{animatedXp} XP
            </span>
            {xpAdded < xpEarned && (
              <span className="text-[10px] font-sans text-amber-700/80 block mt-0.5">
                {xpAdded > 0
                  ? `+${xpAdded} XP baru ditambahkan`
                  : 'Rekor XP game ini sudah diklaim'}
              </span>
            )}
          </div>
        </div>

        {/* Detailed Metrics Row */}
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-5 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] text-slate-400 block">Akurasi</span>
            <span className="font-mono font-bold text-emerald-700">{accuracy}</span>
          </div>
          {correctCount !== null && (
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] text-slate-400 block">Benar</span>
              <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                {correctCount}
              </span>
            </div>
          )}
          {wrongCount !== null && (
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] text-slate-400 block">Salah</span>
              <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1">
                <XCircle className="w-3 h-3 text-rose-500" />
                {wrongCount}
              </span>
            </div>
          )}
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] text-slate-400 block">Waktu</span>
            <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-500" />
              {timeSpent}
            </span>
          </div>
          {maxCombo > 1 && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200/80 col-span-3 sm:col-span-4 flex items-center justify-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-rose-500" />
              <span className="font-mono font-bold text-rose-700">
                Combo Tertinggi: x{maxCombo}
              </span>
            </div>
          )}
        </div>

        {/* Newly Unlocked Achievements */}
        {newlyUnlocked.length > 0 && (
          <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-left space-y-1.5 animate-fade-slide-up">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-emerald-600" />
              <span>Achievement Baru Terbuka!</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {newlyUnlocked.map((ach) => (
                <span
                  key={ach.id}
                  className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 text-xs font-semibold text-emerald-800 shadow-2xs"
                >
                  🏆 {ach.title}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Level Progress Bar */}
        {levelInfo && (
          <div className="mb-6 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-display font-bold text-slate-800">
                Level 0{levelInfo.level} — {levelInfo.name}
              </span>
              <span className="font-mono font-bold text-emerald-700">
                {totalXp.toLocaleString('id-ID')} XP ({levelInfo.progressPercent}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* 3 Action Buttons */}
        <div className="space-y-2.5">
          {onNextChallenge && (
            <button
              type="button"
              onClick={onNextChallenge}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-display font-bold shadow-sm inline-flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
            >
              <span>Lanjut: {nextGameTitle}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onPlayAgain}
              className="py-2.5 px-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-display font-semibold inline-flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Main Lagi</span>
            </button>

            <button
              type="button"
              onClick={onBackToHub}
              className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-display font-semibold inline-flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Challenge</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
