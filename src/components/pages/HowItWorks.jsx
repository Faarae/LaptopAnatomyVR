import React, { useState, useRef } from 'react';
import {
  ArrowRight,
  Box,
  Camera,
  CheckCircle2,
  Compass,
  Eye,
  Info,
  Keyboard,
  Lightbulb,
  MousePointerClick,
  ScanLine,
  Smartphone,
  Sparkles,
  Sun,
  Monitor,
} from 'lucide-react';
import { AppFooter, PageHeader, PrimaryButton, SecondaryButton, SectionHeader } from '../common/UIPrimitives';

const AR_STEPS = [
  { num: '1', icon: Smartphone, title: 'Buka Edukasi AR', desc: 'Pilih menu Edukasi AR pada navigasi.' },
  { num: '2', icon: Camera, title: 'Izinkan Kamera', desc: 'Berikan izin akses kamera pada browser.' },
  { num: '3', icon: ScanLine, title: 'Arahkan ke Marker', desc: 'Bidik kartu marker CPU, RAM, atau SSD.' },
  { num: '4', icon: Sparkles, title: 'Lihat Objek 3D', desc: 'Model 3D muncul langsung di atas marker.' },
  { num: '5', icon: Info, title: 'Tekan Information', desc: 'Buka halaman detail komponen kapan saja.' },
];

const VR_STEPS = [
  { num: '1', icon: Box, title: 'Buka Edukasi VR', desc: 'Pilih Ruang Virtual 3D dari menu utama.' },
  { num: '2', icon: Compass, title: 'Masuk Ruang Virtual', desc: 'Lihat 3 meja kayu kategori laptop di depanmu.' },
  { num: '3', icon: Keyboard, title: 'Bergerak dengan Keyboard', desc: 'Tekan W A S D untuk berjalan mendekati meja.' },
  { num: '4', icon: Eye, title: 'Dekati Meja Laptop', desc: 'Pilih meja Gaming, Creator, atau Productivity.' },
  { num: '5', icon: MousePointerClick, title: 'Pilih Komponen 3D', desc: 'Klik pin komponen yang ingin dipelajari.' },
  { num: '6', icon: Info, title: 'Baca Informasi', desc: 'Lihat fungsi singkat atau tonton video YouTube.' },
];

const LEARNING_TIPS = [
  {
    icon: Monitor,
    title: 'Gunakan Layar Lega untuk VR',
    desc: 'Ruang virtual 3D paling nyaman dijelajahi menggunakan layar laptop atau desktop.',
  },
  {
    icon: Sun,
    title: 'Pencahayaan Baik untuk AR',
    desc: 'Pastikan kartu marker cukup terang agar kamera cepat mengenali objek AR.',
  },
  {
    icon: Lightbulb,
    title: 'Eksplorasi & Uji Pemahaman',
    desc: 'Setelah mengenal komponen, coba kuis dan perakitan di Challenge Arena.',
  },
];

/**
 * Halaman Panduan — Interactive Learning Guide
 * Visual, ringkas, ramah pelajar dengan panduan AR, panduan VR + ilustrasi keyboard, dan tips belajar.
 */
