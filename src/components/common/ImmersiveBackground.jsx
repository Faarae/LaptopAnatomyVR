import React from 'react';

/**
 * ImmersiveBackground — Clean Minimalist Educational Backdrop
 * - Off-white base (#F8FAFC) with ultra-subtle soft green & slate radial ambiance
 * - Free of distracting circuit lines, hex codes, or decorative technical text
 */
export default function ImmersiveBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none">
      {/* Base Off-White Canvas */}
      <div className="absolute inset-0 bg-[#F8FAFC]" />

      {/* Subtle Soft Emerald Top-Left Wash */}
      <div className="absolute -top-40 -left-32 w-[520px] h-[520px] bg-emerald-400/[0.07] rounded-full blur-[120px]" />

      {/* Subtle Soft Slate/Teal Bottom-Right Wash */}
      <div className="absolute -bottom-40 -right-32 w-[520px] h-[520px] bg-teal-400/[0.06] rounded-full blur-[120px]" />
    </div>
  );
}
