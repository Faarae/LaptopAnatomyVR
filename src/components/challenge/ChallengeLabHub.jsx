import React from 'react';
import {
  ArrowRight,
  Clock,
  Cpu,
  Crosshair,
  Crown,
  Flame,
  HelpCircle,
  Link2,
  Lock,
  Puzzle,
  Rocket,
  Search,
  Sparkles,
  Star,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import ChallengeCard from './ChallengeCard';
import Component3DViewer from '../3d/Component3DViewer';
import { ACHIEVEMENTS_CATALOG } from '../../utils/gamificationStorage';

export const CHALLENGES_LIST = [
  {
    id: 'quiz',
    number: '01',
    title: 'Quick Quiz',
    tagline: 'Jawab 10 pertanyaan seputar komponen dan teknologi laptop.',
    xpReward: 'Hingga +500 XP',
    difficulty: 'Mudah–Menengah',
    duration: '3–4 Menit',
    theme: 'emerald',
    threeType: 'cpu',
    image: '/images/components/pin-8.jpg',
    icon: HelpCircle,
  },
  {
    id: 'match',
    number: '02',
    title: 'Match It',
    tagline: 'Hubungkan komponen 3D laptop dengan fungsi utamanya.',
    xpReward: 'Hingga +400 XP',
    difficulty: 'Menengah',
    duration: '2–3 Menit',
    theme: 'violet',
    threeType: 'gpu',
    image: '/images/components/pin-1.jpg',
    icon: Link2,
  },
  {
    id: 'drag',
    number: '03',
    title: 'Drag & Place',
    tagline: 'Pasang CPU, RAM, dan SSD langsung ke soket motherboard 3D.',
    xpReward: 'Hingga +500 XP',
    difficulty: 'Praktik 3D',
    duration: '3–4 Menit',
    theme: 'amber',
    threeType: 'ram',
    image: '/images/components/pin-4.jpg',
    icon: Puzzle,
  },
  {
    id: 'find',
    number: '04',
    title: 'Find Component',
    tagline: 'Temukan lokasi komponen target pada papan PCB 3D interaktif.',
    xpReward: 'Hingga +500 XP',
    difficulty: 'Eksplorasi 3D',
    duration: '3 Menit',
    theme: 'teal',
    threeType: 'motherboard',
    image: '/images/components/pin-10.jpg',
    icon: Search,
  },
  {
    id: 'speed',
    number: '05',
    title: 'Speed Challenge',
    tagline: 'Identifikasi komponen secepat mungkin dan bangun Combo 5x!',
    xpReward: '5x Combo XP',
    difficulty: 'Cepat',
    duration: '45 Detik',
    theme: 'rose',
    threeType: 'fan',
    image: '/images/components/pin-2.jpg',
    icon: Timer,
  },
  {
    id: 'identify',
    number: '06',
    title: 'Hardware Identification',
    tagline: 'Jadilah detektif hardware: tebak komponen dari spesifikasinya.',
    xpReward: 'Hingga +500 XP',
    difficulty: 'Analisis',
    duration: '2–3 Menit',
    theme: 'sky',
    threeType: 'ssd',
    image: '/images/components/pin-3.jpg',
    icon: Cpu,
  },
];

const ACHIEVEMENT_ICONS = {
  Rocket,
  Star,
  Zap,
  Crosshair,
  Crown,
};

/**
 * ChallengeLabHub — CHALLENGE ARENA (Educational Gaming Platform Hub)
 * 1. Player Progress Section (Level, XP, Completed X/6, Progress Bar, Achievements)
 * 2. Featured Challenge (with Live 3D Component Preview)
 * 3. All 6 Distinct Challenge Cards
 */
export default function ChallengeLabHub({ onSelectGame, progress }) {
  const totalXp = progress?.totalXp || 0;
  const completedGames = progress?.completedGames || [];
  const bestScores = progress?.bestScores || {};
  const achievements = progress?.achievements || [];
  const levelInfo = progress?.levelInfo || {
    level: 1,
    name: 'Beginner',
    progressPercent: 0,
    xpToNext: 400,
    isMaxLevel: false,
  };

  // Recommend first uncompleted challenge (fallback to Quick Quiz)
  const featured =
    CHALLENGES_LIST.find((c) => !completedGames.includes(c.id)) || CHALLENGES_LIST[0];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-7 sm:py-9 pb-16 space-y-8 select-none">
      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-emerald-700 mb-1">
            <Trophy className="w-3.5 h-3.5" />
            <span>Educational Gaming Platform</span>
          </span>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-display text-slate-900 tracking-tight">
            CHALLENGE ARENA
          </h1>
          <p className="text-sm text-slate-600 font-sans mt-1">
            Uji kemampuanmu, selesaikan tantangan, dan kumpulkan XP!
          </p>
        </div>
      </div>

      {/* ── 1. PLAYER PROGRESS SECTION ── */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Level Badge & XP */}
          <div className="lg:col-span-5 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex flex-col items-center justify-center shadow-md shadow-emerald-600/20 shrink-0">
              <span className="text-[10px] font-mono uppercase opacity-85 leading-none">LVL</span>
              <span className="text-xl font-display font-bold leading-tight">
                0{levelInfo.level}
              </span>
            </div>
            <div className="min-w-0">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700 block">
                LEVEL 0{levelInfo.level} — {levelInfo.name}
              </span>
              <div className="flex items-baseline gap-2.5 mt-0.5">
                <span className="text-2xl font-display font-bold text-slate-900">
                  {totalXp.toLocaleString('id-ID')} XP
                </span>
                <span className="text-xs font-sans text-slate-500">
                  • Selesai: <strong className="text-slate-800">{completedGames.length}/6</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Progress Bar to Next Level */}
          <div className="lg:col-span-7 space-y-2">
            <div className="flex items-center justify-between text-xs font-sans">
              <span className="font-semibold text-slate-700">
                {levelInfo.isMaxLevel
                  ? 'Level Maksimal Tercapai!'
                  : `Progress menuju Level 0${levelInfo.level + 1}`}
              </span>
              <span className="font-mono font-bold text-emerald-700">
                {levelInfo.progressPercent}%
                {!levelInfo.isMaxLevel && (
                  <span className="text-slate-400 font-normal ml-1.5">
                    ({levelInfo.xpToNext} XP lagi)
                  </span>
                )}
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-100 border border-slate-200/80 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(levelInfo.progressPercent, totalXp > 0 ? 4 : 0)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Achievement Badges Strip */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mr-1">
            Achievements:
          </span>
          {ACHIEVEMENTS_CATALOG.map((ach) => {
            const unlocked = achievements.includes(ach.id);
            const AchIcon = ACHIEVEMENT_ICONS[ach.icon] || Star;
            return (
              <div
                key={ach.id}
                title={`${ach.title}: ${ach.desc}`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-sans transition-all ${
                  unlocked
                    ? 'bg-amber-50 border-amber-300 text-amber-900 font-semibold shadow-2xs'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                {unlocked ? (
                  <AchIcon className="w-3.5 h-3.5 text-amber-500" />
                ) : (
                  <Lock className="w-3 h-3 text-slate-400" />
                )}
                <span>{ach.title}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 2. FEATURED CHALLENGE ── */}
      <section className="rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-600 to-teal-600 text-white p-6 sm:p-7 shadow-lg shadow-emerald-600/15 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center overflow-hidden relative">
        <div className="lg:col-span-7 space-y-3 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/15 border border-white/20 text-[11px] font-mono font-bold uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 text-amber-300" />
            <span>Today&apos;s Featured Challenge</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold font-display tracking-tight">
            {featured.title}
          </h2>
          <p className="text-sm text-emerald-50 font-sans max-w-lg leading-relaxed">
            {featured.tagline}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs font-mono">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{featured.xpReward}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 text-white">
              <Clock className="w-3.5 h-3.5" />
              <span>{featured.duration}</span>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-white/15 text-white">
              {featured.difficulty}
            </span>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => onSelectGame?.(featured.id)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-emerald-50 text-emerald-700 font-display font-bold text-sm shadow-md active:scale-95 transition-all cursor-pointer group"
            >
              <span>Play Now</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* Live 3D Component Preview */}
        <div className="lg:col-span-5 h-48 sm:h-52 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-xs flex items-center justify-center overflow-hidden">
          <Component3DViewer
            type={featured.threeType}
            heightClass="h-48 sm:h-52"
            hideControls={true}
            hideHint={true}
            autoRotateSpeed={2.2}
          />
        </div>
      </section>

      {/* ── 3. ALL CHALLENGES GRID ── */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-bold font-display text-slate-900">
            All Challenges (6 Permainan)
          </h2>
          <span className="text-xs font-sans text-slate-500">
            Klik kartu untuk melihat panduan &amp; mulai bermain
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CHALLENGES_LIST.map((challenge) => (
            <ChallengeCard
              key={challenge.id}
              id={challenge.id}
              number={challenge.number}
              title={challenge.title}
              tagline={challenge.tagline}
              xpReward={challenge.xpReward}
              difficulty={challenge.difficulty}
              duration={challenge.duration}
              theme={challenge.theme}
              image={challenge.image}
              icon={challenge.icon}
              isCompleted={completedGames.includes(challenge.id)}
              bestScore={bestScores[challenge.id] || 0}
              onSelect={onSelectGame}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
