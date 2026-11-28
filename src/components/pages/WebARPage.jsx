import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  Compass,
  Download,
  Info,
  Loader2,
  Maximize,
  Minimize,
  Minus,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  RotateCw,
  ScanLine,
  Volume2,
  X,
} from 'lucide-react';
import { AR_TARGETS } from '../../data/arTargetsData';
import { playSuccessChime } from '../../utils/soundEffects';
import {
  AppFooter,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
} from '../common/UIPrimitives';

const ERROR_COPY = {
  'permission-denied': {
    title: 'Izin Kamera Ditolak',
    desc: 'Akses kamera diperlukan untuk memindai kartu marker AR. Aktifkan izin kamera pada pengaturan browser Anda, lalu tekan Coba Lagi.',
  },
  'camera-unavailable': {
    title: 'Kamera Tidak Tersedia',
    desc: 'Perangkat ini tidak memiliki kamera yang dapat diakses oleh browser atau sedang digunakan oleh aplikasi lain.',
  },
  'init-failed': {
    title: 'Gagal Mengaktifkan Kamera AR',
    desc: 'Pastikan halaman dibuka melalui koneksi HTTPS yang aman dan izin kamera telah diberikan.',
  },
};

/**
 * Edukasi AR — Dual-State Architecture (Zero Overlap, Zero Flash)
 *
 * State Machine:
 * - 'landing'      : Clean AR Landing Page (normal layout + global Navbar, NO camera/iframe mounted)
 * - 'initializing' : Fullscreen dark loading overlay while MindAR camera initializes
 * - 'scanner'      : Fullscreen Camera-First AR Scanner (landing page unmounted completely)
 * - 'error'        : Clean error state with retry & fallback options
 */
