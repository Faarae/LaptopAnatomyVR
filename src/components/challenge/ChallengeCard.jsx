import React from 'react';
import { ArrowRight, CheckCircle2, Clock, Sparkles } from 'lucide-react';

const THEME_MAP = {
  emerald: {
    bannerBg: 'from-emerald-500/15 via-teal-500/10 to-white',
    iconBox: 'bg-emerald-600 text-white shadow-emerald-600/25',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    btn: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20',
    ring: 'hover:border-emerald-400',
  },
  violet: {
    bannerBg: 'from-violet-500/15 via-purple-500/10 to-white',
    iconBox: 'bg-violet-600 text-white shadow-violet-600/25',
    badge: 'bg-violet-50 text-violet-700 border-violet-200',
    btn: 'bg-violet-600 hover:bg-violet-500 text-white shadow-violet-600/20',
    ring: 'hover:border-violet-400',
  },
  amber: {
    bannerBg: 'from-amber-500/15 via-orange-500/10 to-white',
    iconBox: 'bg-amber-500 text-white shadow-amber-500/25',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    btn: 'bg-amber-500 hover:bg-amber-400 text-white shadow-amber-500/20',
    ring: 'hover:border-amber-400',
  },
  teal: {
    bannerBg: 'from-teal-500/15 via-cyan-500/10 to-white',
    iconBox: 'bg-teal-600 text-white shadow-teal-600/25',
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    btn: 'bg-teal-600 hover:bg-teal-500 text-white shadow-teal-600/20',
    ring: 'hover:border-teal-400',
  },
  rose: {
    bannerBg: 'from-rose-500/15 via-pink-500/10 to-white',
    iconBox: 'bg-rose-600 text-white shadow-rose-600/25',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    btn: 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/20',
    ring: 'hover:border-rose-400',
  },
  sky: {
    bannerBg: 'from-sky-500/15 via-blue-500/10 to-white',
    iconBox: 'bg-sky-600 text-white shadow-sky-600/25',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    btn: 'bg-sky-600 hover:bg-sky-500 text-white shadow-sky-600/20',
    ring: 'hover:border-sky-400',
  },
};

/**
 * ChallengeCard — Gamified Card with Distinct Visual Identity per Game
 */
export default function ChallengeCard({
  id,
  number,
  title,
  tagline,
  xpReward,
  difficulty,
  duration,
  theme = 'emerald',
  image,
  icon: Icon,
  isCompleted = false,
  bestScore = 0,
  onSelect,
}) {
  const t = THEME_MAP[theme] || THEME_MAP.emerald;

  return (
    <div
      onClick={() => onSelect?.(id)}
      data-sfx="click"
      className={`group rounded-2xl bg-white border border-slate-200 ${t.ring} shadow-2xs hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between overflow-hidden cursor-pointer select-none`}
    >
      {/* Top Visual Identity Banner */}
      <div className={`relative p-4 pb-3 bg-gradient-to-br ${t.bannerBg} border-b border-slate-100`}>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div className={`w-10 h-10 rounded-xl ${t.iconBox} shadow-sm flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105`}>
              {Icon && <Icon className="w-5 h-5" strokeWidth={2} />}
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold text-slate-500 block">
                GAME {number}
              </span>
              <span className={`inline-block px-2 py-0.5 rounded-md border text-[10px] font-semibold ${t.badge}`}>
                {difficulty}
              </span>
            </div>
          </div>

          {/* Hardware Visual Thumbnail */}
          {image && (
            <div className="w-12 h-12 rounded-xl overflow-hidden border border-white shadow-xs bg-slate-100 shrink-0">
              <img
                src={image}
                alt={title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
            </div>
          )}
        </div>

        {/* Status & Reward Strip */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 font-mono text-[11px] font-bold">
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>{xpReward}</span>
          </span>

          {isCompleted ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Selesai</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-sans text-slate-500">
              <Clock className="w-3 h-3" />
              <span>{duration}</span>
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-base sm:text-lg font-bold font-display text-slate-900">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 font-sans mt-1 line-clamp-2 leading-relaxed">
            {tagline}
          </p>

          {bestScore > 0 && (
            <p className="mt-2.5 text-[11px] font-mono font-semibold text-emerald-700">
              Skor Terbaik: {bestScore} pts
            </p>
          )}
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect?.(id);
          }}
          className={`mt-4 w-full py-2.5 px-4 rounded-xl font-display font-semibold text-xs sm:text-sm shadow-sm active:scale-95 transition-all inline-flex items-center justify-center gap-2 cursor-pointer ${t.btn}`}
        >
          <span>{isCompleted ? 'Main Lagi' : 'Play'}</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  );
}
