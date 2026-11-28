import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  HardDrive,
  Layers,
  Sparkles,
  Volume2,
  VolumeX,
  Youtube,
} from 'lucide-react';
import Component3DViewer from '../3d/Component3DViewer';
import { AR_TARGETS, getARTargetById } from '../../data/arTargetsData';
import { getComponentLearning, getYoutubeUrl } from '../../data/learningResources';
import { AppFooter } from '../common/UIPrimitives';

/**
 * Halaman Detail Informasi Objek AR (Terpisah dari Kamera Fullscreen)
 * - Clean, terstruktur, minimal text, ramah pelajar (card, ikon, poin singkat)
 * - Menampilkan visualisasi 3D interaktif, foto fisik asli, dan kartu marker
 * - Menyediakan Narasi Suara (TTS) dan tautan video belajar YouTube
 */
export default function ARDetailPage({ targetId = 'cpu', onSelectTarget, onBack }) {
  const target = getARTargetById(targetId);
  const learning = getComponentLearning(target.learningKey);
  const youtubeUrl = getYoutubeUrl(learning);

  const [visualMode, setVisualMode] = useState('3d'); // '3d' | 'photo' | 'marker'
  const [isSpeaking, setIsSpeaking] = useState(false);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  useEffect(() => {
    stopSpeech();
    return () => stopSpeech();
  }, [target.id]);

  const handleToggleTTS = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      stopSpeech();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(target.ttsNarration);
    const voices = window.speechSynthesis.getVoices();
    const idVoice =
      voices.find((v) => v.lang.startsWith('id') || v.lang.startsWith('in')) ||
      voices.find((v) => v.lang.startsWith('ms')) ||
      voices[0];
    if (idVoice) utterance.voice = idVoice;
    utterance.rate = 0.96;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const getTargetIcon = (id) => {
    if (id === 'ram') return Layers;
    if (id === 'ssd') return HardDrive;
    return Cpu;
  };
  const TargetIcon = getTargetIcon(target.id);

  return (
    <div className="min-h-[calc(100dvh-3.75rem)] lg:h-[calc(100vh-3.75rem)] lg:overflow-y-auto px-4 sm:px-8 lg:px-10 py-5 pb-12 max-w-6xl mx-auto w-full select-none">
      {/* 1. HEADER & NAVIGASI CEPAT */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200">
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            onBack?.();
          }}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:border-emerald-400 hover:bg-emerald-50/60 text-slate-700 hover:text-emerald-700 text-xs font-sans font-semibold transition-all active:scale-95 cursor-pointer shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Kamera AR</span>
        </button>

        {/* Quick Target Switcher */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-slate-200 shadow-2xs">
          {AR_TARGETS.map((item) => {
            const active = item.id === target.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTarget?.(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. GRID UTAMA (KIRI: VISUALISASI, KANAN: KARTU INFORMASI RINGKAS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* KOLOM KIRI: VISUALISASI OBJEK */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                Visualisasi Objek
              </span>
              <div className="inline-flex items-center rounded-lg bg-slate-100 border border-slate-200 p-0.5 text-[11px]">
                {[
                  { id: '3d', label: 'Model 3D' },
                  { id: 'photo', label: 'Foto Asli' },
                  { id: 'marker', label: 'Marker' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setVisualMode(tab.id)}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                      visualMode === tab.id
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Viewport */}
            <div className="h-60 sm:h-64 rounded-xl bg-slate-50 border border-slate-200 overflow-hidden flex items-center justify-center relative">
              {visualMode === '3d' && (
                <Component3DViewer
                  type={target.threeType}
                  category="Gaming"
                  heightClass="h-60 sm:h-64"
                />
              )}
              {visualMode === 'photo' && (
                <img
                  src={target.photoImg}
                  alt={target.name}
                  className="w-full h-full object-cover"
                />
              )}
              {visualMode === 'marker' && (
                <div className="w-full h-full bg-slate-950 p-4 flex items-center justify-center">
                  <img
                    src={target.markerImg}
                    alt={`Marker ${target.shortLabel}`}
                    className="max-h-full w-auto object-contain rounded-lg"
                  />
                </div>
              )}
            </div>

            {/* Audio TTS & Download Marker */}
            <div className="flex flex-wrap items-center gap-2.5 mt-3.5">
              <button
                type="button"
                onClick={handleToggleTTS}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-sans font-semibold flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer ${
                  isSpeaking
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-2xs'
                }`}
              >
                {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{isSpeaking ? 'Hentikan Suara' : 'Dengarkan Penjelasan'}</span>
              </button>

              <a
                href={target.markerImg}
                download={`marker-${target.id}.png`}
                className="py-2 px-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-sans font-semibold inline-flex items-center gap-1.5 transition-all active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Marker PNG</span>
              </a>
            </div>
          </div>

          {/* Highlight Chip */}
          <div className="rounded-xl bg-white border border-slate-200 p-4 shadow-2xs">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Ringkasan Cepat
            </span>
            <p className="text-xs font-mono font-bold text-emerald-700">
              {target.specsHighlight}
            </p>
          </div>
        </div>

        {/* KOLOM KANAN: INFORMASI TERSTRUKTUR */}
        <div className="lg:col-span-7 space-y-4">
          {/* Card Header Nama & Kategori */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                  <TargetIcon className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold uppercase ${target.accentBadge}`}>
                      {target.code}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[10px] font-mono font-semibold text-slate-600 uppercase">
                      {target.category}
                    </span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
                    {target.name}
                  </h1>
                  <p className="text-xs font-mono text-slate-500 mt-0.5">
                    {target.fullName}
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-3 pt-3 border-t border-slate-100 text-sm text-slate-700 font-sans leading-relaxed">
              {target.shortSummary}
            </p>
          </div>

          {/* Card Fungsi & Kegunaan */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Fungsi &amp; Kegunaan Utama</span>
            </h2>
            <ul className="space-y-2">
              {target.functionPoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 font-sans">
                  <span className="w-5 h-5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Grid Spesifikasi & Keunggulan */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Spesifikasi Utama */}
            <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-3">
                Spesifikasi Utama
              </h2>
              <div className="divide-y divide-slate-100">
                {Object.entries(target.specs).map(([k, v]) => (
                  <div key={k} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500 font-sans">{k}</span>
                    <span className="font-mono font-semibold text-slate-900 text-right">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Keunggulan */}
            <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs flex flex-col justify-between">
              <div>
                <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Keunggulan Produk
                </h2>
                <ul className="space-y-2.5">
                  {target.advantages.map((adv, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 font-sans leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{adv}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 w-full py-2.5 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-display font-bold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95"
              >
                <Youtube className="w-4 h-4" />
                <span>{learning.youtubeLabel || 'Tonton Video di YouTube'}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <AppFooter className="mt-6" />
    </div>
  );
}
