import { useState } from 'react';
import { TitanId } from '../types';
import { TITANS } from '../data/gameData';

interface TitanImageProps {
  src: string;
  alt: string;
  titanId?: TitanId;
  className?: string;
  filter?: string;
}

function FallbackArtwork({ titanId, alt }: { titanId?: TitanId; alt: string }) {
  const titan = titanId ? TITANS[titanId] : undefined;
  const gradient = titan?.fallbackGradient ?? 'from-slate-900 via-slate-950 to-black';
  const accent = titan?.accentColor ?? '#00C8FF';

  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${gradient} flex flex-col items-center justify-center relative overflow-hidden`}
      role="img"
      aria-label={alt}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${accent}55 0%, transparent 65%)`,
        }}
      />
      {titanId === 'rodan' ? (
        <svg viewBox="0 0 240 120" className="w-4/5 h-4/5 relative z-10" aria-hidden="true">
          <path
            d="M120 45 L10 18 L52 60 L20 78 L92 66 L108 98 L120 84 L132 98 L148 66 L220 78 L188 60 L230 18 Z"
            fill="#1D1210"
            stroke={accent}
            strokeWidth="2"
          />
          <path d="M120 26 L112 52 L120 68 L128 52 Z" fill="#FF8E2C" opacity="0.85" />
          <circle cx="120" cy="40" r="26" fill={accent} opacity="0.16" />
        </svg>
      ) : titanId === 'mothra' ? (
        <svg viewBox="0 0 240 120" className="w-4/5 h-4/5 relative z-10" aria-hidden="true">
          <path
            d="M120 56 C90 12, 26 8, 16 42 C8 68, 48 82, 86 72 C64 96, 86 112, 114 82 L120 96 L126 82 C154 112, 176 96, 154 72 C192 82, 232 68, 224 42 C214 8, 150 12, 120 56 Z"
            fill="#13252A"
            stroke={accent}
            strokeWidth="2"
          />
          <circle cx="62" cy="44" r="10" fill="#00C8FF" opacity="0.55" />
          <circle cx="178" cy="44" r="10" fill="#00C8FF" opacity="0.55" />
          <rect x="116" y="34" width="8" height="48" rx="4" fill="#99DEFF" opacity="0.9" />
        </svg>
      ) : (
        <svg viewBox="0 0 200 120" className="w-3/5 h-3/5 relative z-10" aria-hidden="true">
          <path
            d="M40 105 L68 55 L86 24 L100 44 L118 20 L132 52 L162 105 Z"
            fill="#191C22"
            stroke={accent}
            strokeWidth="2"
          />
        </svg>
      )}
      {titan && (
        <span className="relative z-10 font-headline text-sm font-bold uppercase tracking-widest text-dark-on-surface/90 mt-1">
          {titan.name}
        </span>
      )}
    </div>
  );
}

export function TitanImage({ src, alt, titanId, className = '', filter }: TitanImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return <FallbackArtwork titanId={titanId} alt={alt} />;
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={filter && filter !== 'none' ? { filter } : undefined}
      className={className}
    />
  );
}
