import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Gamepad2,
  Sparkles,
  Target,
} from 'lucide-react';
import Component3DViewer from '../3d/Component3DViewer';

const BRIEFING_CONFIGS = {
  quiz: {
    title: 'Quick Quiz',
    subtitle: 'Interactive Knowledge Quiz',
    goal: 'Uji pemahamanmu mengenai komponen, fungsi, dan teknologi hardware laptop.',
    difficulty: 'Mudah–Menengah',
    duration: '3–4 Menit',
    xpReward: 'Hingga +500 XP',
    control: 'Klik 1 dari 4 pilihan jawaban',
    threeType: 'cpu',
    steps: [
      'Kamu akan mendapatkan 10 pertanyaan acak.',
      'Setiap soal memiliki 4 pilihan jawaban & timer 30 detik.',
      'Dapatkan feedback langsung & penjelasan singkat tiap soal.',
      'Selesaikan semua soal untuk bonus penyelesaian.',
    ],
    scoring: [
      { label: 'Jawaban Benar', value: '+50 pts' },
      { label: 'Jawaban Salah', value: '0 pts' },
      { label: 'Bonus Selesai', value: '+50 pts' },
    ],
  },
  match: {
    title: 'Match It',
    subtitle: 'Component Matching Game',
    goal: 'Hubungkan setiap komponen 3D laptop dengan fungsi utamanya secara tepat.',
    difficulty: 'Menengah',
    duration: '2–3 Menit',
    xpReward: 'Hingga +400 XP',
    control: 'Klik kartu komponen kiri lalu kartu fungsi kanan',
    threeType: 'gpu',
    steps: [
      'Amati kartu komponen 3D di kolom sebelah kiri.',
      'Baca daftar fungsi komponen di kolom sebelah kanan.',
      'Klik pasangan komponen dan fungsi yang tepat.',
      'Jawab beruntun tanpa salah untuk membangun combo!',
    ],
    scoring: [
      { label: 'Pasangan Benar', value: '+80 pts' },
      { label: 'Pasangan Salah', value: '0 pts' },
      { label: 'Bonus Performa', value: '+80 pts' },
    ],
  },
  drag: {
    title: 'Drag & Place',
    subtitle: '3D Laptop Assembly',
    goal: 'Kenali posisi fisik komponen dengan merakitnya langsung ke soket motherboard 3D.',
    difficulty: 'Praktik 3D',
    duration: '3–4 Menit',
    xpReward: 'Hingga +500 XP',
    control: 'Drag atau klik komponen lalu pilih soket target 3D',
    threeType: 'ram',
    steps: [
      'Lihat daftar komponen pada area inventory.',
      'Tarik (drag) atau klik komponen 3D yang ingin dipasang.',
      'Letakkan pada soket motherboard yang sesuai.',
      'Selesaikan seluruh pemasangan untuk menyelesaikan rakitan.',
    ],
    scoring: [
      { label: 'Pemasangan Benar', value: '+100 pts' },
      { label: 'Pemasangan Salah', value: '-20 pts' },
      { label: 'Bonus Selesai', value: '+50 pts' },
    ],
  },
  find: {
    title: 'Find Component',
    subtitle: 'Interactive 3D Hardware Scanner',
    goal: 'Latih ketelitianmu mengenali lokasi fisik komponen pada papan motherboard 3D.',
    difficulty: 'Eksplorasi 3D',
    duration: '3 Menit',
    xpReward: 'Hingga +500 XP',
    control: 'Putar kamera 360° & klik pin komponen target',
    threeType: 'motherboard',
    steps: [
      'Baca nama komponen target yang harus ditemukan.',
      'Putar dan zoom model motherboard 3D untuk memindai.',
      'Klik langsung pin komponen yang sesuai pada motherboard.',
      'Temukan seluruh 5 komponen target untuk menang.',
    ],
    scoring: [
      { label: 'Target Benar', value: '+100 pts' },
      { label: 'Klik Salah', value: '-25 pts' },
      { label: 'Bonus Selesai', value: '+50 pts' },
    ],
  },
  speed: {
    title: 'Speed Challenge',
    subtitle: 'Hardware Recognition Sprint',
    goal: 'Uji kecepatanmu mengenali komponen 3D sebelum waktu 45 detik habis!',
    difficulty: 'Cepat',
    duration: '45 Detik',
    xpReward: '5x Combo XP',
    control: 'Klik nama komponen yang tepat secepat mungkin',
    threeType: 'fan',
    steps: [
      'Model komponen 3D muncul bergantian di tengah layar.',
      'Pilih nama komponen yang benar secepat mungkin.',
      'Jawaban benar berturut-turut meningkatkan Combo hingga x5!',
      'Hindari kesalahan agar combo tidak ter-reset.',
    ],
    scoring: [
      { label: 'Jawaban Benar', value: '+50 pts' },
      { label: 'Combo x2 / x3', value: '+10 / +20' },
      { label: 'Combo x5', value: '+50 bonus' },
    ],
  },
  identify: {
    title: 'Hardware Identification',
    subtitle: 'Hardware Detective',
    goal: 'Identifikasi nama komponen laptop berdasarkan petunjuk spesifikasi teknisnya.',
    difficulty: 'Analisis',
    duration: '2–3 Menit',
    xpReward: 'Hingga +500 XP',
    control: 'Baca spesifikasi & pilih 1 jawaban yang cocok',
    threeType: 'ssd',
    steps: [
      'Baca petunjuk dan lembar spesifikasi komponen.',
      'Amati model 3D komponen sebagai bantuan visual.',
      'Pilih nama komponen yang paling sesuai.',
      'Selesaikan seluruh 5 kasus detektif hardware.',
    ],
    scoring: [
      { label: 'Identifikasi Benar', value: '+100 pts' },
      { label: 'Identifikasi Salah', value: '0 pts' },
      { label: 'Bonus Performa', value: 'Hingga +100' },
    ],
  },
};