export default function WebARPage({
  onNavigate,
  onScannerModeChange,
  autoStartScanner = false,
}) {
  const containerRef = useRef(null);
  const iframeRef = useRef(null);
  const initTimeoutRef = useRef(null);

  const [arMode, setArMode] = useState(autoStartScanner ? 'initializing' : 'landing');
  const [errorReason, setErrorReason] = useState('init-failed');
  const [selectedTargetIdx, setSelectedTargetIdx] = useState(0);
  const [detectedTargetIdx, setDetectedTargetIdx] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentScale, setCurrentScale] = useState(1.0);
  const [showMarkersModal, setShowMarkersModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [previewMarker, setPreviewMarker] = useState(null);
  const [iframeKey, setIframeKey] = useState(0);
  const [scannerToast, setScannerToast] = useState(null);

  const isScannerActive = arMode !== 'landing';

  const detectedTarget =
    detectedTargetIdx !== null ? AR_TARGETS[detectedTargetIdx] || null : null;
  const activeTarget =
    detectedTarget || AR_TARGETS[selectedTargetIdx] || AR_TARGETS[0];

  const triggerToast = useCallback((msg) => {
    setScannerToast(msg);
  }, []);

  useEffect(() => {
    if (!scannerToast) return;
    const t = setTimeout(() => setScannerToast(null), 2000);
    return () => clearTimeout(t);
  }, [scannerToast]);

  const sendToIframe = useCallback((action, payload = {}) => {
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage({ target: 'webar-iframe', action, ...payload }, '*');
    }
  }, []);

  // Sync fullscreen layout state with App.jsx (hides Navbar & ambient background strictly in scanner states)
  useEffect(() => {
    onScannerModeChange?.(isScannerActive);
    return () => {
      onScannerModeChange?.(false);
    };
  }, [isScannerActive, onScannerModeChange]);

  // Safety timeout while initializing camera
  useEffect(() => {
    if (initTimeoutRef.current) {
      clearTimeout(initTimeoutRef.current);
      initTimeoutRef.current = null;
    }
    if (arMode === 'initializing') {
      initTimeoutRef.current = setTimeout(() => {
        setErrorReason('init-failed');
        setArMode('error');
      }, 15000);
    }
    return () => {
      if (initTimeoutRef.current) {
        clearTimeout(initTimeoutRef.current);
        initTimeoutRef.current = null;
      }
    };
  }, [arMode, iframeKey]);

  // Listen for MindAR iframe lifecycle & tracking messages
  useEffect(() => {
    const handleMessage = (event) => {
      const data = event.data;
      if (!data || data.source !== 'webar-studio') return;

      if (data.type === 'arReady') {
        if (initTimeoutRef.current) {
          clearTimeout(initTimeoutRef.current);
          initTimeoutRef.current = null;
        }
        setArMode('scanner');
      } else if (data.type === 'arError') {
        if (initTimeoutRef.current) {
          clearTimeout(initTimeoutRef.current);
          initTimeoutRef.current = null;
        }
        setErrorReason(data.reason || 'init-failed');
        setArMode('error');
      } else if (data.type === 'targetFound' && typeof data.targetIndex === 'number') {
        setDetectedTargetIdx(data.targetIndex);
        setSelectedTargetIdx(data.targetIndex);
        if (data.rotationReset) {
          setAutoRotate(false);
        }
        playSuccessChime();
      } else if (data.type === 'targetLost') {
        setDetectedTargetIdx(null);
      } else if (data.type === 'autoRotateChanged') {
        setAutoRotate(Boolean(data.autoRotate));
      } else if (data.type === 'rotationReset') {
        setAutoRotate(false);
        triggerToast('Orientasi rotasi di-reset');
      } else if (data.type === 'ttsState') {
        setIsSpeaking(Boolean(data.isSpeaking));
      } else if (data.type === 'scaleChanged' && typeof data.scale === 'number') {
        setCurrentScale(data.scale);
        if (typeof data.autoRotate === 'boolean') {
          setAutoRotate(data.autoRotate);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [triggerToast]);

  // Cleanup camera stream & fullscreen on unmount
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      sendToIframe('stopAR');
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    };
  }, [sendToIframe]);

  const handleStartScanner = (targetIdx = null) => {
    if (typeof targetIdx === 'number') {
      setSelectedTargetIdx(targetIdx);
    }
    setDetectedTargetIdx(null);
    setAutoRotate(false);
    setIsSpeaking(false);
    setCurrentScale(1.0);
    setShowMarkersModal(false);
    setShowGuideModal(false);
    setPreviewMarker(null);
    setIframeKey((k) => k + 1);
    setArMode('initializing');
  };

  const handleReturnToLanding = () => {
    sendToIframe('stopAR');
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    setDetectedTargetIdx(null);
    setAutoRotate(false);
    setIsSpeaking(false);
    setCurrentScale(1.0);
    setArMode('landing');
  };

  const handleOpenInfo = (targetIdOverride = null) => {
    sendToIframe('stopAR');
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    onScannerModeChange?.(false);
    onNavigate?.('ar-detail', { targetId: targetIdOverride || activeTarget.id });
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  // =========================================================================
  // STATE A — AR LANDING PAGE (Clean, Responsive, Zero Camera / Zero Overlap)
  // =========================================================================
  if (arMode === 'landing') {
    return (
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-10 pb-16 space-y-8 select-none animate-fade-slide-up">
        <PageHeader
          align="center"
          title="Edukasi Augmented Reality (AR)"
          subtitle="Pindai kartu marker CPU, RAM, atau SSD dengan kamera untuk menampilkan model 3D komponen laptop secara langsung."
        />

        {/* Hero Action Card */}
        <section className="rounded-2xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-mono font-semibold">
              <ScanLine className="w-3.5 h-3.5" />
              <span>KAMERA AR FULLSCREEN • 3 TARGET MARKER</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 leading-snug">
              Arahkan Kamera ke Kartu Marker &amp; Amati Komponen 3D
            </h2>

            <p className="text-sm text-slate-600 font-sans leading-relaxed">
              Setelah kamera aktif, layar akan beralih ke mode pemindai penuh tanpa elemen pengganggu. Anda dapat memperbesar objek, memutar sudut pandang, serta membuka halaman informasi detail kapan saja.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <PrimaryButton onClick={() => handleStartScanner(selectedTargetIdx)}>
                <Camera className="w-4 h-4" />
                <span>Aktifkan Kamera Scanner</span>
                <ArrowRight className="w-4 h-4" />
              </PrimaryButton>

              <SecondaryButton onClick={() => setShowMarkersModal(true)}>
                <Download className="w-4 h-4" />
                <span>Unduh Kartu Marker</span>
              </SecondaryButton>

              <SecondaryButton onClick={() => setShowGuideModal(true)}>
                <BookOpen className="w-4 h-4" />
                <span>Panduan Pengujian</span>
              </SecondaryButton>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500">
                <span className="font-semibold text-slate-700">PRATINJAU TARGET AR</span>
                <span className="text-emerald-700 font-bold">SIAP PINDAI</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {AR_TARGETS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPreviewMarker(t)}
                    className="group rounded-xl bg-white border border-slate-200 hover:border-emerald-400 p-2 text-center transition-all shadow-2xs cursor-pointer"
                  >
                    <img
                      src={t.markerImg}
                      alt={`Marker ${t.shortLabel}`}
                      className="w-full aspect-[4/5] object-cover rounded-lg bg-slate-900 mb-1.5"
                    />
                    <span className="text-[11px] font-mono font-bold text-slate-800 group-hover:text-emerald-700 block">
                      {t.shortLabel}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3 Target Marker Cards */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-bold font-display text-slate-900">
                Target Komponen yang Tersedia
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-sans">
                Pilih salah satu target untuk melihat detail materi atau langsung aktifkan scanner.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {AR_TARGETS.map((t, idx) => (
              <div
                key={t.id}
                className="rounded-2xl bg-white border border-slate-200/90 hover:border-emerald-300 p-4 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={t.markerImg}
                    alt={t.name}
                    onClick={() => setPreviewMarker(t)}
                    className="w-16 h-20 rounded-xl object-cover bg-slate-900 border border-slate-200 shrink-0 cursor-pointer"
                  />
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono font-bold text-emerald-700">
                      {t.code}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold font-display text-slate-900 leading-snug">
                      {t.name}
                    </h3>
                    <p className="text-xs text-slate-500 font-sans mt-1 line-clamp-2">
                      {t.shortSummary}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleStartScanner(idx)}
                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-display font-semibold transition-all active:scale-95 cursor-pointer"
                  >
                    Pindai {t.shortLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenInfo(t.id)}
                    className="py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-sans font-semibold transition-all active:scale-95 cursor-pointer"
                  >
                    Info
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <AppFooter />

        {/* Modal Unduh Kartu Marker */}
        {showMarkersModal && (
          <MarkersModal
            onClose={() => setShowMarkersModal(false)}
            onPreview={setPreviewMarker}
            onOpenInfo={(id) => {
              setShowMarkersModal(false);
              handleOpenInfo(id);
            }}
            primaryLabel="Aktifkan Kamera Scanner"
            onPrimary={() => handleStartScanner(selectedTargetIdx)}
          />
        )}

        {/* Modal Panduan Pengujian */}
        {showGuideModal && (
          <GuideModal
            onClose={() => setShowGuideModal(false)}
            onStart={() => handleStartScanner(selectedTargetIdx)}
          />
        )}

        {/* Preview Marker Penuh */}
        {previewMarker && (
          <MarkerPreviewModal
            marker={previewMarker}
            onClose={() => setPreviewMarker(null)}
          />
        )}
      </div>
    );
  }

  // =========================================================================
  // STATE B, C, D — FULLSCREEN AR SCANNER / INITIALIZING / ERROR
  // (Landing page is completely unmounted — zero chance of overlapping UI!)
  // =========================================================================
  const errInfo = ERROR_COPY[errorReason] || ERROR_COPY['init-failed'];

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 w-screen h-[100dvh] bg-slate-950 overflow-hidden select-none"
    >
      {/* 1. FULLSCREEN CAMERA & MINDAR VIEWPORT (Mounted only in initializing/scanner) */}
      {(arMode === 'initializing' || arMode === 'scanner') && (
        <iframe
          key={iframeKey}
          ref={iframeRef}
          src="/ar/index.html?embedded=1&studio=1&scan=1"
          title="Kamera WebAR Fullscreen"
          allow="camera *; microphone *; fullscreen *; accelerometer *; gyroscope *; xr-spatial-tracking *"
          className="absolute inset-0 w-full h-full border-0 bg-slate-950"
        />
      )}

      {/* 2. INITIALIZING LOADING SCREEN (Covers viewport cleanly until arReady) */}
      {arMode === 'initializing' && (
        <div className="absolute inset-0 z-30 bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center mb-4">
            <Loader2 className="w-7 h-7 text-emerald-400 animate-spin" />
          </div>
          <h2 className="text-lg font-bold font-display text-white">
            Mengaktifkan Kamera AR...
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 font-sans max-w-sm mt-1.5 leading-relaxed">
            Mohon izinkan akses kamera pada browser Anda agar pemindaian kartu marker dapat dimulai.
          </p>
          <button
            type="button"
            onClick={handleReturnToLanding}
            className="mt-6 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-200 text-xs font-sans font-semibold transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Batal &amp; Kembali</span>
          </button>
        </div>
      )}

      {/* 3. ERROR STATE (Clear recovery options, zero overlapping UI) */}
      {arMode === 'error' && (
        <div className="absolute inset-0 z-30 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 text-center shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold font-display text-slate-900">
                {errInfo.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 font-sans leading-relaxed mt-1.5">
                {errInfo.desc}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleStartScanner(selectedTargetIdx)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-display font-bold cursor-pointer transition-all active:scale-95"
              >
                Coba Lagi
              </button>
              <button
                type="button"
                onClick={handleReturnToLanding}
                className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-sans font-semibold cursor-pointer transition-all active:scale-95"
              >
                Kembali ke AR
              </button>
            </div>
            <button
              type="button"
              onClick={() => handleOpenInfo()}
              className="w-full py-2 text-xs font-sans font-semibold text-emerald-700 hover:text-emerald-600 cursor-pointer"
            >
              Lihat Info Komponen Tanpa Kamera →
            </button>
          </div>
        </div>
      )}

      {/* 4. SCANNER MODE HUD (Rendered ONLY when camera is ready) */}
      {arMode === 'scanner' && (
        <>
          {/* TOP AREA: Back | Status | Marker & Fullscreen */}
          <div className="absolute top-3 sm:top-4 inset-x-3 sm:inset-x-5 z-20 flex items-center justify-between gap-2 pointer-events-none">
            <button
              type="button"
              onClick={handleReturnToLanding}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-900 text-white border border-white/15 backdrop-blur-md text-xs font-sans font-semibold shadow-lg active:scale-95 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Kembali</span>
            </button>

            <div
              className={`pointer-events-auto inline-flex items-center gap-2 px-3 py-2 rounded-xl border backdrop-blur-md text-xs font-mono font-semibold shadow-lg transition-all duration-300 ${
                detectedTarget
                  ? 'bg-emerald-950/85 border-emerald-400/70 text-emerald-200'
                  : 'bg-slate-900/80 border-white/15 text-slate-200'
              }`}
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    detectedTarget ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    detectedTarget ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
              </span>
              <span className="truncate max-w-[170px] sm:max-w-none">
                {detectedTarget
                  ? `Terdeteksi: ${detectedTarget.shortLabel}`
                  : 'Arahkan kamera ke marker'}
              </span>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowMarkersModal(true)}
                title="Kartu Marker & Panduan Pindai"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-900 text-white border border-white/15 backdrop-blur-md text-xs font-sans font-semibold shadow-lg active:scale-95 transition-all cursor-pointer"
              >
                <QrCode className="w-4 h-4 text-emerald-400" />
                <span className="hidden sm:inline">Marker</span>
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                title={isFullscreen ? 'Keluar Fullscreen' : 'Layar Penuh'}
                className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-900 text-white border border-white/15 backdrop-blur-md shadow-lg active:scale-95 transition-all cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Maximize className="w-4 h-4 text-emerald-400" />
                )}
              </button>
            </div>
          </div>

          {/* COMPACT COMPONENT NAME CALLOUT BOX (Separate from Information button) */}
          {detectedTarget && (
            <div className="absolute top-16 sm:top-20 left-3 sm:left-5 z-20 pointer-events-none animate-fade-slide-up">
              <div className="pointer-events-auto max-w-[230px] sm:max-w-[270px] rounded-2xl bg-slate-900/85 border border-emerald-400/60 backdrop-blur-md px-3.5 py-2.5 shadow-xl">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-300">
                    {detectedTarget.code} • {detectedTarget.shortLabel}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-display font-bold text-white leading-snug">
                  {detectedTarget.name}
                </p>
                <p className="text-[11px] text-slate-300 font-sans leading-tight mt-0.5">
                  {detectedTarget.category}
                </p>
              </div>
            </div>
          )}

          {/* Subtle Action Feedback Toast */}
          {scannerToast && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
              <div className="px-3.5 py-1.5 rounded-xl bg-slate-900/90 border border-emerald-400/50 text-emerald-200 text-xs font-mono font-semibold shadow-lg">
                {scannerToast}
              </div>
            </div>
          )}

          {/* BOTTOM AREA: Zoom, Rotation + Reset Rotation, TTS & Information */}
          <div className="absolute bottom-5 inset-x-3 sm:inset-x-5 z-20 flex flex-col sm:flex-row items-center justify-between gap-3 pointer-events-none">
            <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900/80 border border-white/15 backdrop-blur-md shadow-lg order-2 sm:order-1">
              <button
                type="button"
                onClick={() => sendToIframe('scaleDown')}
                title="Perkecil Objek"
                className="p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => sendToIframe('resetScale')}
                title="Reset Skala (1.0x)"
                className="px-2 py-1.5 rounded-lg text-[11px] font-mono font-bold text-slate-200 hover:text-white hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
              >
                {currentScale.toFixed(1)}x
              </button>
              <button
                type="button"
                onClick={() => sendToIframe('scaleUp')}
                title="Perbesar Objek"
                className="p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>

              <span className="w-px h-5 bg-white/15 mx-0.5" />

              <button
                type="button"
                onClick={() => sendToIframe('rotLeft')}
                title="Putar Kiri"
                className="p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => sendToIframe('rotRight')}
                title="Putar Kanan"
                className="p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
              >
                <RotateCw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => sendToIframe('resetRotation')}
                title="Reset Orientasi Rotasi"
                className="p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
              >
                <Compass className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => sendToIframe('toggleAutoRotate')}
                title={autoRotate ? 'Hentikan Putar 360°' : 'Putar Otomatis 360°'}
                className={`p-2 rounded-lg transition-all active:scale-90 cursor-pointer ${
                  autoRotate
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <RefreshCw
                  className={`w-4 h-4 ${autoRotate ? 'animate-spin' : ''}`}
                  style={{ animationDuration: '6s' }}
                />
              </button>

              <span className="w-px h-5 bg-white/15 mx-0.5" />

              <button
                type="button"
                onClick={() => sendToIframe('toggleTTS')}
                title="Narasi Suara"
                className={`p-2 rounded-lg transition-all active:scale-90 cursor-pointer ${
                  isSpeaking
                    ? 'bg-amber-500 text-white'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleOpenInfo()}
              className={`pointer-events-auto order-1 sm:order-2 inline-flex items-center gap-2.5 px-5 py-3 rounded-xl font-display font-bold text-sm shadow-xl transition-all active:scale-95 cursor-pointer ${
                detectedTarget
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-white ring-4 ring-emerald-400/35'
                  : 'bg-white/95 hover:bg-white text-slate-900 border border-slate-200'
              }`}
            >
              <Info className={`w-4 h-4 ${detectedTarget ? 'text-white' : 'text-emerald-600'}`} />
              <span>
                {detectedTarget
                  ? `Information: ${detectedTarget.shortLabel}`
                  : 'Information (Pratinjau)'}
              </span>
            </button>
          </div>
        </>
      )}

      {/* Modals inside Scanner Mode */}
      {showMarkersModal && (
        <MarkersModal
          onClose={() => setShowMarkersModal(false)}
          onPreview={setPreviewMarker}
          onOpenInfo={(id) => {
            setShowMarkersModal(false);
            handleOpenInfo(id);
          }}
          primaryLabel="Lanjutkan Pindai Kamera"
          onPrimary={() => setShowMarkersModal(false)}
        />
      )}

      {previewMarker && (
        <MarkerPreviewModal
          marker={previewMarker}
          onClose={() => setPreviewMarker(null)}
        />
      )}
    </div>
  );
}

