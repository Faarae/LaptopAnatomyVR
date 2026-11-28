import React, { useState, useEffect } from 'react';
import { ArrowRight, Trophy } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../common/UIPrimitives';

/**
 * PAGE 1 — LANDING PAGE: LAPTOP ANATOMY EDUCATION
 * - Bright Futuristic Lab Tritone Palette (Emerald #10B981, Violet #8B5CF6, Amber/Gold #F59E0B) from DESKRIPSI_UI.md
 * - Plain uppercase eyebrow typography (no capsule pill box)
 * - Interactive 3D mouse-tracking parallax & tilt + slow floating loop on the exploded laptop hero
 * - Primary CTA (bg-emerald-600 hover:bg-emerald-500) & Secondary CTA with active:scale-95 & glow
 * - Clean focused hero without bottom pillar cards
 */
export default function LandingPage({ onNavigate }) {
  const [mouseNorm, setMouseNorm] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      const { innerWidth, innerHeight } = window;
      const nx = (e.clientX / innerWidth - 0.5) * 2; // -1 to 1
      const ny = (e.clientY / innerHeight - 0.5) * 2; // -1 to 1
      setMouseNorm({ x: nx, y: ny });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const tiltX = -mouseNorm.y * 4.5;
  const tiltY = mouseNorm.x * 5.5;
  const shiftX = mouseNorm.x * 16;
  const shiftY = mouseNorm.y * 12;

  return (
    <div className="relative min-h-[calc(100dvh-3.75rem)] lg:h-[calc(100vh-3.75rem)] lg:max-h-[calc(100vh-3.75rem)] w-full flex items-center justify-between px-4 sm:px-8 lg:px-16 py-8 lg:py-0 overflow-hidden bg-transparent select-none">
      
      {/* 1. INTERACTIVE 3D PARALLAX & FLOATING EXPLODED LAPTOP RENDER */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div
          style={{
            transform: `perspective(1200px) translate3d(${shiftX}px, ${shiftY}px, 0) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
            transition: 'transform 0.25s cubic-bezier(0.2, 0, 0.2, 1)',
            transformStyle: 'preserve-3d',
          }}
          className="w-full h-full relative"
        >
          <div className="w-full h-full relative animate-laptop-float">
            <img
              src="/images/laptop-exploded-hero.jpg"
              alt="Exploded Laptop Hardware Architecture"
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-[22%] sm:translate-x-[12%] h-[78%] sm:h-[96%] lg:h-[102%] w-auto max-w-none object-contain opacity-25 sm:opacity-55 lg:opacity-100 select-none pointer-events-none"
            />
          </div>
        </div>

        {/* Soft Seamless Directional Masks */}
        <div className="absolute inset-y-0 left-0 w-[85%] sm:w-[70%] lg:w-[50%] bg-gradient-to-r from-[#F8FAFC] via-[#F8FAFC]/95 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#F8FAFC]/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#F8FAFC]/60 to-transparent" />
      </div>

      {/* 2. LEFT COLUMN: FOCUSED HERO CONTENT & CTA HIERARCHY */}
      <div className="relative z-10 max-w-2xl w-full flex flex-col items-start text-left my-auto">
        
        {/* Main Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-bold font-display tracking-tight text-slate-900 leading-[1.12] mb-4 sm:mb-5">
          Belajar Anatomi<br />
          Komponen Laptop via<br />
          <span className="text-emerald-600">
            VR, AR &amp; Challenge
          </span>
        </h1>

        {/* Structured Short Description */}
        <p className="text-sm sm:text-base text-slate-600 font-sans leading-relaxed max-w-lg mb-7 sm:mb-8">
          Jelajahi ruang virtual 3D dengan 3 meja kategori laptop, pindai komponen lewat kamera AR fullscreen, dan uji pemahamanmu di Challenge Arena.
        </p>

        {/* Simplified CTA Hierarchy: Primary (VR) + Secondary (AR) + Clean Challenge Arena link */}
        <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 w-full sm:w-auto">
          <PrimaryButton
            onClick={() => onNavigate('vr-room')}
            className="w-full sm:w-auto px-7 py-3.5 group"
          >
            <span>Jelajahi VR 3D</span>
            <ArrowRight
              strokeWidth={2}
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
            />
          </PrimaryButton>

          <SecondaryButton
            onClick={() => onNavigate('webar')}
            className="w-full sm:w-auto px-7 py-3.5"
          >
            <span>Jelajahi Kamera AR</span>
          </SecondaryButton>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('challenge-lab', { tab: 'hub' })}
          className="mt-5 inline-flex items-center gap-2 text-xs sm:text-sm font-display font-semibold text-emerald-700 hover:text-emerald-600 transition-colors group cursor-pointer"
        >
          <Trophy className="w-4 h-4 text-emerald-600" />
          <span>Uji kemampuan di Challenge Arena (6 Permainan)</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
        </button>

      </div>

    </div>
  );
}