export default function HowItWorks({ onNavigate }) {
  const [activeGuide, setActiveGuide] = useState('ar'); // 'ar' | 'vr'
  const detailSectionRef = useRef(null);

  const handleSelectGuide = (mode) => {
    setActiveGuide(mode);
    detailSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-10 pb-16 space-y-10 select-none">
      {/* 1. HERO SECTION */}
      <PageHeader
        align="center"
        title="Panduan Penggunaan"
        subtitle="Pelajari cara menjelajahi dunia hardware laptop melalui AR dan VR."
      />

      {/* 2. PILIHAN PANDUAN (2 CARD UTAMA: AR & VR) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Card 1: Panduan AR */}
        <div
          onClick={() => handleSelectGuide('ar')}
          className={`rounded-2xl bg-white p-6 border transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-2xs hover:shadow-md ${
            activeGuide === 'ar'
              ? 'border-emerald-500 ring-2 ring-emerald-500/15'
              : 'border-slate-200 hover:border-emerald-300'
          }`}
        >
          <div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <Smartphone className="w-6 h-6" strokeWidth={1.8} />
            </div>
            <h2 className="text-lg font-bold font-display text-slate-900">
              Panduan AR
            </h2>
            <p className="text-sm text-slate-600 font-sans mt-1.5 leading-relaxed">
              Pelajari komponen laptop langsung melalui kamera smartphone.
            </p>
          </div>

          <div className="mt-5">
            <PrimaryButton
              onClick={(e) => {
                e.stopPropagation();
                handleSelectGuide('ar');
              }}
              className="w-full sm:w-auto"
            >
              <span>Pelajari AR</span>
              <ArrowRight className="w-4 h-4" />
            </PrimaryButton>
          </div>
        </div>

        {/* Card 2: Panduan VR */}
        <div
          onClick={() => handleSelectGuide('vr')}
          className={`rounded-2xl bg-white p-6 border transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-2xs hover:shadow-md ${
            activeGuide === 'vr'
              ? 'border-emerald-500 ring-2 ring-emerald-500/15'
              : 'border-slate-200 hover:border-emerald-300'
          }`}
        >
          <div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <Box className="w-6 h-6" strokeWidth={1.8} />
            </div>
            <h2 className="text-lg font-bold font-display text-slate-900">
              Panduan VR
            </h2>
            <p className="text-sm text-slate-600 font-sans mt-1.5 leading-relaxed">
              Jelajahi ruangan virtual dan kenali komponen laptop dalam 3D.
            </p>
          </div>

          <div className="mt-5">
            <PrimaryButton
              onClick={(e) => {
                e.stopPropagation();
                handleSelectGuide('vr');
              }}
              className="w-full sm:w-auto"
            >
              <span>Pelajari VR</span>
              <ArrowRight className="w-4 h-4" />
            </PrimaryButton>
          </div>
        </div>
      </div>

      {/* 3. LANGKAH VISUAL INTERAKTIF (AR ATAU VR) */}
      <section
        ref={detailSectionRef}
        className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-6 scroll-mt-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold font-display text-slate-900">
              {activeGuide === 'ar' ? 'Langkah Menggunakan AR' : 'Langkah Menjelajahi VR'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-sans mt-0.5">
              {activeGuide === 'ar'
                ? 'Ikuti 5 langkah singkat berikut untuk memindai komponen laptop.'
                : 'Ikuti 6 langkah singkat berikut untuk mengeksplorasi ruang virtual 3D.'}
            </p>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveGuide('ar')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-display font-semibold transition-all cursor-pointer ${
                activeGuide === 'ar'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Panduan AR
            </button>
            <button
              type="button"
              onClick={() => setActiveGuide('vr')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-display font-semibold transition-all cursor-pointer ${
                activeGuide === 'vr'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Panduan VR
            </button>
          </div>
        </div>

        {/* Visual Step Cards */}
        {activeGuide === 'ar' ? (
          <div className="space-y-6 animate-fade-slide-up">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {AR_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 flex flex-col gap-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-emerald-600 flex items-center justify-center shadow-2xs">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-mono font-bold text-slate-400">
                        0{step.num}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold font-display text-slate-900">
                      {step.title}
                    </h3>
                    <p className="text-xs text-slate-600 font-sans leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2 text-xs text-slate-500 font-sans">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Mendukung 3 kartu marker: CPU, RAM, dan SSD.</span>
              </div>
              <PrimaryButton onClick={() => onNavigate('webar')}>
                <span>Buka Kamera AR</span>
                <ArrowRight className="w-4 h-4" />
              </PrimaryButton>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-fade-slide-up">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {VR_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 flex items-start gap-3"
                  >
                    <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-emerald-600 flex items-center justify-center shrink-0 shadow-2xs">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono font-bold text-emerald-700">
                        Langkah {step.num}
                      </span>
                      <h3 className="text-sm font-bold font-display text-slate-900">
                        {step.title}
                      </h3>
                      <p className="text-xs text-slate-600 font-sans mt-0.5 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Visualisasi Kontrol Keyboard VR */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-sm font-bold font-display text-slate-900">
                  Kontrol Navigasi Ruang VR
                </h3>
                <p className="text-xs text-slate-600 font-sans mt-1">
                  Gunakan keyboard untuk berjalan dan mouse untuk melihat sekitar.
                </p>
                <div className="flex flex-wrap gap-2 mt-3 text-xs text-slate-700 font-sans">
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200">
                    <strong>Q / E</strong>: Turun / Naik kamera
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200">
                    <strong>Drag Mouse</strong>: Putar pandangan
                  </span>
                </div>
              </div>

              {/* Ilustrasi Tombol WASD */}
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                <div className="flex flex-col items-center">
                  <div className="w-11 h-11 rounded-xl bg-white border-2 border-emerald-500 shadow-2xs flex flex-col items-center justify-center">
                    <span className="font-mono font-bold text-sm text-slate-900 leading-none">W</span>
                    <span className="text-[9px] text-emerald-700 font-semibold mt-0.5">Maju</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {[
                    { key: 'A', label: 'Kiri' },
                    { key: 'S', label: 'Mundur' },
                    { key: 'D', label: 'Kanan' },
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="w-11 h-11 rounded-xl bg-white border border-slate-300 shadow-2xs flex flex-col items-center justify-center"
                    >
                      <span className="font-mono font-bold text-sm text-slate-900 leading-none">
                        {item.key}
                      </span>
                      <span className="text-[9px] text-slate-500 font-medium mt-0.5">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <SecondaryButton onClick={() => onNavigate('challenge-lab')}>
                <span>Coba Challenge Arena</span>
              </SecondaryButton>
              <PrimaryButton onClick={() => onNavigate('vr-room')}>
                <span>Masuk Ruang VR 3D</span>
                <ArrowRight className="w-4 h-4" />
              </PrimaryButton>
            </div>
          </div>
        )}
      </section>

      {/* 4. TIPS BELAJAR */}
      <section className="space-y-4">
        <SectionHeader
          title="Tips Belajar"
          subtitle="Saran singkat agar pengalaman AR dan VR lebih lancar."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {LEARNING_TIPS.map((tip) => {
            const Icon = tip.icon;
            return (
              <div
                key={tip.title}
                className="rounded-2xl bg-white border border-slate-200 p-4 flex items-start gap-3 shadow-2xs"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold font-display text-slate-900">
                    {tip.title}
                  </h3>
                  <p className="text-xs text-slate-600 font-sans mt-1 leading-relaxed">
                    {tip.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <AppFooter />
    </div>
  );
}
