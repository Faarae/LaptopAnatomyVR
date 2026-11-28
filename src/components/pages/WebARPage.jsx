import React, { useRef, useState, useEffect } from 'react';
import {
  ArrowLeft,
  Info,
  Maximize,
  Minimize,
  Minus,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Volume2,
  X,
} from 'lucide-react';
import { AR_TARGETS } from '../../data/arTargetsData';
import { playSuccessChime } from '../../utils/soundEffects';

/**
 * Edukasi AR — Camera-First Fullscreen Experience
 * - Kamera memenuhi 100% layar (smartphone & desktop)
 * - Kontrol UI minimal agar objek AR tetap menjadi fokus utama
 * - Informasi objek TIDAK langsung ditampilkan otomatis saat terdeteksi:
 *   pengguna menekan tombol Information untuk membuka ARDetailPage tersendiri
 */
export default function WebARPage({ onNavigate, onBack }) {
  const containerRef = useRef(null);
  const iframeRef = useRef(null);

  const [selectedTargetIdx, setSelectedTargetIdx] = useState(0);
  const [detectedTargetIdx, setDetectedTargetIdx] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentScale, setCurrentScale] = useState(1.0);
  const [showMarkersModal, setShowMarkersModal] = useState(false);
  const [previewMarker, setPreviewMarker] = useState(null);
  const [cameraError, setCameraError] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  const detectedTarget =
    detectedTargetIdx !== null ? AR_TARGETS[detectedTargetIdx] || null : null;
  const activeTarget =
    detectedTarget || AR_TARGETS[selectedTargetIdx] || AR_TARGETS[0];

  const sendToIframe = (action, payload = {}) => {
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage({ target: 'webar-iframe', action, ...payload }, '*');
    }
  };

  useEffect(() => {
    const handleMessage = (event) => {
      const data = event.data;
      if (!data || data.source !== 'webar-studio') return;
      if (data.type === 'arReady') {
        setCameraError(false);
      } else if (data.type === 'arError') {
        setCameraError(true);
      } else if (data.type === 'targetFound' && typeof data.targetIndex === 'number') {
        setDetectedTargetIdx(data.targetIndex);
        setSelectedTargetIdx(data.targetIndex);
        playSuccessChime();
      } else if (data.type === 'targetLost') {
        setDetectedTargetIdx(null);
      } else if (data.type === 'autoRotateChanged') {
        setAutoRotate(Boolean(data.autoRotate));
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
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      // Ensure camera stream & TTS are stopped cleanly whenever leaving AR page
      sendToIframe('stopAR');
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    };
  }, []);

  const handleExitAR = (targetPage = null, options = {}) => {
    sendToIframe('stopAR');
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    if (targetPage) {
      onNavigate?.(targetPage, options);
    } else if (onBack) {
      onBack();
    } else {
      onNavigate?.('landing');
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleOpenInfo = () => {
    handleExitAR('ar-detail', { targetId: activeTarget.id });
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 w-screen h-[100dvh] bg-slate-950 overflow-hidden select-none"
    >
      {/* 1. FULLSCREEN CAMERA & MINDAR VIEWPORT */}
      <iframe
        key={iframeKey}
        ref={iframeRef}
        src="/ar/index.html?embedded=1&studio=1&scan=1"
        title="Kamera WebAR Fullscreen"
        allow="camera *; microphone *; fullscreen *; accelerometer *; gyroscope *; xr-spatial-tracking *"
        className="absolute inset-0 w-full h-full border-0 bg-slate-950"
      />

      {/* CAMERA ERROR FALLBACK BANNER */}
      {cameraError && (
        <div className="absolute inset-0 z-30 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-5 text-center shadow-2xl space-y-3">
            <h3 className="text-base font-bold font-display text-slate-900">
              Kamera Tidak Dapat Diakses
            </h3>
            <p className="text-xs text-slate-600 font-sans leading-relaxed">
              Pastikan browser mengizinkan akses kamera dan halaman dibuka melalui koneksi <strong>HTTPS</strong>.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setCameraError(false);
                  setIframeKey((k) => k + 1);
                }}
                className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-display font-bold cursor-pointer"
              >
                Coba Aktifkan Lagi
              </button>
              <button
                type="button"
                onClick={handleOpenInfo}
                className="flex-1 py-2.5 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-sans font-semibold cursor-pointer"
              >
                Lihat Info Komponen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. TOP MINIMAL FLOATING BAR */}
      <div className="absolute top-3 sm:top-4 inset-x-3 sm:inset-x-5 z-20 flex items-center justify-between gap-2 pointer-events-none">
        {/* Tombol Back */}
        <button
          type="button"
          onClick={() => handleExitAR()}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-900 text-white border border-white/15 backdrop-blur-md text-xs font-sans font-semibold shadow-lg active:scale-95 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Kembali</span>
        </button>

        {/* Indikator Status Deteksi Objek */}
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

        {/* Tombol Scan Marker & Fullscreen */}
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

      {/* 2B. COMPACT COMPONENT NAME CALLOUT BOX (Separate from Information button, shown when marker detected) */}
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

      {/* 3. BOTTOM MINIMAL FLOATING CONTROLS (Tombol Information + Kontrol 3D Ringkas) */}
      <div className="absolute bottom-5 inset-x-3 sm:inset-x-5 z-20 flex flex-col sm:flex-row items-center justify-between gap-3 pointer-events-none">
        {/* Compact 3D Manipulation Dock */}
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
            title="Reset Ukuran & Rotasi (1.0x)"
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

        {/* Tombol Utama INFORMATION (Arahkan ke Halaman Detail AR Tersendiri) */}
        <button
          type="button"
          onClick={handleOpenInfo}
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

      {/* 4. MODAL MARKER & PANDUAN RINGKAS */}
      {showMarkersModal && (
        <div
          onClick={() => setShowMarkersModal(false)}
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
                onClick={() => setShowMarkersModal(false)}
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
                    onClick={() => setPreviewMarker(t)}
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
                        onClick={() => setPreviewMarker(t)}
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
                        onClick={() => {
                          setShowMarkersModal(false);
                          onNavigate?.('ar-detail', { targetId: t.id });
                        }}
                        className="px-2.5 py-1 rounded-md bg-violet-50 border border-violet-200 text-violet-700 text-[11px] font-semibold cursor-pointer"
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
              onClick={() => setShowMarkersModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-display font-bold cursor-pointer"
            >
              Lanjutkan Pindai Kamera
            </button>
          </div>
        </div>
      )}

      {/* 5. PREVIEW MARKER PENUH */}
      {previewMarker && (
        <div
          onClick={() => setPreviewMarker(null)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full p-5 flex flex-col items-center text-center shadow-2xl"
          >
            <span className={`text-xs font-mono font-bold ${previewMarker.accentText}`}>
              {previewMarker.code}
            </span>
            <h4 className="text-sm font-bold font-display text-slate-900 mt-0.5 mb-3">
              {previewMarker.name}
            </h4>
            <img
              src={previewMarker.markerImg}
              alt={previewMarker.shortLabel}
              className="w-60 aspect-[4/5] object-contain rounded-xl bg-slate-950 p-2 mb-4"
            />
            <div className="flex items-center gap-2.5 w-full">
              <a
                href={previewMarker.markerImg}
                download={`marker-${previewMarker.id}.png`}
                className="flex-1 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold"
              >
                Unduh PNG
              </a>
              <button
                type="button"
                onClick={() => setPreviewMarker(null)}
                className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
