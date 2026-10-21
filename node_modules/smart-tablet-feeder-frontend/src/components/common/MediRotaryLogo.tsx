import React from 'react';

interface MediRotaryLogoProps {
  className?: string;
  size?: number;
  variant?: 'light' | 'dark' | 'brand';
  showWordmark?: boolean;
}

/**
 * Custom 10-segment rotary mechanism brand symbol for MediRotary AI.
 * Depicts the 36° indexed circular carousel, central drive spindle,
 * and calibrated singulation aperture.
 */
export const MediRotaryLogo: React.FC<MediRotaryLogoProps> = ({
  className = '',
  size = 32,
  variant = 'brand',
  showWordmark = false,
}) => {
  const isDark = variant === 'dark';
  const strokeColor = isDark ? '#FFFFFF' : '#173F3A';
  const accentColor = isDark ? '#2DD4BF' : '#3B7E74';
  const hubColor = isDark ? '#2DD4BF' : '#173F3A';

  // 10 radial tick lines at 36° increments
  const ticks = Array.from({ length: 10 }, (_, i) => {
    const angleRad = (i * 36 * Math.PI) / 180;
    const rInner = 14;
    const rOuter = 18;
    const x1 = 24 + rInner * Math.cos(angleRad);
    const y1 = 24 + rInner * Math.sin(angleRad);
    const x2 = 24 + rOuter * Math.cos(angleRad);
    const y2 = 24 + rOuter * Math.sin(angleRad);
    return { x1, y1, x2, y2, i };
  });

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-500 hover:rotate-36"
        aria-label="MediRotary AI brand icon"
      >
        {/* Outer Stator Precision Ring */}
        <circle
          cx="24"
          cy="24"
          r="21.5"
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeDasharray="1.5 2.5"
          opacity="0.4"
        />

        {/* 10 Radial Storage Guides */}
        {ticks.map(({ x1, y1, x2, y2, i }) => (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={i === 0 ? accentColor : strokeColor}
            strokeWidth={i === 0 ? '2.5' : '1.5'}
            strokeLinecap="round"
            opacity={i === 0 ? 1 : 0.7}
          />
        ))}

        {/* Rotary Rotor Inner Perimeter */}
        <circle
          cx="24"
          cy="24"
          r="12"
          stroke={strokeColor}
          strokeWidth="1.75"
        />

        {/* Singulator Drop Aperture at Top Dispensing Point (0°) */}
        <circle
          cx="24"
          cy="12"
          r="3"
          fill={accentColor}
          stroke={strokeColor}
          strokeWidth="1.2"
        />

        {/* Central Motor Drive Spindle */}
        <circle cx="24" cy="24" r="4.5" fill={hubColor} />
        <circle cx="24" cy="24" r="1.75" fill={isDark ? '#0F172A' : '#FFFFFF'} />
      </svg>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className={`font-display font-black tracking-tight text-lg sm:text-xl ${
                isDark ? 'text-white' : 'text-[#121616]'
              }`}
            >
              MediRotary
            </span>
            <span
              className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded tracking-wider ${
                isDark
                  ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                  : 'bg-[#173F3A]/10 text-[#173F3A] border border-[#173F3A]/20'
              }`}
            >
              AI
            </span>
          </div>
          <span
            className={`font-mono text-[8px] uppercase tracking-[0.22em] mt-1 ${
              isDark ? 'text-slate-400' : 'text-[#858B88]'
            }`}
          >
            PRECISION ROTARY SYSTEMS
          </span>
        </div>
      )}
    </div>
  );
};