/* ── Shared Clean Modals ── */
function MarkersModal({ onClose, onPreview, onOpenInfo, primaryLabel, onPrimary }) {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full max-h-[88dvh] overflow-y-auto p-5 shadow-2xl text-slate-900"
      >
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
          <div>
            <h3 className="text-base font-bold font-display">
              Kartu Marker &amp; Cara Pindai
            </h3>
            <p className="text-xs text-slate-500 font-sans">
              Arahkan kamera ke salah satu marker di bawah (jarak 20–35 cm)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5 mb-4">
          {AR_TARGETS.map((t) => (
            <div
              key={t.id}
              className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3"
            >
              <img
                src={t.markerImg}
                alt={t.shortLabel}
                onClick={() => onPreview(t)}
                className="w-14 h-16 object-cover rounded-lg bg-slate-900 border border-slate-200 shrink-0 cursor-pointer"
              />
              <div className="flex-1 min-w-0">
                <span className={`text-[10px] font-mono font-bold ${t.accentText}`}>
                  {t.code}
                </span>
                <h4 className="text-xs sm:text-sm font-bold font-display text-slate-900 truncate">
                  {t.name}
                </h4>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => onPreview(t)}
                    className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    Perbesar
                  </button>
                  <a
                    href={t.markerImg}
                    download={`marker-${t.id}.png`}
                    className="px-2.5 py-1 rounded-md bg-white border border-slate-300 text-slate-700 text-[11px] font-semibold"
                  >
                    Unduh PNG
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenInfo(t.id)}
                    className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold cursor-pointer"
                  >
                    Detail Info
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onPrimary}
          className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-display font-bold cursor-pointer"
        >
          {primaryLabel}
        </button>
      </div>
    </div>
  );
}

