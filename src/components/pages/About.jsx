import React from 'react';
import {
  ArrowRight,
  Box,
  Cpu,
  Layers,
  MousePointerClick,
  Smartphone,
} from 'lucide-react';
import { AppFooter, PrimaryButton, SecondaryButton, SectionHeader } from '../common/UIPrimitives';

const LEARNING_GOALS = [
  {
    icon: Cpu,
    title: 'Mengenal Hardware',
    desc: 'Memahami berbagai komponen penting di dalam laptop.',
  },
  {
    icon: Layers,
    title: 'Memahami Fungsi',
    desc: 'Mengetahui peran setiap komponen dalam kinerja sistem.',
  },
  {
    icon: Box,
    title: 'Eksplorasi 3D',
    desc: 'Melihat bentuk dan susunan komponen secara lebih nyata.',
  },
  {
    icon: MousePointerClick,
    title: 'Belajar Interaktif',
    desc: 'Memahami materi melalui pengalaman eksplorasi langsung.',
  },
];

/**
 * Halaman Tentang — About Our Learning Platform
 * Clean, visual, dan ramah pelajar (bukan dokumen panjang).
 */
export default function About({ onNavigate }) {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12 pb-16 space-y-12 select-none">
      {/* 1. HERO SECTION */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <h1 className="text-3xl sm:text-4xl font-bold font-display text-slate-900 tracking-tight leading-tight">
            Kenali Laptop Lebih Dekat
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-sans leading-relaxed">
            Belajar memahami hardware laptop melalui pengalaman Augmented Reality dan Virtual Reality yang interaktif.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <PrimaryButton onClick={() => onNavigate('vr-room')}>
              <span>Mulai Belajar</span>
              <ArrowRight className="w-4 h-4" />
            </PrimaryButton>
            <SecondaryButton onClick={() => onNavigate('how-it-works')}>
              <span>Lihat Panduan</span>
            </SecondaryButton>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl bg-white border border-slate-200 p-3 shadow-xs overflow-hidden">
            <img
              src="/images/laptop-exploded-hero.jpg"
              alt="Ilustrasi Anatomi Hardware Laptop"
              className="w-full aspect-[16/10] object-cover rounded-xl bg-slate-50"
            />
          </div>
        </div>
      </section>

      {/* 2. TENTANG APLIKASI (2 KOLOM: VISUAL + DESKRIPSI SINGKAT) */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-2xs grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-5">
          <img
            src="/images/laptop-b.jpg"
            alt="Laptop Anatomy Education"
            className="w-full aspect-[16/10] object-cover rounded-xl border border-slate-200 bg-slate-100"
          />
        </div>
        <div className="md:col-span-7 space-y-2.5">
          <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
            Apa itu Laptop Anatomy Education?
          </h2>
          <p className="text-sm text-slate-600 font-sans leading-relaxed">
            Laptop Anatomy Education merupakan media pembelajaran interaktif yang membantu pelajar mengenal komponen dan teknologi hardware laptop melalui visualisasi AR dan eksplorasi VR.
          </p>
        </div>
      </section>

      {/* 3. TEKNOLOGI YANG DIGUNAKAN (2 CARD UTAMA: AR & VR) */}
      <section className="space-y-4">
        <SectionHeader
          title="Teknologi yang Digunakan"
          subtitle="Dua cara interaktif untuk mempelajari struktur hardware laptop."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Card AR */}
          <div
            onClick={() => onNavigate('webar')}
            className="group rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 p-6 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
                <Smartphone className="w-6 h-6" strokeWidth={1.8} />
              </div>
              <h3 className="text-lg font-bold font-display text-slate-900 group-hover:text-emerald-700 transition-colors">
                Augmented Reality (AR)
              </h3>
              <p className="text-sm text-slate-600 font-sans mt-1.5 leading-relaxed">
                Kenali objek dan informasi hardware laptop melalui kamera smartphone.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-display font-semibold text-emerald-700">
              <span>Coba Kamera AR</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </div>

          {/* Card VR */}
          <div
            onClick={() => onNavigate('vr-room')}
            className="group rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 p-6 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
                <Box className="w-6 h-6" strokeWidth={1.8} />
              </div>
              <h3 className="text-lg font-bold font-display text-slate-900 group-hover:text-emerald-700 transition-colors">
                Virtual Reality (VR)
              </h3>
              <p className="text-sm text-slate-600 font-sans mt-1.5 leading-relaxed">
                Jelajahi lingkungan virtual untuk memahami bentuk dan fungsi komponen laptop.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-display font-semibold text-emerald-700">
              <span>Masuk Ruang VR 3D</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </section>

      {/* 4. TUJUAN PEMBELAJARAN (4 CARD SEDERHANA) */}
      <section className="space-y-4">
        <SectionHeader
          title="Tujuan Pembelajaran"
          subtitle="Empat fokus utama yang membantu pelajar memahami perangkat keras."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LEARNING_GOALS.map((goal) => {
            const Icon = goal.icon;
            return (
              <div
                key={goal.title}
                className="rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5" strokeWidth={1.8} />
                </div>
                <h3 className="text-sm font-bold font-display text-slate-900">
                  {goal.title}
                </h3>
                <p className="text-xs text-slate-600 font-sans mt-1 leading-relaxed">
                  {goal.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. INFORMASI PROYEK RINGKAS */}
      <AppFooter />
    </div>
  );
}