/**
 * GameBriefingView — Mandatory Pre-Game Briefing ("GAME BRIEFING / HOW TO PLAY")
 */
export default function GameBriefingView({ gameId, onStartGame, onBackToHub }) {
  const cfg = BRIEFING_CONFIGS[gameId] || BRIEFING_CONFIGS.quiz;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 select-none animate-fade-slide-up">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/60 text-slate-700 hover:text-emerald-700 text-xs font-semibold transition-all cursor-pointer shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Challenge Arena</span>
        </button>

        <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono text-xs font-bold uppercase">
          Game Briefing • How to Play
        </span>
      </div>

      {/* Main 2-Column Briefing Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Visual 3D Preview & Metadata */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="h-48 sm:h-52 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center overflow-hidden mb-4">
              <Component3DViewer
                key={cfg.threeType}
                type={cfg.threeType}
                heightClass="h-48 sm:h-52"
                hideControls={true}
                hideHint={true}
                autoRotateSpeed={2.2}
              />
            </div>

            <h1 className="text-2xl font-bold font-display text-slate-900">
              {cfg.title}
            </h1>
            <p className="text-xs font-mono text-emerald-700 font-semibold mt-0.5">
              {cfg.subtitle}
            </p>
          </div>

          <div className="mt-5 space-y-2.5">
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Reward</span>
              </span>
              <span className="font-mono text-xs font-bold text-amber-800">
                {cfg.xpReward}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">
                  Estimasi Waktu
                </span>
                <span className="font-semibold text-slate-800 inline-flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  {cfg.duration}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">
                  Kesulitan
                </span>
                <span className="font-semibold text-slate-800 block mt-0.5">
                  {cfg.difficulty}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Goal, Steps, Controls, Scoring & CTA */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            {/* Tujuan */}
            <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 flex items-start gap-2.5">
              <Target className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-800 block">
                  Tujuan Permainan
                </span>
                <p className="text-xs sm:text-sm text-slate-800 font-sans mt-0.5">
                  {cfg.goal}
                </p>
              </div>
            </div>

            {/* Cara Bermain */}
            <div>
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Cara Bermain
              </h2>
              <div className="space-y-2">
                {cfg.steps.map((step, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/70"
                  >
                    <span className="w-5 h-5 rounded-md bg-emerald-600 text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="text-xs sm:text-sm text-slate-700 font-sans">
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Kontrol */}
            <div className="flex items-center gap-2 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
              <Gamepad2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Kontrol:</strong> {cfg.control}
              </span>
            </div>

            {/* Sistem Penilaian */}
            <div>
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-2">
                Sistem Penilaian (Scoring)
              </h2>
              <div className="grid grid-cols-3 gap-2">
                {cfg.scoring.map((s) => (
                  <div
                    key={s.label}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center"
                  >
                    <span className="text-[10px] text-slate-500 block">{s.label}</span>
                    <span className="text-xs font-mono font-bold text-slate-900 mt-0.5 block">
                      {s.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onBackToHub}
              className="w-full sm:w-auto px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-display font-semibold cursor-pointer transition-all"
            >
              Kembali
            </button>
            <button
              type="button"
              onClick={onStartGame}
              className="w-full sm:flex-1 py-3 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-sm shadow-md shadow-emerald-600/20 active:scale-95 transition-all inline-flex items-center justify-center gap-2 cursor-pointer group"
            >
              <span>Mulai Permainan</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
