import React from 'react';
import { Sparkles } from 'lucide-react';
import { APP_VERSION, APP_RELEASE_NAME } from '../../constants/version';

/**
 * Global Reusable UI Primitives — Laptop Anatomy Education
 * Unified Educational Design System:
 * - Primary: Emerald (#059669 / #10B981)
 * - Secondary: Soft Mint (#ECFDF5 / #A7F3D0)
 * - Background: Off-white (#F8FAFC)
 * - Surface: White (#FFFFFF)
 * - Text: Slate-900 / Slate-600
 * - Radii: rounded-xl (buttons/controls), rounded-2xl (cards/panels)
 */

export function PageHeader({
  title,
  subtitle,
  align = 'center',
  rightSlot = null,
  className = '',
}) {
  const isCenter = align === 'center';
  return (
    <div
      className={`flex flex-col ${
        isCenter
          ? 'items-center text-center'
          : 'sm:flex-row sm:items-end sm:justify-between text-left'
      } gap-3 ${className}`}
    >
      <div className={isCenter ? 'max-w-2xl' : 'max-w-xl'}>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-display text-slate-900 tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm sm:text-base text-slate-600 font-sans mt-2 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}

export function SectionHeader({ title, subtitle, rightSlot = null, className = '' }) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-3 ${className}`}>
      <div>
        <h2 className="text-lg sm:text-xl font-bold font-display text-slate-900 tracking-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs sm:text-sm text-slate-500 font-sans mt-0.5 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}

export function PrimaryButton({ children, className = '', type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-semibold text-sm shadow-sm hover:shadow-md active:scale-95 transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:pointer-events-none ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ children, className = '', type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 font-display font-semibold text-sm active:scale-95 transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:pointer-events-none ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function IconButton({ children, className = '', type = 'button', active = false, ...props }) {
  return (
    <button
      type={type}
      className={`p-2 rounded-xl border transition-all duration-150 active:scale-95 cursor-pointer inline-flex items-center justify-center ${
        active
          ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
          : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 hover:bg-slate-50'
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({ children, variant = 'emerald', className = '' }) {
  const variants = {
    emerald: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    neutral: 'bg-slate-100 border-slate-200 text-slate-600',
    amber: 'bg-amber-50 border-amber-200 text-amber-700',
    rose: 'bg-rose-50 border-rose-200 text-rose-700',
    sky: 'bg-sky-50 border-sky-200 text-sky-700',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border text-[11px] font-mono font-semibold ${
        variants[variant] || variants.emerald
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function ProgressBar({ value = 0, max = 100, className = '', barClassName = '' }) {
  const pct = Math.min(100, Math.max(0, max > 0 ? Math.round((value / max) * 100) : 0));
  return (
    <div className={`w-full h-2 rounded-full bg-slate-100 border border-slate-200/70 overflow-hidden ${className}`}>
      <div
        className={`h-full rounded-full bg-emerald-500 transition-all duration-500 ease-out ${barClassName}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function CleanCard({ children, className = '', interactive = false, ...props }) {
  return (
    <div
      className={`rounded-2xl bg-white border border-slate-200/90 shadow-2xs ${
        interactive
          ? 'hover:border-emerald-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function AppFooter({ className = '' }) {
  return (
    <footer
      className={`rounded-2xl bg-white border border-slate-200/90 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 shadow-2xs ${className}`}
    >
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
        <span className="font-display font-semibold text-slate-800">
          Laptop Anatomy Education
        </span>
        <span className="hidden sm:inline text-slate-300">•</span>
        <span className="hidden sm:inline">Media Pembelajaran Interaktif AR, VR &amp; Gamifikasi</span>
      </div>
      <span className="font-mono font-semibold text-emerald-700">
        {APP_VERSION} • {APP_RELEASE_NAME}
      </span>
    </footer>
  );
}