function GuideModal({ onClose, onStart }) {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-5 shadow-2xl text-slate-900 space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <h3 className="text-base font-bold font-display">Panduan Pengujian AR</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5 text-xs text-slate-600 font-sans">
          {[
            'Buka melalui HTTPS atau localhost dan izinkan akses kamera pada browser.',
            'Siapkan kartu marker CPU, RAM, atau SSD (cetak atau tampilkan di layar kedua).',
            'Arahkan kamera pada jarak 20–35 cm dengan pencahayaan merata hingga model 3D muncul.',
            'Gunakan tombol Zoom, Putar, Reset Rotasi, dan Information di bagian bawah layar.',
          ].map((step, i) => (
            <div key={i} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{step}</span>
            </div>
          ))}
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold cursor-pointer"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={onStart}
            className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-display font-bold cursor-pointer"
          >
            Aktifkan Kamera
          </button>
        </div>
      </div>
    </div>
  );
}

function MarkerPreviewModal({ marker, onClose }) {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full p-5 flex flex-col items-center text-center shadow-2xl"
      >
        <span className={`text-xs font-mono font-bold ${marker.accentText}`}>
          {marker.code}
        </span>
        <h4 className="text-sm font-bold font-display text-slate-900 mt-0.5 mb-3">
          {marker.name}
        </h4>
        <img
          src={marker.markerImg}
          alt={marker.shortLabel}
          className="w-60 aspect-[4/5] object-contain rounded-xl bg-slate-950 p-2 mb-4"
        />
        <div className="flex items-center gap-2.5 w-full">
          <a
            href={marker.markerImg}
            download={`marker-${marker.id}.png`}
            className="flex-1 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold"
          >
            Unduh PNG
          </a>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
